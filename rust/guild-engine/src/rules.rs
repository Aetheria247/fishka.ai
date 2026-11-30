#[derive(Copy, Clone, Debug, Eq, PartialEq, Hash)]
pub enum Maturity { WorkingNow, SpecifiedNotImplemented, FutureConcept }

impl Maturity {
    pub const fn code(self) -> &'static str {
        match self {
            Self::WorkingNow => "working_now",
            Self::SpecifiedNotImplemented => "specified_not_implemented",
            Self::FutureConcept => "future_concept",
        }
    }
    pub const fn label(self) -> &'static str {
        match self {
            Self::WorkingNow => "Working now",
            Self::SpecifiedNotImplemented => "Specified/approved, not implemented",
            Self::FutureConcept => "Future concept",
        }
    }
}

#[derive(Copy, Clone, Debug, Eq, PartialEq, Hash)]
#[repr(u8)]
pub enum RuleId {
    RState = 0, RClaimFirst = 1, RScope = 2, RVerifyExcl = 3,
    RVerdictAccept = 4, RMergeGate = 5, RPayAfterAccept = 6, RLedgerIssuer = 7,
    RLedgerDupkey = 8, RCardView = 9, RDistinctQuest = 10, RCollabOrder = 11,
    RCollabCap = 12, RCollabPreserve = 13, RTraitCurious = 14, RLevelTbd = 15,
}

pub struct RuleMeta {
    pub id: RuleId, pub code: &'static str, pub title: &'static str,
    pub maturity: Maturity, pub citation: &'static str, pub summary: &'static str,
}

const CITE: &str = "rust/guild-engine/src/rules.rs (232f24d, 2026-11-29)";
const fn rm(id: RuleId, code: &'static str, title: &'static str, maturity: Maturity, summary: &'static str) -> RuleMeta {
    RuleMeta { id, code, title, maturity, citation: CITE, summary }
}

pub const RULES: [RuleMeta; 16] = [
    rm(RuleId::RState, "R-STATE", "Lifecycle State Order", Maturity::WorkingNow, "Bounties move strictly along valid lifecycle transitions."),
    rm(RuleId::RClaimFirst, "R-CLAIM-FIRST", "Claim Before Work", Maturity::WorkingNow, "A builder must claim an open bounty before starting or submitting work."),
    rm(RuleId::RScope, "R-SCOPE", "Allowed Path Scope", Maturity::WorkingNow, "Submissions must stay strictly inside declared allowed paths."),
    rm(RuleId::RVerifyExcl, "R-VERIFY-EXCL", "Independent Verification", Maturity::WorkingNow, "Builders and collaborators cannot verify their own bounty."),
    rm(RuleId::RVerdictAccept, "R-VERDICT-ACCEPT", "Pass Verdict Required", Maturity::WorkingNow, "Acceptance requires an independent PASS verification verdict."),
    rm(RuleId::RMergeGate, "R-MERGE-GATE", "Human Merge Gate", Maturity::WorkingNow, "Only the human Steward executes the final merge gate after acceptance."),
    rm(RuleId::RPayAfterAccept, "R-PAY-AFTER-ACCEPT", "Pay After Acceptance", Maturity::WorkingNow, "Ledger rewards post only after acceptance and merge complete."),
    rm(RuleId::RLedgerIssuer, "R-LEDGER-ISSUER", "Authorized Ledger Issuer", Maturity::WorkingNow, "Only authorized issuers may append reward entries to the ledger."),
    rm(RuleId::RLedgerDupkey, "R-LEDGER-DUPKEY", "Idempotent Award Keys", Maturity::WorkingNow, "Duplicate bounty and recipient award keys are refused by the ledger."),
    rm(RuleId::RCardView, "R-CARD-VIEW", "Derived Card Projection", Maturity::WorkingNow, "Party cards derive strictly from the ledger; direct edits are refused."),
    rm(RuleId::RDistinctQuest, "R-DISTINCT-QUEST", "Distinct Quest Credit", Maturity::WorkingNow, "Verification earns distinct quest credit once per completed bounty."),
    rm(RuleId::RCollabOrder, "R-COLLAB-ORDER", "Collaboration Join Order", Maturity::SpecifiedNotImplemented, "Collaborators join after claim and before submission; order sets split."),
    rm(RuleId::RCollabCap, "R-COLLAB-CAP", "Collaboration Pool Cap", Maturity::SpecifiedNotImplemented, "Collaborator slots and pool split cannot exceed the declared cap."),
    rm(RuleId::RCollabPreserve, "R-COLLAB-PRESERVE", "Preserve Primary Credit", Maturity::SpecifiedNotImplemented, "Collaboration preserves primary claimant credit and never overwrites it."),
    rm(RuleId::RTraitCurious, "R-TRAIT-CURIOUS", "Curious Trait Disabled", Maturity::SpecifiedNotImplemented, "Curious bonus trait is disabled; work runs without trait multipliers."),
    rm(RuleId::RLevelTbd, "R-LEVEL-TBD", "Levels and Classes TBD", Maturity::FutureConcept, "Class, level, and skill-grid ideas are future concepts, never live unlocks."),
];

