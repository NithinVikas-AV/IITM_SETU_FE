/* Tests for the plain-language labels shown in every org app.
   Proves ids become names, attackers are flagged and amounts read the Indian way (NFR-06, FR-91).
   Depends on: plain_language.ts. */
import { describe, expect, it } from "vitest";
import {
  assetLabel, credentialLabel, formatInr, humanizeIds, humanizeSummary, incidentLabel, partyLabel, reasonSentence, toolLabel
} from "./plain_language";

describe("partyLabel", () => {
  it("prefers the agent over its organisation", () => {
    const label = partyLabel("AG-CMD · ORG-FR");
    expect(label.name).toBe("Tamil Nadu Fire and Rescue Services, Chennai");
    expect(label.role).toBe("Incident Commander's agent");
    expect(label.unknown).toBe(false);
  });

  it("flags senders nobody vouches for", () => {
    expect(partyLabel("ATK-NGO · unregistered").unknown).toBe(true);
  });

  it("keeps text it does not know", () => {
    expect(partyLabel("someone").name).toBe("someone");
  });
});

describe("labels", () => {
  it("names tools, credentials, assets and incidents", () => {
    expect(toolLabel("get_camp_needs")).toBe("Ask for camp needs");
    expect(toolLabel("brand_new_tool")).toBe("Brand new tool");
    expect(credentialLabel("T3 ReliefPartnerAccreditation (ORG-NGO)").name).toBe("Partner accreditation");
    expect(assetLabel("rn-BOAT-01")).toBe("Boat 01");
    expect(assetLabel("rn-KITS-LOT-A")).toBe("Kit lot A");
    expect(incidentLabel("INC-FLOOD-Z4")).toBe("Flood · Zone 4");
    expect(incidentLabel("Zone-4")).toBe("Zone 4");
    expect(incidentLabel("VLC-03")).toBe("Camp VLC-03");
    expect(humanizeIds("ORG-BC gateway (AG-COOP)")).toBe("Marina Fishermen Boat Co-operative gateway (Co-op agent)");
  });

  it("reads a backend summary aloud", () => {
    expect(humanizeSummary("INC-FLOOD-Z4 Zone-4 max 1000000 INR")).toBe("Flood · Zone 4 Zone 4 up to ₹10 L");
  });

  it("formats rupees in lakh and crore", () => {
    expect(formatInr(1000000)).toBe("₹10 L");
    expect(formatInr(750000)).toBe("₹7.5 L");
    expect(formatInr(25000)).toBe("₹25,000");
  });

  it("prefers the backend's explanation, then the code's sentence, then the code", () => {
    expect(reasonSentence("RESOURCE_TAKEN", "From backend")).toBe("From backend");
    expect(reasonSentence("POLICY:max_spend")).toMatch(/rules/);
    expect(reasonSentence("SOMETHING_NEW")).toBe("SOMETHING_NEW");
  });
});
