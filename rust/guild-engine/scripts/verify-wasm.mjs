import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEPTH_CAP = 12, MAX_STATES = 500, MAX_CALLS = 100000, MAX_MS = 30000;
const RULES = [
  'R-STATE','R-CLAIM-FIRST','R-SCOPE','R-VERIFY-EXCL','R-VERDICT-ACCEPT','R-MERGE-GATE',
  'R-PAY-AFTER-ACCEPT','R-LEDGER-ISSUER','R-LEDGER-DUPKEY','R-CARD-VIEW','R-DISTINCT-QUEST',
  'R-COLLAB-ORDER','R-COLLAB-CAP','R-COLLAB-PRESERVE','R-TRAIT-CURIOUS','R-LEVEL-TBD',
];
const RULE_SET = new Set(RULES), MATURITIES = new Set(['working_now', 'specified_not_implemented', 'future_concept']);
const PHASES = new Set(['open','claimed','in_progress','submitted','verified_fail','verified_pass','accepted','merged','paid']);
const STEP_KEYS = ['kind','outcome','rule_id','rule_maturity','satisfied_rules','reason','hints','state_key','terminal','state'];
const STATE_KEYS = ['scenario_id','phase','claimant','collaborator','collab_order','verifier','pool_xp','xp','award_keys_mask','card_synced','curious_enabled','level_status'];
const FOLD_KEYS = ['kind','outcome','rule_id','rule_maturity','mask','selected_count','unique_keys','duplicate_keys_skipped','xp','distinct_quests','curious_enabled','level_status','reason'];
const D1B_RE = /^[^\s()]+ \([0-9a-f]{7,12}, \d{4}-\d{2}-\d{2}\)$/;

const wasmPath = resolve(dirname(fileURLToPath(import.meta.url)), '../guild_engine.wasm');
const mod = new WebAssembly.Module(readFileSync(wasmPath));
const imports = WebAssembly.Module.imports(mod);
if (imports.length !== 0) throw new Error(`T11 fail: expected 0 imports, got ${imports.length}`);

