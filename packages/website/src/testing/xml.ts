// A well-formedness check for the XML the build writes, such as a feed: enough of XML to tell a reader
// would reject the file, without an XML parser.

const token =
  /<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<(\/?)([A-Za-z_][\w.:-]*)((?:\s+[\w.:-]+\s*=\s*(?:"[^"<]*"|'[^'<]*'))*)\s*(\/?)>|([^<]+)|(<)/g;

/** An `&` that starts no entity XML knows: `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&apos;` or a number. */
const looseAmpersand = /&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);)/;

/** What keeps `xml` from being well-formed: unbalanced tags, a stray `<` or a loose `&`. Empty when it is. */
export const xmlProblems = (xml: string): string[] => {
  const problems: string[] = [];
  const open: string[] = [];
  let roots = 0;
  for (const found of xml.matchAll(token)) {
    const [, closing, name, attributes = "", selfClosing, text, stray] = found;
    if (stray !== undefined) {
      problems.push(`a stray < at "${xml.slice(found.index, found.index + 20)}"`);
    } else if (text !== undefined) {
      if (looseAmpersand.test(text)) {
        problems.push(`a loose & in "${text.trim().slice(0, 40)}"`);
      }
      if (open.length === 0 && text.trim() !== "") {
        problems.push(`text outside the root: "${text.trim().slice(0, 40)}"`);
      }
    } else if (name !== undefined) {
      if (looseAmpersand.test(attributes)) {
        problems.push(`a loose & in the attributes of <${name}>`);
      }
      if (closing === "/") {
        const expected = open.pop();
        if (expected !== name) {
          problems.push(`</${name}> closes <${expected ?? "nothing"}>`);
        }
      } else {
        if (open.length === 0) {
          roots += 1;
        }
        if (selfClosing !== "/") {
          open.push(name);
        }
      }
    }
  }
  if (open.length > 0) {
    problems.push(`unclosed ${open.map((name) => `<${name}>`).join(", ")}`);
  }
  if (roots !== 1) {
    problems.push(`${roots} root elements, not 1`);
  }
  return problems;
};

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** The text of an XML element with its entities read back, numeric ones included. */
export const decodeXml = (text: string): string =>
  text.replaceAll(/&(amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);/g, (match, name: string) => {
    if (name.startsWith("#x")) {
      return String.fromCodePoint(Number.parseInt(name.slice(2), 16));
    }
    if (name.startsWith("#")) {
      return String.fromCodePoint(Number.parseInt(name.slice(1), 10));
    }
    return entities[name] ?? match;
  });

/** The text of every `<name>` element directly in `xml`, read back. */
export const xmlTexts = (xml: string, name: string): string[] =>
  [...xml.matchAll(new RegExp(`<${name}(?:\\s[^>]*)?>([^<]*)</${name}>`, "g"))].map(
    ([, text = ""]) => decodeXml(text),
  );
