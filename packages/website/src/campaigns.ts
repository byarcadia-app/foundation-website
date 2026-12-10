// App Store Campaign links: App Store Connect counts first-time downloads per campaign (`ct`) under the
// provider token (`pt`).

/** The App Store page of the app, with no Campaign parameters. */
export const appStoreUrl = (appStoreId: string): string =>
  `https://apps.apple.com/app/id${appStoreId}`;

/** `storeUrl` with the parameters Apple reads: `pt`, `ct` and `mt=8` (the App Store). */
export const withCampaign = (storeUrl: string, providerToken: string, campaign: string): string => {
  const url = new URL(storeUrl);
  url.searchParams.set("pt", providerToken);
  url.searchParams.set("ct", campaign);
  url.searchParams.set("mt", "8");
  return String(url);
};
