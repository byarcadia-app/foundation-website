import { describe, expect, it } from "vitest";

import { formatTwin, isRedirectPage, toTwin } from "../../src/ai-seo/markdown-twin.ts";

const pageUrl = new URL("https://test.example/guides/x/");

const page = (main: string) => `<!doctype html><html><head>
<title>Prompts &amp; questions — Test App</title>
<meta content="Fourteen questions for a calm day." name="description">
<link href="https://test.example/guides/x/" rel="canonical">
<script>track()</script>
</head><body><header><nav><a href="/">Home</a></nav></header><main>${main}</main><footer>Footer</footer></body></html>`;

describe("toTwin", () => {
  it("reads the title, description and canonical URL from the head", () => {
    const twin = toTwin(page("<h1>Prompts</h1>"), pageUrl);

    expect(twin.title).toBe("Prompts & questions — Test App");
    expect(twin.description).toBe("Fourteen questions for a calm day.");
    expect(twin.url).toBe("https://test.example/guides/x/");
  });

  it("converts only <main>, with full URLs", () => {
    const { body } = toTwin(
      page('<h1>Prompts</h1><p>See <a href="/faq/">the FAQ</a> and <a href="#source-1">1</a>.</p>'),
      pageUrl,
    );

    expect(body).toBe(
      "# Prompts\n\nSee [the FAQ](https://test.example/faq/) and [1](https://test.example/guides/x/#source-1).",
    );
  });

  it("drops scripts, icons and what a screen reader skips, and reads an image as its alt text", () => {
    const { body } = toTwin(
      page(
        '<p aria-hidden="true">404</p><svg><path/></svg><script>x()</script><button>Menu</button>' +
          '<a href="https://apps.apple.com/app/id1"><img src="/badge.webp" alt="Download on the App Store"></a>',
      ),
      pageUrl,
    );

    expect(body).toBe("[Download on the App Store](https://apps.apple.com/app/id1)");
  });

  it("writes a table as a GitHub-flavored table", () => {
    const { body } = toTwin(
      page(
        "<table><thead><tr><td></td><th>Test App</th><th>Day One</th></tr></thead>" +
          "<tbody><tr><th>Price</th><td>Free <sup>1</sup></td><td>Free | Gold</td></tr></tbody></table>",
      ),
      pageUrl,
    );

    expect(body).toBe(
      "|  | Test App | Day One |\n| --- | --- | --- |\n| Price | Free 1 | Free \\| Gold |",
    );
  });

  it("keeps a numeric entity beyond Unicode as written instead of failing the build", () => {
    const twin = toTwin(
      page("<h1>Prompts</h1>").replace("Prompts &amp;", "A &#1114112; B &amp;"),
      pageUrl,
    );

    expect(twin.title).toContain("A &#1114112; B &");
  });

  it("refuses a page without <main>", () => {
    expect(() => toTwin("<html><body><p>No main</p></body></html>", pageUrl)).toThrow(
      /has no <main>/,
    );
  });

  it("resolves a relative link against the page and keeps a link with a scheme", () => {
    const { body } = toTwin(
      page(
        '<p><a href="../privacy/">Privacy</a> <a href="./y/">Y</a> <a href="mailto:a@test.example">Mail</a></p>',
      ),
      pageUrl,
    );

    expect(body).toBe(
      "[Privacy](https://test.example/guides/privacy/) [Y](https://test.example/guides/x/y/) [Mail](mailto:a@test.example)",
    );
  });

  it("puts the separator under the first row of a table without a <thead>", () => {
    const { body } = toTwin(
      page("<table><tr><th>Plan</th><th>Price</th></tr><tr><td>Free</td><td>0</td></tr></table>"),
      pageUrl,
    );

    expect(body).toBe("| Plan | Price |\n| --- | --- |\n| Free | 0 |");
  });
});

describe("isRedirectPage", () => {
  it("knows the meta refresh page Astro writes for a redirect, and no page with a <main>", () => {
    expect(
      isRedirectPage(
        '<!doctype html><title>Redirecting to: /new/</title><meta http-equiv="refresh" content="0;url=/new/"><body><a href="/new/">/new/</a></body>',
      ),
    ).toBe(true);
    expect(isRedirectPage(page("<h1>Prompts</h1>"))).toBe(false);
  });
});

describe("formatTwin", () => {
  it("puts the page fields in YAML front matter above the Markdown", () => {
    const file = formatTwin({
      title: 'A "quoted" title',
      url: "https://example.com/",
      body: "# Body",
    });

    expect(file).toBe(
      '---\ntitle: "A \\"quoted\\" title"\nurl: https://example.com/\n---\n\n# Body\n',
    );
  });
});
