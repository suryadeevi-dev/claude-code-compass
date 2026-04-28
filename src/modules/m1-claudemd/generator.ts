import { InitAnswers } from "../../schema/claudemd";

function sreConcernsSentence(concerns: string[]): string {
  if (concerns.length === 0) return "Not specified.";
  const labels: Record<string, string> = {
    latency: "p99 latency",
    reliability: "uptime SLOs",
    cost: "cloud cost",
    security: "security/compliance",
    observability: "observability",
    "data-correctness": "data consistency",
  };
  return concerns.map((c) => labels[c] ?? c).join(", ") + ".";
}

function reviewLine(review: string, teamSize: string): string {
  if (review === "required") return "Required — no self-merge to main.";
  if (review === "optional") return "Encouraged but not enforced.";
  if (teamSize === "solo") return "Solo project — no review required.";
  return "Optional.";
}

function docStyleLine(style: string): string {
  const map: Record<string, string> = {
    inline: "Inline comments and docstrings. Keep them close to the code they describe.",
    external: "External documentation (outside this repo). Avoid redundant inline comments.",
    both: "Inline for non-obvious logic; external for architecture and runbooks.",
    none: "Minimal. Only add comments when the WHY is non-obvious.",
  };
  return map[style] ?? style;
}

function deploymentSection(target: string, concerns: string[]): string {
  if (!target) return "";
  const securityNote = concerns.includes("security")
    ? "\n- Security/compliance is a primary concern — flag any code that touches auth, secrets, or data egress"
    : "";
  const costNote = concerns.includes("cost")
    ? "\n- Cloud cost matters — flag unexpectedly expensive operations (large scans, N+1 queries, unbounded loops)"
    : "";
  return `\n## Deployment\n\n- Target: ${target}${securityNote}${costNote}\n`;
}

function branchingNote(strategy: string): string {
  const map: Record<string, string> = {
    "trunk-based": "Trunk-based — all work lands on main, feature flags for incomplete work.",
    "main-only": "Feature branches off main. PRs required to merge.",
    gitflow: "Gitflow — main, develop, release branches. No direct commits to main or release.",
    other: "See repo documentation for branching rules.",
  };
  return map[strategy] ?? strategy;
}

export function generateClaudeMd(answers: InitAnswers): string {
  const {
    project_name,
    language,
    framework,
    repo_type,
    test_framework,
    linter,
    cicd_platform,
    deployment_target,
    team_size,
    branching_strategy,
    code_review,
    sre_concerns,
    doc_style,
    must_not_do,
    key_constraint,
  } = answers;

  const frameworkLine = framework ? `- Framework: ${framework}` : "";
  const testLine = test_framework ? `- Test framework: ${test_framework}` : "";
  const linterLine = linter ? `- Linter/formatter: ${linter}` : "";
  const cicdLine = cicd_platform ? `- CI/CD: ${cicd_platform}` : "";

  const repoTypeLabels: Record<string, string> = {
    "single-service": "single service / application",
    library: "library / package",
    "cli-tool": "CLI tool",
    monorepo: "monorepo",
  };

  const teamSizeLabel: Record<string, string> = {
    solo: "Solo project",
    "small-team": "Small team (2–8 people)",
    "large-team": "Large team (9+ people)",
  };

  const sreLine = sreConcernsSentence(sre_concerns);
  const deploySection = deploymentSection(deployment_target, sre_concerns);

  return `# CLAUDE.md — ${project_name}

## Project Context

${language} ${repoTypeLabels[repo_type] ?? repo_type}${framework ? " using " + framework : ""}. ${teamSizeLabel[team_size] ?? team_size}.

> **Key constraint:** ${key_constraint}

## Architecture

- Language: ${language}
${frameworkLine ? frameworkLine + "\n" : ""}- Repository type: ${repoTypeLabels[repo_type] ?? repo_type}
${testLine ? testLine + "\n" : ""}${linterLine ? linterLine + "\n" : ""}${cicdLine ? cicdLine + "\n" : ""}
## Development Conventions

- Branching: ${branchingNote(branching_strategy)}
- Code review: ${reviewLine(code_review, team_size)}
- Documentation: ${docStyleLine(doc_style)}
- SRE focus: ${sreLine}
${deploySection}
## Security Constraints

- Never commit secrets, credentials, or API keys — use environment variables or secret managers
- Scan output files for secrets before writing them
- No outbound HTTP in code paths that do not have explicit user opt-in
- Mark any code that handles PII or credentials with a \`// SENSITIVE:\` comment

## What Claude Must Not Do

${must_not_do
    .split(/[.\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .map((s) => `- ${s}`)
    .join("\n")}

## Session Hygiene

Before starting any Claude Code session in this project:

1. State the outcome in one sentence — what does done look like?
2. List your done conditions (what you will check to confirm success)
3. State what is out of scope for this session
4. Run \`compass preflight\` to create a session brief

Keep sessions focused: one module or feature per session. If context gets heavy, run \`compass retro\` and start a new session.

---
*Generated by [claude-code-compass](https://github.com/suryadeevi-dev/claude-code-compass) — validate with \`compass validate-claudemd\`*
`;
}
