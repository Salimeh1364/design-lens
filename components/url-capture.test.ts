import { describe, expect, it } from "vitest";
import { parseWebsiteUrl } from "./url-capture";

describe("parseWebsiteUrl", () => {
  it("treats a bare host as https and returns an absolute URL", () => {
    expect(parseWebsiteUrl("example.com")).toBe("https://example.com/");
    expect(parseWebsiteUrl("  Example.COM/pricing  ")).toBe("https://example.com/pricing");
  });

  it("keeps an http or https address that is already absolute", () => {
    expect(parseWebsiteUrl("https://example.com/pricing?plan=pro")).toBe(
      "https://example.com/pricing?plan=pro",
    );
    expect(parseWebsiteUrl("http://localhost:3000/review")).toBe(
      "http://localhost:3000/review",
    );
  });

  it("rejects an empty field, a single-label host, and a non-web scheme", () => {
    expect(parseWebsiteUrl("")).toBeNull();
    expect(parseWebsiteUrl("   ")).toBeNull();
    expect(parseWebsiteUrl("intranet")).toBeNull();
    expect(parseWebsiteUrl("ftp://files.example.com")).toBeNull();
    expect(parseWebsiteUrl("https://")).toBeNull();
  });
});
