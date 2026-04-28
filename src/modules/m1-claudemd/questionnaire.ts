import prompts from "prompts";
import { InitAnswers } from "../../schema/claudemd";
import { log } from "../../utils/logger";

const OTHER = "__other__";

export async function runQuestionnaire(): Promise<InitAnswers> {
  log.header("compass init — CLAUDE.md Architect");
  log.dim("Answer a few questions to generate a production-grade CLAUDE.md.");
  log.dim("No network calls. No API key required.\n");

  const raw = await prompts(
    [
      // Q1
      {
        type: "text",
        name: "project_name",
        message: "Project name",
        initial: process.cwd().split(/[\\/]/).pop() ?? "my-project",
        validate: (v: string) => v.trim().length > 0 || "Required",
      },
      // Q2
      {
        type: "select",
        name: "language",
        message: "Primary language",
        choices: [
          { title: "TypeScript", value: "TypeScript" },
          { title: "JavaScript", value: "JavaScript" },
          { title: "Python", value: "Python" },
          { title: "Go", value: "Go" },
          { title: "Java", value: "Java" },
          { title: "Rust", value: "Rust" },
          { title: "Other", value: "Other" },
        ],
      },
      // Q3 — select common frameworks + Other
      {
        type: "select",
        name: "framework",
        message: "Framework / runtime",
        choices: [
          { title: "React", value: "React" },
          { title: "Next.js", value: "Next.js" },
          { title: "Express", value: "Express" },
          { title: "FastAPI", value: "FastAPI" },
          { title: "Django", value: "Django" },
          { title: "Vue", value: "Vue" },
          { title: "None", value: "" },
          { title: "Other (type your own)", value: OTHER },
        ],
      },
      {
        type: (prev: string) => (prev === OTHER ? "text" : null),
        name: "framework_custom",
        message: "Enter framework / runtime",
        validate: (v: string) => v.trim().length > 0 || "Required",
      },
      // Q4
      {
        type: "select",
        name: "repo_type",
        message: "Repository type",
        choices: [
          { title: "Single service / app", value: "single-service" },
          { title: "Library / package", value: "library" },
          { title: "CLI tool", value: "cli-tool" },
          { title: "Monorepo", value: "monorepo" },
        ],
      },
      // Q5 — select common test frameworks + Other
      {
        type: "select",
        name: "test_framework",
        message: "Test framework",
        choices: [
          { title: "Jest", value: "Jest" },
          { title: "Vitest", value: "Vitest" },
          { title: "pytest", value: "pytest" },
          { title: "go test", value: "go test" },
          { title: "JUnit", value: "JUnit" },
          { title: "Mocha", value: "Mocha" },
          { title: "None", value: "" },
          { title: "Other (type your own)", value: OTHER },
        ],
      },
      {
        type: (prev: string) => (prev === OTHER ? "text" : null),
        name: "test_framework_custom",
        message: "Enter test framework",
        validate: (v: string) => v.trim().length > 0 || "Required",
      },
      // Q6 — select common linters + Other
      {
        type: "select",
        name: "linter",
        message: "Linter / formatter",
        choices: [
          { title: "ESLint + Prettier", value: "ESLint + Prettier" },
          { title: "Biome", value: "Biome" },
          { title: "ruff", value: "ruff" },
          { title: "Black + flake8", value: "Black + flake8" },
          { title: "golangci-lint", value: "golangci-lint" },
          { title: "None", value: "" },
          { title: "Other (type your own)", value: OTHER },
        ],
      },
      {
        type: (prev: string) => (prev === OTHER ? "text" : null),
        name: "linter_custom",
        message: "Enter linter / formatter",
        validate: (v: string) => v.trim().length > 0 || "Required",
      },
      // Q7
      {
        type: "select",
        name: "cicd_platform",
        message: "CI/CD platform",
        choices: [
          { title: "GitHub Actions", value: "GitHub Actions" },
          { title: "GitLab CI", value: "GitLab CI" },
          { title: "Jenkins", value: "Jenkins" },
          { title: "CircleCI", value: "CircleCI" },
          { title: "AWS CodePipeline", value: "AWS CodePipeline" },
          { title: "None yet", value: "" },
          { title: "Other", value: "Other" },
        ],
      },
      // Q8
      {
        type: "select",
        name: "deployment_target",
        message: "Deployment target",
        choices: [
          { title: "AWS (ECS / EKS / Lambda)", value: "AWS" },
          { title: "GCP (Cloud Run / GKE)", value: "GCP" },
          { title: "Azure", value: "Azure" },
          { title: "Kubernetes (self-managed)", value: "Kubernetes" },
          { title: "Docker / local only", value: "Docker" },
          { title: "npm / PyPI / crates.io (library)", value: "package-registry" },
          { title: "None / TBD", value: "" },
        ],
      },
      // Q9
      {
        type: "select",
        name: "team_size",
        message: "Team size",
        choices: [
          { title: "Solo", value: "solo" },
          { title: "Small team (2–8)", value: "small-team" },
          { title: "Large team (9+)", value: "large-team" },
        ],
      },
      // Q10
      {
        type: "select",
        name: "branching_strategy",
        message: "Branching strategy",
        choices: [
          { title: "Trunk-based (main only)", value: "trunk-based" },
          { title: "main + feature branches", value: "main-only" },
          { title: "Gitflow (main + develop + release)", value: "gitflow" },
          { title: "Other", value: "other" },
        ],
      },
      // Q11
      {
        type: "select",
        name: "code_review",
        message: "Code review requirement",
        choices: [
          { title: "Required — no self-merge", value: "required" },
          { title: "Optional — encouraged but not enforced", value: "optional" },
          { title: "Solo project — no review", value: "solo-no-review" },
        ],
      },
      // Q12
      {
        type: "multiselect",
        name: "sre_concerns",
        message: "Primary SRE / reliability concerns (space to select, enter to confirm)",
        choices: [
          { title: "Latency (p99 matters)", value: "latency" },
          { title: "Reliability / uptime SLOs", value: "reliability" },
          { title: "Cost (cloud spend)", value: "cost" },
          { title: "Security / compliance", value: "security" },
          { title: "Observability / debugging in prod", value: "observability" },
          { title: "Data consistency / correctness", value: "data-correctness" },
        ],
        min: 0,
      },
      // Q13
      {
        type: "select",
        name: "doc_style",
        message: "Documentation style",
        choices: [
          { title: "Inline comments + docstrings", value: "inline" },
          { title: "External docs (Notion, Confluence, /docs)", value: "external" },
          { title: "Both", value: "both" },
          { title: "None / minimal", value: "none" },
        ],
      },
      // Q14 — common must-not-do examples + Other
      {
        type: "select",
        name: "must_not_do",
        message: "What must Claude NEVER do in this codebase?",
        choices: [
          { title: "Never push directly to main", value: "Never push directly to main" },
          { title: "Never drop or truncate database tables", value: "Never drop or truncate database tables" },
          { title: "Never expose secrets or API keys in code or logs", value: "Never expose secrets or API keys in code or logs" },
          { title: "Other (type your own)", value: OTHER },
        ],
      },
      {
        type: (prev: string) => (prev === OTHER ? "text" : null),
        name: "must_not_do_custom",
        message: "Describe what Claude must never do",
        validate: (v: string) =>
          v.trim().length >= 10 || "Please be specific (≥10 chars)",
      },
      // Q15 — common key constraints + Other
      {
        type: "select",
        name: "key_constraint",
        message: "The single most important constraint Claude must remember",
        choices: [
          { title: "All tests must pass before merging", value: "All tests must pass before merging" },
          { title: "Maintain strict backward compatibility — no breaking changes", value: "Maintain strict backward compatibility — no breaking changes" },
          { title: "Zero downtime deployments only", value: "Zero downtime deployments only" },
          { title: "Other (type your own)", value: OTHER },
        ],
      },
      {
        type: (prev: string) => (prev === OTHER ? "text" : null),
        name: "key_constraint_custom",
        message: "Describe the key constraint",
        validate: (v: string) =>
          v.trim().length >= 10 || "Please be specific (≥10 chars)",
      },
    ],
    {
      onCancel: () => {
        log.blank();
        log.warn("Cancelled. No files were written.");
        process.exit(0);
      },
    }
  );

  const answers: InitAnswers = {
    project_name: raw.project_name as string,
    language: raw.language as string,
    framework: raw.framework === OTHER ? (raw.framework_custom as string) : (raw.framework as string),
    repo_type: raw.repo_type as InitAnswers["repo_type"],
    test_framework: raw.test_framework === OTHER ? (raw.test_framework_custom as string) : (raw.test_framework as string),
    linter: raw.linter === OTHER ? (raw.linter_custom as string) : (raw.linter as string),
    cicd_platform: raw.cicd_platform as string,
    deployment_target: raw.deployment_target as string,
    team_size: raw.team_size as InitAnswers["team_size"],
    branching_strategy: raw.branching_strategy as InitAnswers["branching_strategy"],
    code_review: raw.code_review as InitAnswers["code_review"],
    sre_concerns: raw.sre_concerns as string[],
    doc_style: raw.doc_style as InitAnswers["doc_style"],
    must_not_do: raw.must_not_do === OTHER ? (raw.must_not_do_custom as string) : (raw.must_not_do as string),
    key_constraint: raw.key_constraint === OTHER ? (raw.key_constraint_custom as string) : (raw.key_constraint as string),
  };

  return answers;
}
