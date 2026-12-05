/* Collectorate Command: the District Administration's app (ORG-DA, the Collector), in the shared org frame.
   Overview, approvals, declaring incidents, mandates, partners and records, plus the one-step Stop all authority (FR-81, FR-83, AC-01, AC-08, AC-10).
   Used by: main.tsx. Depends on: org_shell.tsx, the collector_* screens, approval_cards.tsx, mandates_view.tsx, mandate_store.ts. */
import { useState, type ReactNode } from "react";
import { OrgShell, type NavItem } from "../../shared/components/org_shell";
import { useMandateBook } from "../../shared/data/mandate_store";
import { INCIDENT } from "../../shared/data/flood_story";
import { newestFirst, requestsFor } from "../../shared/data/party_filters";
import type { AppPageProps } from "../app_props";
import { ApprovalCards } from "./approval_cards";
import { CollectorApprovals, type Verdict } from "./collector_approvals";
import { CollectorDeclare } from "./collector_declare";
import { CollectorOverview } from "./collector_overview";
import { CollectorPartners, CollectorRecords } from "./collector_records";
import { Note } from "../../shared/components/ui_kit";
import { revokeDistrictAuthority, StopButton, StopDialog } from "./collector_stop";
import { QUEUE } from "./collector_story";
import { MandatesView } from "./mandates_view";
import "./district.css";

type Page = "overview" | "approvals" | "incidents" | "mandates" | "partners" | "records";
const TITLES: Record<Page, string> = {
  overview: "Overview", approvals: "Approvals", incidents: "Declare incident", mandates: "Mandates", partners: "Partners", records: "Records"
};

/** Rail entries; the approvals badge counts what is still undecided. */
function navItems(waiting: number, mandates: number): NavItem<Page>[] {
  return [
    { key: "overview", label: "Overview", icon: "grid" }, { key: "approvals", label: "Approvals", icon: "inbox", count: waiting },
    { key: "incidents", label: "Incidents", icon: "alert" }, { key: "mandates", label: "Mandates", icon: "shield", count: mandates },
    { key: "partners", label: "Partners", icon: "users" }, { key: "records", label: "Records", icon: "file" }
  ];
}

/** The Collector's app: shell, page switching, the approval verdicts and the stopped state. */
export function DistrictApp({ brand, snapshot, live }: AppPageProps) {
  const [page, setPage] = useState<Page>("overview");
  const [selected, setSelected] = useState(QUEUE[0]?.id ?? "");
  const [verdicts, setVerdicts] = useState<Record<string, Verdict>>({});
  const [stopping, setStopping] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [stopNote, setStopNote] = useState<string | null>(null);
  const mandates = useMandateBook().mandates.filter((record) => !record.superseded_by).length;
  const pendingLive = snapshot.approvals.filter((entry) => entry.status === "pending").length;
  const waiting = stopped ? 0 : QUEUE.filter((item) => !verdicts[item.id]).length + pendingLive;
  const review = (id: string) => { setSelected(id); setPage("approvals"); };
  const stop = async () => {
    setStopping(false); setStopped(true); setPage("overview");
    if (live) setStopNote(await revokeDistrictAuthority(snapshot.kill_switches));
  };
  const approvalProps = { selected, onSelect: setSelected, verdicts, onDecide: (id: string, verdict: Verdict) => setVerdicts((all) => ({ ...all, [id]: verdict })) };
  const body: Record<Page, () => ReactNode> = {
    overview: () => <CollectorOverview stopped={stopped} onReview={review} onGrant={() => { setStopped(false); setStopNote(null); setPage("incidents"); }} />,
    approvals: () => <>{pendingLive > 0 && <ApprovalCards entries={snapshot.approvals} live={live} />}<CollectorApprovals {...approvalProps} /></>,
    incidents: () => <CollectorDeclare onDone={() => setPage("overview")} />,
    mandates: () => <><ApprovalCards entries={snapshot.approvals} live={live} /><MandatesView /></>,
    partners: () => <CollectorPartners />,
    records: () => <CollectorRecords requests={newestFirst(requestsFor(brand, snapshot.requests))} />
  };
  return (
    <OrgShell<Page>
      brandName="Collectorate Command" orgLine="District Administration" brandIcon="shield"
      nav={navItems(waiting, mandates)} active={page} onNavigate={setPage}
      operator="District Collector" operatorId="AG-COL · ORG-DA" title={TITLES[page]} context={INCIDENT.context}
      status={<StopButton stopped={stopped} live={live} onOpen={() => setStopping(true)} />}
    >
      {stopNote && <Note icon="info" tone="neutral" title="Ledger">{stopNote}</Note>}
      {body[page]()}
      {stopping && <StopDialog onCancel={() => setStopping(false)} onStop={() => void stop()} />}
    </OrgShell>
  );
}
