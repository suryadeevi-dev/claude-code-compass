# Contributing

Thank you for contributing to Claude Code Compass.

---

## Before You Start

1. Read the [security model](SECURITY_MODEL.md) — especially Tier 1/2 data rules
2. Read [GOVERNANCE.md](GOVERNANCE.md) to understand what needs an RFC
3. For anything non-trivial, open an issue first to avoid wasted effort

---

## What We're Looking For

The highest-value contributions in Phase 1:

| Area | What's Needed |
|---|---|
| Registry templates | Language-specific CLAUDE.md templates (see `registry/templates/`) |
| Registry hooks | Validators and triggers for Claude Code hooks (see `registry/hooks/`) |
| Bug reports | Reproducible issues with `compass init` or `compass validate-claudemd` |
| Schema feedback | Edge cases in the session state schema |
| Documentation | Onboarding docs, case studies |

We are **not** accepting:
- VS Code extension work (Phase 3)
- Server-side or network-dependent features (Phase 1 is local-first, no exceptions)
- New telemetry fields without RFC
- AI-dependent features that require an API key on the happy path

---

## Quality Bar

Every PR must meet this bar before merge:

### Code
- `npm run typecheck` passes with zero errors
- `npm run test` passes
- No `any` types unless in a migration shim with a `// TODO(migration):` comment
- No external HTTP calls in any code path that doesn't check the user's telemetry opt-in flag
- Secrets scanner must not flag your changes (`compass validate-claudemd` if relevant)

### Dependency pinning
All dependencies must use exact versions — no `^` or `~` in `package.json`. Run `npm install --save-exact` when adding packages.

### Security
- New code touching `src/security/` requires a comment from one of the two security reviewers
- No new data being written to `.compass/` without documenting it in `SESSION_STATE_SCHEMA.md`
- Any new file that could contain secrets must be covered by `.compassignore` logic

### Commits
Follow [Conventional Commits](https://www.conventionalcommits.org/):
```
feat(m1): add Python questionnaire variant
fix(validate): handle CLAUDE.md with BOM correctly
docs(onboarding): add Day 2 context window guide
chore(deps): pin zod to 3.23.8
```

---

## Local Setup

```bash
git clone https://github.com/suryadeevi-dev/claude-code-compass
cd claude-code-compass
npm install
npm run build
node dist/cli/index.js --version
```

For active development:
```bash
npm run dev -- init       # runs ts-node directly, skips build step
npm run typecheck         # run this before every commit
```

---

## Submitting a Pull Request

1. Fork the repo and create a branch: `git checkout -b feat/my-thing`
2. Make your changes
3. Run `npm run typecheck && npm run test`
4. Commit using Conventional Commits format
5. Open a PR against `main`
6. Fill in the PR template completely — missing sections delay review

### PR title format
```
feat(scope): short description
```

Scope is the module or area: `m1`, `m2`, `schema`, `security`, `registry`, `docs`, `ci`, `deps`.

---

## Registry Contributions

### Adding a CLAUDE.md template

Templates live in `registry/templates/<language>/`. Each template is a single `.md` file.

Required sections in every template:
- `## Project Context` — what kind of project this is
- `## Architecture` — language, framework, repo type
- `## What Claude Must Not Do` — at least 2 entries specific to this stack
- `## Session Hygiene` — kept as-is from the base template

Quality checklist:
- [ ] Template generates a CLAUDE.md that passes `compass validate-claudemd`
- [ ] No hardcoded secrets or real credentials
- [ ] No placeholder text (`<YOUR_THING>` is OK; lorem ipsum is not)
- [ ] Tested by actually using it with `compass init`

### Adding a hook

Hooks live in `registry/hooks/<category>/`. Each hook is a single `.js` file (CommonJS).

A hook must:
- Export a default function matching the `CompassHook` interface in `src/schema/hook.ts`
- Handle its own errors without throwing to the caller
- Complete in under 500ms
- Include a `manifest.json` sibling file with: name, description, trigger, author, version

---

## Review Process

1. Maintainer reviews within 7 business days
2. Security-touching PRs need security reviewer comment
3. RFC-required changes will be flagged immediately — open the RFC first
4. At most one round of revision requested before maintainer merges or closes with explanation

---

## Questions

Open a GitHub Issue tagged `question`. Don't email maintainers directly.
