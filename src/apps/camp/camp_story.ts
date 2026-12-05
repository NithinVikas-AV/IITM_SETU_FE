/* MOCK: what the Hill School camp office sees in the demo flood: counts, needs, the on-site register, recipients and zone signals.
   Schema-shaped stand-ins until the backend serves GET /camps/{id}/needs (get_camp_needs) and POST /zone-signals; only counts ever leave the camp (BR-05, BR-08).
   Used by: camp_app.tsx and the camp_* screens. Depends on: console_types.ts, flood_story.ts, trust_checks.tsx. */
import type { TrustCheck } from "../../shared/components/trust_checks";
import type { CampNeedsCounts } from "../../shared/data/console_types";
import { INCIDENT, kitCap, liveOr } from "../../shared/data/flood_story";

export const CAMP_ID = "CAMP-HS-04";

/** The counts the camp publishes; households are kept on site only and are not in the shared schema. */
export interface CampCounts { people: number; households: number; under5: number; over60: number; medical: number }

export const STORY_NEEDS: CampNeedsCounts = {
  camp_id: CAMP_ID, incident_id: INCIDENT.id, headcount: 240, infants: 18, elderly: 22, medical_needs_count: 7, dietary_veg_count: 150, dietary_nonveg_count: 90
};
const STORY_HOUSEHOLDS = 61;

/** The camp's counts: the live camp_needs row when connected, otherwise the story row. */
export function baseCounts(live: boolean, rows: CampNeedsCounts[]): CampCounts {
  const row = liveOr(live, rows.filter((entry) => entry.camp_id === CAMP_ID), [STORY_NEEDS])[0] ?? STORY_NEEDS;
  return { people: row.headcount, households: STORY_HOUSEHOLDS, under5: row.infants, over60: row.elderly, medical: row.medical_needs_count };
}

/** One household entry in the on-site register (names never leave the device). */
export interface Household {
  id: string;
  head: string;
  members: number;
  under5: number;
  over60: number;
  medical: number;
  arrived: string;
  status: "current" | "corrected" | "superseded" | "hospital";
}

export const REGISTER: Household[] = [
  { id: "HH-0412", head: "Lakshmi R.", members: 4, under5: 1, over60: 0, medical: 0, arrived: "14:20", status: "current" },
  { id: "HH-0411", head: "Murugan S.", members: 6, under5: 2, over60: 1, medical: 1, arrived: "13:05", status: "current" },
  { id: "HH-0403", head: "Kavitha M.", members: 5, under5: 1, over60: 0, medical: 0, arrived: "13:10", status: "corrected" },
  { id: "HH-0403", head: "Kavitha M.", members: 4, under5: 1, over60: 0, medical: 0, arrived: "08:10", status: "superseded" },
  { id: "HH-0409", head: "Fathima B.", members: 3, under5: 0, over60: 1, medical: 1, arrived: "11:40", status: "hospital" },
  { id: "HH-0408", head: "Selvi K.", members: 5, under5: 1, over60: 0, medical: 0, arrived: "09:15", status: "current" },
  { id: "HH-0405", head: "Arjun P.", members: 2, under5: 0, over60: 2, medical: 0, arrived: "08:50", status: "current" },
  { id: "HH-0401", head: "Joseph A.", members: 7, under5: 2, over60: 1, medical: 0, arrived: "07:30", status: "current" }
];

/** One supply line for the next 3 days. */
export interface NeedRow { item: string; stock: number; needed: number }

/** Supplies needed for 3 days, worked out from the counts (food kits capped at headcount × 3, BR-07). */
export function needRows(counts: CampCounts): NeedRow[] {
  return [
    { item: "Food kits (1 per person per day)", stock: 420, needed: kitCap(counts.people) },
    { item: "Drinking water, litres", stock: 1800, needed: counts.people * 9 },
    { item: "Baby food packs", stock: 12, needed: counts.under5 * 3 },
    { item: "ORS packets", stock: 60, needed: 60 },
    { item: "Blankets", stock: 240, needed: counts.people }
  ];
}

export const ARRIVALS: [string, string][] = [
  ["14:20", "Household of 4 arrived from Ward 9"], ["13:10", "HH-0403 corrected: 5 members, not 4"],
  ["13:05", "Household of 6 arrived from Ward 7"], ["11:40", "2 people moved to district hospital"]
];

/** The counts as last published at 14:05, for the change column. */
export const LAST_PUBLISHED = { at: "14:05", people: 228, households: 58, under5: 17, over60: 21, medical: 9, kits: 684, water: 2052, babyFood: 51 };

/** One line of the publish preview: label, last published value, value now. */
export type PublishLine = [string, number, number];

/** The preview lines comparing the last publish with the counts now. */
export function publishLines(counts: CampCounts): PublishLine[] {
  const last = LAST_PUBLISHED;
  return [
    ["People in camp", last.people, counts.people], ["Households", last.households, counts.households],
    ["Children under 5", last.under5, counts.under5], ["Adults over 60", last.over60, counts.over60],
    ["Need medical attention", last.medical, counts.medical], ["Food kits needed, 3 days", last.kits, kitCap(counts.people)],
    ["Drinking water needed, litres", last.water, counts.people * 9], ["Baby food packs needed", last.babyFood, counts.under5 * 3]
  ];
}

/** An organisation that receives the camp's counts or signals. */
export interface Recipient { name: string; agent: string; role: string }

export const COUNT_RECIPIENTS: Recipient[] = [
  { name: "Relief", agent: "AG-NGO", role: "Plans food kits. Capped at headcount × 3 days." },
  { name: "Rescue", agent: "AG-CMD", role: "Plans evacuation and boat routes." },
  { name: "Collector", agent: "AG-COL", role: "Sees every camp in the district." }
];

export const SIGNAL_RECIPIENTS: Recipient[] = [
  { name: "Rescue", agent: "AG-CMD", role: "Appears on the live board right away (screen 3.1)." },
  { name: "Collector", agent: "AG-COL", role: "Added to the incident record." }
];

const pass = (question: string, answer: string): TrustCheck => ({ question, answer, result: "pass" });

export const PUBLISH_CHECKS: TrustCheck[] = [
  pass("Is it genuine?", "Signed by the camp agent AG-CAMP"),
  pass("Is it allowed?", "Camp mandate covers sharing counts for Zone-4. Counts only, never names."),
  pass("Is it still valid?", `Mandate not revoked, ${INCIDENT.hoursLeft} h left`),
  pass("Is it complete?", "Every count recalculated from the register")
];

export const PUBLISH_RECEIPT = "rn-CNT-0219";

export type SignalKind = "water" | "road" | "medical" | "capacity";
export type Severity = "Watch" | "Warning" | "Danger";

export const SIGNAL_KINDS: { value: SignalKind; label: string; sub: string }[] = [
  { value: "water", label: "Water rising", sub: "Flood water is climbing towards the camp" },
  { value: "road", label: "Road cut off", sub: "The camp cannot be reached by road" },
  { value: "medical", label: "Medical emergency", sub: "Someone needs urgent evacuation" },
  { value: "capacity", label: "Camp over capacity", sub: "More people than the camp can hold" }
];

/** A zone signal the camp has sent. */
export interface SentSignal { id: string; title: string; summary: string; at: string; acknowledged: boolean }

export const RECENT_SIGNALS: SentSignal[] = [
  { id: "rn-SIG-0107", title: "Water rising, east gate", summary: "Water rising near the east gate", at: "12:30", acknowledged: true },
  { id: "rn-SIG-0098", title: "Road to Ward 7 cut off", summary: "Road to Ward 7 cut off", at: "09:10", acknowledged: false }
];
