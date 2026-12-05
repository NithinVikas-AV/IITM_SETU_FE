/* Rules and words for mandate terms: the choices offered, what the schema refuses, and what changed between versions.
   Checks match the JSON schemas (minItems 1, integers ≥ 0) plus the Collector's own rule: threshold ≤ limit (FR-11, FR-15).
   Used by: mandate_store.ts, district mandate views, mandate_rules.test.ts. Depends on: mandate_types.ts, plain_language.ts. */
import type { IncidentCommandTerms, MandateTerms, PartnerAccreditationTerms, TermChange } from "./mandate_types";
import { categoryLabel, formatInr, sentenceCase } from "./plain_language";

export const ZONES = ["Zone-1", "Zone-2", "Zone-3", "Zone-4", "Zone-5"];
export const T2_ACTIONS = ["request_info", "reserve_resource", "commit_spend"];
export const COUNTERPARTY_TYPES = ["resource_provider", "relief_ngo"];
export const RESOURCE_CATEGORIES = ["boat", "earth_mover", "water_tanker", "food_kit"];
export const HAZARD_KINDS = ["flood", "cyclone", "landslide", "earthquake"];
export const LIMIT_PRESETS = [500_000, 1_000_000, 1_500_000, 2_500_000];
export const THRESHOLD_PRESETS = [100_000, 250_000, 500_000, 1_000_000];
export const DURATION_PRESETS = [24, 48, 72];

export const ACTION_WORD: Record<string, string> = {
  request_info: "Ask partners for information",
  reserve_resource: "Reserve boats and machines",
  commit_spend: "Commit spending"
};
export const COUNTERPARTY_WORD: Record<string, string> = { resource_provider: "Resource providers", relief_ngo: "Relief NGOs" };

/** A list in words, e.g. "Zone-3, Zone-4", or "none". */
function listWord(items: string[], word: (item: string) => string = (item) => item): string {
  return items.length ? items.map(word).join(", ") : "none";
}

/** Short date-time in Indian English, e.g. "Sat 7 Dec, 14:00". */
export function dateWord(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

/** Hours from now until `iso` (never below zero). */
export function hoursUntil(iso: string): number {
  return Math.max(0, (new Date(iso).getTime() - Date.now()) / 3_600_000);
}

/** Problems the gateway or schema would refuse in a T2; empty means it can be signed. */
export function incidentProblems(terms: IncidentCommandTerms): string[] {
  const problems: string[] = [];
  if (terms.area.length === 0) problems.push("Pick at least one zone.");
  if (terms.actions.length === 0) problems.push("Allow at least one action.");
  if (terms.allowed_counterparty_types.length === 0) problems.push("Allow at least one kind of partner.");
  if (!Number.isInteger(terms.max_spend_inr) || terms.max_spend_inr < 0) problems.push("The spending limit must be a whole rupee amount.");
  if (terms.human_approval_above_inr > terms.max_spend_inr) problems.push("“Ask me above” cannot be higher than the spending limit.");
  if (hoursUntil(terms.valid_until) <= 0) problems.push("The end time must be in the future.");
  return problems;
}

/** Problems the schema would refuse in a T3; empty means it can be signed. */
export function partnerProblems(terms: PartnerAccreditationTerms): string[] {
  const problems: string[] = [];
  if (terms.resource_categories.length === 0) problems.push("Pick at least one resource the partner may supply.");
  if (terms.hazards.length === 0) problems.push("Pick at least one hazard.");
  if (terms.capacity_note.length > 256) problems.push("Keep the capacity note under 256 characters.");
  if (hoursUntil(terms.valid_until) <= 0) problems.push("The end time must be in the future.");
  return problems;
}

/** Problems for either kind of terms. */
export function termProblems(terms: MandateTerms): string[] {
  return "commander_agent" in terms ? incidentProblems(terms) : partnerProblems(terms);
}

type FieldWords<T> = [keyof T, string, (value: never) => string][];

const T2_FIELDS: FieldWords<IncidentCommandTerms> = [
  ["area", "Zones", (value: string[]) => listWord(value)],
  ["actions", "Actions", (value: string[]) => listWord(value, (action) => ACTION_WORD[action] ?? action)],
  ["max_spend_inr", "Spending limit", (value: number) => formatInr(value)],
  ["human_approval_above_inr", "Ask me above", (value: number) => formatInr(value)],
  ["allowed_counterparty_types", "May deal with", (value: string[]) => listWord(value, (type) => COUNTERPARTY_WORD[type] ?? type)],
  ["valid_until", "Ends", (value: string) => dateWord(value)]
];

const T3_FIELDS: FieldWords<PartnerAccreditationTerms> = [
  ["resource_categories", "May supply", (value: string[]) => listWord(value, categoryLabel)],
  ["hazards", "Hazards", (value: string[]) => listWord(value, sentenceCase)],
  ["operating_districts", "Districts", (value: string[]) => listWord(value)],
  ["capabilities", "Capabilities", (value: string[]) => listWord(value)],
  ["capacity_note", "Capacity", (value: string) => value || "—"],
  ["valid_until", "Ends", (value: string) => dateWord(value)]
];

/** The fields of these terms as label + words, in display order. */
export function termRows(terms: MandateTerms): { label: string; value: string }[] {
  const fields = ("commander_agent" in terms ? T2_FIELDS : T3_FIELDS) as FieldWords<MandateTerms>;
  return fields.map(([key, label, word]) => ({ label, value: word(terms[key] as never) }));
}

/** Every field whose words differ between the old and new terms. */
export function termChanges(before: MandateTerms, after: MandateTerms): TermChange[] {
  const old = termRows(before);
  return termRows(after)
    .map((row, index) => ({ label: row.label, before: old[index]?.value ?? "", after: row.value }))
    .filter((change) => change.before !== change.after);
}
