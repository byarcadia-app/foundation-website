import { execFileSync, spawnSync, type ExecFileSyncOptions } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { badgeLocales, privacyLocales } from "../src/locales.ts";
import lock from "../template/skills-lock.json" with { type: "json" };

// `pnpm --filter @byarcadia-app/create-website scaffold:check [--keep]`: proves the Scaffold as a
// developer meets it. It packs both Packages, runs the bin of the packed create-website, so the
// template comes from the tarball, installs the site against the packed website, checks that every
// Package skill and pinned third-party skill is linked, commits, builds the site and checks that the
// build of a site with no Guide prints no warning about them, and runs the site's own Gate. The
// website Package is not on npm before its first publish, so the site installs its tarball.

const repository = fileURLToPath(new URL("../../../", import.meta.url));
const keep = process.argv.includes("--keep");
const work = mkdtempSync(join(tmpdir(), "scaffold-check-"));
const packs = join(work, "packs");
const site = join(work, "sample-website");

// The site has every Locale the website Package ships a badge of.
const unchecked = badgeLocales.filter((code) => !privacyLocales.includes(code));

const run = (command: string, args: readonly string[], options: ExecFileSyncOptions = {}): void => {
  console.log(`\n$ ${command} ${args.join(" ")}`);
  execFileSync(command, args, { stdio: "inherit", ...options });
};

/** The one tarball `pnpm pack` wrote for `name`. */
const pack = (name: string): string => {
  run("pnpm", ["--filter", name, "pack", "--pack-destination", packs], { cwd: repository });
  const prefix = `${name.replace("@", "").replace("/", "-")}-`;
  const tarball = readdirSync(packs).find(
    (file) => file.startsWith(prefix) && file.endsWith(".tgz"),
  );
  if (tarball === undefined) {
    throw new Error(`pnpm pack wrote no tarball for ${name} to ${packs}`);
  }
  return join(packs, tarball);
};

// What Astro prints for a `guides` collection with no folder and no entry.
const guideWarnings = [
  /The base directory ".*guides.*" does not exist/,
  /The collection "guides" does not exist or is empty/,
];

/** Runs a command in `cwd`, prints what it wrote to stdout and stderr, and returns both together. */
const capture = (command: string, args: readonly string[], cwd: string): string => {
  console.log(`\n$ ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (result.error !== undefined) {
    throw result.error;
  }
  const output = `${result.stdout}${result.stderr}`;
  process.stdout.write(output);
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} exited with ${String(result.status)}`);
  }
  return output;
};

/** The names of the skills under `dir`: each folder that holds a SKILL.md. */
const skillsIn = (dir: string): string[] =>
  readdirSync(dir).filter((name) => existsSync(join(dir, name, "SKILL.md")));

try {
  mkdirSync(packs);
  const website = pack("@byarcadia-app/website");
  const createWebsite = pack("@byarcadia-app/create-website");
  const unpacked = join(work, "create-website");
  mkdirSync(unpacked);
  run("tar", ["-xzf", createWebsite, "-C", unpacked]);

  run(
    "node",
    [
      join(unpacked, "package/dist/cli.js"),
      site,
      "--app-name",
      "Sample App",
      "--domain",
      "sample.byarcadia.app",
      "--app-store-id",
      "1000000001",
      "--provider-token",
      "100001",
      "--locales",
      badgeLocales.join(","),
      "--contact",
      "contact@byarcadia.app",
      "--street",
      "ul. Przykładowa 1",
      "--locality",
      "00-001 Przykładowo",
      "--maker",
      "Sample Maker",
      "--maker-url",
      "https://github.com/sample-maker",
      "--app-repository",
      "byarcadia-app/sample-app",
    ],
    { stdio: ["ignore", "inherit", "inherit"] },
  );

  // The packed website stands in for the version npm has once it is published.
  const manifestPath = join(site, "package.json");
  const manifest = readFileSync(manifestPath, "utf8");
  const pin = /"@byarcadia-app\/website": "[^"]*"/;
  if (!pin.test(manifest)) {
    throw new Error(`${manifestPath} does not pin @byarcadia-app/website`);
  }
  writeFileSync(
    manifestPath,
    manifest.replace(pin, () => `"@byarcadia-app/website": ${JSON.stringify(`file:${website}`)}`),
  );

  const inSite: ExecFileSyncOptions = { cwd: site };
  run("git", ["init", "--quiet", "--initial-branch", "main"], inSite);
  // No lockfile yet: the developer's first install writes it.
  run("pnpm", ["install", "--no-frozen-lockfile"], inSite);

  // Every Package skill the installed website ships, and every third-party skill the template pins.
  const linked = skillsIn(join(site, ".claude/skills"));
  const expected = [
    ...skillsIn(join(site, "node_modules/@byarcadia-app/website/skills")),
    ...Object.keys(lock.skills),
  ];
  const unlinked = expected.filter((name) => !linked.includes(name));
  if (unlinked.length > 0) {
    throw new Error(`After pnpm install, .claude/skills lacks ${unlinked.join(", ")}`);
  }
  console.log(`\nLinked after install: ${expected.toSorted().join(", ")}`);

  // A Locale the suite has no phrases for fails the site's tests until the site names it.
  const untold = spawnSync("pnpm", ["test"], { cwd: site, encoding: "utf8" });
  const report = `${untold.stdout}${untold.stderr}`;
  const silent = unchecked.filter((code) => !report.includes(`UNCHECKED: no phrases for ${code}`));
  if (untold.status === 0 || silent.length > 0) {
    process.stdout.write(report);
    throw new Error(
      `The site's tests do not fail on the unchecked Locales ${unchecked.join(", ")}`,
    );
  }
  console.log(`\nThe site's tests fail on ${unchecked.join(", ")} as unchecked.`);
  const suitePath = join(site, "tests/site.test.ts");
  const suite = readFileSync(suitePath, "utf8");
  const named = unchecked.map((code) => `"${code}"`).join(", ");
  const siteDirLine = 'siteDir: () => inject("siteDir") });';
  if (!suite.includes(siteDirLine)) {
    throw new Error(`${suitePath} does not call registerSiteTests as this check expects`);
  }
  writeFileSync(
    suitePath,
    suite.replace(
      `{ config: siteConfig, ${siteDirLine}`,
      `{\n  config: siteConfig,\n  siteDir: () => inject("siteDir"),\n  privacyUnchecked: [${named}],\n});`,
    ),
  );

  run("git", ["add", "--all"], inSite);
  run(
    "git",
    [
      "-c",
      "user.name=Scaffold check",
      "-c",
      "user.email=scaffold-check@byarcadia.app",
      "commit",
      "--quiet",
      "-m",
      "chore: scaffold the site",
    ],
    inSite,
  );

  // A site fresh from the Scaffold has no Guide: its first build is quiet about them.
  const build = capture("pnpm", ["build"], site);
  const warned = guideWarnings.filter((warning) => warning.test(build));
  if (warned.length > 0) {
    throw new Error(
      `The build of a site with no Guide warns about them: ${warned.map(String).join(", ")}`,
    );
  }
  console.log(`\nThe first build of the fresh site prints no warning about the Guides.`);

  run("pnpm", ["check"], inSite);
  console.log(`\nThe site the Scaffold writes passes its Gate.`);
} finally {
  if (keep) {
    console.log(`\nKept ${work}`);
  } else {
    rmSync(work, { recursive: true, force: true });
  }
}
