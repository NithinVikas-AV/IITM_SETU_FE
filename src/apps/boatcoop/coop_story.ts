/* MOCK: what the Boat Co-operative's desk sees in the demo flood: incoming requests, the release of REQ-0118, a "Resource taken" race, boats, stock and receipts.
   Schema-shaped stand-ins until the backend serves GET /coop/requests, GET /fleet, GET /stock and GET /receipts; live snapshot rows replace them where they exist (UC-02, AC-02, AC-04, BR-06, BR-12).
   Used by: boatcoop_app.tsx and the coop_* screens. Depends on: trust_checks.tsx, console_types.ts. */
import type { TrustCheck } from "../../shared/components/trust_checks";
import type { FleetView, ReceiptEntry, StockView } from "../../shared/data/console_types";

export type IncomingState = "ready" | "waiting" | "released" | "denied" | "taken";

export interface IncomingRequest {
  id: string;
  from: string;
  fromSub: string;
  asking: string;
  askingSub: string;
  value: number | null;
  state: IncomingState;
  /** Time shown on the "Released 14:52" pill. */
  at?: string | undefined;
}

export const INCOMING: IncomingRequest[] = [
  { id: "REQ-0118", from: "Relief · AG-NGO", fromSub: "for Hill School camp", asking: "720 food kits", askingSub: "Within the 3-day cap", value: null, state: "ready" },
  { id: "REQ-0119", from: "Rescue · AG-CMD", fromSub: "for SOS 311, 309, 307, 302", asking: "6 motor boats, 1 day", askingSub: "Zone-4", value: 120_000, state: "waiting" },
  { id: "REQ-0117", from: "Rescue · AG-CMD", fromSub: "for SOS 298", asking: "2 motor boats, 1 day", askingSub: "Zone-4", value: 40_000, state: "released", at: "14:52" },
  { id: "REQ-0116", from: "AG-X41 · unknown agent", fromSub: "not on the accredited list", asking: "4 motor boats", askingSub: "Zone-4", value: 80_000, state: "denied" },
  { id: "REQ-0126", from: "Rescue · AG-CMD", fromSub: "for SOS 316", asking: "3 motor boats", askingSub: "Zone-4", value: 60_000, state: "taken", at: "15:31" }
];

export const DENIED_NOTE = "REQ-0116 was denied automatically: the sender is not an accredited partner (BR-05). Nothing was reserved.";
export const WAITING_NOTE = "₹1,20,000 is above the ₹50,000 approval limit, so the District Collector decides first. Once approved it appears here as Ready to release.";

const pass = (question: string, answer: string): TrustCheck => ({ question, answer, result: "pass" });

export const RELEASE = {
  id: "REQ-0118",
  what: "720 food kits",
  quantity: 720,
  to: "Hill School camp",
  by: "Relief · AG-NGO",
  vehicle: "Truck T-02",
  handTo: "Camp in-charge, Hill School",
  receiptId: "rn-RCPT-0043",
  receiptTo: "Relief, the camp and the Collector",
  termsHash: "4c7e…a19",
  checks: [
    pass("Genuine?", "Signed by AG-NGO, accredited partner"),
    pass("Allowed?", "Inside the Zone-4 mandate and the 3-day cap"),
    pass("Still valid?", "Mandate valid for 61 more hours"),
    pass("Available?", "720 kits held for you for the next 10 min")
  ]
};

export interface Warehouse { id: string; name: string; note: string; stock: number }

export const WAREHOUSES: Warehouse[] = [
  { id: "A", name: "Warehouse A, Kovil Street", note: "Closest to the camp", stock: 1050 },
  { id: "B", name: "Warehouse B, Market Road", note: "", stock: 400 }
];

export interface Commit { time: string; request: string; from: string; won: boolean }

