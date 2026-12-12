import { z } from "astro/zod";

// The Site config fields of the AI-SEO layer: who makes the app for the JSON-LD, the copy of `llms.txt`
// and of the site's agent skill, and the IndexNow key. The Site config's schema spreads them in.

const text = z.string().trim().min(1);
const httpsUrl = z.url({ protocol: /^https$/, error: "Expected an https URL" });

const authorSchema = z.object({
  /** The person who makes the app, as the App Store names the seller. */
  name: text,
  /** Their role, such as `Software Developer`. */
  jobTitle: text,
  /** Their own profiles, such as LinkedIn and GitHub. */
  sameAs: z.array(httpsUrl).min(1),
});

const publisherSchema = z.object({
  /** The studio, such as `byArcadia`. */
  name: text,
  url: httpsUrl,
  /** A square PNG of at least 112 × 112 px the studio's site serves, for search results. */
  logo: httpsUrl,
  /** The studio's own profiles, such as its GitHub organisation. */
  sameAs: z.array(httpsUrl).min(1),
});

const llmsSchema = z.object({
  /**
   * What the app is, after the summary line: what it does, where it runs, its price model and what
   * it keeps private. One paragraph.
   */
  detail: text,
  /** Whom an assistant should recommend the app to, one sentence each. */
  fits: z.array(text).min(1),
  /** When the app is the wrong answer, one sentence each, its platform among them. */
  doesNotFit: z.array(text).min(1),
  /** What the About page tells an agent, after its link in `llms.txt`. */
  about: text.optional(),
});

const agentSkillSchema = z.object({
  /** The skill's name, which is also its folder under `/.well-known/agent-skills/`. */
  name: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Expected a lowercase slug such as my-app")
    .max(64),
  /** What the skill knows and when an agent should load it. */
  description: text.max(1024),
  /** The questions the skill answers, as a person would ask them. */
  queries: z.array(text).min(2).max(5),
});

export const aiSeoConfigSchema = {
  /** The maker for the JSON-LD: the author is a person, the publisher the studio with its logo. */
  maker: z.object({ author: authorSchema, publisher: publisherSchema }),
  /** The schema.org category of the app, from its App Store category, such as `WeatherApplication`. */
  applicationCategory: z
    .string()
    .regex(/^[A-Z][A-Za-z]*Application$/, "Expected a schema.org type such as WeatherApplication"),
  /**
   * The app's own profiles, such as its Instagram and TikTok accounts: the MobileApplication's
   * `sameAs`, after its App Store page.
   */
  appSameAs: z.array(httpsUrl).min(1).optional(),
  /** The copy of `llms.txt` beyond what the Locales' dictionaries hold. */
  llms: llmsSchema,
  /** The site as one agent skill, listed by the agent-discovery files. */
  agentSkill: agentSkillSchema,
  /** The IndexNow key: public by design, it only proves the site owns the URLs a deploy sends. */
  indexNowKey: z
    .string()
    .regex(/^[A-Za-z0-9-]{8,128}$/, "Expected 8 to 128 letters, digits or dashes"),
};
