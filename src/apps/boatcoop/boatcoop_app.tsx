/* Co-op Desk: the Boat Co-operative's supply app (ORG-BC, agent AG-COOP), in the shared org frame with the teal theme.
   Incoming requests, release with a receipt on the ledger, the "Resource taken" race, stock and receipts; no payments (UC-02, AC-02, AC-03, AC-04, BR-06, BR-12).
   Used by: main.tsx. Depends on: org_shell.tsx, ui_kit.tsx, flood_story.ts, coop_derive.ts and the coop_* screens. */
import { useState, type ReactNode } from "react";
import { OrgShell, type NavItem } from "../../shared/components/org_shell";
import { Button, Dialog, Note, Pill } from "../../shared/components/ui_kit";
import { INCIDENT } from "../../shared/data/flood_story";
import type { AppPageProps } from "../app_props";
import { coopView } from "./coop_derive";
import { CoopIncoming, type IncomingAction } from "./coop_incoming";
import { CoopReceipts } from "./coop_receipts";
import { CoopRelease, type Released } from "./coop_release";
import { CoopStock } from "./coop_stock";
import { DENIED_NOTE, RELEASE, WAITING_NOTE } from "./coop_story";
import { CoopTaken } from "./coop_taken";
import "./boatcoop.css";

type Page = "requests" | "release" | "taken" | "stock" | "receipts";
type NavKey = Exclude<Page, "taken">;
const TITLES: Record<Page, string> = { requests: "Incoming requests", release: "Release", taken: "Release", stock: "Stock", receipts: "Receipts" };

/** Rail entries; the requests badge counts what is ready to release. */
function navItems(ready: number): NavItem<NavKey>[] {
  return [
    { key: "requests", label: "Requests", icon: "inbox", count: ready }, { key: "release", label: "Release", icon: "truck" },
    { key: "stock", label: "Stock", icon: "grid" }, { key: "receipts", label: "Receipts", icon: "receipt" }
  ];
}

/** The small dialog behind "View" (waiting for the Collector) and "Why" (denied). */
function InfoDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const denied = id === "REQ-0116";
  return (
    <Dialog title={denied ? `Why ${id} was denied` : `${id} is waiting for the Collector`} onClose={onClose}>
      {denied ? <Note icon="x" tone="bad" title="Denied automatically">{DENIED_NOTE}</Note> : <Note icon="clock" tone="warn" title="Needs the Collector's approval">{WAITING_NOTE}</Note>}
      <div className="os-actions"><Button kind="primary" onClick={onClose}>Close</Button></div>
    </Dialog>
  );
}

/** The co-op's app: shell, page switching, the release, the offer of a free boat and the info dialog. */
export function BoatcoopApp({ snapshot, live }: AppPageProps) {
  const [page, setPage] = useState<Page>("requests");
  const [released, setReleased] = useState<Released | null>(null);
  const [offered, setOffered] = useState(false);
  const [dialog, setDialog] = useState<string | null>(null);
  const view = coopView(snapshot, live, released);
  const onAction = (action: IncomingAction, id: string) => {
    if (action === "view" || action === "why") setDialog(id);
    else setPage(action === "receipt" ? "receipts" : action);
  };
  const body: Record<Page, () => ReactNode> = {
    requests: () => <CoopIncoming requests={view.requests} boats={view.boats} warehouses={view.warehouses} releasedToday={view.releasedToday} onAction={onAction} />,
    release: () => <CoopRelease warehouses={view.warehouses} released={released} onCommit={setReleased} onCancel={() => setPage("requests")} onReceipts={() => setPage("receipts")} />,
    taken: () => <CoopTaken boats={view.boats} offered={offered} onOffer={() => setOffered(true)} />,
    stock: () => <CoopStock boats={view.boats} relief={view.relief} />,
    receipts: () => <CoopReceipts receipts={view.receipts} fresh={released ? RELEASE.receiptId : undefined} />
  };
  return (
    <OrgShell<NavKey>
      brandName="Co-op Desk" orgLine="Boat and supply cooperative" brandIcon="ship"
      nav={navItems(view.requests.filter((request) => request.state === "ready").length)} active={page === "taken" ? "release" : page} onNavigate={setPage}
      operator="Cooperative desk" operatorId="AG-COOP · ORG-BC" title={TITLES[page]} context={`${INCIDENT.id} · ${INCIDENT.zone}`}
      status={<Pill tone="ok" label="Accredited partner" />}
    >
      {body[page]()}
      {dialog && <InfoDialog id={dialog} onClose={() => setDialog(null)} />}
    </OrgShell>
  );
}
