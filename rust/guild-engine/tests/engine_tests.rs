use std::collections::{HashMap, HashSet, VecDeque};
use std::path::Path;

use guild_engine::engine::{Engine, EngineState, Outcome, Phase};
use guild_engine::json::{serialize_catalog, serialize_fold, serialize_step};
use guild_engine::rules::{ACTIONS, ACTORS, FOLD_ENTRIES, Maturity, RULES, RuleId, SCENARIOS};

#[derive(Copy, Clone, Debug, Eq, PartialEq, Hash)]
struct FullSemantic(u8, Phase, Option<u8>, Option<u8>, u8, Option<u8>, u32, [u32; 6], u8, bool);

impl From<EngineState> for FullSemantic {
    fn from(s: EngineState) -> Self {
        Self(s.scenario_id, s.phase, s.claimant, s.collaborator, s.collab_order, s.verifier, s.pool_xp, s.xp, s.award_keys_mask, s.card_synced)
    }
}

fn check_clean(s: &str, ctx: &str) {
    assert!(!s.is_empty(), "empty string in {ctx}");
    for b in s.bytes() {
        assert!(b >= 0x20 && b != 0x7F && b != b'"' && b != b'\\', "disallowed byte {b:#x} in {ctx}: {s}");
    }
}

fn sig(base: &Engine) -> Vec<(Outcome, Option<RuleId>, Vec<&'static str>, String)> {
    (0..ACTORS.len() as u32).flat_map(|a| (0..ACTIONS.len() as u32).map(move |act| (a, act)))
        .map(|(a, act)| { let r = base.clone().apply(a, act); (r.outcome, r.rule_id, r.hints, r.state_key) })
        .collect()
}

#[test]
fn t1_t2c_table_metadata_citations_and_clean_strings() {
    assert_eq!(RULES.len(), 16);
    for r in &RULES {
        for s in [r.code, r.title, r.maturity.code(), r.maturity.label(), r.citation, r.summary] { check_clean(s, r.code); }
        assert!(
            r.citation == "rust/guild-engine/src/rules.rs (232f24d, 2026-11-29)"
                && !r.citation.contains("4791ad2")
                && !r.citation.contains('@')
        );
    }
    for s in &SCENARIOS { for t in [s.code, s.title, s.machine, s.summary] { check_clean(t, "scenario"); } }
    for a in &ACTORS { for t in [a.name, a.role, a.label] { check_clean(t, "actor"); } }
    for a in &ACTIONS { for t in [a.code, a.label] { check_clean(t, "action"); } }
    for f in &FOLD_ENTRIES { for t in [f.award_key, f.label] { check_clean(t, "fold"); } }
    assert!(serialize_catalog().starts_with("{\"kind\":\"catalog\""));
}

#[test]
fn t2_invalid_inputs_and_all_64_fold_masks() {
    let mut eng = Engine::new();
    let pre = eng.apply(0, 0);
    assert_eq!((pre.outcome, pre.kind, pre.state_key.as_str()), (Outcome::InvalidInput, "invalid-input", "uninitialized"));
    for bad_s in [2u32, 99, u32::MAX] { assert_eq!(eng.reset(bad_s).outcome, Outcome::InvalidInput); }
    eng.reset(0);
    for (a, act) in [(6, 0), (u32::MAX, 0), (0, 16), (0, u32::MAX), (99, 99)] {
        assert_eq!(eng.apply(a, act).outcome, Outcome::InvalidInput);
    }
    for mask in 0u32..=63 {
        let f = Engine::fold(mask);
        assert_eq!((f.outcome, f.rule_id, f.selected_count), (Outcome::Accepted, Some(RuleId::RCardView), mask.count_ones()));
        let exp_dupes = u32::from((mask & 0b100001) == 0b100001);
        assert_eq!((f.duplicate_keys_skipped, f.unique_keys + f.duplicate_keys_skipped), (exp_dupes, f.selected_count));
    }
    for bad_m in [64u32, 65, 128, u32::MAX] { assert_eq!(Engine::fold(bad_m).outcome, Outcome::InvalidInput); }
}

