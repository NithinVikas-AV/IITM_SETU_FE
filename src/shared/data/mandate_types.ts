/* Typed mandate records and their terms, field for field as the credential schemas in the main repo define them.
   Terms mirror rahatnet/config/schemas/rn-c-star-incident-command-v1.json (T2) and rn-c-star-partner-accreditation-v1.json (T3).
   Used by: mandate_store.ts, mandate_rules.ts, district mandate views. Depends on: console_types.ts. */
import type { CredentialState } from "./console_types";

/** T2 IncidentCommandMandate claims. Party fields hold config ids (AG-CMD, ORG-FR); the issuer resolves DIDs. */
export interface IncidentCommandTerms {
  incident_id: string;
  incident_type: string;
  issued_by_role: string;
  commander_agent: string;
  commander_home_org: string;
  area: string[];
  actions: string[];
  max_spend_inr: number;
  human_approval_above_inr: number;
  allowed_counterparty_types: string[];
  valid_until: string;
}

export type PartnerType = "resource_provider" | "relief_ngo";

/** T3 ReliefPartnerAccreditation claims. `partner_did` holds the org id (ORG-BC) until issuance. */
export interface PartnerAccreditationTerms {
  partner_did: string;
  partner_type: PartnerType;
  resource_categories: string[];
  hazards: string[];
  capabilities: string[];
  operating_districts: string[];
  capacity_note: string;
  valid_until: string;
}

interface MandateBase {
  credential_id: string;
  schema_id: string;
  issuer_org: string;
  holder: string;
  status: CredentialState;
  issued_at: string;
  /** Staff ID or role label that signed it, never a person's name. */
  issued_by: string;
  /** The mandate this one replaced when its terms were changed, and why. */
  supersedes: string | null;
  superseded_by: string | null;
  change_note: string | null;
}

export interface IncidentMandateRecord extends MandateBase { kind: "T2"; terms: IncidentCommandTerms; spent_inr: number }
export interface PartnerMandateRecord extends MandateBase { kind: "T3"; terms: PartnerAccreditationTerms }
export type MandateRecord = IncidentMandateRecord | PartnerMandateRecord;
export type MandateKind = MandateRecord["kind"];
export type MandateTerms = MandateRecord["terms"];

/** A drafted T2 waiting for the Collector: the terms can still be changed before signing. */
export interface MandateDraft {
  approval_id: string;
  incident_id: string;
  drafted_by: string;
  terms: IncidentCommandTerms;
  decided: "approved" | "rejected" | null;
}

/** What changed between two versions of the terms, for the "you are changing" list. */
export interface TermChange { label: string; before: string; after: string }
