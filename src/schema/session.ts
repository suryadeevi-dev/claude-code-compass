import { z } from "zod";

export const SCHEMA_VERSION = "0.1.0";

// ── Primitives ──────────────────────────────────────────────────────────────

const ISODateString = z.string().datetime({ offset: true });

const NonEmptyString = z.string().min(1);

// Outcome must be specific enough to be verifiable. Reject vague statements.
const OutcomeStatement = z
  .string()
  .min(20, "Outcome too vague — describe what done looks like (≥20 chars)")
  .refine(
    (s) => {
      const vague = ["do stuff", "work on", "help with", "look at", "improve things"];
      return !vague.some((v) => s.toLowerCase().includes(v));
    },
    { message: "Outcome statement too vague — specify the verifiable end state" }
  );

// ── Sub-schemas ──────────────────────────────────────────────────────────────

export const SessionMetaSchema = z.object({
  id: z.string().uuid(),
  schema_version: z.literal(SCHEMA_VERSION),
  created_at: ISODateString,
  updated_at: ISODateString,
  status: z.enum(["active", "completed", "abandoned", "paused"]),
});

export const ProjectContextSchema = z.object({
  name: NonEmptyString,
  root_path: z.string(),
  language: NonEmptyString,
  framework: z.string().optional(),
  claudemd_path: z.string().optional(),
});

export const IntentSchema = z.object({
  outcome: OutcomeStatement,
  done_conditions: z
    .array(NonEmptyString)
    .min(1, "At least one done condition required"),
  out_of_scope: z.array(z.string()).default([]),
  estimated_complexity: z.enum(["trivial", "small", "medium", "large"]).optional(),
});

export const ContextStateSchema = z.object({
  estimated_fill_pct: z.number().min(0).max(100).optional(),
  last_compaction_at: ISODateString.optional(),
  compaction_count: z.number().int().min(0).default(0),
  warned_at_pct: z.number().min(0).max(100).optional(),
});

export const GitStateSchema = z.object({
  branch: z.string().optional(),
  base_commit: z.string().optional(),
  files_modified: z.array(z.string()).default([]),
  files_created: z.array(z.string()).default([]),
  files_deleted: z.array(z.string()).default([]),
});

export const PairSessionSchema = z.object({
  mode: z.enum(["solo", "writer", "reviewer"]).default("solo"),
  paired_session_id: z.string().uuid().optional(),
  role_notes: z.string().optional(),
});

export const DecompositionSchema = z.object({
  strategy: z.enum(["single", "parallel", "sequential"]).optional(),
  subtasks: z
    .array(
      z.object({
        id: z.string(),
        description: NonEmptyString,
        status: z.enum(["pending", "in_progress", "completed", "blocked"]),
        blocking_reason: z.string().optional(),
      })
    )
    .default([]),
});

export const AbandonSignalSchema = z.object({
  verdict: z.enum(["continue", "correct", "abandon"]).optional(),
  symptoms_reported: z.array(z.string()).default([]),
  correction_applied: z.string().optional(),
  abandon_reason: z.string().optional(),
  decided_at: ISODateString.optional(),
});

export const RetrospectiveSchema = z.object({
  completed: z.boolean().default(false),
  completed_at: ISODateString.optional(),
  outcome_met: z.boolean().optional(),
  what_worked: z.array(z.string()).default([]),
  what_didnt: z.array(z.string()).default([]),
  claudemd_updates_needed: z.array(z.string()).default([]),
  next_session_notes: z.string().optional(),
});

export const MetricsSchema = z.object({
  session_health_score: z.number().min(0).max(100).optional(),
  tool_calls_total: z.number().int().min(0).default(0),
  corrections_applied: z.number().int().min(0).default(0),
  compactions_triggered: z.number().int().min(0).default(0),
  duration_minutes: z.number().min(0).optional(),
});

// ── Root schema ───────────────────────────────────────────────────────────────

export const SessionStateSchema = z.object({
  session: SessionMetaSchema,
  project: ProjectContextSchema,
  intent: IntentSchema,
  context: ContextStateSchema,
  git: GitStateSchema,
  pair: PairSessionSchema,
  decomposition: DecompositionSchema,
  abandon_signal: AbandonSignalSchema,
  retrospective: RetrospectiveSchema,
  metrics: MetricsSchema,
});

export type SessionState = z.infer<typeof SessionStateSchema>;
export type SessionMeta = z.infer<typeof SessionMetaSchema>;
export type Intent = z.infer<typeof IntentSchema>;
export type Retrospective = z.infer<typeof RetrospectiveSchema>;
