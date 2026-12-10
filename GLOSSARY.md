# byArcadia website foundation

The shared building blocks of the websites of byArcadia's iOS apps: one site per app that sends people from search to the App Store and hosts the legal pages the listing links to.

## Language

### Sites

**Consumer Site**:
The website of one byArcadia iOS app, in its own repository, that installs the Packages of this repository.
_Avoid_: landing page (for the whole site), app website, client site

**Source Site**:
The Consumer Site the Packages are extracted from: the Daylight Arc website (`byarcadia-app/daylight-arc-website`).
_Avoid_: reference site, template site

**Site config**:
The facts one Consumer Site gives the Packages: its app's name, domain, App Store ID, Locales, maker and contact.
_Avoid_: settings, options

### Units

**Package**:
A unit published to npm under `@byarcadia-app/*` that a Consumer Site installs and versions on its own.
_Avoid_: module, library

**Scaffold**:
The files a new Consumer Site starts from, copied once by `@byarcadia-app/create-website` and owned by the site from then on.
_Avoid_: starter, boilerplate, template repository

**Package skill**:
An agent skill a Package ships in its tarball, named `byarcadia-app-website` or `byarcadia-app-website-<area>`, that a Consumer Site links with its skills sync.
_Avoid_: plugin, prompt

**Taste baseline**:
The design rules every Consumer Site keeps, whatever its app looks like. A site's own `DESIGN.md` says where it follows the app instead.
_Avoid_: style guide, theme

### Pages

**Landing**:
The home page of a Consumer Site in each Locale: what the app does, why it matters, and the App Store CTA.
_Avoid_: homepage, index, hero page

**Guide**:
An evergreen article that answers one search question the app helps with, cites its primary sources and ends in the App Store CTA. Guides live under `/guides/`.
_Avoid_: blog post, post, article

**Legal page**:
The Privacy Policy or the Terms. The English version is binding.
_Avoid_: policy page, EULA

**About page**:
The page that names the maker and byArcadia. The byline of every Guide links to it.
_Avoid_: team page, company page

**Locale**:
One language of a Consumer Site: `en` at the root, any other under its prefix. A site has the Locales of its app.
_Avoid_: language version, translation

**Twin**:
The same page in another Locale. Only pages that have a Twin carry hreflang links.
_Avoid_: translation, alternate

**Markdown twin**:
The `index.md` the build writes beside a page's `index.html`, served to a client that asks for `text/markdown`.
_Avoid_: markdown copy, md version

### Reaching the App Store

**App Store CTA**:
Apple's official "Download on the App Store" badge in the page's Locale that leads to the app's App Store page as a Campaign link.
_Avoid_: download button

**Campaign link**:
An App Store link tagged with the provider token and a campaign named `site-<page type>-<placement>-<locale>`, so App Store Connect counts the downloads each link brings.
_Avoid_: tracking link, UTM link

### Checking

**Gate**:
`pnpm check`: the Steps (lint, format, type check, tests, build), then the Checks that judge the tree. A pull request passes it in CI before it merges.
_Avoid_: CI, pipeline
