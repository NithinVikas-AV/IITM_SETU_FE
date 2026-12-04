/* Tests for the per-org data filters.
   Proves each org app sees only requests, credentials and switches it is party to (FR-80, BR-08).
   Depends on: party_filters.ts, app_brands.ts, demo_snapshot.ts. */
import { describe, expect, it } from "vitest";
import { APP_BRANDS } from "../brand/app_brands";
import { DEMO_SNAPSHOT } from "./demo_snapshot";
import {
  OPERATOR, mentionsParty, newestFirst, requestsFor, switchesControlledBy, switchesFor, trianglesFor
} from "./party_filters";

describe("mentionsParty", () => {
  it("matches whole ids only", () => {
    expect(mentionsParty("AG-CMD · ORG-FR", ["ORG-FR"])).toBe(true);
    expect(mentionsParty("ORG-FRX", ["ORG-FR"])).toBe(false);
  });
});

describe("requestsFor", () => {
  it("gives the co-op only requests it sent or received", () => {
    const rows = requestsFor(APP_BRANDS.boatcoop, DEMO_SNAPSHOT.requests);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => `${row.requester} ${row.counterparty}`.includes("ORG-BC"))).toBe(true);
  });

  it("never shows the NGO a boat requisition between other orgs", () => {
    const rows = requestsFor(APP_BRANDS.ngo, DEMO_SNAPSHOT.requests);
    expect(rows.some((row) => row.tool === "requisition_resource")).toBe(false);
  });

  it("gives the auditor everything", () => {
    expect(requestsFor(APP_BRANDS.auditor, DEMO_SNAPSHOT.requests)).toHaveLength(DEMO_SNAPSHOT.requests.length);
  });
});

describe("trianglesFor and switchesFor", () => {
  it("shows the commander its own mandates", () => {
    const credentials = trianglesFor(APP_BRANDS.rescue, DEMO_SNAPSHOT.triangles).map((item) => item.credential);
    expect(credentials).toEqual(expect.arrayContaining(["T1", "T2"]));
  });

  it("shows the NGO the switches that can stop it", () => {
    const subjects = switchesFor(APP_BRANDS.ngo, DEMO_SNAPSHOT.kill_switches).map((entry) => entry.subject);
    expect(subjects).toEqual(["AG-NGO", "ORG-NGO"]);
  });
});

describe("switchesControlledBy", () => {
  const { kill_switches: switches, agents } = DEMO_SNAPSHOT;
  const subjects = (org: string) => switchesControlledBy(org, switches, agents).map((entry) => entry.credential.slice(0, 2));

  it("FR-71: the district controls the mandates and accreditations it issued", () => {
    expect(subjects("ORG-DA")).toEqual(["T3", "T2"]);
  });

  it("FR-70: each org pauses its own agent", () => {
    expect(subjects("ORG-FR")).toEqual(["T1"]);
    expect(subjects("ORG-BC")).toEqual(["T1"]);
  });

  it("FR-72: only the operator expels", () => {
    expect(subjects(OPERATOR)).toEqual(["T0"]);
  });
});

describe("newestFirst", () => {
  it("puts the latest entry on top without changing the input", () => {
    const items = [{ at: "2026-12-06T06:00:00Z" }, { at: "2026-12-06T07:00:00Z" }];
    expect(newestFirst(items)[0]?.at).toBe("2026-12-06T07:00:00Z");
    expect(items[0]?.at).toBe("2026-12-06T06:00:00Z");
  });
});
