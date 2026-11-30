use crate::rules::{ACTIONS, ACTORS, FOLD_ENTRIES, RuleId, SCENARIOS};

#[derive(Copy, Clone, Debug, Eq, PartialEq, Hash)]
#[repr(u8)]
pub enum Phase { Open = 0, Claimed = 1, InProgress = 2, Submitted = 3, VerifiedFail = 4, VerifiedPass = 5, Accepted = 6, Merged = 7, Paid = 8 }

impl Phase {
    pub const fn code(self) -> &'static str {
        match self {
            Self::Open => "open", Self::Claimed => "claimed", Self::InProgress => "in_progress",
            Self::Submitted => "submitted", Self::VerifiedFail => "verified_fail", Self::VerifiedPass => "verified_pass",
            Self::Accepted => "accepted", Self::Merged => "merged", Self::Paid => "paid",
        }
    }
}

#[derive(Copy, Clone, Debug, Eq, PartialEq, Hash)]
pub enum Outcome { Accepted, Refused, InvalidInput }

/// Complete semantic state; every field is encoded injectively in `state_key()`.
/// Presentation-only fields (`step_seq`, `last_reason`) live on `Engine`, never here.
#[derive(Copy, Clone, Debug, Eq, PartialEq, Hash)]
pub struct EngineState {
    pub scenario_id: u8, pub phase: Phase, pub claimant: Option<u8>, pub collaborator: Option<u8>,
    pub collab_order: u8, pub verifier: Option<u8>, pub pool_xp: u32, pub xp: [u32; 6],
    pub award_keys_mask: u8, pub card_synced: bool,
}

impl EngineState {
    pub fn for_scenario(scenario_id: u8) -> Self {
        Self {
            scenario_id, phase: Phase::Open, claimant: None, collaborator: None, collab_order: 0,
            verifier: None, pool_xp: SCENARIOS[scenario_id as usize].pool_xp, xp: [0; 6],
            award_keys_mask: 0, card_synced: false,
        }
    }
    pub fn is_terminal(&self) -> bool { self.phase == Phase::Paid && (self.award_keys_mask & 0b100) != 0 && self.card_synced }
    pub fn state_key(&self) -> String {
        let opt = |v: Option<u8>| v.map_or_else(|| "-".to_string(), |n| n.to_string());
        format!(
            "s{}:p{}:c{}:k{}:o{}:v{}:px{}:xp{},{},{},{},{},{}:ak{}:cs{}",
            self.scenario_id, self.phase as u8, opt(self.claimant), opt(self.collaborator),
            self.collab_order, opt(self.verifier), self.pool_xp,
            self.xp[0], self.xp[1], self.xp[2], self.xp[3], self.xp[4], self.xp[5],
            self.award_keys_mask, u8::from(self.card_synced)
        )
    }
    pub fn hints(&self) -> Vec<&'static str> {
        let collab = SCENARIOS[self.scenario_id as usize].collab_allowed;
        vec![match self.phase {
            Phase::Open => "Mina can claim the open sample bounty.",
            Phase::Claimed if collab && self.collaborator.is_none() => "Mina can start work, or Rowan can join collab early for an 80/40 split.",
            Phase::Claimed => "Mina can start work on the claimed bounty.",
            Phase::InProgress if collab && self.collaborator.is_none() => "Mina can submit in-scope work, or Rowan can join collab for an 84/36 split.",
            Phase::InProgress => "Mina can submit in-scope work.",
            Phase::Submitted => "Independent verifier Kestrel can post PASS or FAIL.",
            Phase::VerifiedFail => "Mina can restart work to address the failed verification.",
            Phase::VerifiedPass => "Steward or Sable can accept the passing verdict.",
            Phase::Accepted => "Human Steward can execute the final merge gate.",
            Phase::Merged => "Sable or Steward can post the ledger reward entry.",
            Phase::Paid if (self.award_keys_mask & 0b100) == 0 => "Sable or Steward can post Kestrel's distinct verifier quest credit.",
            Phase::Paid if !self.card_synced => "Any actor can derive the updated party card projection from the ledger.",
            Phase::Paid => "Terminal post-award state reached; reset to explore another path.",
        }]
    }
}

#[derive(Clone, Debug)]
pub struct StepResult {
    pub kind: &'static str, pub outcome: Outcome, pub rule_id: Option<RuleId>, pub satisfied_rules: Vec<RuleId>,
    pub reason: &'static str, pub hints: Vec<&'static str>, pub state_key: String, pub terminal: bool, pub state: Option<EngineState>,
}

