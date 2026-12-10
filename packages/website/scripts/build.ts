import { execFileSync } from "node:child_process";
import { cpSync, globSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Builds `dist/`: the TypeScript compiled with its declarations, then the components, the stylesheet
// and the App Store badges as source, since the site's own build reads those through Astro and
// Tailwind.

const root = new URL("../", import.meta.url);
const at = (path: string): URL => new URL(path, root);

rmSync(at("dist"), { recursive: true, force: true });
execFileSync("tsc", ["-p", "tsconfig.build.json"], { cwd: fileURLToPath(root), stdio: "inherit" });
for (const file of globSync("**/*.{astro,css,svg}", { cwd: fileURLToPath(at("src")) })) {
  cpSync(at(`src/${file}`), at(`dist/${file}`));
}
