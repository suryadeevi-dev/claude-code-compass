# Claude Code Compass — Design Sprint Summary
**Sprint:** Week 1 (Days 1–5)  
**Status:** Complete  
**Artifacts Produced:** 3  
**Last Updated:** April 2026

---

## What This Sprint Produced

| Artifact | File | Status | Purpose |
|---|---|---|---|
| Session State Schema | `SESSION_STATE_SCHEMA.md` | Draft — open questions remain | API contract between all modules |
| Security Model | `SECURITY_MODEL.md` | Draft — needs 2-person review | Launch blocker — no code ships without this |
| Pre-Launch Content Plan | `PRELAUNCH_CONTENT_PLAN.md` | Draft — author assignments needed | Content workstream, runs parallel to engineering |

---

## What the Sprint Resolved

### 1. The module integration problem is solved
Before this sprint, each module was a standalone tool with no connection to others. The session state schema gives every module a shared read/write contract. The feedback loop between modules now exists by design, not as an afterthought.

### 2. The security launch blocker is documented
The security model makes the core promise explicit and enforceable: local-first, no default network calls, Tier 1 data never leaves the machine. Threat mitigations are specific and testable — not aspirational. Two sign-offs required before code ships.

### 3. The cold start problem has a concrete plan
"Pre-seed the registry" is no longer a vague intention. It is 25 specific templates, 18 specific hooks, 5 specific case studies, an 8-week timeline, a quality checklist, and a governance model. The content workstream can start the day the schema is finalized.

---

## Open Questions Remaining

These were surfaced during the sprint and need decisions before engineering begins:

| # | Question | Blocking? | Decision Needed By |
|---|---|---|---|
| 1 | Should `session_health_score` formula be public? | No | Before metrics module build |
| 2 | Max size of `session.log.ndjson` before rotation? | No | Before Phase 1 ship |
| 3 | Should `abandon_signal.symptoms_reported` be free text or enum? | No | Before Module 8 build |
| 4 | Does `pair.paired_session_id` require same machine? | No | Before Module 4 build |
| 5 | Who are the two security model reviewers? | **Yes** | Before any code ships |
| 6 | Who takes content workstream lead? | **Yes** | Before Week 3 |
| 7 | What is the team sharing endpoint design? | No | Before Phase 3 |

---

## What to Build First — Final Recommendation

Based on the sprint findings, the Phase 1 build order is:

```
Week 1–2 (Sprint):  Schema + Security Model + Content Plan [DONE]
Week 3:             CLAUDE.md schema validator (used in M1 and content QA)
Week 4–5:           compass init (M1) + compass preflight (M2)
Week 6:             compass retro (M5) — the learning flywheel
Week 7:             compass validate-claudemd (security: secrets scan)
Week 8:             Hooks runner + founding 18 hooks (M9)
Week 8 (parallel):  Content workstream ships 25 templates
Launch:             CLI + registry + onboarding docs all ready simultaneously
```

The CLI must be useful without an API key on Day 1. If `compass init` + `compass preflight` + `compass retro` work with no network calls and produce output that is immediately better than what a developer had before — the project has a reason to exist.

---

## Recommended Repository Structure

```
claude-code-compass/
├── .compass/                    # Project's own compass config (dogfood it)
├── src/
│   ├── cli/                     # compass CLI entry points
│   ├── modules/
│   │   ├── m1-claudemd/         # CLAUDE.md Architect
│   │   ├── m2-preflight/        # Session Pre-Flight
│   │   ├── m3-context/          # Context Health Monitor
│   │   ├── m4-writer-reviewer/  # Writer/Reviewer Launcher
│   │   ├── m5-retro/            # Session Retrospective
│   │   ├── m7-decomposition/    # Task Decomposition Advisor
│   │   └── m8-abandon/          # Abandon Signal Detector
│   ├── schema/                  # Session state schema + validators
│   ├── security/                # Secrets scanner, .compassignore parser
│   ├── sync/                    # Registry sync (opt-in, no default calls)
│   └── telemetry/               # Opt-in telemetry (disabled by default)
├── registry/
│   ├── templates/               # Community CLAUDE.md templates
│   │   ├── python/
│   │   ├── javascript/
│   │   ├── go/
│   │   ├── java/
│   │   ├── infrastructure/
│   │   └── domains/
│   └── hooks/                   # Community hooks
│       ├── validators/
│       ├── triggers/
│       ├── git/
│       └── tests/
├── docs/
│   ├── onboarding/              # 5-day onboarding sequence
│   ├── case-studies/            # 5 retrospective case studies
│   └── security/                # Security model (public version)
├── CLAUDE.md                    # Project's own CLAUDE.md (dogfood it)
├── SECURITY.md                  # Disclosure policy + PGP key
├── GOVERNANCE.md                # Decision-making process
├── CONTRIBUTING.md              # Contributor guide + quality bar
└── SESSION_STATE_SCHEMA.md      # This sprint artifact (becomes src/schema/README.md)
```

---

## Next Sprint (Week 2)

**Goal:** Governance doc + engineering setup  
**Artifacts:**
1. `GOVERNANCE.md` — decision-making process, maintainer rotation, deprecation policy
2. `CONTRIBUTING.md` — contributor guide with quality bar and review process
3. Repo scaffolding — directory structure, CI pipeline, lockfile, dependency pinning
4. `compass init` first working prototype — schema-only, no AI layer

**Definition of Done for Week 2:** A developer can clone the repo, run `compass init`, answer questions, and receive a CLAUDE.md that passes `compass validate-claudemd`. No network calls required.
