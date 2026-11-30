import recordedUrl from '../../../rust/guild-engine/recorded.json?url'
import wasmUrl from '../../../rust/guild-engine/guild_engine.wasm?url'

export type MaturityCode = 'working_now' | 'specified_not_implemented' | 'future_concept'
export interface RuleInfo { id: string; title: string; maturity: MaturityCode; maturity_label: string; citation: string; summary: string }
export interface Catalog {
  kind: 'catalog'; engine_version: string
  scenarios: { id: number; code: string; title: string; machine: string; collab_allowed: boolean; pool_xp: number; verifier_xp: number; summary: string }[]
  actors: { id: number; name: string; role: string; label: string }[]
  actions: { id: number; code: string; label: string }[]
  rules: RuleInfo[]
  fold_entries: { bit: number; award_key: string; actor_id: number; xp: number; label: string }[]
}
export interface StepState {
  scenario_id: number; phase: string; claimant: number | null; collaborator: number | null; collab_order: number
  verifier: number | null; pool_xp: number; xp: number[]; award_keys_mask: number; card_synced: boolean; curious_enabled: boolean; level_status: string
}
export interface StepResponse {
  kind: string; outcome: 'accepted' | 'refused' | 'invalid-input'; rule_id: string | null; rule_maturity: MaturityCode | null
  satisfied_rules: string[]; reason: string; hints: string[]; state_key: string; terminal: boolean; state: StepState | null
}
export interface FoldResponse {
  kind: string; outcome: 'accepted' | 'refused' | 'invalid-input'; rule_id: string | null; rule_maturity: MaturityCode | null
  mask: number; selected_count: number; unique_keys: number; duplicate_keys_skipped: number; xp: number[]; distinct_quests: number[]
  curious_enabled: boolean; level_status: string; reason: string
}
export interface RecordedBundle { catalog: Catalog; runs: { scenario_id: number; steps: StepResponse[] }[]; folds: FoldResponse[] }
export interface LiveEngine { catalog: Catalog; reset: (id: number) => StepResponse; apply: (a: number, act: number) => StepResponse; fold: (m: number) => FoldResponse }

export const FALLBACK_NOTICE = 'Interactive engine unavailable; showing a recorded run produced by the same Rust engine at build time.'

let recordedCache: RecordedBundle | null = null
let recordedInFlight: Promise<RecordedBundle> | null = null

function checkCatalog(v: unknown): Catalog {
  const c = v as Partial<Catalog>
  if (!c || c.kind !== 'catalog' || !Array.isArray(c.scenarios) || c.scenarios.length !== 2 || !Array.isArray(c.actors) || c.actors.length !== 6 || !Array.isArray(c.actions) || c.actions.length !== 16 || !Array.isArray(c.rules) || c.rules.length !== 16 || !Array.isArray(c.fold_entries) || c.fold_entries.length !== 6) {
    throw new Error('Malformed catalog JSON')
  }
  return c as Catalog
}
function checkStep(v: unknown): StepResponse {
  const s = v as Partial<StepResponse>
  if (!s || (s.outcome !== 'accepted' && s.outcome !== 'refused' && s.outcome !== 'invalid-input') || typeof s.reason !== 'string' || typeof s.state_key !== 'string' || !Array.isArray(s.hints) || !Array.isArray(s.satisfied_rules) || typeof s.terminal !== 'boolean') {
    throw new Error('Malformed step JSON')
  }
  return s as StepResponse
}
function checkFold(v: unknown): FoldResponse {
  const f = v as Partial<FoldResponse>
  if (!f || (f.outcome !== 'accepted' && f.outcome !== 'refused' && f.outcome !== 'invalid-input') || !Array.isArray(f.xp) || f.xp.length !== 6 || !Array.isArray(f.distinct_quests) || typeof f.reason !== 'string' || f.curious_enabled !== false) {
    throw new Error('Malformed fold JSON')
  }
  return f as FoldResponse
}
function checkRecordedBundle(v: unknown): RecordedBundle {
  const b = v as Partial<RecordedBundle>
  if (!b || typeof b !== 'object' || !Array.isArray(b.runs) || b.runs.length === 0 || !Array.isArray(b.folds) || b.folds.length === 0) {
    throw new Error('Malformed recorded bundle JSON')
  }
  const catalog = checkCatalog(b.catalog)
  const runs = b.runs.map((run) => {
    if (!run || typeof run !== 'object' || typeof run.scenario_id !== 'number' || !Array.isArray(run.steps) || run.steps.length === 0) {
      throw new Error('Malformed recorded run JSON')
    }
    return { scenario_id: run.scenario_id, steps: run.steps.map(checkStep) }
  })
  const folds = b.folds.map(checkFold)
  return { catalog, runs, folds }
}

