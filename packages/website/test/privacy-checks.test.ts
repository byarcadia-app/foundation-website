import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { parseSiteConfig } from "../src/site-config.ts";
import { builtSite } from "../src/testing/built-site.ts";
import { pageTexts } from "../src/testing/page-texts.ts";
import {
  builtTexts,
  exceptionProblems,
  phrasesOf,
  privacyProblems,
  staleUncheckedProblems,
  uncheckedProblem,
} from "../src/testing/privacy-tests.ts";
import { testConfig } from "./config.ts";

const promise = "Your notes never leave your phone.";
const problemsOf = (html: string, locale = "en"): string[] =>
  privacyProblems([{ path: "/", locale, text: pageTexts(html) }], []);

describe("the privacy check of a page", () => {
  it.each([
    ["a paragraph", `<p>Your notes never leave your phone.</p>`],
    ["a heading broken over two lines", `<h2>Your notes<br>never leave your phone.</h2>`],
    [
      "a heading of two blocks with no space between them",
      `<h1><span class="block">Your notes</span><span class="block">never leave your phone.</span></h1>`,
    ],
    [
      "a line whose last words are a block",
      `<p>Your notes never leave<span class="block">your phone.</span></p>`,
    ],
    ["a sentence with a footnote", `<p>Your notes never leave<sup>1</sup> your phone.</p>`],
    ["inline marks", `<p>Your notes <em>never</em> leave <a href="/x/">your phone</a>.</p>`],
    [
      "a sentence with an icon and an image in it",
      `<p>Your notes <span>never<svg><path d="M0 0"/></svg></span> leave <img src="/a.png" alt="">your phone.</p>`,
    ],
    ["entities", `<p>Your&nbsp;notes never le&shy;ave your&#160;phone.</p>`],
    ["a button", `<button>Your notes never leave your phone.</button>`],
    ["the title", `<head><title>Your notes never leave your phone.</title></head>`],
    ["the description", `<meta name="description" content="Your notes never leave your phone.">`],
    ["an image", `<img src="/a.png" data-x="a > b" alt="Your notes never leave your phone.">`],
    ["a control's name", `<svg aria-label="Your notes never leave your phone."></svg>`],
    [
      "the JSON-LD",
      `<script type="application/ld+json">{"@graph":[{"text":"Your notes never leave your phone."}]}</script>`,
    ],
  ])("finds a promise in %s", (_, html) => {
    expect(problemsOf(html)).toEqual([expect.stringContaining(`says: ${promise}`)]);
  });

  it("leaves alone what the app itself does, and what no visitor reads", () => {
    expect(
      problemsOf(
        `<!-- Your notes never leave your phone. <script type="application/ld+json">{"a":"Your notes never leave your phone."}</script> --><script>"Your notes never leave your phone."</script><p>The app sends your notes nowhere.</p>`,
      ),
    ).toEqual([]);
  });

  it.each([
    ["en", "We do not receive your payment details."],
    ["de", "Wir erhalten deine Zahlungsdaten nicht."],
    ["pl", "Nie dostajemy Twoich danych płatniczych."],
  ])("lets a %s page say that the maker gets no payment details", (locale, sentence) => {
    expect(problemsOf(`<p>${sentence}</p>`, locale)).toEqual([]);
  });

  it.each([
    ["en", "We do not receive your payment details or your notes."],
    ["de", "Wir erhalten nie deine Zahlungsdaten oder Notizen."],
    ["pl", "Nie dostajemy danych płatniczych ani notatek."],
  ])("fails a %s page that promises it of notes beside payment details", (locale, sentence) => {
    expect(problemsOf(`<p>${sentence}</p>`, locale)).toEqual([
      expect.stringContaining(`says: ${sentence}`),
    ]);
  });

  it("reads two blocks as two sentences", () => {
    expect(problemsOf(`<ul><li>Your notes never</li><li>leave your phone</li></ul>`)).toEqual([]);
  });
});

