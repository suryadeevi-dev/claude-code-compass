import { z } from "zod";

// The 7 sections required in every compass-generated CLAUDE.md.
// validate-claudemd checks for all of these.
export const REQUIRED_SECTIONS = [
  "## Project Context",
  "## Architecture",
  "## Development Conventions",
  "## What Claude Must Not Do",
  "## Session Hygiene",
] as const;

export const RECOMMENDED_SECTIONS = [
  "## Security Constraints",
  "## Deployment",
] as const;

export type RequiredSection = (typeof REQUIRED_SECTIONS)[number];

export const ClaudeMdValidationResultSchema = z.object({
  valid: z.boolean(),
  path: z.string(),
  sections_found: z.array(z.string()),
  sections_missing: z.array(z.string()),
  sections_recommended_missing: z.array(z.string()),
  secrets_found: z.array(
    z.object({
      line: z.number(),
      type: z.string(),
      redacted: z.string(),
    })
  ),
  warnings: z.array(z.string()),
  errors: z.array(z.string()),
});

export type ClaudeMdValidationResult = z.infer<typeof ClaudeMdValidationResultSchema>;

// ── Questionnaire answer schema (fed to generator) ───────────────────────────

export const InitAnswersSchema = z.object({
  project_name: z.string().min(1),
  language: z.string().min(1),
  framework: z.string().default(""),
  repo_type: z.enum(["single-service", "library", "monorepo", "cli-tool"]),
  test_framework: z.string().default(""),
  linter: z.string().default(""),
  cicd_platform: z.string().default(""),
  deployment_target: z.string().default(""),
  team_size: z.enum(["solo", "small-team", "large-team"]),
  branching_strategy: z.enum(["trunk-based", "gitflow", "main-only", "other"]),
  code_review: z.enum(["required", "optional", "solo-no-review"]),
  sre_concerns: z.array(z.string()).default([]),
  doc_style: z.enum(["inline", "external", "both", "none"]),
  must_not_do: z.string().min(10),
  key_constraint: z.string().min(10),
});

export type InitAnswers = z.infer<typeof InitAnswersSchema>;
