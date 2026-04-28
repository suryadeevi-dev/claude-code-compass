# CLAUDE.md — claude-code-compass

## Project Context

CLI tool and community registry that operationalizes Claude Code best practices. TypeScript/Node.js monorepo. Published to npm as `claude-code-compass`. This project dogfoods its own tool — always run `compass preflight` before starting a session on this codebase.

Phase 1 scope: M1 (compass init), M2 (compass preflight), M5 (compass retro), M9 (hooks runner). All features must work with zero network calls and zero API keys.

## Architecture

- **Language:** TypeScript (strict mode, CommonJS output)
- **Runtime:** Node.js ≥ 18
- **CLI framework:** Commander.js 12.x
- **Schema validation:** Zod 3.x
- **Interactive prompts:** prompts 2.x (CJS — do not switch to ESM inquirer)
- **Build:** `tsc` only — no bundler
- **Repo type:** Single package (not monorepo yet)

### Key paths

| Path | Purpose |
|---|---|
| `src/cli/` | CLI entry points and command definitions |
| `src/modules/m1-claudemd/` | CLAUDE.md questionnaire + generator |
| `src/modules/m2-preflight/` | Session pre-flight (scaffolded) |
| `src/modules/m3-context/` | Context management (scaffolded) |
| `src/modules/m4-writer-reviewer/` | Writer/reviewer loop (scaffolded) |
| `src/modules/m5-retro/` | Session retrospective (scaffolded) |
| `src/modules/m7-decomposition/` | Task decomposition (scaffolded) |
| `src/modules/m8-abandon/` | Abandon signal detection (scaffolded) |
| `src/schema/` | Zod schemas — session.ts is the API contract |
| `src/security/` | Secrets scanner, .compassignore parser |
| `registry/` | Community templates + hooks (static, no network) |

## Development Conventions

- Exact version pinning only. Never use `^` or `~` in package.json
- `npm run typecheck` must pass before any commit
- No `any` types. Use `unknown` + type guards
- Errors go to stderr. Structured data goes to stdout
- All user-facing messages use `chalk` via `src/utils/logger.ts`
- The `session.json` schema is the contract — don't write to `.compass/` without going through the Zod validator in `src/schema/session.ts`

## Security Constraints

This is load-bearing. Read before touching any I/O code:

- **Tier 1 data** (secrets, paths with usernames, API keys) must never leave the machine
- `.compass/session.json` must never be committed — `compass init` enforces this by creating `.compass/.gitignore` (protects `session.json`, logs, retros) and an empty `.compass/DO_NOT_COMMIT` marker so the folder stays visible as untracked rather than silently hidden
- Before writing any file: run it through the secrets scanner in `src/security/scanner.ts`
- `.compassignore` uses `.gitignore` syntax — do not invent new syntax
- Telemetry is disabled by default. The opt-in flag is `compass.telemetry.enabled` in config. Check it before any outbound call

## What Claude Must Not Do

- Do not add `^` or `~` to any dependency version — ever
- Do not make network calls in any code path that isn't behind `isTelemetryEnabled()` guard
- Do not write to `.compass/session.json` without validating the full schema first
- Do not add new dependencies without checking if existing ones (chalk, zod, prompts, commander) already cover the use case
- Do not use `process.exit()` directly — use the `exitWithError()` helper so the hook system can intercept cleanly

## Session Hygiene

Before any session on this codebase:
1. Run `compass preflight` (once implemented) or manually answer: what is the exact outcome? what files will change?
2. State done conditions upfront — "done when `npm run typecheck` passes and `compass init` produces a CLAUDE.md with all 7 required sections"
3. Keep sessions single-module — don't interleave M1 and M5 work in one session
4. Run `compass retro` (or manual equivalent) after any session that touches `src/schema/`

## Current Phase

Week 2 of design sprint. `compass init` and `compass validate-claudemd` are functional. Recent completions: select + Other questionnaire UX (Q3/Q5/Q6/Q14/Q15), inner `.compass/.gitignore` protection replacing root `.gitignore` patching. Next: M2 preflight and M5 retro implementation. Schema is the contract — changes to `src/schema/session.ts` require an RFC.
