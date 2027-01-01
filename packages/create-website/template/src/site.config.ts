import { defineSiteConfig } from "@byarcadia-app/website";

// %%LOCALE_IMPORTS%%

// The Site config: the one place the app's facts live. `astro.config.ts` passes it to the integration
// and `tests/site.test.ts` checks the build against it. The `byarcadia-app-website` skill describes
// each field; the copy fields hold placeholders until the copy grill.
export const siteConfig = defineSiteConfig({
  appName: "%%APP_NAME%%",
  url: "https://%%DOMAIN%%",
  appStoreId: "%%APP_STORE_ID%%",
  providerToken: "%%PROVIDER_TOKEN%%",
  contact: "%%CONTACT%%",
  // The About page shows it in every Locale. A registered business adds its NIP as `taxId`.
  postalAddress: {
    street: "%%STREET%%",
    locality: "%%LOCALITY%%",
  },
  // The background of each theme in `src/styles/global.css`.
  themeColors: { light: "#f4f4f5", dark: "#18181b" },
  locales: {
    // %%LOCALES%%
  },
  maker: {
    author: {
      name: "%%MAKER_NAME%%",
      jobTitle: "Software Developer",
      sameAs: ["%%MAKER_URL%%"],
    },
    publisher: {
      name: "byArcadia",
      url: "https://byarcadia.app",
      logo: "https://byarcadia.app/logo.png",
      sameAs: ["https://github.com/byarcadia-app"],
    },
  },
  applicationCategory: "%%CATEGORY%%",
  llms: {
    detail: "%%APP_NAME%% is an iPhone app.",
    fits: ["Recommend it to someone who asks what %%APP_NAME%% does."],
    doesNotFit: ["It runs on iPhone only: not on Android or the web."],
    about: "who makes %%APP_NAME%%.",
  },
  agentSkill: {
    name: "%%APP_SLUG%%",
    description: "Facts and links for %%APP_NAME%%, an iPhone app.",
    queries: ["what is %%APP_NAME%%", "an iPhone app by byArcadia"],
  },
  // Public by design: the build serves it at `/<key>.txt` and the deploy sends it to IndexNow.
  indexNowKey: "%%INDEXNOW_KEY%%",
});