export const TAKEN = {
  request: "REQ-0126",
  at: "15:31:05",
  title: "These 3 boats went to another request first",
  why: "REQ-0125 committed boats B-11, B-12 and B-14 three seconds earlier. Both requests were valid; the first valid commit wins. Nothing was double-booked.",
  commits: [
    { time: "15:31:02", request: "REQ-0125", from: "Rescue · 3 motor boats for SOS 315", won: true },
    { time: "15:31:05", request: "REQ-0126", from: "Rescue · 3 motor boats for SOS 316", won: false }
  ] as Commit[],
  freeBoat: "B-15"
};

export type BoatState = "out" | "free" | "unavailable";
export interface Boat { id: string; type: string; seats: number; state: BoatState; with: string }

export const BOATS: Boat[] = [
  { id: "B-03", type: "Motor", seats: 6, state: "out", with: "Rescue · REQ-0117" },
  { id: "B-05", type: "Motor", seats: 6, state: "out", with: "Rescue · REQ-0117" },
  { id: "B-07", type: "Motor", seats: 6, state: "out", with: "Rescue · SOS 309" },
  { id: "B-09", type: "Country", seats: 4, state: "out", with: "Rescue · SOS 298" },
  { id: "B-11", type: "Motor", seats: 6, state: "out", with: "Rescue · REQ-0125" },
  { id: "B-12", type: "Motor", seats: 6, state: "out", with: "Rescue · REQ-0125" },
  { id: "B-14", type: "Motor", seats: 6, state: "out", with: "Rescue · REQ-0125" },
  { id: "B-15", type: "Motor", seats: 6, state: "free", with: "" },
  { id: "B-08", type: "Country", seats: 4, state: "free", with: "" },
  { id: "B-02", type: "Motor", seats: 6, state: "unavailable", with: "Engine repair" }
];

export interface ReliefItem { name: string; count: number; note?: string | undefined }

export const RELIEF_STOCK: ReliefItem[] = [
  { name: "Food kits", count: 1450, note: "720 held for REQ-0118" },
  { name: "Drinking water cans", count: 300, note: "20 litres each" },
  { name: "Baby food packs", count: 120 },
  { name: "Blankets", count: 600 }
];

export interface CoopReceipt { id: string; at: string; what: string; to: string; hash: string }

export const RECEIPTS: CoopReceipt[] = [
  { id: "rn-RCPT-0042", at: "14:52", what: "2 motor boats (REQ-0117)", to: "Rescue · SOS 298", hash: "9f3a…c21" },
  { id: "rn-RCPT-0041", at: "13:05", what: "400 food kits", to: "Hill School camp", hash: "71be…0d4" },
  { id: "rn-RCPT-0040", at: "11:48", what: "2 earth-movers", to: "Ward 12", hash: "c08d…9ae" },
  { id: "rn-RCPT-0039", at: "10:20", what: "3 motor boats (REQ-0125)", to: "Rescue · SOS 315", hash: "52d1…e07" }
];

/** Live boats from the snapshot fleet, in the story's row shape. */
export function boatsFromFleet(fleet: FleetView[]): Boat[] {
  return fleet.filter((unit) => unit.resource_category === "boat").map((unit) => ({
    id: unit.asset_id, type: "Motor", seats: unit.capacity, state: unit.holder ? "out" : "free", with: unit.holder ? `Held by ${unit.holder}` : ""
  }));
}

/** Live kit lots from the snapshot stock, as warehouses. */
export function warehousesFromStock(stock: StockView[]): Warehouse[] {
  return stock.map((lot) => ({ id: lot.asset_id, name: `Lot ${lot.asset_id}`, note: lot.committed_to ? `Committed to ${lot.committed_to}` : "", stock: lot.quantity }));
}

/** Live receipts from the snapshot, with counts and hashes only. */
export function receiptsFromLedger(receipts: ReceiptEntry[]): CoopReceipt[] {
  return receipts.map((entry) => ({
    id: entry.receipt_id, at: entry.at.slice(11, 16), what: `${entry.quantity} from ${entry.lot_id}`, to: entry.camp_id, hash: entry.terms_hash ?? "pending"
  }));
}