export async function loadRecordedBundle(timeoutMs = 5000): Promise<RecordedBundle> {
  if (recordedCache) return recordedCache
  if (recordedInFlight) return recordedInFlight
  const ctrl = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = globalThis.setTimeout(() => {
      ctrl.abort()
      reject(new Error(`Recorded fallback fetch timed out after ${timeoutMs}ms`))
    }, timeoutMs)
  })
  const fetchPromise = (async (): Promise<RecordedBundle> => {
    const res = await fetch(recordedUrl, { signal: ctrl.signal })
    if (!res.ok) throw new Error(`Recorded fallback fetch failed (${res.status})`)
    const raw: unknown = await res.json()
    const bundle = checkRecordedBundle(raw)
    if (!ctrl.signal.aborted) recordedCache = bundle
    return bundle
  })()
  fetchPromise.catch(() => {})
  const pending = (async (): Promise<RecordedBundle> => {
    try {
      return await Promise.race([fetchPromise, timeoutPromise])
    } finally {
      if (timer !== undefined) globalThis.clearTimeout(timer)
      recordedInFlight = null
    }
  })()
  recordedInFlight = pending
  return pending
}

export async function loadWasmEngine(timeoutMs = 5000): Promise<LiveEngine> {
  if (typeof WebAssembly !== 'object' || typeof WebAssembly.instantiate !== 'function') throw new Error('WebAssembly unavailable')
  const ctrl = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = globalThis.setTimeout(() => {
      ctrl.abort()
      reject(new Error(`Wasm init timed out after ${timeoutMs}ms`))
    }, timeoutMs)
  })
  const initPromise = (async (): Promise<LiveEngine> => {
    const res = await fetch(wasmUrl, { signal: ctrl.signal })
    if (!res.ok) throw new Error(`Wasm fetch failed (${res.status})`)
    const bytes = await res.arrayBuffer()
    const { instance } = await WebAssembly.instantiate(bytes, {})
    const ex = instance.exports as Record<string, unknown>
    const mem = ex.memory as WebAssembly.Memory | undefined
    const geReset = ex.ge_reset as ((s: number) => number) | undefined
    const geApply = ex.ge_apply as ((a: number, act: number) => number) | undefined
    const geFold = ex.ge_fold as ((m: number) => number) | undefined
    const geCatalog = ex.ge_catalog as (() => number) | undefined
    const geOutPtr = ex.ge_out_ptr as (() => number) | undefined
    const geOutLen = ex.ge_out_len as (() => number) | undefined
    if (!mem || !geReset || !geApply || !geFold || !geCatalog || !geOutPtr || !geOutLen) throw new Error('Wasm exports incomplete')
    const dec = new TextDecoder()
    const read = (len: number): unknown => {
      if (len !== geOutLen()) throw new Error('Output length mismatch')
      return JSON.parse(dec.decode(new Uint8Array(mem.buffer, geOutPtr(), len)))
    }
    const catalog = checkCatalog(read(geCatalog()))
    return {
      catalog,
      reset: (s) => checkStep(read(geReset(s))),
      apply: (a, act) => checkStep(read(geApply(a, act))),
      fold: (m) => checkFold(read(geFold(m))),
    }
  })()
  initPromise.catch(() => {})
  try {
    return await Promise.race([initPromise, timeoutPromise])
  } finally {
    if (timer !== undefined) globalThis.clearTimeout(timer)
  }
}
