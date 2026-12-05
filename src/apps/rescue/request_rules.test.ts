/* Tests for the local boat-request rules: zone, hard limit, approval limit and verification down.
   Pins the outcomes the Figma screens show: REQ for 6 boats waits, SOS 305 in Zone-7 is denied, verification down holds (BR-02, BR-03, BR-04, BR-11).
   Used by: vitest. Depends on: request_rules.ts, rescue_story.ts. */
import { describe, expect, it } from "vitest";
import { draftFigures, outcomeFor, sendDraft } from "./request_rules";
import { DEFAULT_DRAFT, ZONE7_DRAFT } from "./rescue_story";

describe("boat request rules", () => {
  it("values 6 motor boats for a day at ₹1,20,000 and sends them to the Collector", () => {
    const figures = draftFigures(DEFAULT_DRAFT);
    expect(figures.valueInr).toBe(120_000);
    expect(figures.people).toBe(18);
    expect(outcomeFor(figures, true)).toBe("waiting");
  });

  it("denies SOS 305 because Zone-7 is outside the mandate, and skips availability", () => {
    const outcome = sendDraft(ZONE7_DRAFT, true, 0);
    expect(outcome.kind).toBe("denied");
    expect(outcome.title).toBe("Boats for Zone-7 were not requested");
    expect(outcome.checks.map((check) => check.result)).toEqual(["pass", "fail", "pass", "waiting"]);
  });

  it("denies anything above ₹5,00,000 and commits small requests", () => {
    expect(outcomeFor(draftFigures({ ...DEFAULT_DRAFT, count: "9", days: "3" }), true)).toBe("denied");
    expect(outcomeFor(draftFigures({ ...DEFAULT_DRAFT, count: "2" }), true)).toBe("committed");
  });

  it("holds a valid request while verification is down", () => {
    expect(sendDraft(DEFAULT_DRAFT, false, 1).kind).toBe("held");
  });
});
