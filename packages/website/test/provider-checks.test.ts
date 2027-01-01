import { describe, expect, it } from "vitest";

import { providerProblems } from "../src/testing/legal-tests.ts";

const postalAddress = { street: "1 Test Street", locality: "00-001 Testville" };

describe("the check of the provider's details on the About page", () => {
  it("finds them across line breaks, marks and entities", () => {
    const html =
      "<main><p>1 Test&nbsp;Street<br>00-001 <strong>Testville</strong></p><p>NIP: 1234567890</p></main>";
    expect(providerProblems(html, { postalAddress, taxId: "1234567890" })).toEqual([]);
  });

  it("names each value the page lacks", () => {
    expect(
      providerProblems("<main><p>1 Test Street</p></main>", { postalAddress, taxId: "1234567890" }),
    ).toEqual([
      "the About page does not show postalAddress.locality: 00-001 Testville",
      "the About page does not show taxId: 1234567890",
    ]);
  });

  it("asks for no tax number when the Site config holds none", () => {
    const html = "<main><p>1 Test Street, 00-001 Testville</p></main>";
    expect(providerProblems(html, { postalAddress, taxId: undefined })).toEqual([]);
  });

  it("does not take the footer or a comment for the page's text", () => {
    const html =
      "<main><!-- 1 Test Street, 00-001 Testville --></main><footer>1 Test Street, 00-001 Testville</footer>";
    expect(providerProblems(html, { postalAddress, taxId: undefined })).toHaveLength(2);
  });
});
