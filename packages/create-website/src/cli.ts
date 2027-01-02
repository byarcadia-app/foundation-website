#!/usr/bin/env node
// `pnpm create @byarcadia-app/website [directory] [--<flag> <value>]...`: asks for the Site config
// and writes a Consumer Site from the template this Package ships. A flag answers its question; in a
// terminal the rest are asked, elsewhere they take their default or fail with the flags they need.
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { parseArgs, type ParseArgsConfig } from "node:util";

import { questions } from "./answers.ts";
import { collectAnswers, type Ask } from "./collect.ts";
import { createSite } from "./create-site.ts";
import { badgeLocales, privacyLocales } from "./locales.ts";

const usage = `Usage: pnpm --config.minimumReleaseAgeExclude='@byarcadia-app/*' create @byarcadia-app/website [directory] [options]

The --config flag exempts @byarcadia-app/* from a global minimumReleaseAge, which rejects a release
of the Scaffold in its first week.

Options, each answering one question:
${questions.map(({ flag, prompt }) => `  --${flag.padEnd(16)} ${prompt}`).join("\n")}
  --help             This text`;

const main = async (): Promise<void> => {
  const options: NonNullable<ParseArgsConfig["options"]> = { help: { type: "boolean" } };
  for (const { flag } of questions) {
    options[flag] = { type: "string" };
  }
  const { values, positionals } = parseArgs({ options, allowPositionals: true, strict: true });
  if (values["help"] === true) {
    console.log(usage);
    return;
  }
  const given: Record<string, string | undefined> = {};
  for (const { flag } of questions) {
    const value = values[flag];
    // Every question's option is a single string, so parseArgs gives a string or nothing.
    given[flag] = value === undefined ? undefined : String(value);
  }
  if (positionals.length > 1) {
    throw new Error(
      `Expected one folder, not ${positionals.join(" ")}: each other answer is a flag`,
    );
  }
  given["directory"] ??= positionals[0];

  const terminal = stdin.isTTY ? createInterface({ input: stdin, output: stdout }) : undefined;
  const ask: Ask | undefined =
    terminal === undefined
      ? undefined
      : async (prompt, fallback) =>
          terminal.question(fallback === undefined ? `${prompt}: ` : `${prompt} (${fallback}): `);
  try {
    const answers = await collectAnswers(given, ask);
    const template = fileURLToPath(new URL("../template", import.meta.url));
    const { target, locales } = createSite(template, answers);
    const unbadged = locales.filter(({ code }) => !badgeLocales.includes(code));
    console.log(`\nThe site of ${answers.appName} is in ${target}.

Next:
  cd ${answers.directory}
  git init
  pnpm install   # links the agent skills
  pnpm check     # the Gate

Then the byarcadia-app-website-new skill: its infrastructure playbook comes before the first push to main.`);
    if (unbadged.length > 0) {
      const codes = unbadged.map(({ code }) => code).join(", ");
      console.log(`\nThe build needs Apple's App Store badges for ${codes}: save each as
src/assets/badges/<locale>-black.svg and <locale>-white.svg, from Apple's marketing tools.`);
    }
    const unchecked = locales.filter(({ code }) => !privacyLocales.includes(code));
    if (unchecked.length > 0) {
      const codes = unchecked.map(({ code }) => code).join(", ");
      console.log(`\nThe privacy check has no phrases for ${codes}, so \`pnpm check\` fails on them as UNCHECKED.
Have a person read their claims, then name them under privacyUnchecked in tests/site.test.ts.`);
    }
  } finally {
    terminal?.close();
  }
};

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
