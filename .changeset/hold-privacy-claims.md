---
"@byarcadia-app/website": minor
---

**Breaking:** `registerSiteTests` fails on a sentence that promises what the phone, a report or a vendor does with a person's data, such as "your notes never leave your phone". **Expect the tests of a site that already runs to turn red when it takes this version**, with no change of its own: a line such as "your notes stay on your iPhone", a heading included, fails. The check has no switch, so a site that is not ready to correct its texts stays on its version.

- **What it reads.** Every page of the build, with its headings, title, description, image names and JSON-LD, then `llms.txt` and the agent skill. It knows wordings in English, German and Polish, the ones `@byarcadia-app/scripts` holds an app's texts to. A Locale in any other language shows as a skipped test, and a person reviews it.
- **A new site** has the check from its first day.
- **A site that already runs** installs this version and runs `pnpm test`. Each failure names the page, the sentence and an example of a wording that holds. Correct the sentence by `references/privacy-claims.md` of `byarcadia-app-website-sync`, in every Locale.
- **A true sentence that only reads like a promise** gets an exception with its reason in `tests/site.test.ts`. A sentence that says only that the maker does not receive, see or store payment details, such as "we do not receive your payment details", passes and needs none. An exception looks like this:

  ```ts
  registerSiteTests({
    config: siteConfig,
    siteDir: () => inject("siteDir"),
    privacyExceptions: [
      {
        sentence: "Sample Notes says that your notes never leave your phone.",
        reason: "quotes another app's own claim and names that app",
      },
    ],
  });
  ```

  An exception without a reason fails, and so does one that covers nothing.
