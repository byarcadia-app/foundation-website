import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// `pnpm --filter @byarcadia-app/create-website template:versions [--check]`: writes the dependency
// versions of the template's `package.json`. `@byarcadia-app/website` takes the version of the
// workspace's website Package, and each dependency the workspace also pins takes the workspace's
// version, so a created site installs what this repository builds and tests. The release runs it
// after `changeset version`; `--check` prints what it would change and exits 1 when anything would.

/** What the script reads of a `package.json`: its dependency lists. */
export type Manifest = {
  dependencies?: Readonly<Record<string, string>>;
  devDependencies?: Readonly<Record<string, string>>;
};

/** One dependency whose version changes: its name, the version it has and the one it gets. */
export type Change = { name: string; from: string; to: string };

/**
 * The version each of the template's dependencies gets: the website Package's own for
 * `@byarcadia-app/website`, the first pin among `sources` for any other, its own when none pins it.
 */
export const templateChanges = (
  template: Manifest,
  websiteVersion: string,
  sources: readonly Manifest[],
): Change[] => {
  const pinOf = (name: string): string | undefined => {
    if (name === "@byarcadia-app/website") {
      return websiteVersion;
    }
    for (const source of sources) {
      const pin = source.dependencies?.[name] ?? source.devDependencies?.[name];
      if (pin !== undefined && /^\d/.test(pin)) {
        return pin;
      }
    }
    return undefined;
  };
  return [template.dependencies ?? {}, template.devDependencies ?? {}].flatMap((list) =>
    Object.entries(list).flatMap(([name, from]) => {
      const to = pinOf(name) ?? from;
      return to === from ? [] : [{ name, from, to }];
    }),
  );
};

/** `text`, a `package.json`, with each change applied to the line that pins it. */
export const applyChanges = (text: string, changes: readonly Change[]): string =>
  changes.reduce((result, { name, from, to }) => {
    const line = `${JSON.stringify(name)}: ${JSON.stringify(from)}`;
    if (!result.includes(line)) {
      throw new Error(`The template's package.json has no line ${line}`);
    }
    return result.replaceAll(line, `${JSON.stringify(name)}: ${JSON.stringify(to)}`);
  }, text);

if (import.meta.main) {
  // The workspace's own manifests, typed from their JSON by the import.
  const json = { with: { type: "json" } } as const;
  const { default: template } = await import("../template/package.json", json);
  const { default: website } = await import("../../website/package.json", json);
  const { default: fixture } = await import("../../../fixtures/consumer-site/package.json", json);
  const { default: root } = await import("../../../package.json", json);
  const changes = templateChanges(template, website.version, [fixture, website, root]);
  for (const { name, from, to } of changes) {
    console.log(`${name}: ${from} → ${to}`);
  }
  if (process.argv.includes("--check")) {
    process.exitCode = changes.length === 0 ? 0 : 1;
  } else {
    const path = fileURLToPath(new URL("../template/package.json", import.meta.url));
    writeFileSync(path, applyChanges(readFileSync(path, "utf8"), changes));
  }
}
