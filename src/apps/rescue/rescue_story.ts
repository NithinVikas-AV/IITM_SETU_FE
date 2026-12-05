/* MOCK: what the incident commander sees in the demo flood: the SOS queue, zone signals, boats, boat types and earlier requests.
   Schema-shaped stand-ins until the backend serves GET /sos, GET /zone-signals, GET /fleet and GET /requests?requester=AG-CMD; live rows replace them where they exist.
   Used by: rescue_app.tsx and the rescue screens. Depends on: console_types.ts, flood_story.ts. */
import type { FleetView } from "../../shared/data/console_types";
import { INCIDENT } from "../../shared/data/flood_story";

export const COMMANDER = "AG-CMD";
export const RESCUE_FORCE = "ORG-FR";
export const COOP = "Boat Co-operative (AG-COOP)";

export type Urgency = "critical" | "urgent";

export interface Sos { id: string; where: string; people: number; waitingMin: number; urgency: Urgency; zone: string; boat?: string | undefined }

/** Sorted by urgency, then age. SOS 305 is in Zone-7, outside the mandate. */
export const SOS_QUEUE: Sos[] = [
  { id: "311", where: "Ward 9 canal road, rooftop", people: 5, waitingMin: 6, urgency: "critical", zone: INCIDENT.zone },
  { id: "309", where: "Ward 9 school lane", people: 3, waitingMin: 11, urgency: "critical", zone: INCIDENT.zone, boat: "B-07" },
  { id: "307", where: "Ward 7, near the temple", people: 8, waitingMin: 18, urgency: "urgent", zone: INCIDENT.zone },
  { id: "302", where: "Ward 4 market", people: 2, waitingMin: 24, urgency: "urgent", zone: INCIDENT.zone },
  { id: "305", where: "Zone-7, Kallar bridge", people: 4, waitingMin: 9, urgency: "urgent", zone: "Zone-7" }
];

export const BOARD_STATS = {
  openSos: 14, openSosSub: "3 new in the last 15 min",
  critical: 3, criticalSub: "Oldest waiting 11 min",
  signals: 2, signalsSub: "From camps, last 1 h"
} as const;

export interface ZoneSignal { title: string; meta: string; detail: string; level: "warning" | "closed" }

export const SIGNALS: ZoneSignal[] = [
  { title: "Water rising near the east gate", meta: "12:30 · Hill School camp", detail: "240 people in camp", level: "warning" },
  { title: "Road to Ward 7 cut off", meta: "09:10 · St. Mary's camp", detail: "Closed at 11:00", level: "closed" }
];

const boat = (id: number, holder: string | null): FleetView => ({
  asset_id: `B-${String(id).padStart(2, "0")}`, resource_category: "boat", capacity: 6, home_zone: INCIDENT.zone, holder
});

/** Ten boats in the area; four are already with Rescue Force. */
export const STORY_FLEET: FleetView[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((id) => boat(id, [3, 5, 7, 9].includes(id) ? RESCUE_FORCE : null));

export type BoatType = "motor" | "country";

export const BOAT_TYPES: Record<BoatType, { label: string; seats: number; perDayInr: number }> = {
  motor: { label: "Motor boat", seats: 6, perDayInr: 20_000 },
  country: { label: "Country boat", seats: 4, perDayInr: 8_000 }
};

export const NEEDED_BY = ["Within 30 min", "Within 1 h", "Within 3 h"] as const;
export type NeededBy = (typeof NEEDED_BY)[number];

export interface BoatDraft { type: BoatType; count: string; days: string; neededBy: NeededBy; pickup: string; sos: string }

export const DEFAULT_DRAFT: BoatDraft = { type: "motor", count: "6", days: "1", neededBy: "Within 30 min", pickup: "Ward 9 canal jetty", sos: "311, 309, 307, 302" };

/** The request that fails BR-02: two motor boats for SOS 305 in Zone-7. */
export const ZONE7_DRAFT: BoatDraft = { type: "motor", count: "2", days: "1", neededBy: "Within 30 min", pickup: "Kallar bridge", sos: "305" };

/** REQ-0119 is already with the Collector when the story opens. */
export const STORY_PENDING = { id: "REQ-0119", title: "6 boats requested", valueInr: 120_000 } as const;

export interface UnverifiedItem { title: string; meta: string; detail?: string | undefined }

export const SHARED_UNVERIFIED: UnverifiedItem[] = [
  { title: "SOS 312 · Ward 9, 3 people on a roof", meta: "15:06 · forwarded to boat crews", detail: "Crews are told it has not been verified." },
  { title: "Water at the east gate rose further", meta: "15:04 · zone signal from Hill School camp", detail: "Shown on the board with the UNVERIFIED label." },
  { title: "SOS 313 · Ward 4 market, 2 people", meta: "15:09 · forwarded to boat crews" }
];

export const STORY_HELD = { id: "REQ-0122", title: "2 motor boats for SOS 312", meta: "₹40,000 · created 15:07" } as const;

export type RecordOutcome = "committed" | "waiting" | "denied" | "held";

export interface RescueRecord { id: string; what: string; at: string; outcome: RecordOutcome; receipt: string }

export const STORY_RECORDS: RescueRecord[] = [
  { id: "REQ-0119", what: "6 motor boats for Zone-4 rescue", at: "15:01", outcome: "waiting", receipt: "rn-REQ-0119" },
  { id: "REQ-0117", what: "3 motor boats for Ward 9", at: "14:32", outcome: "committed", receipt: "rn-RCPT-0042" },
  { id: "REQ-0114", what: "1 country boat for Ward 12", at: "12:50", outcome: "committed", receipt: "rn-RCPT-0039" },
  { id: "REQ-0111", what: "Boats for Zone-7", at: "11:20", outcome: "denied", receipt: "rn-DEN-0028" }
];
