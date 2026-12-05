/* MOCK: what the Relief Partner sees in the demo flood: camp counts, its mandate, field reports, kit lots and past requests.
   Schema-shaped stand-ins until the backend serves GET /camps/needs, GET /mandates/AG-NGO, GET /field-reports and GET /requests?agent=AG-NGO; live rows replace them where they exist (BR-07, BR-08, HR-09).
   Used by: ngo_app.tsx and the ngo_* screens. Depends on: flood_story.ts, console_types.ts. */
import type { CampNeedsCounts, StockView } from "../../shared/data/console_types";
import { INCIDENT, kitCap } from "../../shared/data/flood_story";

export type CampStatus = "short" | "critical" | "covered";

/** One camp's published counts (AG-CAMP publishes counts, never names). */
export interface CampRow {
  id: string;
  name: string;
  people: number;
  underFive: number;
  kitsInStock: number;
  /** Litres of drinking water short over 3 days; null when the camp has not published it. */
  waterShort: number | null;
  updated: string;
  status: CampStatus;
}

export const CAMPS: CampRow[] = [
  { id: "CAMP-HILL", name: "Hill School camp", people: 240, underFive: 18, kitsInStock: 420, waterShort: 360, updated: "14:32", status: "short" },
  { id: "CAMP-GOVT", name: "Govt. College camp", people: 185, underFive: 9, kitsInStock: 0, waterShort: 740, updated: "13:58", status: "critical" },
  { id: "CAMP-STM", name: "St. Mary's camp", people: 410, underFive: 31, kitsInStock: 1300, waterShort: 120, updated: "13:50", status: "covered" },
  { id: "CAMP-PNC", name: "Panchayat hall", people: 96, underFive: 6, kitsInStock: 248, waterShort: 0, updated: "12:15", status: "short" }
];

/** Kits a camp still needs to cover three days: the cap minus what it holds. */
export function kitsShort(camp: CampRow): number {
  return Math.max(0, kitCap(camp.people) - camp.kitsInStock);
}

/** A live camp-needs credential as a table row; stock and water are not in the credential, so they show as unknown. */
export function campFromCounts(counts: CampNeedsCounts): CampRow {
  const known = CAMPS.find((camp) => camp.id === counts.camp_id);
  return {
    id: counts.camp_id, name: known?.name ?? `Camp ${counts.camp_id}`, people: counts.headcount, underFive: counts.infants,
    kitsInStock: known?.kitsInStock ?? 0, waterShort: known?.waterShort ?? null, updated: known?.updated ?? "live", status: known?.status ?? "short"
  };
}

export const MANDATE: [string, string][] = [
  ["Zone", INCIDENT.zone], ["Allowed", "Request kits, file reports"], ["Granted by", "District Collector"]
];

export type ItemKind = "food" | "water" | "baby";

export const ITEMS: { value: ItemKind; label: string; sub: string; unit: string; noun: string }[] = [
  { value: "food", label: "Food kits", sub: "1 kit feeds 1 person for 1 day", unit: "kits", noun: "food kits" },
  { value: "water", label: "Drinking water", sub: "20-litre cans", unit: "cans", noun: "water cans" },
  { value: "baby", label: "Baby food", sub: "Packs for under-5", unit: "packs", noun: "baby food packs" }
];

/** The story's open request: REQ-0121, 900 kits for Hill School, above the 720 cap. */
export const STORY_REQUEST = { id: "REQ-0121", quantity: 900, sentAt: "15:20", waiting: "11 min", expiresHours: 72 } as const;

/** Kit lots at the Boat Co-operative that a released request is supplied from. */
export const LOTS: StockView[] = [
  { asset_id: "KIT-LOT-A", resource_category: "food_kits", quantity: 1164, committed_to: null },
  { asset_id: "KIT-LOT-B", resource_category: "food_kits", quantity: 400, committed_to: null }
];

export type Condition = "Good" | "Needs attention" | "Urgent";
export const CONDITION_OPTIONS: Condition[] = ["Good", "Needs attention", "Urgent"];

export const CONDITION_AREAS = ["Drinking water", "Toilets and sanitation", "Food distribution", "Medical care", "Shelter and space"] as const;
export type ConditionArea = (typeof CONDITION_AREAS)[number];

export const START_CONDITIONS: Record<ConditionArea, Condition> = {
  "Drinking water": "Needs attention", "Toilets and sanitation": "Good", "Food distribution": "Needs attention",
  "Medical care": "Urgent", "Shelter and space": "Good"
};

export const START_NOTE =
  "Water tanker arrived 2 hours late; about 60 people queued at noon. Two children with fever; the camp nurse has run out of paracetamol.";

export interface FieldReport { camp: string; when: string; summary: string }

export const REPORTS: FieldReport[] = [
  { camp: "St. Mary's camp", when: "12:40 · Today", summary: "Water good; medical needs attention" },
  { camp: "Govt. College camp", when: "09:15 · Today", summary: "Food urgent, 555 kits short" },
  { camp: "Hill School camp", when: "Yesterday · 17:20", summary: "All conditions good" }
];

export const READERS: [string, string][] = [
  ["Collector", "Whole report"], ["Camp in-charge", "Whole report"], ["Rescue", "Only if marked Urgent"]
];

export type RecordState = "released" | "waiting" | "denied" | "expired";

export interface RecordRow { id: string; what: string; camp: string; when: string; state: RecordState }

export const RECORDS: RecordRow[] = [
  { id: "REQ-0121", what: "900 food kits", camp: "Hill School camp", when: "Today 15:20", state: "waiting" },
  { id: "REQ-0114", what: "400 food kits", camp: "Hill School camp", when: "Today 13:05", state: "released" },
  { id: "REQ-0109", what: "60 water cans", camp: "Govt. College camp", when: "Today 10:42", state: "released" },
  { id: "REQ-0098", what: "120 baby food packs", camp: "St. Mary's camp", when: "Yesterday 19:10", state: "expired" }
];
