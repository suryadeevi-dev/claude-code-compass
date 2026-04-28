import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import { runQuestionnaire } from "../../modules/m1-claudemd/questionnaire";
import { generateClaudeMd } from "../../modules/m1-claudemd/generator";
import { hasSecrets } from "../../security/scanner";
import { SCHEMA_VERSION } from "../../schema/session";
import { log, exitWithError } from "../../utils/logger";

const COMPASS_DIR = ".compass";
const SESSION_FILE = path.join(COMPASS_DIR, "session.json");
const GITIGNORE_FILE = ".gitignore";
const CLAUDEMD_FILE = "CLAUDE.md";

function ensureGitignoreEntries(cwd: string): void {
  const entries = [
    ".compass/session.json",
    ".compass/session.log.ndjson",
    ".compass/retros/",
  ];

  const gitignorePath = path.join(cwd, GITIGNORE_FILE);
  let current = "";
  if (fs.existsSync(gitignorePath)) {
    current = fs.readFileSync(gitignorePath, "utf-8");
  }

  const toAdd = entries.filter((e) => !current.includes(e));
  if (toAdd.length > 0) {
    const addition = "\n# compass session state\n" + toAdd.join("\n") + "\n";
    fs.appendFileSync(gitignorePath, addition);
    log.success(`Added compass entries to ${GITIGNORE_FILE}`);
  }
}

function initCompassDir(cwd: string): void {
  const compassPath = path.join(cwd, COMPASS_DIR);
  if (!fs.existsSync(compassPath)) {
    fs.mkdirSync(compassPath, { recursive: true });
  }
}

function writeSessionJson(cwd: string, projectName: string): void {
  const sessionPath = path.join(cwd, SESSION_FILE);
  if (fs.existsSync(sessionPath)) {
    log.dim("session.json already exists — skipping.");
    return;
  }

  const now = new Date().toISOString();
  const session = {
    session: {
      id: crypto.randomUUID(),
      schema_version: SCHEMA_VERSION,
      created_at: now,
      updated_at: now,
      status: "active",
    },
    project: {
      name: projectName,
      root_path: cwd,
      language: "",
      claudemd_path: path.join(cwd, CLAUDEMD_FILE),
    },
    intent: {
      outcome: "compass init — initial project setup completed",
      done_conditions: ["CLAUDE.md exists and passes validate-claudemd"],
      out_of_scope: [],
    },
    context: { compaction_count: 0 },
    git: { files_modified: [], files_created: [CLAUDEMD_FILE], files_deleted: [] },
    pair: { mode: "solo" },
    decomposition: { subtasks: [] },
    abandon_signal: { symptoms_reported: [] },
    retrospective: { completed: false, what_worked: [], what_didnt: [], claudemd_updates_needed: [] },
    metrics: { tool_calls_total: 0, corrections_applied: 0, compactions_triggered: 0 },
  };

  fs.writeFileSync(sessionPath, JSON.stringify(session, null, 2), "utf-8");
  log.success("Created .compass/session.json");
}

export async function runInit(options: { force?: boolean }): Promise<void> {
  const cwd = process.cwd();

  if (fs.existsSync(path.join(cwd, CLAUDEMD_FILE)) && !options.force) {
    log.warn("CLAUDE.md already exists in this directory.");
    log.dim("Run with --force to overwrite.");
    process.exit(0);
  }

  const answers = await runQuestionnaire();

  const content = generateClaudeMd(answers);

  if (hasSecrets(content)) {
    exitWithError(
      "Generated CLAUDE.md contains potential secrets. This should not happen — please report this as a bug."
    );
  }

  log.blank();
  log.header("Writing files…");

  // Write CLAUDE.md
  fs.writeFileSync(path.join(cwd, CLAUDEMD_FILE), content, "utf-8");
  log.success(`Created ${CLAUDEMD_FILE}`);

  // Set up .compass/ directory and session.json
  initCompassDir(cwd);
  writeSessionJson(cwd, answers.project_name);

  // Ensure .gitignore has compass entries
  ensureGitignoreEntries(cwd);

  log.blank();
  log.success("Done! Next steps:");
  log.dim(`1. Review CLAUDE.md and adjust sections for your project`);
  log.dim(`2. Run: compass validate-claudemd`);
  log.dim(`3. Commit CLAUDE.md (do NOT commit .compass/session.json)`);
  log.blank();
}
