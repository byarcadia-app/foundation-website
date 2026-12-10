import { createHash } from "node:crypto";

import type { SiteConfig } from "../site-config.ts";

// The site as one agent skill, and the two catalogs that list it: the Agent Skills discovery index
// (Agent Skills Discovery RFC v0.2.0) and the ARD manifest (agenticresourcediscovery.org). The skill's
// text is `llms.txt`, so the three files cannot say anything `llms.txt` does not.

type DiscoveryConfig = Pick<SiteConfig, "appName" | "url" | "agentSkill">;

/** The path of the site's skill, relative to the site's root. */
export const skillPath = (name: string): string => `.well-known/agent-skills/${name}/SKILL.md`;

export const skillsIndexPath = ".well-known/agent-skills/index.json";

/** The ARD manifest, and its predecessor path, which scanners still read. */
export const ardPaths: readonly string[] = [".well-known/ard.json", ".well-known/ai-catalog.json"];

/** SKILL.md: the name and description an agent picks the skill by, then `llms.txt` as its instructions. */
export const skillMd = ({ agentSkill }: DiscoveryConfig, llmsTxt: string): string =>
  `---\nname: ${agentSkill.name}\ndescription: ${JSON.stringify(agentSkill.description)}\n---\n\n${llmsTxt}`;

export const skillsIndex = ({ agentSkill }: DiscoveryConfig, skill: string) => ({
  $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
  skills: [
    {
      name: agentSkill.name,
      type: "skill-md",
      description: agentSkill.description,
      url: `/${skillPath(agentSkill.name)}`,
      digest: `sha256:${createHash("sha256").update(skill, "utf8").digest("hex")}`,
    },
  ],
});

/** The ARD manifest. `specVersion` and `host` are the ai-catalog fields its predecessor path is checked for. */
export const ardManifest = ({ appName, url, agentSkill }: DiscoveryConfig) => {
  const { hostname } = new URL(url);
  return {
    specVersion: "1.0",
    host: { displayName: appName, identifier: `did:web:${hostname}` },
    entries: [
      {
        identifier: `urn:air:${hostname}:skills:${agentSkill.name}`,
        displayName: appName,
        description: agentSkill.description,
        type: "application/agent-skills+md",
        url: new URL(skillPath(agentSkill.name), url).href,
        representativeQueries: agentSkill.queries,
      },
    ],
  };
};

const json = (value: object): string => `${JSON.stringify(value, null, 2)}\n`;

/** Every agent-discovery file by its path in the build output, from the built `llms.txt`. */
export const agentDiscoveryFiles = (
  config: DiscoveryConfig,
  llmsTxt: string,
): Array<{ path: string; content: string }> => {
  const skill = skillMd(config, llmsTxt);
  const manifest = json(ardManifest(config));
  return [
    { path: skillPath(config.agentSkill.name), content: skill },
    { path: skillsIndexPath, content: json(skillsIndex(config, skill)) },
    ...ardPaths.map((path) => ({ path, content: manifest })),
  ];
};
