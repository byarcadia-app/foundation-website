import TurndownService from "turndown";

// A page's Markdown twin: the text of its <main>, which the Pages Function (`middleware.ts`) serves to
// a client that asks for text/markdown. It is written from the built HTML, so it says exactly what
// the page says.

export type Twin = {
  title: string;
  description?: string | undefined;
  /** The page's canonical URL; a page without one, such as a 404, has none. */
  url?: string | undefined;
  body: string;
};

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

const decode = (text: string): string =>
  text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, name: string) => {
    if (name.startsWith("#")) {
      const code =
        name.charAt(1).toLowerCase() === "x"
          ? parseInt(name.slice(2), 16)
          : parseInt(name.slice(1), 10);
      return code <= 0x10ffff ? String.fromCodePoint(code) : entity;
    }
    return entities[name.toLowerCase()] ?? entity;
  });

const attribute = (tag: string | undefined, name: string): string | undefined => {
  const value = tag?.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
  return value === undefined ? undefined : decode(value);
};

const createTurndown = (): TurndownService => {
  const turndown = new TurndownService({
    headingStyle: "atx",
    bulletListMarker: "-",
    codeBlockStyle: "fenced",
  });

  turndown.remove(["script", "style", "noscript", "template", "button"]);
  // An SVG element is not in the HTML tag names a string filter takes.
  turndown.remove((node) => node.nodeName.toLowerCase() === "svg");
  // What a screen reader skips is decoration for an agent too. A rule, unlike remove(), wins over `p` and the like.
  turndown.addRule("ariaHidden", {
    filter: (node) => node.getAttribute("aria-hidden") === "true",
    replacement: () => "",
  });

  // An image reads as its alt text, so the App Store badge stays a link with a name.
  turndown.addRule("imageAsAlt", {
    filter: "img",
    replacement: (_content, node) =>
      "getAttribute" in node ? (node.getAttribute("alt") ?? "") : "",
  });

  // A GitHub-flavored table: one line per row, a separator under the header row.
  turndown.addRule("tableSection", {
    filter: ["thead", "tbody", "tfoot"],
    replacement: (content) => content,
  });
  turndown.addRule("tableCell", {
    filter: ["th", "td"],
    replacement: (content) =>
      ` ${content
        .replace(/\s*\n+\s*/g, " ")
        .replace(/\|/g, "\\|")
        .trim()} |`,
  });
  turndown.addRule("tableRow", {
    filter: "tr",
    replacement: (content, node) => {
      const row = `\n|${content}`;
      if (node.parentNode?.nodeName !== "THEAD") {
        return row;
      }
      const cells = Array.from(node.childNodes).filter(
        ({ nodeName }) => nodeName === "TH" || nodeName === "TD",
      );
      return `${row}\n|${" --- |".repeat(cells.length)}`;
    },
  });
  turndown.addRule("table", {
    filter: "table",
    replacement: (content) => `\n\n${content.trim()}\n\n`,
  });

  return turndown;
};

const turndown = createTurndown();

/** The twin of the built page `html`, whose links resolve against `pageUrl`. */
export const toTwin = (html: string, pageUrl: URL): Twin => {
  const main = /<main[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1];
  if (main === undefined) {
    throw new Error(`${pageUrl.pathname} has no <main>`);
  }

  // An agent may read the twin without the page's address, so every link carries its full URL.
  const absolute = main.replace(
    /\s(href|src)="([/#?][^"]*)"/g,
    (_match, name: string, link: string) => {
      return ` ${name}="${new URL(decode(link), pageUrl)}"`;
    },
  );

  return {
    title: decode(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? ""),
    description: attribute(/<meta[^>]*\sname="description"[^>]*>/.exec(html)?.[0], "content"),
    url: attribute(/<link[^>]*\srel="canonical"[^>]*>/.exec(html)?.[0], "href"),
    body: turndown.turndown(absolute).trim(),
  };
};

/** The twin as the file it is served from: YAML front matter, then the Markdown. */
export const formatTwin = ({ title, description, url, body }: Twin): string => {
  const fields = [`title: ${JSON.stringify(title)}`];
  if (description) {
    fields.push(`description: ${JSON.stringify(description)}`);
  }
  if (url) {
    fields.push(`url: ${url}`);
  }
  return `---\n${fields.join("\n")}\n---\n\n${body}\n`;
};
