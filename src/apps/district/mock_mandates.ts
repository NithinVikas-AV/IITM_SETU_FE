/* MOCK mandate terms for the Collector's "Mandates" tab: the values inside each credential the district issues.
   UI prototype only: nothing here comes from or goes to the backend yet; edits live in page state (T1–T4 shapes).
   Used by: mandates_view.tsx, mandate_values.tsx, mandate_editor.tsx. Depends on: console_types.ts. */
import type { CredentialState } from "../../shared/data/console_types";

export type MandateKind = "T2" | "T3" | "T4";
export type MandateAction = "requisition_resource" | "commit_relief_supplies" | "get_camp_needs" | "approve_request";

export interface ResourceCap { category: string; max: number; used: number }

export interface MandateTerms {
  id: string;
  kind: MandateKind;
  holder: string;
  incident: string | null;
  zones: string[];
  actions: MandateAction[];
  resources: ResourceCap[];
  spendCeilingInr: number;
  spentInr: number;
  approvalThresholdInr: number;
  issuedAt: string;
  validHours: number;
  disclosable: string[];
  status: CredentialState;
  signedBy: string;
}

export const ZONES = ["Zone-1", "Zone-2", "Zone-3", "Zone-4", "Zone-5"];
export const DURATIONS = [12, 24, 48, 72];
export const CATEGORIES = ["boat", "earth_mover", "water_tanker", "food_kit"];
export const DISCLOSABLE_FIELDS = ["zone", "spend_ceiling", "approval_threshold", "expiry", "resource_caps"];

export const HOLDERS: { id: string; kinds: MandateKind[] }[] = [
  { id: "AG-CMD", kinds: ["T2"] },
  { id: "ORG-BC", kinds: ["T3"] },
  { id: "ORG-NGO", kinds: ["T3"] },
  { id: "AG-CAMP", kinds: ["T4"] }
];

export const ACTION_WORD: Record<MandateAction, string> = {
  requisition_resource: "Requisition boats and machines",
  commit_relief_supplies: "Commit relief kits",
  get_camp_needs: "Read camp need counts",
  approve_request: "Approve partner requests"
};

/** An ISO time `hours` before now, so the mock countdowns look real whenever the page is opened. */
function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3_600_000).toISOString();
}

export const MOCK_MANDATES: MandateTerms[] = [
  {
    id: "MND-T2-0007", kind: "T2", holder: "AG-CMD", incident: "INC-FLOOD-Z4", zones: ["Zone-4"],
    actions: ["requisition_resource"],
    resources: [{ category: "boat", max: 3, used: 1 }, { category: "earth_mover", max: 2, used: 0 }],
    spendCeilingInr: 1_000_000, spentInr: 420_000, approvalThresholdInr: 200_000,
    issuedAt: hoursAgo(30), validHours: 72, disclosable: ["zone", "spend_ceiling", "approval_threshold", "expiry"],
    status: "active", signedBy: "DA-COLLECTOR-01"
  },
  {
    id: "MND-T3-0002", kind: "T3", holder: "ORG-BC", incident: null, zones: ["Zone-3", "Zone-4"],
    actions: ["requisition_resource"],
    resources: [{ category: "boat", max: 6, used: 1 }],
    spendCeilingInr: 0, spentInr: 0, approvalThresholdInr: 0,
    issuedAt: hoursAgo(600), validHours: 720, disclosable: ["zone", "resource_caps"],
    status: "active", signedBy: "DA-COLLECTOR-01"
  },
  {
    id: "MND-T3-0003", kind: "T3", holder: "ORG-NGO", incident: null, zones: ["Zone-4", "Zone-5"],
    actions: ["commit_relief_supplies"],
    resources: [{ category: "food_kit", max: 2000, used: 1164 }],
    spendCeilingInr: 500_000, spentInr: 310_000, approvalThresholdInr: 100_000,
    issuedAt: hoursAgo(500), validHours: 720, disclosable: ["zone", "resource_caps"],
    status: "paused", signedBy: "DA-COLLECTOR-01"
  },
  {
    id: "MND-T4-0011", kind: "T4", holder: "AG-CAMP", incident: "INC-FLOOD-Z4", zones: ["Zone-4"],
    actions: ["get_camp_needs"], resources: [],
    spendCeilingInr: 0, spentInr: 0, approvalThresholdInr: 0,
    issuedAt: hoursAgo(20), validHours: 24, disclosable: ["zone", "expiry"],
    status: "active", signedBy: "DA-CAMP-OFFICER-02"
  }
];

/** A blank mandate for the "Issue new" form, prefilled with the usual incident defaults. */
export function blankMandate(): MandateTerms {
  return {
    id: `MND-NEW-${Math.floor(Math.random() * 9000 + 1000)}`, kind: "T2", holder: "AG-CMD", incident: "INC-FLOOD-Z4",
    zones: ["Zone-4"], actions: ["requisition_resource"], resources: [{ category: "boat", max: 2, used: 0 }],
    spendCeilingInr: 500_000, spentInr: 0, approvalThresholdInr: 100_000, issuedAt: new Date().toISOString(),
    validHours: 72, disclosable: ["zone", "expiry"], status: "active", signedBy: "DA-COLLECTOR-01"
  };
}

/** Rupees in Indian grouping, e.g. ₹10,00,000. */
export function rupees(amount: number): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

/** Hours left before the mandate lapses (never below zero). */
export function hoursLeft(terms: MandateTerms): number {
  const end = new Date(terms.issuedAt).getTime() + terms.validHours * 3_600_000;
  return Math.max(0, (end - Date.now()) / 3_600_000);
}

/** The expiry as a short local date-time, e.g. "Sat 7 Dec, 14:00". */
export function expiryText(terms: MandateTerms): string {
  const end = new Date(new Date(terms.issuedAt).getTime() + terms.validHours * 3_600_000);
  return end.toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

/** Problems that would make the gateway refuse this mandate; empty when it can be issued. */
export function mandateProblems(terms: MandateTerms): string[] {
  const problems: string[] = [];
  if (terms.zones.length === 0) problems.push("Pick at least one zone.");
  if (terms.actions.length === 0) problems.push("Allow at least one action.");
  if (terms.approvalThresholdInr > terms.spendCeilingInr) problems.push("The approval threshold cannot be above the spending limit.");
  if (terms.resources.some((cap) => cap.max < 1)) problems.push("Each resource limit must be at least 1.");
  return problems;
}
