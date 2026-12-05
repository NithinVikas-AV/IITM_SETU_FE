/* Camp needs as a table of counts, one row per camp; the household register never leaves the camp tier.
   Used where an org may see every camp's totals (UC-03, BR-08, DR-13, AC-05).
   Used by: district app. Depends on: console_types.ts, panel.tsx. */
import type { CampNeedsCounts } from "../data/console_types";
import { campPlace } from "../data/plain_language";
import { Empty } from "./panel";

/** Column order and plain headings for the counts a camp attestation carries (SRS §6.4). */
export const NEED_COLUMNS: [keyof CampNeedsCounts, string][] = [
  ["headcount", "People"],
  ["infants", "Infants"],
  ["elderly", "Elderly"],
  ["medical_needs_count", "Medical needs"],
  ["dietary_veg_count", "Vegetarian"],
  ["dietary_nonveg_count", "Non-veg"]
];

/** Camp needs as counts. */
export function CampNeedsTable({ camps }: { camps: CampNeedsCounts[] }) {
  if (camps.length === 0) return <Empty text="No camps registered" />;
  return (
    <table>
      <thead>
        <tr><th>Camp</th>{NEED_COLUMNS.map(([key, label]) => <th key={key} className="num">{label}</th>)}</tr>
      </thead>
      <tbody>
        {camps.map((camp) => (
          <tr key={camp.camp_id}>
            <td><strong>Camp {camp.camp_id}</strong> <span className="muted">{campPlace(camp.camp_id)}</span></td>
            {NEED_COLUMNS.map(([key]) => <td key={key} className="num">{camp[key]}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