impl RuleId { pub const fn meta(self) -> &'static RuleMeta { &RULES[self as usize] } }

pub struct ScenarioMeta {
    pub id: u8, pub code: &'static str, pub title: &'static str, pub machine: &'static str,
    pub collab_allowed: bool, pub pool_xp: u32, pub verifier_xp: u32, pub summary: &'static str,
}
pub const SCENARIOS: [ScenarioMeta; 2] = [
    ScenarioMeta { id: 0, code: "SAMPLE-101", title: "Solo Governed Run", machine: "Tessi", collab_allowed: false, pool_xp: 100, verifier_xp: 40, summary: "Fictional solo parser bounty built on Tessi with independent review." },
    ScenarioMeta { id: 1, code: "SAMPLE-202", title: "Collaborative Split Run", machine: "Chthonis and Blue", collab_allowed: true, pool_xp: 120, verifier_xp: 40, summary: "Fictional telemetry bridge run across Chthonis and Blue with collab split." },
];

pub struct ActorMeta { pub id: u8, pub name: &'static str, pub role: &'static str, pub label: &'static str }
pub const ACTORS: [ActorMeta; 6] = [
    ActorMeta { id: 0, name: "Mina", role: "builder", label: "Mina (Builder)" },
    ActorMeta { id: 1, name: "Kestrel", role: "verifier", label: "Kestrel (Verifier)" },
    ActorMeta { id: 2, name: "Rowan", role: "collaborator", label: "Rowan (Collaborator)" },
    ActorMeta { id: 3, name: "Sable", role: "bounty_master", label: "Sable (Bounty Master)" },
    ActorMeta { id: 4, name: "Steward", role: "owner", label: "Steward (Human Owner)" },
    ActorMeta { id: 5, name: "Pip", role: "observer", label: "Pip (Observer)" },
];

pub struct ActionMeta { pub id: u8, pub code: &'static str, pub label: &'static str }
pub const ACTIONS: [ActionMeta; 16] = [
    ActionMeta { id: 0, code: "claim", label: "Claim Bounty" },
    ActionMeta { id: 1, code: "start_work", label: "Start Work" },
    ActionMeta { id: 2, code: "join_collab", label: "Join Collab" },
    ActionMeta { id: 3, code: "submit_work", label: "Submit In-Scope" },
    ActionMeta { id: 4, code: "submit_out_of_scope", label: "Submit Out-of-Scope" },
    ActionMeta { id: 5, code: "verify_pass", label: "Verify PASS" },
    ActionMeta { id: 6, code: "verify_fail", label: "Verify FAIL" },
    ActionMeta { id: 7, code: "accept_verdict", label: "Accept Verdict" },
    ActionMeta { id: 8, code: "merge_gate", label: "Human Merge Gate" },
    ActionMeta { id: 9, code: "pay_reward", label: "Post Ledger Reward" },
    ActionMeta { id: 10, code: "pay_verifier_quest", label: "Post Verifier Quest" },
    ActionMeta { id: 11, code: "derive_card_view", label: "Derive Card View" },
    ActionMeta { id: 12, code: "direct_edit_card", label: "Direct Edit Card" },
    ActionMeta { id: 13, code: "overwrite_primary_credit", label: "Overwrite Primary Credit" },
    ActionMeta { id: 14, code: "trigger_curious_trait", label: "Trigger Curious Trait" },
    ActionMeta { id: 15, code: "attempt_level_unlock", label: "Attempt Level Unlock" },
];

pub struct FoldEntry { pub bit: u8, pub award_key: &'static str, pub actor_id: u8, pub xp: u32, pub quest_id: u8, pub label: &'static str }
pub const FOLD_ENTRIES: [FoldEntry; 6] = [
    FoldEntry { bit: 0, award_key: "SAMPLE-001:mina:work", actor_id: 0, xp: 100, quest_id: 1, label: "SAMPLE-001 Builder XP (Mina +100)" },
    FoldEntry { bit: 1, award_key: "SAMPLE-001:kestrel:verify", actor_id: 1, xp: 40, quest_id: 2, label: "SAMPLE-001 Verifier Quest (Kestrel +40)" },
    FoldEntry { bit: 2, award_key: "SAMPLE-002:mina:work", actor_id: 0, xp: 80, quest_id: 3, label: "SAMPLE-002 Primary Split (Mina +80)" },
    FoldEntry { bit: 3, award_key: "SAMPLE-002:rowan:collab", actor_id: 2, xp: 40, quest_id: 3, label: "SAMPLE-002 Collab Split (Rowan +40)" },
    FoldEntry { bit: 4, award_key: "SAMPLE-002:kestrel:verify", actor_id: 1, xp: 40, quest_id: 4, label: "SAMPLE-002 Verifier Quest (Kestrel +40)" },
    FoldEntry { bit: 5, award_key: "SAMPLE-001:mina:work", actor_id: 0, xp: 100, quest_id: 1, label: "SAMPLE-001 Duplicate Key (skipped)" },
];
