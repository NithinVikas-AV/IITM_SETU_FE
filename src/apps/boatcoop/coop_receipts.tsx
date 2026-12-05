/* Co-op Desk "Receipts": every handover the co-operative made, as the receipt on the ledger (counts and hashes, no names).
   The co-op's proof of what left and when; no payment runs through the system (AC-02, BR-12).
   Used by: boatcoop_app.tsx. Depends on: ui_kit.tsx, coop_story.ts. */
import { Card, Columns, Note, Pill, Table, type Column } from "../../shared/components/ui_kit";
import type { CoopReceipt } from "./coop_story";

const COLUMNS: Column[] = [{ label: "Receipt", width: 140 }, { label: "Time", width: 80 }, { label: "What" }, { label: "To" }, { label: "Hash" }, { label: "Ledger" }];

/** One receipt's table cells. */
function receiptCells(receipt: CoopReceipt) {
  return [
    <span className="mono">{receipt.id}</span>, <span className="mono">{receipt.at}</span>, receipt.what, receipt.to,
    <span className="mono">{receipt.hash}</span>, <Pill tone="ok" label="Anchored" />
  ];
}

/** The Receipts page; `fresh` is the receipt just issued, highlighted at the top. */
export function CoopReceipts({ receipts, fresh }: { receipts: CoopReceipt[]; fresh?: string | undefined }) {
  const highlight = fresh ? receipts.findIndex((receipt) => receipt.id === fresh) : -1;
  return (
    <Columns side={360}>
      <Card title="Receipts issued" aside={<span className="os-muted small">{receipts.length} on the ledger</span>}>
        <Table caption="Receipts issued" columns={COLUMNS} rows={receipts.map(receiptCells)} highlight={highlight >= 0 ? highlight : undefined} />
      </Card>
      <div className="os-stack">
        <Note icon="info" tone="accent" title="What a receipt holds">Counts, times and hashes of the signed terms. Names of people stay with the cooperative.</Note>
        <Note icon="info" tone="neutral" title="No payments (BR-12)">Receipts are proof of what was handed over. Compensation is settled outside this system.</Note>
      </div>
    </Columns>
  );
}