describe("the privacy check of a build", () => {
  const config = parseSiteConfig(testConfig);
  let dir = "";
  const write = (file: string, text: string): void => {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), text);
  };
  const texts = () => builtTexts({ config, site: builtSite(() => dir) });

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "privacy-checks-"));
    write("index.html", "<h1>Test App</h1>");
    write("llms.txt", "# Test App\n");
  });
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("names the page, the sentence, a wording that holds and the rule", () => {
    write("de/privacy/index.html", "<p>Deine Notizen verlassen nie dein iPhone.</p>");
    expect(privacyProblems(texts(), [])).toEqual([
      expect.stringMatching(
        /^\/de\/privacy\/\n {2}says: Deine Notizen verlassen nie dein iPhone\.\n {2}holds: Die App .+\n {2}rule: .+\/references\/privacy-claims\.md$/,
      ),
    ]);
  });

  it("reads the 404 pages, llms.txt and the agent skill", () => {
    write("404.html", "<p>Your notes never leave your phone.</p>");
    write("llms.txt", "# Test App\n\n- Your photos never leave your phone.\n");
    const agentSkill = { ...config.agentSkill, description: "Your lists never leave your phone." };
    const all = builtTexts({ config: { ...config, agentSkill }, site: builtSite(() => dir) });
    expect(privacyProblems(all, []).map((problem) => problem.split("\n").slice(0, 2))).toEqual([
      ["/404.html", "  says: Your notes never leave your phone."],
      ["/llms.txt", "  says: Your photos never leave your phone."],
      ["/.well-known/agent-skills/test-app/SKILL.md", "  says: Your lists never leave your phone."],
    ]);
  });

  it("names a sentence once, with the first pages it stands on", () => {
    for (const page of ["a", "b", "c", "d", "e", "f"]) {
      write(`${page}/index.html`, `<footer>${promise}</footer><p>${promise}</p>`);
    }
    const problems = privacyProblems(texts(), []);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/^(?:\/[a-f]\/, ){4}\/[a-f]\/ and 1 more\n/);
  });

  it("passes a sentence with an exception, and only that sentence", () => {
    write("index.html", `<p>${promise}</p><p>Your photos never leave your phone.</p>`);
    const exceptions = [{ sentence: promise, reason: "quotes another app" }];
    expect(privacyProblems(texts(), exceptions)).toEqual([
      expect.stringContaining("says: Your photos never leave your phone."),
    ]);
    expect(exceptionProblems(texts(), exceptions)).toEqual([]);
  });

  it("fails an exception without a reason, and one that covers nothing", () => {
    write("index.html", `<p>${promise}</p>`);
    expect(
      exceptionProblems(texts(), [
        { sentence: promise, reason: " " },
        { sentence: "Nothing says this.", reason: "quotes another app" },
      ]),
    ).toEqual([`gives no reason: ${promise}`, "covers nothing, remove it: Nothing says this."]);
  });
});

describe("the phrases of a Locale", () => {
  it("come from its language, and a Locale without any has none", () => {
    expect(phrasesOf("de-AT")).toBe("de");
    expect(phrasesOf("fr")).toBeUndefined();
  });
});

describe("a Locale without phrases", () => {
  it.each(["fr", "es", "nl"])("fails the suite in %s until the site names it", (locale) => {
    expect(uncheckedProblem(locale, [])).toMatch(
      new RegExp(
        `^The privacy claims in ${locale} are UNCHECKED: [\\s\\S]*privacyUnchecked: \\["${locale}"\\]`,
      ),
    );
    expect(uncheckedProblem(locale, [locale])).toBeUndefined();
  });

  it("is not asked of a Locale the suite checks", () => {
    expect(uncheckedProblem("de-AT", [])).toBeUndefined();
  });

  it("is named only where the site has it and the suite does not check it", () => {
    expect(staleUncheckedProblems(["en", "fr"], ["fr"])).toEqual([]);
    expect(staleUncheckedProblems(["en", "fr"], ["en", "nl"])).toEqual([
      "is checked by the suite, remove it: en",
      "is no Locale of the site, remove it: nl",
    ]);
  });
});
