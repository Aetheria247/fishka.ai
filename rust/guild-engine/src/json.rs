use std::fmt::Write;
use crate::engine::{EngineState, FoldResult, Outcome, StepResult};
use crate::rules::{ACTIONS, ACTORS, FOLD_ENTRIES, RULES, SCENARIOS};

fn esc(s: &str) -> String {
    let mut o = String::with_capacity(s.len() + 2);
    o.push('"');
    for ch in s.chars() {
        match ch {
            '"' => o.push_str("\\\""), '\\' => o.push_str("\\\\"),
            '\n' => o.push_str("\\n"), '\r' => o.push_str("\\r"), '\t' => o.push_str("\\t"),
            c if (c as u32) < 0x20 => {}
            c => o.push(c),
        }
    }
    o.push('"');
    o
}

fn opt_u8(v: Option<u8>) -> String { v.map_or_else(|| "null".to_string(), |n| n.to_string()) }
fn arr_u32(v: &[u32]) -> String { format!("[{}]", v.iter().map(u32::to_string).collect::<Vec<_>>().join(",")) }
fn arr_str(v: &[&str]) -> String { format!("[{}]", v.iter().map(|s| esc(s)).collect::<Vec<_>>().join(",")) }
fn outcome_str(o: Outcome) -> &'static str {
    match o { Outcome::Accepted => "accepted", Outcome::Refused => "refused", Outcome::InvalidInput => "invalid-input" }
}

fn state_json(st: &EngineState) -> String {
    format!(
        "{{\"scenario_id\":{},\"phase\":{},\"claimant\":{},\"collaborator\":{},\"collab_order\":{},\"verifier\":{},\"pool_xp\":{},\"xp\":{},\"award_keys_mask\":{},\"card_synced\":{},\"curious_enabled\":false,\"level_status\":\"TBD (future concept)\"}}",
        st.scenario_id, esc(st.phase.code()), opt_u8(st.claimant), opt_u8(st.collaborator),
        st.collab_order, opt_u8(st.verifier), st.pool_xp, arr_u32(&st.xp), st.award_keys_mask, st.card_synced
    )
}

pub fn serialize_step(res: &StepResult) -> String {
    let rid = res.rule_id.map_or_else(|| "null".to_string(), |r| esc(r.meta().code));
    let rmat = res.rule_id.map_or_else(|| "null".to_string(), |r| esc(r.meta().maturity.code()));
    let sat: Vec<&str> = res.satisfied_rules.iter().map(|r| r.meta().code).collect();
    let st = res.state.as_ref().map_or_else(|| "null".to_string(), state_json);
    format!(
        "{{\"kind\":{},\"outcome\":{},\"rule_id\":{rid},\"rule_maturity\":{rmat},\"satisfied_rules\":{},\"reason\":{},\"hints\":{},\"state_key\":{},\"terminal\":{},\"state\":{st}}}",
        esc(res.kind), esc(outcome_str(res.outcome)), arr_str(&sat), esc(res.reason), arr_str(&res.hints), esc(&res.state_key), res.terminal
    )
}

pub fn serialize_fold(res: &FoldResult) -> String {
    let rid = res.rule_id.map_or_else(|| "null".to_string(), |r| esc(r.meta().code));
    let rmat = res.rule_id.map_or_else(|| "null".to_string(), |r| esc(r.meta().maturity.code()));
    format!(
        "{{\"kind\":{},\"outcome\":{},\"rule_id\":{rid},\"rule_maturity\":{rmat},\"mask\":{},\"selected_count\":{},\"unique_keys\":{},\"duplicate_keys_skipped\":{},\"xp\":{},\"distinct_quests\":{},\"curious_enabled\":false,\"level_status\":\"TBD (future concept)\",\"reason\":{}}}",
        esc(res.kind), esc(outcome_str(res.outcome)), res.mask, res.selected_count,
        res.unique_keys, res.duplicate_keys_skipped, arr_u32(&res.xp), arr_u32(&res.distinct_quests), esc(res.reason)
    )
}

pub fn serialize_catalog() -> String {
    let mut o = String::from("{\"kind\":\"catalog\",\"engine_version\":\"0.1.0\",\"scenarios\":[");
    for (i, s) in SCENARIOS.iter().enumerate() {
        if i > 0 { o.push(','); }
        let _ = write!(o, "{{\"id\":{},\"code\":{},\"title\":{},\"machine\":{},\"collab_allowed\":{},\"pool_xp\":{},\"verifier_xp\":{},\"summary\":{}}}",
            s.id, esc(s.code), esc(s.title), esc(s.machine), s.collab_allowed, s.pool_xp, s.verifier_xp, esc(s.summary));
    }
    o.push_str("],\"actors\":[");
    for (i, a) in ACTORS.iter().enumerate() {
        if i > 0 { o.push(','); }
        let _ = write!(o, "{{\"id\":{},\"name\":{},\"role\":{},\"label\":{}}}", a.id, esc(a.name), esc(a.role), esc(a.label));
    }
    o.push_str("],\"actions\":[");
    for (i, a) in ACTIONS.iter().enumerate() {
        if i > 0 { o.push(','); }
        let _ = write!(o, "{{\"id\":{},\"code\":{},\"label\":{}}}", a.id, esc(a.code), esc(a.label));
    }
    o.push_str("],\"rules\":[");
    for (i, r) in RULES.iter().enumerate() {
        if i > 0 { o.push(','); }
        let _ = write!(o, "{{\"id\":{},\"title\":{},\"maturity\":{},\"maturity_label\":{},\"citation\":{},\"summary\":{}}}",
            esc(r.code), esc(r.title), esc(r.maturity.code()), esc(r.maturity.label()), esc(r.citation), esc(r.summary));
    }
    o.push_str("],\"fold_entries\":[");
    for (i, f) in FOLD_ENTRIES.iter().enumerate() {
        if i > 0 { o.push(','); }
        let _ = write!(o, "{{\"bit\":{},\"award_key\":{},\"actor_id\":{},\"xp\":{},\"label\":{}}}",
            f.bit, esc(f.award_key), f.actor_id, f.xp, esc(f.label));
    }
    o.push_str("]}");
    o
}
