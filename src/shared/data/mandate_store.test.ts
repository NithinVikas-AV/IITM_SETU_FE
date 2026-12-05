/* Tests for the mandate rules and the mandate book: what is refused, the change list, and amend = replace + revoke.
   Guards the behaviour the backend must keep when the store is swapped for real routes (FR-11, FR-81, spec §11).
   Run by: vitest. Depends on: mandate_rules.ts, mandate_store.ts, mandate_mock_data.ts. */
import { beforeEach, describe, expect, it } from "vitest";
import { ISSUED_BY_ROLE, T2_SCHEMA, T3_SCHEMA, hoursFromNow } from "./mandate_mock_data";
import { incidentProblems, termChanges } from "./mandate_rules";
import { amendMandate, decideDraft, issueMandate, readMandateBook, resetMandateBook, setMandatePaused } from "./mandate_store";
import type { IncidentCommandTerms, MandateRecord, PartnerAccreditationTerms } from "./mandate_types";

const SIGNER = "DA-COLLECTOR-01";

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

/** One mandate from the book by credential id. */
function mandate(id: string): MandateRecord | undefined {
  return readMandateBook().mandates.find((record) => record.credential_id === id);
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

describe("mandate book", () => {
  beforeEach(() => resetMandateBook());

  it("starts empty", () => {
    expect(readMandateBook()).toEqual({ mandates: [], drafts: [] });
  });

  it("amending issues a replacement and revokes the old mandate", async () => {
    const first = await issueMandate(partnerTerms(), SIGNER);
    const next = await amendMandate(first.credential_id, { ...partnerTerms(), hazards: ["flood"] }, SIGNER, "Cyclone season over");
    expect(mandate(first.credential_id)?.status).toBe("revoked");
    expect(mandate(first.credential_id)?.superseded_by).toBe(next.credential_id);
    expect(next.supersedes).toBe(first.credential_id);
    expect(next.change_note).toBe("Cyclone season over");
    expect(next.schema_id).toBe(T3_SCHEMA);
  });

  it("refuses to amend a mandate that was already replaced", async () => {
    const first = await issueMandate(partnerTerms(), SIGNER);
    await amendMandate(first.credential_id, partnerTerms(), SIGNER, "first change");
    await expect(amendMandate(first.credential_id, partnerTerms(), SIGNER, "again")).rejects.toThrow(/already been replaced/);
  });

  it("refuses terms the schema would refuse", async () => {
    await expect(issueMandate({ ...partnerTerms(), resource_categories: [] }, SIGNER)).rejects.toThrow(/at least one resource/);
  });

  it("approving a draft with edited terms issues a T2 with those terms", async () => {
    await decideDraft("apr-1", true, SIGNER, { ...floodTerms(), max_spend_inr: 2_500_000 });
    const issued = readMandateBook().mandates[0];
    expect(issued?.schema_id).toBe(T2_SCHEMA);
    expect(issued?.kind === "T2" && issued.terms.max_spend_inr).toBe(2_500_000);
  });

  it("pausing and reinstating flips the status", async () => {
    const first = await issueMandate(partnerTerms(), SIGNER);
    await setMandatePaused(first.credential_id, true);
    expect(mandate(first.credential_id)?.status).toBe("paused");
    await setMandatePaused(first.credential_id, false);
    expect(mandate(first.credential_id)?.status).toBe("active");
  });
});
