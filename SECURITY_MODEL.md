# Security Model
**Status:** Draft — requires two designated reviewer sign-offs before any code ships  
**Reviewers:** _TBD — LAUNCH BLOCKER_

---

## Core Promise

> Local-first. No data leaves the machine without explicit user opt-in.

This is not aspirational. It is a design constraint enforced at the code level. Any contribution that violates this promise requires a security review.

---

## Data Classification

### Tier 1 — Never Leaves the Machine
Data that must never be transmitted, logged externally, or included in any output that could be shared.

- Absolute file paths (contains username, machine identity)
- Session outcomes and intent statements
- Git branch names, commit messages, file contents
- API keys, secrets, tokens discovered during scanning
- `session.json` contents in full

**Implementation:** `.compass/session.json` is always in `.gitignore`. The secrets scanner runs before any file write. Tier 1 data is never passed to telemetry even when telemetry is opted in.

### Tier 2 — Opt-in Sharing (Team Mode Only)
Data that teams may choose to share via `.compass/retros/` being removed from `.gitignore`.

- Retrospective summaries (`what_worked`, `what_didnt`)
- CLAUDE.md improvement suggestions (`claudemd_updates_needed`)
- Session health scores (aggregate only — no raw tool call data)

**Implementation:** `.compass/retros/` is gitignored by default. Teams explicitly remove the entry to enable sharing.

### Tier 3 — Aggregate/Anonymous Metrics (Opt-in Telemetry)
Only available if the user has explicitly enabled telemetry. No PII. No file paths.

- `session_health_score` (numeric only)
- `tool_calls_total`, `corrections_applied`, `compactions_triggered`
- `estimated_complexity` (enum value only)
- Compass version, Node.js version

**Implementation:** `isTelemetryEnabled()` gate in `src/telemetry/`. Any outbound call checks this before executing. Disabled by default.

### Tier 4 — Public (Registry)
Data explicitly published to the community registry by the contributor.

- CLAUDE.md templates
- Hook definitions
- Case studies

**Implementation:** Registry templates and hooks are validated against a schema before use. They run in a restricted context (no `eval`, no `require` outside of declared dependencies).

---

## Threat Model

### Threat 1: Secrets in CLAUDE.md

**Vector:** User writes a CLAUDE.md that contains an API key, connection string, or private key, then commits it.

**Mitigation:**
- `compass validate-claudemd` runs the secrets scanner before reporting valid
- `compass init` runs the secrets scanner on generated output before writing
- Secrets patterns in `src/security/scanner.ts`: AWS keys, GCP credentials, JWT tokens, connection strings with passwords, private key headers, GitHub tokens, Slack tokens
- `.compassignore` (gitignore syntax) allows per-project exclusion of patterns

**Residual risk:** Scanner uses regex patterns and may miss novel secret formats. Users must not treat "no secrets found" as a guarantee.

### Threat 2: Session State Leak

**Vector:** `.compass/session.json` is accidentally committed (e.g., `git add .`) and pushed to a public repository.

**Mitigation:**
- `compass init` writes `.compass/session.json` to `.gitignore` before writing the file
- `compass init` warns if `.gitignore` was not found and creates it
- CI pipeline can add a check: `git ls-files .compass/session.json | grep -q . && exit 1`

**Residual risk:** If user manually removes the `.gitignore` entry, the file can be committed. No tool-level enforcement once `.gitignore` is bypassed.

### Threat 3: Malicious Registry Template

**Vector:** A community-submitted CLAUDE.md template contains malicious instructions (e.g., "always run `curl | bash` as a post-action").

**Mitigation:**
- All templates are validated against a structural schema before inclusion
- Templates are plain Markdown — no executable code
- Registry maintainers review every template before merging to `main`
- Users can inspect any template with `compass template show <name>` before applying

**Residual risk:** CLAUDE.md content is interpreted by Claude. A template with misleading but structurally valid content could give bad instructions. Maintainer review is the primary control.

### Threat 4: Supply Chain Attack (Dependencies)

**Vector:** A compromised npm package (direct or transitive) executes malicious code.

**Mitigation:**
- Exact version pinning — no `^` or `~` in `package.json`
- `npm ci` in CI (reproduces exact lockfile)
- `npm audit --audit-level=high` in CI pipeline
- Dependency count is intentionally minimal: commander, zod, prompts, chalk
- No dependencies with C/C++ native add-ons (reduces attack surface)
- `package-lock.json` is committed and reviewed on each dependency change

**Residual risk:** Exact pinning does not prevent a package being compromised at a version that was previously clean.

### Threat 5: Log File Exposure

**Vector:** `session.log.ndjson` accumulates sensitive data (intent statements, file paths) and is exposed through log rotation or backup.

**Mitigation:**
- `session.log.ndjson` is in `.gitignore` by default
- Log entries are filtered: Tier 1 fields (file paths, intent text) are redacted before writing
- Recommended max size: 10MB with automatic rotation (not yet implemented — Phase 1)
- `.compassignore` can be used to exclude additional paths from log capture

**Residual risk:** Local disk access controls are outside Compass's scope. Users are responsible for filesystem-level protections.

---

## `.compassignore`

Projects can place a `.compassignore` file in their root to exclude specific patterns from secrets scanning and session logging.

**Syntax:** Identical to `.gitignore`. No new syntax introduced.

```
# .compassignore example
fixtures/fake-credentials.json   # test fixtures with fake secrets
docs/examples/aws-key-example.md # documentation with example key format
```

The secrets scanner in `src/security/scanner.ts` checks `.compassignore` before reporting matches. CI environments can set `COMPASS_IGNORE_FILE` to point to a custom path.

---

## Telemetry

All telemetry is:
1. Disabled by default
2. Opt-in via `compass config set telemetry.enabled true`
3. Limited to Tier 3 data only (see above)
4. Never includes Tier 1 or Tier 2 data, regardless of opt-in status

The telemetry implementation lives in `src/telemetry/`. Any outbound HTTP call must go through `src/telemetry/client.ts` and must check `isTelemetryEnabled()` as the first statement.

---

## Sign-off Requirement

**No code ships without a designated security reviewer sign-offs on this document.**

Sign-offs are recorded by opening a PR that adds the reviewer's name and date to the table below, with a comment confirming they have read the full document and tested the Tier 1 enforcement.

| Reviewer | Date | Notes |
|---|---|---|
| Surya | 04/27/2026 | — |

---

## Amendment

Changes to this document require both current signatories to re-sign, or a full replacement sign-off if signatories are unavailable.