#[derive(Clone, Debug)]
pub struct FoldResult {
    pub kind: &'static str, pub outcome: Outcome, pub rule_id: Option<RuleId>, pub mask: u32,
    pub selected_count: u32, pub unique_keys: u32, pub duplicate_keys_skipped: u32,
    pub xp: [u32; 6], pub distinct_quests: [u32; 6], pub reason: &'static str,
}

#[derive(Clone, Debug)]
pub struct Engine {
    pub state: Option<EngineState>,
    pub step_seq: u32,
    pub last_reason: &'static str,
}

impl Default for Engine { fn default() -> Self { Self::new() } }

fn refu(r: RuleId, msg: &'static str) -> (Outcome, RuleId, Vec<RuleId>, &'static str) { (Outcome::Refused, r, vec![], msg) }
fn acc(r: RuleId, sat: &[RuleId], msg: &'static str) -> (Outcome, RuleId, Vec<RuleId>, &'static str) { (Outcome::Accepted, r, sat.to_vec(), msg) }

impl Engine {
    pub const fn new() -> Self { Self { state: None, step_seq: 0, last_reason: "Engine uninitialized." } }
    pub fn state_key(&self) -> String { self.state.map_or_else(|| "uninitialized".to_string(), |s| s.state_key()) }

    pub fn reset(&mut self, scenario_id: u32) -> StepResult {
        if (scenario_id as usize) >= SCENARIOS.len() { return self.invalid("Scenario id out of range; expected 0 or 1."); }
        let st = EngineState::for_scenario(scenario_id as u8);
        self.state = Some(st);
        self.step_seq = 0;
        self.last_reason = "Scenario reset to open bounty state.";
        StepResult {
            kind: "reset", outcome: Outcome::Accepted, rule_id: Some(RuleId::RState), satisfied_rules: vec![RuleId::RState],
            reason: self.last_reason, hints: st.hints(), state_key: st.state_key(), terminal: st.is_terminal(), state: Some(st),
        }
    }

