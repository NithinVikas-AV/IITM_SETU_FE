/* Relief Partner: the accredited relief NGO's app (ORG-NGO, the field coordinator and AG-NGO), in the shared org frame with a warm light theme.
   Camp needs as counts, requesting kits under the 3-day cap (or waiting for the Collector above it), field reports and records (AC-05, AC-06, AC-07, BR-07, BR-08).
   Used by: main.tsx. Depends on: org_shell.tsx, the ngo_* screens, ngo_story.ts, flood_story.ts, party_filters.ts. */
import { useState, type ReactNode } from "react";
import { OrgShell, type NavItem } from "../../shared/components/org_shell";
import { Pill } from "../../shared/components/ui_kit";
import { INCIDENT, kitCap, liveOr, mandateLeft } from "../../shared/data/flood_story";
import { newestFirst, requestsFor } from "../../shared/data/party_filters";
import type { AppPageProps } from "../app_props";
import { NgoCampNeeds } from "./ngo_camp_needs";
import { NgoFieldReport } from "./ngo_field_report";
import { NgoRecords } from "./ngo_records";
import { NgoRequestForm, type KitRequest } from "./ngo_request_form";
import { NgoRequestStatus } from "./ngo_request_status";
import { CAMPS, LOTS, campFromCounts } from "./ngo_story";
import "./ngo.css";

type Page = "needs" | "requests" | "reports" | "records";
const TITLES: Record<Page, string> = { needs: "Camp needs", requests: "Requests", reports: "Field reports", records: "Records" };

/** Rail entries; the Requests badge shows a request waiting for the Collector. */
function navItems(waiting: number): NavItem<Page>[] {
  return [
    { key: "needs", label: "Camp needs", icon: "home" }, { key: "requests", label: "Requests", icon: "box", count: waiting },
    { key: "reports", label: "Field reports", icon: "clip" }, { key: "records", label: "Records", icon: "file" }
  ];
}

/** Top-bar status: accreditation and the mandate clock. */
function StatusPills() {
  return <span className="ngo-pills"><Pill tone="ok" label="Accredited" /><Pill tone="ok" label={`Mandate · ${mandateLeft()}`} /></span>;
}

/** The Relief Partner app: shell, page switching, the chosen camp and the sent request. */
export function NgoApp({ brand, snapshot, live }: AppPageProps) {
  const [page, setPage] = useState<Page>("needs");
  const camps = liveOr(live, snapshot.camp_needs.map(campFromCounts), CAMPS);
  const [campId, setCampId] = useState(camps[0]?.id ?? "");
  const [sent, setSent] = useState<KitRequest | null>(null);
  const camp = camps.find((row) => row.id === campId) ?? camps[0];
  const waiting = sent && sent.quantity > kitCap(sent.camp.people) ? 1 : 0;
  const reduce = () => setSent((current) => (current ? { ...current, quantity: kitCap(current.camp.people) } : current));
  const body: Record<Page, () => ReactNode> = {
    needs: () => <NgoCampNeeds camps={camps} selected={camp?.id ?? ""} onSelect={setCampId} onRequest={() => { setSent(null); setPage("requests"); }} onReport={() => setPage("reports")} />,
    requests: () => (sent
      ? <NgoRequestStatus request={sent} lots={liveOr(live, snapshot.stock, LOTS)} onReduce={reduce} onWithdraw={() => setSent(null)} onNew={() => setSent(null)} />
      : camp ? <NgoRequestForm key={camp.id} camp={camp} onSend={setSent} /> : null),
    reports: () => <NgoFieldReport camps={camps} campId={camp?.id ?? ""} onCamp={setCampId} />,
    records: () => <NgoRecords live={live} requests={newestFirst(requestsFor(brand, snapshot.requests))} />
  };
  return (
    <OrgShell<Page>
      brandName="Relief Partner" orgLine={`Accredited NGO · ${INCIDENT.zone}`} brandIcon="clip"
      nav={navItems(waiting)} active={page} onNavigate={setPage}
      operator="Field coordinator" operatorId="AG-NGO · ORG-NGO-07" title={TITLES[page]} context={`${INCIDENT.id} · ${INCIDENT.zone}`}
      status={<StatusPills />}
    >
      {body[page]()}
    </OrgShell>
  );
}
