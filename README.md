# Claude Code Compass

> The ESLint of Claude Code workflows — a CLI tool, schema, and community registry that operationalizes best practices for using Claude Code effectively.

---

## The Problem

Most developers treat Claude Code like glorified autocomplete. The real power is in **outcome specification**, **architectural context** (CLAUDE.md), **session hygiene**, and **knowing when to abandon**. This knowledge exists — but it's fragmented, inaccessible, and not integrated into any developer's actual workflow.

Compass fixes that.

---

## What It Does

```
$ compass init
```

Answer 15 questions. Get a production-grade `CLAUDE.md` tailored to your stack, team size, and SRE concerns. No AI API key required. No network calls.

```
$ compass validate-claudemd
```

Validates your `CLAUDE.md` for required sections and scans for accidentally committed secrets (AWS keys, GCP credentials, JWT tokens, connection strings).

---

## Quick Start

```bash
npm install -g claude-code-compass   # coming soon — not yet published
compass init
compass validate-claudemd
```

Or run from source:

```bash
git clone https://github.com/suryadeevi-dev/claude-code-compass
cd claude-code-compass
npm install
npm run build
node dist/cli/index.js init
```

---

## Core Promise

**Local-first. No data leaves your machine without explicit opt-in.**

- `compass init` and `compass validate-claudemd` make zero network calls
- `.compass/session.json` is always added to `.gitignore` automatically
- Secrets scanner runs before any file is written
- Telemetry is disabled by default — opt-in only

---

## Architecture: 10 Modules

```
PRE-SESSION
├── M1 — CLAUDE.md Architect        compass init  ← available now
├── M2 — Session Pre-Flight         compass preflight  (Phase 2)
└── M7 — Task Decomposition         compass decompose  (Phase 2)

MID-SESSION
├── M3 — Context Health Monitor     compass context  (Phase 2)
└── M8 — Abandon Signal Detector    compass check  (Phase 2)

POST-SESSION
└── M5 — Session Retrospective      compass retro  (Phase 2)

INFRASTRUCTURE
├── M4 — Writer/Reviewer Launcher   compass pair  (Phase 3)
├── M9 — Hooks Library              registry/hooks/  (Phase 1)
└── M6 — CLAUDE.md Diff & Sync     compass sync  (Phase 3)

ADOPTION
└── M10 — Onboarding Path          docs/onboarding/  (Phase 1)
```

---

## Session State Schema

Every module reads from and writes to `.compass/session.json` — a versioned, Zod-validated contract. The schema tracks:

| Section | Purpose |
|---|---|
| `intent` | Outcome statement + done conditions (vague outcomes rejected at write time) |
| `context` | Context window fill % and compaction history |
| `git` | Files modified/created/deleted this session |
| `abandon_signal` | Verdict: continue / correct / abandon |
| `retrospective` | What worked, what didn't, CLAUDE.md improvements needed |
| `metrics` | Session health score, tool calls, corrections |

Full reference: [SESSION_STATE_SCHEMA.md](SESSION_STATE_SCHEMA.md)

---

## Community Registry

```
registry/
├── templates/     # CLAUDE.md templates by language and domain
│   ├── python/
│   ├── javascript/
│   ├── go/
│   ├── infrastructure/
│   └── ...
└── hooks/         # Claude Code PostToolUse validators and triggers
    ├── validators/
    ├── triggers/
    ├── git/
    └── tests/
```

25 language/domain templates and 18 founding hooks are planned for Phase 1 launch. See [CONTRIBUTING.md](CONTRIBUTING.md) to add yours.

---

## Comparable Projects

| Project | What we borrowed |
|---|---|
| **ESLint** | Pluggable standard with community plugin ecosystem |
| **Husky** | Git hooks made accessible — our hooks library does this for Claude Code |
| **Commitizen** | Behavioral standard enforced by tooling |
| **Prettier** | Strong opinions; AI is an optional accelerant on top |

---

## Status

| Phase | Scope | Status |
|---|---|---|
| **Phase 1** | compass init, preflight, retro, hooks runner, onboarding docs | In progress |
| **Phase 2** | Task decomposition, abandon signal detector, context monitor | Planned |
| **Phase 3** | Writer/Reviewer launcher, CLAUDE.md team sync, VS Code extension | Future |

**Current sprint:** Week 2 — `compass init` + `compass validate-claudemd` prototype complete.

---

## Security

Security model: [SECURITY_MODEL.md](SECURITY_MODEL.md)  
Vulnerability disclosure: [SECURITY.md](SECURITY.md)

The security model classifies all data into four tiers. Tier 1 data (secrets, file paths, session intent) never leaves the machine under any configuration.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the quality bar, dependency pinning rules, and how to submit templates and hooks.

See [GOVERNANCE.md](GOVERNANCE.md) for the RFC process and decision-making.

---

## License

MIT
