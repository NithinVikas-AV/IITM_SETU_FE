/* Co-op Desk view state: the story or live rows, adjusted for what the desk did this session (a release committed, a receipt issued).
   Keeps the screens pure: one place turns local actions into the counts every page shows (UC-02, AC-02, BR-06).
   Used by: boatcoop_app.tsx. Depends on: flood_story.ts, party_filters.ts, console_types.ts, coop_story.ts, coop_release.tsx. */
import type { ConsoleSnapshot } from "../../shared/data/console_types";
import { liveOr } from "../../shared/data/flood_story";
import { receiptsForAssets } from "../../shared/data/party_filters";
import type { Released } from "./coop_release";
import {
  BOATS, INCOMING, RECEIPTS, RELEASE, RELIEF_STOCK, WAREHOUSES, boatsFromFleet, receiptsFromLedger, warehousesFromStock,
  type Boat, type CoopReceipt, type IncomingRequest, type ReliefItem, type Warehouse
} from "./coop_story";

export interface CoopView {
  boats: Boat[];
  warehouses: Warehouse[];
  requests: IncomingRequest[];
  relief: ReliefItem[];
  receipts: CoopReceipt[];
  releasedToday: number;
}

const RELEASED_AT = "15:40";

/** Warehouses after the release: the chosen one gives up the released count. */
function warehousesAfter(houses: Warehouse[], released: Released | null): Warehouse[] {
  if (!released) return houses;
  return houses.map((house) => (house.name === released.from ? { ...house, stock: house.stock - RELEASE.quantity } : house));
}

/** Relief stock after the release: held kits leave the food kit count. */
function reliefAfter(released: Released | null): ReliefItem[] {
  if (!released) return RELIEF_STOCK;
  return RELIEF_STOCK.map((item) => (item.name === "Food kits" ? { ...item, count: item.count - RELEASE.quantity, note: `${RELEASE.quantity} released for ${RELEASE.id}` } : item));
}

/** Everything the pages show, from the snapshot (when live) or the story, plus this session's release. */
export function coopView(snapshot: ConsoleSnapshot, live: boolean, released: Released | null): CoopView {
  const assetIds = [...snapshot.fleet, ...snapshot.stock].map((unit) => unit.asset_id);
  const ledger = liveOr(live, receiptsFromLedger(receiptsForAssets(snapshot.receipts, assetIds)), RECEIPTS);
  const fresh: CoopReceipt = { id: RELEASE.receiptId, at: RELEASED_AT, what: `${RELEASE.quantity} food kits (${RELEASE.id})`, to: RELEASE.to, hash: RELEASE.termsHash };
  return {
    boats: liveOr(live, boatsFromFleet(snapshot.fleet), BOATS),
    warehouses: warehousesAfter(liveOr(live, warehousesFromStock(snapshot.stock), WAREHOUSES), released),
    requests: INCOMING.map((request) => (released && request.id === RELEASE.id ? { ...request, state: "released", at: RELEASED_AT } : request)),
    relief: reliefAfter(released),
    receipts: released ? [fresh, ...ledger] : ledger,
    releasedToday: released ? 8 : 7
  };
}
