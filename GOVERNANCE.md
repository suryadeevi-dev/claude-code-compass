# Governance

## Overview

Claude Code Compass is a community-maintained open-source project. This document defines how decisions are made, who maintains the project, and how the project evolves.

---

## Roles

### Maintainer
Maintainers have merge access, cut releases, and are responsible for the long-term direction of the project. Maintainers are expected to:
- Review and merge PRs within 7 business days
- Participate in RFC discussions
- Rotate release duties each cycle

**Current maintainers:** [@suryadeevi-dev]

### Contributor
Anyone who submits a PR, issue, template, or hook. No formal designation required.

### Security Reviewer
Two designated reviewers must sign off on the security model before any code ships. This role is separate from maintainer status and focused exclusively on Tier 1–2 data handling.

**Current security reviewers:** _TBD — blocking launch_

---

## Decision Making

### Minor decisions (most things)
A single maintainer can approve and merge. This includes: bug fixes, documentation improvements, new registry templates, new hooks, and non-breaking refactors.

### Major decisions (require RFC)
Major decisions require a written RFC (Request for Comment) and at least 7 calendar days of open comment before merging. Major decisions include:
- New CLI commands
- Schema changes (session.json format)
- Breaking changes to any public interface
- Changes to the security model
- Changes to telemetry behavior
- Deprecation of any command or field

### RFC Process
1. Open a GitHub Issue titled `[RFC] Your proposal title`
2. Tag it `rfc` and `needs-review`
3. Describe: the problem, your proposed solution, alternatives considered, migration path if breaking
4. Wait 7 days from the first maintainer acknowledging the RFC
5. If consensus is reached (no unresolved objections from maintainers), merge

### Blocking veto
Any maintainer can block a major decision with a written objection. The objection must be resolved before merging — either through revision or explicit withdrawal.

---

## Releases

### Version scheme
Semantic versioning: `MAJOR.MINOR.PATCH`

- **PATCH**: bug fixes, non-breaking behavior corrections, doc updates
- **MINOR**: new commands, new module implementations, new schema fields (additive)
- **MAJOR**: breaking schema changes, removed commands, changed CLI interface

### Release cadence
- Patch: as needed
- Minor: monthly target during active development
- Major: no more than twice per year

### Release checklist
Before any `npm publish`:
1. `npm run typecheck` passes
2. `npm run test` passes
3. Security model signed off (blocking for all releases until cleared)
4. `CHANGELOG.md` updated
5. Git tag matches npm version

---

## Deprecation Policy

### Fields and schema
A deprecated field in `session.json`:
1. Is marked `deprecated` in the Zod schema with a migration comment
2. Continues to parse without error for one **minor** version cycle
3. Emits a deprecation warning via stderr on first read
4. Is removed in the next **major** version

### CLI commands
A deprecated command:
1. Is announced via GitHub Issue tagged `deprecation-notice`
2. Emits a deprecation warning when invoked
3. Is removed no sooner than 60 days from announcement

### Registry templates and hooks
Templates and hooks are community-owned. A maintainer may archive (not delete) a template that is unmaintained, broken, or security-relevant. Archived items remain visible but are excluded from `compass install` by default.

---

## Maintainer Rotation

### Onboarding a new maintainer
Criteria: consistent quality contributions over at least 2 months, familiarity with the security model, vouched for by an existing maintainer.

Process:
1. Existing maintainer nominates via PR to this file
2. One week comment period
3. Added by consensus

### Stepping down
A maintainer who is no longer active should open a PR removing themselves from the maintainer list. If a maintainer is unresponsive for 90+ days, any other maintainer may open that PR on their behalf.

---

## Code of Conduct

This project follows the [Contributor Covenant v2.1](https://www.contributor-covenant.org/version/2/1/code_of_conduct/). Violations can be reported to the maintainers via GitHub.

---

## Amendment

Changes to this document require an RFC following the major decision process above.
