import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

// What a deploy sends to IndexNow: every URL of the built sitemap, with the site's host and the key
// the build serves at `/<key>.txt`. The protocol: https://www.indexnow.org/documentation

export const indexNowEndpoint = "https://api.indexnow.org/indexnow";

/** IndexNow takes up to 10,000 URLs in one request. */
const maxUrls = 10_000;

const keyPattern = /^[A-Za-z0-9-]{8,128}$/;

/** The path of the key file in the build output. */
export const indexNowKeyFile = (key: string): string => `${key}.txt`;

/** The `<loc>` URLs of one sitemap file, in order. */
export const sitemapLocs = (xml: string): string[] =>
  [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url = ""]) => url).filter(Boolean);

export type IndexNowBody = { host: string; key: string; keyLocation: string; urlList: string[] };

/** The request body for the site's own URLs. A URL on another host fails, since IndexNow refuses it. */
export const indexNowBody = (
  urls: readonly string[],
  site: { url: string; key: string },
): IndexNowBody => {
  const { host } = new URL(site.url);
  const foreign = urls.filter((url) => new URL(url).host !== host);
  if (foreign.length > 0) {
    throw new Error(`IndexNow takes only ${host} URLs, not: ${foreign.join(", ")}`);
  }
  if (urls.length === 0 || urls.length > maxUrls) {
    throw new Error(`IndexNow takes 1 to ${maxUrls} URLs, not ${urls.length}`);
  }
  return {
    host,
    key: site.key,
    keyLocation: new URL(indexNowKeyFile(site.key), site.url).href,
    urlList: [...new Set(urls)],
  };
};

/**
 * The IndexNow key of a build: the one text file at its root whose name is its content. The key is
 * the build's, so the deploy step needs no copy of the Site config.
 */
export const keyOfBuild = (files: ReadonlyArray<{ name: string; content: string }>): string => {
  const keys = files.flatMap(({ name, content }) => {
    const key = name.replace(/\.txt$/, "");
    return name.endsWith(".txt") && keyPattern.test(key) && content === key ? [key] : [];
  });
  const [key] = keys;
  if (key === undefined || keys.length > 1) {
    throw new Error(`Expected one IndexNow key file at the build's root, found ${keys.length}`);
  }
  return key;
};

/** The body a deploy sends for the build at `dir`: its sitemap's URLs, its host and its key. */
export const indexNowBodyOfBuild = async (dir: string): Promise<IndexNowBody> => {
  const names = await readdir(dir);
  const read = (name: string): Promise<string> => readFile(join(dir, name), "utf8");
  const sitemaps = names.filter(
    (name) => /^sitemap-.+\.xml$/.test(name) && name !== "sitemap-index.xml",
  );
  const urls = (await Promise.all(sitemaps.map(read))).flatMap(sitemapLocs);
  const textFiles = await Promise.all(
    names
      .filter((name) => name.endsWith(".txt"))
      .map(async (name) => ({ name, content: await read(name) })),
  );
  const [first] = urls;
  if (first === undefined) {
    throw new Error(`The build at ${dir} has no sitemap URL: run the build first`);
  }
  return indexNowBody(urls, { url: new URL(first).origin, key: keyOfBuild(textFiles) });
};
