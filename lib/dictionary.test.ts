import { describe, expect, it } from "vitest";
import { dictionaries, fillLabel } from "./dictionary";

describe("fillLabel", () => {
  it("fills the source name in the English and German status lines", () => {
    expect(fillLabel(dictionaries.en.resultsReadyBody, "Checkout")).toBe(
      "Notes for Checkout.",
    );
    expect(fillLabel(dictionaries.en.analysisReading, "Home")).toBe("Reading Home…");
    expect(fillLabel(dictionaries.de.analysisFailedBody, "Startseite")).toBe(
      "Die Prüfung von Startseite wurde nicht abgeschlossen.",
    );
  });

  it("replaces every placeholder and leaves other text alone", () => {
    expect(fillLabel("Notes for {label}. Reading {label}.", "Settings")).toBe(
      "Notes for Settings. Reading Settings.",
    );
    expect(fillLabel(dictionaries.en.resultsEmpty, "Checkout")).toBe(
      dictionaries.en.resultsEmpty,
    );
    expect(fillLabel("Notes for {label}.", "")).toBe("Notes for .");
  });
});
