/* Tests for the mandate rules and the mandate store: what is refused locally, the change list, and what is sent to the backend.
   The store holds no mandates itself: every action is a backend call and the book is re-read after it (FR-11, FR-81, spec §11).
   Run by: vitest. Depends on: mandate_rules.ts, mandate_store.ts, mandate_mock_data.ts, console_api.ts. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ISSUED_BY_ROLE, hoursFromNow } from "./mandate_mock_data";
import { incidentProblems, termChanges } from "./mandate_rules";
import { amendMandate, decideDraft, issueMandate, readMandateBook, refreshMandateBook, resetMandateBook, setMandatePaused } from "./mandate_store";
import type { IncidentCommandTerms, PartnerAccreditationTerms } from "./mandate_types";

/** Flood-profile T2 terms for the tests. */
function floodTerms(): IncidentCommandTerms {
  return {
    incident_id: "INC-FLOOD-Z4", incident_type: "flood", issued_by_role: ISSUED_BY_ROLE, commander_agent: "AG-CMD",
    commander_home_org: "ORG-FR", area: ["Zone-4"], actions: ["request_info", "reserve_resource", "commit_spend"],
    max_spend_inr: 1_000_000, human_approval_above_inr: 500_000,
    allowed_counterparty_types: ["resource_provider", "relief_ngo"], valid_until: hoursFromNow(72)
  };
}

/** Boat co-op accreditation terms for the tests. */
function partnerTerms(): PartnerAccreditationTerms {
  return {
    partner_did: "ORG-BC", partner_type: "resource_provider", resource_categories: ["boat"], hazards: ["flood", "cyclone"],
    capabilities: [], operating_districts: ["Chennai"], capacity_note: "6 boats", valid_until: hoursFromNow(24 * 90)
  };
}

interface Sent { url: string; method: string; body: unknown }

/** Replace fetch with a fake backend: records every call, answers `reply` (or a refusal body) for each. */
function fakeBackend(reply: unknown, status = 200): Sent[] {
  const sent: Sent[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    sent.push({ url, method: init?.method ?? "GET", body: init?.body ? JSON.parse(String(init.body)) : undefined });
    return new Response(JSON.stringify(reply), { status });
  }));
  return sent;
}

describe("mandate rules", () => {
  it("accepts the flood terms as they are", () => {
    expect(incidentProblems(floodTerms())).toEqual([]);
  });

  it("refuses a threshold above the limit, no zone, and a past end time", () => {
    const terms = { ...floodTerms(), area: [], human_approval_above_inr: 2_000_000, valid_until: hoursFromNow(-1) };
    expect(incidentProblems(terms)).toHaveLength(3);
  });

  it("lists only the fields that changed, in words", () => {
    const changes = termChanges(floodTerms(), { ...floodTerms(), max_spend_inr: 1_500_000 });
    expect(changes).toEqual([{ label: "Spending limit", before: "₹10 L", after: "₹15 L" }]);
  });
});

describe("mandate store", () => {
  beforeEach(() => resetMandateBook());
  afterEach(() => vi.unstubAllGlobals());

  it("starts empty and reads the book from the backend", async () => {
    expect(readMandateBook()).toEqual({ mandates: [], drafts: [] });
    const sent = fakeBackend({ mandates: [], drafts: [{ approval_id: "apr-1", incident_id: "INC-FLOOD-Z4", drafted_by: "AG-CMD", terms: floodTerms(), decided: null }] });
    await refreshMandateBook();
    expect(sent[0]).toMatchObject({ url: "/rahatnet/v1/console/mandates", method: "GET" });
    expect(readMandateBook().drafts).toHaveLength(1);
  });

  it("approving a draft sends the edited terms to the decision route", async () => {
    const sent = fakeBackend({});
    await decideDraft("apr-1", true, { ...floodTerms(), max_spend_inr: 500_000 });
    expect(sent[0]).toMatchObject({ url: "/rahatnet/v1/console/approvals/apr-1/decision", method: "POST" });
    expect(sent[0]?.body).toMatchObject({ approve: true, terms: { max_spend_inr: 500_000 } });
  });

  it("rejecting a draft sends no terms", async () => {
    const sent = fakeBackend({});
    await decideDraft("apr-1", false, floodTerms());
    expect(sent[0]?.body).toEqual({ approve: false });
  });

  it("amending posts the new terms and note to the amend route and returns the new record", async () => {
    const sent = fakeBackend({ credential_id: "cred-2", supersedes: "cred-1" });
    const next = await amendMandate("cred-1", partnerTerms(), "Cyclone season over");
    expect(sent[0]).toMatchObject({ url: "/rahatnet/v1/console/mandates/cred-1/amend", method: "POST" });
    expect(sent[0]?.body).toMatchObject({ note: "Cyclone season over" });
    expect(next.credential_id).toBe("cred-2");
  });

});

describe("mandate store: issuing, pausing and refusals", () => {
  beforeEach(() => resetMandateBook());
  afterEach(() => vi.unstubAllGlobals());

  it("pausing and reinstating go through the kill-switch route", async () => {
    const sent = fakeBackend({});
    await setMandatePaused("cred-1", true);
    await setMandatePaused("cred-1", false);
    expect(sent.filter((call) => call.method === "POST").map((call) => call.body)).toEqual([
      { credential_id: "cred-1", state: "paused" }, { credential_id: "cred-1", state: "active" }
    ]);
  });

  it("issuing posts the terms to the mandates route", async () => {
    const sent = fakeBackend({ credential_id: "cred-9" });
    await issueMandate(partnerTerms());
    expect(sent[0]).toMatchObject({ url: "/rahatnet/v1/console/mandates", method: "POST" });
  });

  it("refuses terms the schema would refuse without calling the backend", async () => {
    const sent = fakeBackend({});
    await expect(issueMandate({ ...partnerTerms(), resource_categories: [] })).rejects.toThrow(/at least one resource/);
    expect(sent).toHaveLength(0);
  });

  it("shows the backend's own reason when it refuses", async () => {
    fakeBackend({ detail: { code: "DRAFT_REJECTED", message: "area must equal the alerted zone" } }, 422);
    await expect(decideDraft("apr-1", true, floodTerms())).rejects.toThrow("area must equal the alerted zone");
  });
});