const dec = new TextDecoder();
async function makeEngine() {
  const { exports: ex } = await WebAssembly.instantiate(mod, {});
  for (const fn of ['ge_reset','ge_apply','ge_fold','ge_catalog','ge_out_ptr','ge_out_len']) {
    if (typeof ex[fn] !== 'function') throw new Error(`missing export ${fn}`);
  }
  const read = (len) => {
    if (len !== ex.ge_out_len()) throw new Error('ge_out_len mismatch');
    return JSON.parse(dec.decode(new Uint8Array(ex.memory.buffer, ex.ge_out_ptr(), len)));
  };
  return { reset: (s) => read(ex.ge_reset(s)), apply: (a, act) => read(ex.ge_apply(a, act)), fold: (m) => read(ex.ge_fold(m)), catalog: () => read(ex.ge_catalog()) };
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isInt = (v, min = 0, max = 0xffffffff) => Number.isInteger(v) && v >= min && v <= max;
const isStr = (v) => typeof v === 'string' && v.length > 0;
const isOptActor = (v) => v === null || isInt(v, 0, 5);
const isU32Arr6 = (v) => Array.isArray(v) && v.length === 6 && v.every((n) => isInt(n));
const assertKeys = (o, keys, ctx) => {
  if (!isObj(o)) throw new Error(`${ctx}: expected object`);
  const got = Object.keys(o);
  if (got.length !== keys.length || keys.some((k) => !Object.prototype.hasOwnProperty.call(o, k))) throw new Error(`${ctx}: keys mismatch`);
};

function assertCatalog(c) {
  assertKeys(c, ['kind','engine_version','scenarios','actors','actions','rules','fold_entries'], 'catalog');
  if (c.kind !== 'catalog' || !isStr(c.engine_version)) throw new Error('catalog header invalid');
  if (!Array.isArray(c.scenarios) || c.scenarios.length !== 2) throw new Error('catalog scenarios');
  c.scenarios.forEach((s, i) => {
    assertKeys(s, ['id','code','title','machine','collab_allowed','pool_xp','verifier_xp','summary'], `scenario[${i}]`);
    if (s.id !== i || !isStr(s.code) || !isStr(s.title) || !isStr(s.machine) || typeof s.collab_allowed !== 'boolean' || !isInt(s.pool_xp) || !isInt(s.verifier_xp) || !isStr(s.summary)) throw new Error(`scenario[${i}]`);
  });
  if (!Array.isArray(c.actors) || c.actors.length !== 6) throw new Error('catalog actors');
  c.actors.forEach((a, i) => { assertKeys(a, ['id','name','role','label'], `actor[${i}]`); if (a.id !== i || !isStr(a.name) || !isStr(a.role) || !isStr(a.label)) throw new Error(`actor[${i}]`); });
  if (!Array.isArray(c.actions) || c.actions.length !== 16) throw new Error('catalog actions');
  c.actions.forEach((a, i) => { assertKeys(a, ['id','code','label'], `action[${i}]`); if (a.id !== i || !isStr(a.code) || !isStr(a.label)) throw new Error(`action[${i}]`); });
  if (!Array.isArray(c.rules) || c.rules.length !== 16) throw new Error('catalog rules');
  const ruleMaturity = new Map();
  c.rules.forEach((r, i) => {
    assertKeys(r, ['id','title','maturity','maturity_label','citation','summary'], `rule[${i}]`);
    if (r.id !== RULES[i] || !isStr(r.title) || !MATURITIES.has(r.maturity) || !isStr(r.maturity_label) || !isStr(r.citation) || !D1B_RE.test(r.citation) || r.citation.includes('4791ad2') || !isStr(r.summary)) throw new Error(`rule[${i}]`);
    ruleMaturity.set(r.id, r.maturity);
  });
  if (!Array.isArray(c.fold_entries) || c.fold_entries.length !== 6) throw new Error('catalog fold_entries');
  c.fold_entries.forEach((f, i) => { assertKeys(f, ['bit','award_key','actor_id','xp','label'], `fold_entry[${i}]`); if (f.bit !== i || !isStr(f.award_key) || !isInt(f.actor_id, 0, 5) || !isInt(f.xp) || !isStr(f.label)) throw new Error(`fold_entry[${i}]`); });
  return ruleMaturity;
}

function assertState(st) {
  assertKeys(st, STATE_KEYS, 'state');
  if (!isInt(st.scenario_id, 0, 1) || !PHASES.has(st.phase) || !isOptActor(st.claimant) || !isOptActor(st.collaborator) ||
      !isInt(st.collab_order, 0, 2) || !isOptActor(st.verifier) || !isInt(st.pool_xp) || !isU32Arr6(st.xp) ||
      !isInt(st.award_keys_mask, 0, 7) || typeof st.card_synced !== 'boolean' || st.curious_enabled !== false || st.level_status !== 'TBD (future concept)') throw new Error('state schema invalid');
}

let ruleMaturityMap = new Map();
function assertStep(o, { kind = null, invalid = false, nullState = false } = {}) {
  assertKeys(o, STEP_KEYS, 'step');
  if (!isStr(o.reason) || !Array.isArray(o.hints) || o.hints.length === 0 || !o.hints.every(isStr) || !isStr(o.state_key) || typeof o.terminal !== 'boolean' || !Array.isArray(o.satisfied_rules) || !o.satisfied_rules.every((r) => RULE_SET.has(r))) throw new Error('step base invalid');
  if (invalid) {
    if (o.kind !== 'invalid-input' || o.outcome !== 'invalid-input' || o.rule_id !== null || o.rule_maturity !== null || o.satisfied_rules.length !== 0) throw new Error(`expected invalid-input, got ${o.kind}/${o.outcome}`);
    if (nullState) { if (o.state !== null || o.state_key !== 'uninitialized' || o.terminal !== false) throw new Error('expected uninitialized state'); } else { assertState(o.state); }
    return;
  }
  if ((kind && o.kind !== kind) || (o.kind !== 'reset' && o.kind !== 'apply')) throw new Error(`bad kind ${o.kind}`);
  if (o.outcome !== 'accepted' && o.outcome !== 'refused') throw new Error(`bad outcome ${o.outcome}`);
  if (!RULE_SET.has(o.rule_id) || !MATURITIES.has(o.rule_maturity) || ruleMaturityMap.get(o.rule_id) !== o.rule_maturity) throw new Error(`bad rule/maturity ${o.rule_id}`);
  if (o.outcome === 'refused' && o.satisfied_rules.length !== 0) throw new Error('refused satisfied_rules non-empty');
  if (o.outcome === 'accepted' && o.rule_maturity === 'future_concept') throw new Error(`future_concept accepted: ${o.rule_id}`);
  assertState(o.state);
}

function assertFold(o, { invalid = false, mask }) {
  assertKeys(o, FOLD_KEYS, 'fold');
  if (o.mask !== mask || !isInt(o.selected_count, 0, 6) || !isInt(o.unique_keys, 0, 6) || !isInt(o.duplicate_keys_skipped, 0, 6) || o.unique_keys + o.duplicate_keys_skipped !== o.selected_count || !isU32Arr6(o.xp) || !isU32Arr6(o.distinct_quests) || o.curious_enabled !== false || o.level_status !== 'TBD (future concept)' || !isStr(o.reason)) throw new Error(`fold schema invalid ${mask}`);
  if (invalid) { if (o.kind !== 'invalid-input' || o.outcome !== 'invalid-input' || o.rule_id !== null || o.rule_maturity !== null || o.selected_count !== 0) throw new Error(`bad invalid fold ${mask}`); return; }
  if (o.kind !== 'fold' || o.outcome !== 'accepted' || o.rule_id !== 'R-CARD-VIEW' || o.rule_maturity !== 'working_now') throw new Error(`bad fold ${mask}`);
}

const t0 = Date.now();
let totalCalls = 0;
const bump = () => {
  if (++totalCalls > MAX_CALLS) throw new Error(`T11b bound exceeded: total_calls=${totalCalls}`);
  if (Date.now() - t0 > MAX_MS) throw new Error(`T11b bound exceeded: elapsed_ms>${MAX_MS}`);
};

const fresh = await makeEngine();
bump(); const cat = fresh.catalog(); ruleMaturityMap = assertCatalog(cat);
// Negative regression: assertCatalog must reject non-string/empty citations (including one-element array coercion)
for (const badCitation of [['rust/guild-engine/src/rules.rs (232f24d, 2026-11-29)'], '']) {
  const badCat = { ...cat, rules: cat.rules.map((r, i) => (i === 0 ? { ...r, citation: badCitation } : r)) };
  let err = null;
  try { assertCatalog(badCat); } catch (e) { err = e; }
  if (!(err instanceof Error) || err.message !== 'rule[0]') throw new Error('regression fail: assertCatalog accepted invalid citation');
}
const [actorCount, actionCount] = [cat.actors.length, cat.actions.length];

// Pre-reset boundary checks + T11 smoke (every call strictly asserted)
bump(); assertStep(fresh.apply(0, 0), { invalid: true, nullState: true });
for (const s of [2, 99, 0xffffffff]) { bump(); assertStep(fresh.reset(s), { invalid: true, nullState: true }); }
bump(); const s0 = fresh.reset(0); assertStep(s0, { kind: 'reset' }); if (s0.outcome !== 'accepted') throw new Error('T11 reset fail');
bump(); const s1 = fresh.apply(0, 0); assertStep(s1, { kind: 'apply' }); if (s1.outcome !== 'accepted' || s1.rule_id !== 'R-CLAIM-FIRST') throw new Error('T11 claim fail');
bump(); const s2 = fresh.apply(0, 1); assertStep(s2, { kind: 'apply' }); if (s2.outcome !== 'accepted' || s2.rule_id !== 'R-STATE') throw new Error('T11 start_work fail');
bump(); const s3 = fresh.apply(0, 3); assertStep(s3, { kind: 'apply' }); if (s3.outcome !== 'accepted' || s3.rule_id !== 'R-SCOPE') throw new Error('T11 submit fail');
bump(); const excl = fresh.apply(0, 5); assertStep(excl, { kind: 'apply' });
if (excl.outcome !== 'refused' || excl.rule_id !== 'R-VERIFY-EXCL' || excl.state_key !== s3.state_key) throw new Error('T11 R-VERIFY-EXCL fail');

// Post-init invalid-input boundary table + all 64 valid fold masks
for (const s of [2, 99, 0xffffffff]) { bump(); const invR = fresh.reset(s); assertStep(invR, { invalid: true }); if (invR.state_key !== s3.state_key) throw new Error('invalid reset mutated key'); }
bump(); const rBase = fresh.reset(0); assertStep(rBase, { kind: 'reset' });
for (const [a, act] of [[actorCount,0],[0xffffffff,0],[0,actionCount],[0,0xffffffff],[99,99]]) { bump(); const invA = fresh.apply(a, act); assertStep(invA, { invalid: true }); if (invA.state_key !== rBase.state_key) throw new Error('invalid apply mutated key'); }
for (const m of [64, 65, 128, 0xffffffff]) { bump(); assertFold(fresh.fold(m), { invalid: true, mask: m }); }
for (let m = 0; m < 64; m++) {
  bump(); const f = fresh.fold(m); assertFold(f, { invalid: false, mask: m });
  if (f.selected_count !== m.toString(2).replaceAll('0', '').length) throw new Error(`fold selected_count ${m}`);
  if (f.duplicate_keys_skipped !== ((m & 0b100001) === 0b100001 ? 1 : 0)) throw new Error(`fold dup mismatch ${m}`);
}

// T11b bounded BFS over both scenarios
const eng = await makeEngine();
const rulesSeen = new Set(), statesVisited = {}, terminalFlags = {}, maxDepthSeen = {};
for (const scenarioId of [0, 1]) {
  bump(); const init = eng.reset(scenarioId); assertStep(init, { kind: 'reset' }); if (init.outcome !== 'accepted') throw new Error(`reset fail s=${scenarioId}`);
  rulesSeen.add(init.rule_id);
  const seen = new Set([init.state_key]), queue = [{ key: init.state_key, path: [] }];
  let terminal = init.terminal, maxDepth = 0;
  while (queue.length > 0) {
    const { key, path } = queue.shift();
    if (path.length > maxDepth) maxDepth = path.length;
    for (let actor = 0; actor < actorCount; actor++) {
      for (let action = 0; action < actionCount; action++) {
        bump(); const rr = eng.reset(scenarioId); assertStep(rr, { kind: 'reset' }); if (rr.outcome !== 'accepted') throw new Error(`replay reset s=${scenarioId}`);
        let curKey = rr.state_key;
        for (const [pa, pact] of path) { bump(); const rs = eng.apply(pa, pact); assertStep(rs, { kind: 'apply' }); if (rs.outcome !== 'accepted') throw new Error(`replay step s=${scenarioId}`); curKey = rs.state_key; }
        if (curKey !== key) throw new Error(`replay key mismatch s=${scenarioId}`);
        bump(); const res = eng.apply(actor, action); assertStep(res, { kind: 'apply' });
        rulesSeen.add(res.rule_id);
        if (res.outcome === 'refused') {
          if (res.state_key !== key) throw new Error(`refusal mutated key at s=${scenarioId}`);
        } else {
          if (res.terminal) terminal = true;
          if (!seen.has(res.state_key)) {
            if (path.length >= DEPTH_CAP) throw new Error(`depth cap ${DEPTH_CAP} exceeded at s=${scenarioId}`);
            seen.add(res.state_key);
            if (seen.size > MAX_STATES) throw new Error(`state cap ${MAX_STATES} exceeded at s=${scenarioId}`);
            queue.push({ key: res.state_key, path: [...path, [actor, action]] });
          }
        }
      }
    }
  }
  if (!terminal) throw new Error(`scenario ${scenarioId} did not reach terminal state`);
  statesVisited[scenarioId] = seen.size; terminalFlags[scenarioId] = terminal; maxDepthSeen[scenarioId] = maxDepth;
}

const missing = RULES.filter((r) => !rulesSeen.has(r));
if (missing.length > 0) throw new Error(`missing Rule IDs: ${missing.join(', ')}`);
console.log(JSON.stringify({
  imports: imports.length, pair_count: actorCount * actionCount, states_visited: statesVisited,
  max_depth: maxDepthSeen, total_calls: totalCalls, fold_masks_checked: 64,
  rule_ids_covered: `${rulesSeen.size}/16`, elapsed_ms: Date.now() - t0, terminal_flags: terminalFlags,
}));
