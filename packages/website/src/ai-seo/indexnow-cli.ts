#!/usr/bin/env node
// `byarcadia-website-indexnow [dir] [--dry-run]`: sends every URL of the built sitemap in `dir`
// (`dist` by default) to IndexNow with the key the build serves. The deploy runs it after the upload.
// `--dry-run` prints the request body and sends nothing.
import { resolve } from "node:path";

import { indexNowBodyOfBuild, indexNowEndpoint } from "./indexnow.ts";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const dir = resolve(args.find((arg) => !arg.startsWith("--")) ?? "dist");
const body = await indexNowBodyOfBuild(dir);

if (dryRun) {
  console.log(JSON.stringify(body, null, 2));
} else {
  const response = await fetch(indexNowEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  // 200: received. 202: received, key check pending. Anything else is a refusal.
  console.log(`IndexNow ${response.status} for ${body.urlList.length} URLs`);
  if (response.status !== 200 && response.status !== 202) {
    console.error(await response.text());
    process.exitCode = 1;
  }
}
