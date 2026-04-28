import chalk from "chalk";

export const log = {
  info: (msg: string) => console.log(chalk.cyan("  →"), msg),
  success: (msg: string) => console.log(chalk.green("  ✓"), msg),
  warn: (msg: string) => console.error(chalk.yellow("  ⚠"), msg),
  error: (msg: string) => console.error(chalk.red("  ✗"), msg),
  header: (msg: string) => console.log("\n" + chalk.bold.white(msg)),
  dim: (msg: string) => console.log(chalk.dim("    " + msg)),
  blank: () => console.log(),
};

export function exitWithError(message: string, code = 1): never {
  log.error(message);
  process.exit(code);
}