#[test]
fn t2_all_16_rules_accepted_refused_no_future_concept_in_play_and_state_key_completeness() {
    let (mut acc_rules, mut ref_rules, mut primary) = (HashSet::new(), HashSet::new(), HashSet::new());

    // Independent BFS over FullSemantic (NEVER deduplicating by candidate state_key)
    for scenario_id in 0..SCENARIOS.len() as u32 {
        let mut init = Engine::new();
        init.reset(scenario_id);
        let mut seen_sem: HashSet<FullSemantic> = HashSet::from([FullSemantic::from(init.state.unwrap())]);
        let mut key_to_sem: HashMap<String, (FullSemantic, Engine)> = HashMap::new();
        let mut queue: VecDeque<(Engine, usize)> = VecDeque::from([(init, 0)]);
        let mut terminal_found = false;

        while let Some((cur, depth)) = queue.pop_front() {
            assert!(depth < 12, "scenario {scenario_id} hit depth {depth}");
            let cur_st = cur.state.unwrap();
            let (cur_sem, cur_key) = (FullSemantic::from(cur_st), cur.state_key());
            if cur_st.is_terminal() { terminal_found = true; }
            if let Some((prev_sem, prev_eng)) = key_to_sem.get(&cur_key) {
                assert_eq!(*prev_sem, cur_sem);
                assert_eq!(sig(prev_eng), sig(&cur));
            } else {
                key_to_sem.insert(cur_key.clone(), (cur_sem, cur.clone()));
            }
            for actor in 0..ACTORS.len() as u32 {
                for action in 0..ACTIONS.len() as u32 {
                    let mut next = cur.clone();
                    let res = next.apply(actor, action);
                    check_clean(res.reason, "step.reason");
                    for h in &res.hints { check_clean(h, "step.hint"); }
                    let rid = res.rule_id.expect("valid apply must have rule_id");
                    primary.insert(rid);
                    match res.outcome {
                        Outcome::Accepted => {
                            assert_ne!(rid.meta().maturity, Maturity::FutureConcept, "Future-concept {} accepted", rid.meta().code);
                            acc_rules.insert(rid);
                            for sr in &res.satisfied_rules { acc_rules.insert(*sr); }
                            if seen_sem.insert(FullSemantic::from(next.state.unwrap())) { queue.push_back((next, depth + 1)); }
                        }
                        Outcome::Refused => {
                            ref_rules.insert(rid);
                            assert_eq!(next.state_key(), cur_key);
                            assert_eq!(FullSemantic::from(next.state.unwrap()), cur_sem);
                        }
                        Outcome::InvalidInput => panic!("valid pair returned invalid-input"),
                    }
                }
            }
        }
        assert!(terminal_found && seen_sem.len() <= 500);
    }
    for r in &RULES {
        assert!(primary.contains(&r.id), "{} not observed as primary rule_id", r.code);
        assert!(acc_rules.contains(&r.id), "{} missing accepted vector", r.code);
        assert!(ref_rules.contains(&r.id), "{} missing refused vector", r.code);
    }
}

#[test]
fn state_key_completeness_targeted_field_omission_and_presentation_invariance() {
    let naive = |s: &EngineState| format!("s{}:p{}:c{:?}:k{:?}:v{:?}", s.scenario_id, s.phase as u8, s.claimant, s.collaborator, s.verifier);
    let eng = |st: EngineState| Engine { state: Some(st), step_seq: 0, last_reason: "fixture" };

    let mut base = EngineState::for_scenario(1);
    base.phase = Phase::Merged; base.claimant = Some(0); base.collaborator = Some(2); base.verifier = Some(1); base.collab_order = 1;

    // 1. collab_order (history/order), 2. pool_xp, 3. per-participant xp
    let mut order2 = base; order2.collab_order = 2;
    let mut pool_diff = base; pool_diff.pool_xp = 90;
    let mut xp_diff = base; xp_diff.xp[0] = 50;
    for alt in [order2, pool_diff, xp_diff] {
        assert_eq!(naive(&base), naive(&alt));
        assert_ne!(base.state_key(), alt.state_key());
        assert_ne!(eng(base).apply(3, 9).state_key, eng(alt).apply(3, 9).state_key);
    }

    // 4. award_keys_mask & 5. card_synced
    let mut ak_a = base; ak_a.phase = Phase::Paid; ak_a.pool_xp = 0; ak_a.award_keys_mask = 0b011;
    let mut ak_b = ak_a; ak_b.award_keys_mask = 0b111;
    assert_eq!(naive(&ak_a), naive(&ak_b));
    assert_ne!(ak_a.state_key(), ak_b.state_key());
    assert_ne!(eng(ak_a).apply(3, 10).outcome, eng(ak_b).apply(3, 10).outcome);

    let mut cs_b = ak_b; cs_b.card_synced = true;
    assert_eq!(naive(&ak_b), naive(&cs_b));
    assert_ne!(ak_b.state_key(), cs_b.state_key());
    assert_ne!(eng(ak_b).apply(0, 11).outcome, eng(cs_b).apply(0, 11).outcome);

    // 6. Presentation-only fields (step_seq, last_reason) are proven behaviorally inert
    let pres_a = Engine { state: Some(base), step_seq: 1, last_reason: "alpha" };
    let pres_b = Engine { state: Some(base), step_seq: 999, last_reason: "omega" };
    assert_eq!(pres_a.state_key(), pres_b.state_key());
    assert_eq!(sig(&pres_a), sig(&pres_b));
}

#[test]
fn t6_recorded_json_matches_native_byte_for_byte() {
    let run_seq = |scenario: u32, pairs: &[(u32, u32)]| -> String {
        let mut e = Engine::new();
        let mut steps = vec![serialize_step(&e.reset(scenario))];
        for &(a, act) in pairs { steps.push(serialize_step(&e.apply(a, act))); }
        format!("{{\"scenario_id\":{scenario},\"steps\":[{}]}}", steps.join(","))
    };
    let solo = run_seq(0, &[(0,0),(0,1),(0,4),(0,3),(0,5),(1,5),(4,7),(4,8),(0,9),(3,9),(3,9),(3,10),(0,12),(0,14),(0,15),(0,11)]);
    let collab = run_seq(1, &[(0,0),(2,2),(5,2),(0,1),(0,3),(1,6),(4,7),(0,1),(0,3),(1,5),(4,7),(4,8),(2,13),(3,9),(3,10),(0,11)]);
    let folds: Vec<String> = [0u32, 0b000011, 0b011111, 0b111111].iter().map(|&m| serialize_fold(&Engine::fold(m))).collect();
    let expected = format!("{{\"catalog\":{},\"runs\":[{solo},{collab}],\"folds\":[{}]}}\n", serialize_catalog(), folds.join(","));
    let on_disk = std::fs::read_to_string(Path::new(env!("CARGO_MANIFEST_DIR")).join("recorded.json")).expect("read recorded.json");
    assert_eq!(on_disk, expected, "recorded.json differs from native Rust output");
}
