#!/usr/bin/env node
import { Command } from "commander";
import { runInit } from "./commands/init";
import { runValidate } from "./commands/validate";

const program = new Command();

program
  .name("compass")
  .description("The ESLint of Claude Code workflows — operationalize best practices locally")
  .version("0.1.0");

program
  .command("init")
  .description("Initialize compass in this project — generates a CLAUDE.md via questionnaire")
  .option("--force", "Overwrite existing CLAUDE.md")
  .action(async (options: { force?: boolean }) => {
    await runInit(options);
  });

program
  .command("validate-claudemd [file]")
  .description("Validate a CLAUDE.md for required sections and secrets (default: ./CLAUDE.md)")
  .action((file?: string) => {
    runValidate(file);
  });

// Phase 2 stubs — not yet implemented
program
  .command("preflight")
  .description("[Phase 2] Run session pre-flight check")
  .action(() => {
    console.error("compass preflight is coming in Phase 2. Track progress: https://github.com/suryadeevi-dev/claude-code-compass");
    process.exit(1);
  });

program
  .command("retro")
  .description("[Phase 2] Run session retrospective")
  .action(() => {
    console.error("compass retro is coming in Phase 2. Track progress: https://github.com/suryadeevi-dev/claude-code-compass");
    process.exit(1);
  });

program.parse(process.argv);