    pub fn apply(&mut self, actor_id: u32, action_id: u32) -> StepResult {
        if self.state.is_none() { return self.invalid("Engine not initialized; call reset before apply."); }
        if (actor_id as usize) >= ACTORS.len() || (action_id as usize) >= ACTIONS.len() {
            return self.invalid("Actor or action id out of range.");
        }
        let mut st = self.state.unwrap();
        let actor = actor_id as u8;
        let sc = &SCENARIOS[st.scenario_id as usize];
        self.step_seq = self.step_seq.saturating_add(1);

        let (outcome, rule, sat, reason) = match action_id {
            0 if st.phase != Phase::Open => refu(RuleId::RClaimFirst, "Bounty is already claimed or past open state."),
            0 if actor != 0 => refu(RuleId::RClaimFirst, "Only primary builder Mina may claim this sample bounty."),
            0 => { st.phase = Phase::Claimed; st.claimant = Some(actor); acc(RuleId::RClaimFirst, &[RuleId::RClaimFirst, RuleId::RState], "Mina claimed the open bounty.") }
            1 if st.phase == Phase::Open => refu(RuleId::RClaimFirst, "Must claim the bounty before starting work."),
            1 if st.phase != Phase::Claimed && st.phase != Phase::VerifiedFail => refu(RuleId::RState, "Work can only start from claimed or failed-verification state."),
            1 if st.claimant != Some(actor) => refu(RuleId::RClaimFirst, "Only the active claimant may start work."),
            1 => { st.phase = Phase::InProgress; st.verifier = None; acc(RuleId::RState, &[RuleId::RState], "Claimant started in-progress work.") }
            2 if !sc.collab_allowed => refu(RuleId::RCollabCap, "Solo scenario cap is 1 builder and 0 collaborators."),
            2 if st.phase != Phase::Claimed && st.phase != Phase::InProgress => refu(RuleId::RCollabOrder, "Collaborators must join after claim and before submission."),
            2 if st.claimant == Some(actor) => refu(RuleId::RCollabPreserve, "Primary claimant cannot re-join as collaborator."),
            2 if st.collaborator.is_some() || actor != 2 => refu(RuleId::RCollabCap, "Collaboration cap reached or actor is not an eligible collaborator."),
            2 => {
                st.collaborator = Some(actor);
                st.collab_order = if st.phase == Phase::Claimed { 1 } else { 2 };
                acc(RuleId::RCollabOrder, &[RuleId::RCollabOrder, RuleId::RCollabCap, RuleId::RCollabPreserve], "Rowan joined collaboration within slot and pool cap.")
            }
            3 if st.phase == Phase::Open => refu(RuleId::RClaimFirst, "Cannot submit before claiming the bounty."),
            3 if st.phase != Phase::InProgress => refu(RuleId::RState, "Work must be in progress before submission."),
            3 if st.claimant != Some(actor) => refu(RuleId::RClaimFirst, "Only the active claimant may submit work."),
            3 => { st.phase = Phase::Submitted; acc(RuleId::RScope, &[RuleId::RScope, RuleId::RState, RuleId::RTraitCurious], "In-scope work submitted with Curious trait disabled.") }
            4 => refu(RuleId::RScope, "Changes outside declared allowed paths are refused."),
            5 | 6 if st.phase != Phase::Submitted => refu(RuleId::RState, "Verification requires a submitted bounty."),
            5 | 6 if st.claimant == Some(actor) || st.collaborator == Some(actor) => refu(RuleId::RVerifyExcl, "Builder or collaborator cannot verify their own bounty."),
            5 | 6 if actor != 1 => refu(RuleId::RVerifyExcl, "Only independent verifier Kestrel may post a verdict."),
            5 => { st.phase = Phase::VerifiedPass; st.verifier = Some(actor); acc(RuleId::RVerifyExcl, &[RuleId::RVerifyExcl, RuleId::RState], "Independent verifier Kestrel recorded PASS.") }
            6 => { st.phase = Phase::VerifiedFail; st.verifier = Some(actor); acc(RuleId::RVerifyExcl, &[RuleId::RVerifyExcl, RuleId::RState], "Independent verifier Kestrel recorded FAIL; rework required.") }
            7 if st.phase == Phase::Submitted || st.phase == Phase::VerifiedFail => refu(RuleId::RVerdictAccept, "Acceptance requires an independent PASS verification verdict."),
            7 if st.phase != Phase::VerifiedPass => refu(RuleId::RState, "Bounty is not awaiting verdict acceptance."),
            7 if actor != 3 && actor != 4 => refu(RuleId::RVerdictAccept, "Only Bounty Master Sable or human Steward may accept a verdict."),
            7 => { st.phase = Phase::Accepted; acc(RuleId::RVerdictAccept, &[RuleId::RVerdictAccept, RuleId::RState], "Passing verdict accepted.") }
            8 if actor != 4 => refu(RuleId::RMergeGate, "Only the human Steward may execute the merge gate."),
            8 if st.phase == Phase::Merged || st.phase == Phase::Paid => refu(RuleId::RState, "Bounty has already cleared the merge gate."),
            8 if st.phase != Phase::Accepted => refu(RuleId::RMergeGate, "Merge gate requires an accepted PASS verdict first."),
            8 => { st.phase = Phase::Merged; acc(RuleId::RMergeGate, &[RuleId::RMergeGate, RuleId::RState], "Human Steward approved and merged the change.") }
            9 if actor != 3 && actor != 4 => refu(RuleId::RLedgerIssuer, "Only authorized issuers Sable or Steward may post ledger rewards."),
            9 if (st.award_keys_mask & 0b001) != 0 => refu(RuleId::RLedgerDupkey, "Duplicate primary reward key refused by append-only ledger."),
            9 if st.phase != Phase::Merged => refu(RuleId::RPayAfterAccept, "Ledger reward requires accepted and merged state first."),
            9 => {
                let c = st.claimant.unwrap_or(0) as usize;
                st.phase = Phase::Paid;
                if let Some(k) = st.collaborator {
                    let c_xp = if st.collab_order == 1 { st.pool_xp / 3 } else { (st.pool_xp * 3) / 10 };
                    st.xp[c] += st.pool_xp - c_xp; st.xp[k as usize] += c_xp; st.pool_xp = 0; st.award_keys_mask |= 0b011;
                    acc(RuleId::RCollabPreserve, &[RuleId::RCollabPreserve, RuleId::RCollabCap, RuleId::RPayAfterAccept, RuleId::RLedgerIssuer, RuleId::RLedgerDupkey, RuleId::RLevelTbd], "Collab reward split posted preserving primary claimant credit and flat XP.")
                } else {
                    st.xp[c] += st.pool_xp; st.pool_xp = 0; st.award_keys_mask |= 0b001;
                    acc(RuleId::RPayAfterAccept, &[RuleId::RPayAfterAccept, RuleId::RLedgerIssuer, RuleId::RLedgerDupkey, RuleId::RLevelTbd], "Solo ledger reward posted as flat XP with no level unlocks.")
                }
            }
            10 if actor != 3 && actor != 4 => refu(RuleId::RLedgerIssuer, "Only authorized issuers Sable or Steward may post verifier credit."),
            10 if (st.award_keys_mask & 0b100) != 0 => refu(RuleId::RDistinctQuest, "Distinct verification quest credit was already awarded for this bounty."),
            10 if st.phase != Phase::Paid => refu(RuleId::RPayAfterAccept, "Post primary reward after merge before verifier quest credit."),
            10 => {
                st.xp[st.verifier.unwrap_or(1) as usize] += sc.verifier_xp;
                st.award_keys_mask |= 0b100;
                acc(RuleId::RDistinctQuest, &[RuleId::RDistinctQuest, RuleId::RLedgerIssuer, RuleId::RLedgerDupkey, RuleId::RLevelTbd], "Distinct verification quest credit posted to independent verifier.")
            }
            11 if st.phase != Phase::Paid || (st.award_keys_mask & 0b100) == 0 => refu(RuleId::RState, "Complete ledger payouts before deriving the final party card view."),
            11 if st.card_synced => refu(RuleId::RCardView, "Derived party card projection is already synchronized with ledger."),
            11 => { st.card_synced = true; acc(RuleId::RCardView, &[RuleId::RCardView, RuleId::RLevelTbd], "Derived party card projection refreshed strictly from ledger.") }
            12 => refu(RuleId::RCardView, "Direct edits to party cards are refused; cards derive from ledger."),
            13 => refu(RuleId::RCollabPreserve, "Overwriting primary claimant credit is refused by collab policy."),
            14 => refu(RuleId::RTraitCurious, "Curious trait is disabled; bonus activation refused."),
            _ => refu(RuleId::RLevelTbd, "Class, level, and skill-grid unlocks are future concepts, never live unlocks."),
        };

        if outcome == Outcome::Accepted { self.state = Some(st); }
        let cur = self.state.unwrap();
        self.last_reason = reason;
        StepResult {
            kind: "apply", outcome, rule_id: Some(rule), satisfied_rules: sat, reason,
            hints: cur.hints(), state_key: cur.state_key(), terminal: cur.is_terminal(), state: Some(cur),
        }
    }

