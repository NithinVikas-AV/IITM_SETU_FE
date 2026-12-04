/* The co-op's fleet as big tiles: at the jetty (free) or out on a rescue, with its receipt.
   Makes "one boat, one promise" visible at a glance: a second request for a held boat is refused (UC-02, AC-02, AC-04, BR-06).
   Used by: boatcoop_app.tsx. Depends on: console_types.ts, plain_language.ts, receipt_timeline.tsx. */
import { HashBadge } from "../../shared/components/receipt_timeline";
import type { FleetView, ReceiptEntry } from "../../shared/data/console_types";
import { assetLabel, categoryLabel, incidentLabel } from "../../shared/data/plain_language";

const CATEGORY_ICON: Record<string, string> = { boat: "⛵", earth_mover: "🚜", water_tanker: "🚚" };

/** One unit's tile. */
function UnitTile({ unit, receipt }: { unit: FleetView; receipt: ReceiptEntry | undefined }) {
  const out = unit.holder !== null;
  return (
    <li className={`bp-tile ${out ? "out" : "free"}`}>
      <span className="bp-icon" aria-hidden="true">{CATEGORY_ICON[unit.resource_category] ?? "■"}</span>
      <strong className="bp-name">{assetLabel(unit.asset_id)}</strong>
      <span className="bp-meta">
        {unit.resource_category === "boat" ? `${unit.capacity} seats · ` : ""}{incidentLabel(unit.home_zone)}
      </span>
      <span className="bp-state">{out ? `Out on rescue · ${incidentLabel(unit.holder ?? "")}` : "At the jetty · free"}</span>
      {receipt && <HashBadge status={receipt.hash_status} />}
    </li>
  );
}

/** Tiles grouped by category, with "2 of 5 out" per group. */
export function BoatGrid({ fleet, receipts }: { fleet: FleetView[]; receipts: ReceiptEntry[] }) {
  const categories = [...new Set(fleet.map((unit) => unit.resource_category))];
  return (
    <div className="bp-groups">
      {categories.map((category) => {
        const units = fleet.filter((unit) => unit.resource_category === category);
        const out = units.filter((unit) => unit.holder !== null).length;
        return (
          <section key={category} className="bp-group">
            <h2>{categoryLabel(category)} <span className="muted">{out} of {units.length} out on rescue</span></h2>
            <ul className="bp-grid">
              {units.map((unit) => (
                <UnitTile key={unit.asset_id} unit={unit} receipt={receipts.find((receipt) => receipt.lot_id === unit.asset_id)} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
