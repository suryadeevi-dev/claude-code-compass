import prompts from "prompts";
import { InitAnswers } from "../../schema/claudemd";
import { log } from "../../utils/logger";

export async function runQuestionnaire(): Promise<InitAnswers> {
  log.header("compass init — CLAUDE.md Architect");
  log.dim("Answer 15 questions to generate a production-grade CLAUDE.md.");
  log.dim("No network calls. No API key required.\n");

  const answers = await prompts(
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
      // Q3
      {
        type: "text",
        name: "framework",
        message: "Framework / runtime (e.g. Express, FastAPI, React — leave blank if none)",
        initial: "",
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
      // Q5
      {
        type: "text",
        name: "test_framework",
        message: "Test framework (e.g. Jest, pytest, go test — leave blank if none)",
        initial: "",
      },
      // Q6
      {
        type: "text",
        name: "linter",
        message: "Linter / formatter (e.g. ESLint + Prettier, ruff, golangci-lint)",
        initial: "",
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
      // Q14
      {
        type: "text",
        name: "must_not_do",
        message: "What must Claude NEVER do in this codebase? (e.g. 'Never drop database tables', 'Never push to main directly')",
        validate: (v: string) =>
          v.trim().length >= 10 || "Please be specific (≥10 chars)",
      },
      // Q15
      {
        type: "text",
        name: "key_constraint",
        message: "The single most important constraint Claude must remember for this project",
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

  return answers as InitAnswers;
}