    pub fn fold(mask: u32) -> FoldResult {
        if mask > 63 {
            return FoldResult {
                kind: "invalid-input", outcome: Outcome::InvalidInput, rule_id: None, mask,
                selected_count: 0, unique_keys: 0, duplicate_keys_skipped: 0, xp: [0; 6], distinct_quests: [0; 6],
                reason: "Fold mask out of range; expected 0..=63.",
            };
        }
        let (mut seen_keys, mut seen_quests, mut selected, mut dupes, mut xp, mut quests) = (Vec::new(), Vec::new(), 0u32, 0u32, [0u32; 6], [0u32; 6]);
        for e in &FOLD_ENTRIES {
            if (mask & (1u32 << e.bit)) != 0 {
                selected += 1;
                if seen_keys.contains(&e.award_key) { dupes += 1; continue; }
                seen_keys.push(e.award_key);
                xp[e.actor_id as usize] += e.xp;
                if !seen_quests.contains(&(e.actor_id, e.quest_id)) {
                    seen_quests.push((e.actor_id, e.quest_id));
                    quests[e.actor_id as usize] += 1;
                }
            }
        }
        FoldResult {
            kind: "fold", outcome: Outcome::Accepted, rule_id: Some(RuleId::RCardView), mask,
            selected_count: selected, unique_keys: seen_keys.len() as u32, duplicate_keys_skipped: dupes,
            xp, distinct_quests: quests, reason: "Derived party card folded from selected append-only ledger entries.",
        }
    }

    fn invalid(&mut self, reason: &'static str) -> StepResult {
        self.last_reason = reason;
        let hints = self.state.map_or_else(|| vec!["Call reset(0) or reset(1) before applying actions."], |s| s.hints());
        StepResult {
            kind: "invalid-input", outcome: Outcome::InvalidInput, rule_id: None, satisfied_rules: vec![], reason, hints,
            state_key: self.state_key(), terminal: self.state.is_some_and(|s| s.is_terminal()), state: self.state,
        }
    }
}
