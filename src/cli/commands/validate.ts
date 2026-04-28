import * as fs from "fs";
import * as path from "path";
import chalk from "chalk";
import { REQUIRED_SECTIONS, RECOMMENDED_SECTIONS, ClaudeMdValidationResult } from "../../schema/claudemd";
import { scanText } from "../../security/scanner";
import { log } from "../../utils/logger";

const CLAUDEMD_FILE = "CLAUDE.md";

function findSections(content: string): string[] {
  return content
    .split("\n")
    .filter((line) => line.startsWith("## "))
    .map((line) => line.trim());
}

function validateContent(filePath: string, content: string): ClaudeMdValidationResult {
  const sections = findSections(content);
  const sectionSet = new Set(sections);

  const sectionsMissing = REQUIRED_SECTIONS.filter((s) => !sectionSet.has(s));
  const sectionsRecommendedMissing = RECOMMENDED_SECTIONS.filter((s) => !sectionSet.has(s));
  const secretMatches = scanText(content);

  const errors: string[] = [];
  const warnings: string[] = [];

  if (sectionsMissing.length > 0) {
    errors.push(`Missing required sections: ${sectionsMissing.join(", ")}`);
  }

  if (secretMatches.length > 0) {
    for (const match of secretMatches) {
      errors.push(`Line ${match.line}: potential ${match.type} detected (${match.redacted})`);
    }
  }

  if (content.length < 200) {
    warnings.push("CLAUDE.md is very short — consider adding more project-specific context");
  }

  if (sectionsRecommendedMissing.length > 0) {
    for (const s of sectionsRecommendedMissing) {
      warnings.push(`Recommended section missing: ${s}`);
    }
  }

  // Check must-not-do has actual content
  const mustNotDoIdx = content.indexOf("## What Claude Must Not Do");
  if (mustNotDoIdx !== -1) {
    const after = content.slice(mustNotDoIdx + 30, mustNotDoIdx + 300);
    if (after.split("\n").filter((l) => l.startsWith("-")).length === 0) {
      warnings.push("'What Claude Must Not Do' section has no bullet points");
    }
  }

  return {
    valid: errors.length === 0,
    path: filePath,
    sections_found: sections,
    sections_missing: sectionsMissing as string[],
    sections_recommended_missing: sectionsRecommendedMissing as string[],
    secrets_found: secretMatches.map((m) => ({ line: m.line, type: m.type, redacted: m.redacted })),
    warnings,
    errors,
  };
}

export function runValidate(filePath?: string): void {
  const target = filePath ?? path.join(process.cwd(), CLAUDEMD_FILE);

  if (!fs.existsSync(target)) {
    log.error(`No CLAUDE.md found at: ${target}`);
    log.dim("Run 'compass init' to generate one.");
    process.exit(1);
  }

  const content = fs.readFileSync(target, "utf-8");
  const result = validateContent(target, content);

  log.header(`Validating ${path.basename(target)}`);
  log.blank();

  // Sections summary
  log.info(`Sections found: ${result.sections_found.length}`);
  for (const s of result.sections_found) {
    log.dim(chalk.green("✓") + " " + s);
  }

  if (result.sections_missing.length > 0) {
    log.blank();
    log.error("Missing required sections:");
    for (const s of result.sections_missing) {
      log.dim(chalk.red("✗") + " " + s);
    }
  }

  if (result.warnings.length > 0) {
    log.blank();
    for (const w of result.warnings) {
      log.warn(w);
    }
  }

  if (result.errors.length > 0) {
    log.blank();
    for (const e of result.errors) {
      log.error(e);
    }
    log.blank();
    log.error(`Validation failed — ${result.errors.length} error(s)`);
    process.exit(1);
  }

  log.blank();
  log.success("CLAUDE.md is valid");
  if (result.warnings.length > 0) {
    log.dim(`(${result.warnings.length} warning(s) — review above)`);
  }
}
