import { textsOf } from "@byarcadia-app/scripts/privacy-promises";
import { z } from "astro/zod";
import TurndownService from "turndown";

import { jsonLdPattern } from "./ai-seo-tests.ts";

// Every text a built page gives a visitor, a search engine or an agent, one block per line, so a
// check can read it sentence by sentence.

/** The elements that stand inside a line. Any other element starts a line of its own. */
const inline = new Set(
  "a abbr b bdi bdo cite code data del dfn em i img ins kbd mark q s samp small span strong sub time u var wbr".split(
    " ",
  ),
);

/** An element's text as its page shows it: inside the line, or on a line of its own. */
const textOf = (content: string, node: Node): string => {
  const name = node.nodeName.toLowerCase();
  if (name === "br") {
    return " ";
  }
  // A footnote's mark is no word of the sentence, and an icon without text does not end it.
  if (name === "sup" || (name === "svg" && content.trim() === "")) {
    return "";
  }
  return inline.has(name) ? content : `\n${content}\n`;
};

const createReader = (): TurndownService => {
  const reader = new TurndownService({ blankReplacement: textOf });
  // The text is read as it stands, never as Markdown.
  reader.escape = (text) => text;
  reader.addRule("text", { filter: () => true, replacement: textOf });
  return reader;
};

const reader = createReader();

/** What a page says outside its text: the head's metadata and the names of images and controls. */
const attributePattern = /\s(?:content|alt|aria-label|title|placeholder)="([^"]*)"/g;

/** Every text of `html`: its title and metadata, its body, and its JSON-LD. */
export const pageTexts = (html: string): string => {
  // A script goes through whole: what looks like a comment inside it is its own text.
  const uncommented = html.replaceAll(/<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>/gi, (match) =>
    match.startsWith("<!--") ? "" : match,
  );
  const markup = uncommented.replaceAll(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, "");
  const attributes = [...markup.matchAll(/<[a-z](?:"[^"]*"|[^>"])*>/gi)].flatMap(([tag]) =>
    [...tag.matchAll(attributePattern)].map(
      ([, value = ""]) => `<p>${value.replaceAll("<", "&lt;")}</p>`,
    ),
  );
  // The build drops the white space around an element, which a `block` class can set apart.
  const spaced = markup
    .replaceAll(/(<\/[a-z][^>]*>)(?=<[a-z])/gi, "$1 ")
    .replaceAll(/(?<=\p{L})(?=<span\b)/giu, " ");
  const graphs = [...uncommented.matchAll(jsonLdPattern)].flatMap(([, json = ""]) =>
    textsOf(z.json().parse(JSON.parse(json))).map(({ text }) => text),
  );
  return [reader.turndown(spaced + attributes.join("")), ...graphs].join("\n");
};
