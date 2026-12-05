/* Rescue Control: the Rescue Force's app (ORG-FR, the incident commander's agent AG-CMD), a dark operations console in the shared org frame.
   Live board, SOS, zone signals, boat requests with their result, and records; a verification-down state that still shares life-safety info (FR-82, BR-02, BR-03, BR-04, BR-11, AC-04).
   Used by: main.tsx. Depends on: org_shell.tsx, the rescue screens, rescue_state.ts, rescue_story.ts, party_filters.ts. */
import { useState, type ReactNode } from "react";
import { OrgShell, type NavItem } from "../../shared/components/org_shell";
import { Pill } from "../../shared/components/ui_kit";
import { INCIDENT, liveOr, mandateLeft } from "../../shared/data/flood_story";
import { newestFirst, requestsFor } from "../../shared/data/party_filters";
import type { AppPageProps } from "../app_props";
import { BoatRequest } from "./boat_request";
import { LiveBoard } from "./live_board";
import { RecordsPage, SignalsPage, SosPage, recordFromEntry } from "./rescue_pages";
import { RequestResult } from "./request_result";
import { nextFreeBoat, useRescueState, type RescueState } from "./rescue_state";
import { COMMANDER, RESCUE_FORCE, STORY_FLEET, STORY_RECORDS } from "./rescue_story";
import { UnverifiedBoard } from "./unverified_board";
import "./rescue.css";

type Page = "board" | "sos" | "signals" | "boats" | "records";
const TITLES: Record<Page, string> = { board: "Live board", sos: "SOS", signals: "Zone signals", boats: "Request boats", records: "Records" };
const NAV: NavItem<Page>[] = [
  { key: "board", label: "Live board", icon: "grid" }, { key: "sos", label: "SOS", icon: "alert" }, { key: "signals", label: "Zone signals", icon: "radio" },
  { key: "boats", label: "Boats", icon: "ship" }, { key: "records", label: "Records", icon: "file" }
];

/** Top-bar status: the verification pill (click to simulate the service going down) and the mandate clock. */
function StatusPills({ verified, onToggle }: { verified: boolean; onToggle: () => void }) {
  return (
    <span className="rc-status">
      <button type="button" className="rc-pill-btn" onClick={onToggle} title="Demo: switch the verification service off or on" aria-pressed={!verified}>
        {verified ? <Pill tone="ok" label="Verified" /> : <Pill tone="warn" label="Unverified mode" />}
      </button>
      <Pill tone="ok" label={`Mandate · ${mandateLeft()}`} />
    </span>
  );
}

/** The SOS table's shared props from the app state. */
function tableProps(state: RescueState) {
  const canAssign = state.verified && nextFreeBoat(state.assigned) !== undefined;
  return { assigned: state.assigned, handed: state.handed, canAssign, onAssign: state.assign, onHandOver: state.handOver };
}

/** The commander's app: shell, page switching, and the local request flow. */
export function RescueApp({ brand, snapshot, live }: AppPageProps) {
  const [page, setPage] = useState<Page>("board");
  const state = useRescueState();
  const fleet = liveOr(live, snapshot.fleet.filter((unit) => unit.resource_category.toLowerCase().includes("boat")), STORY_FLEET);
  const deployed = [...fleet.filter((unit) => unit.holder !== null).map((unit) => unit.asset_id), ...Object.values(state.assigned)];
  const pending = state.sent.find((item) => item.kind === "waiting" || item.kind === "held");
  const earlier = liveOr(live, newestFirst(requestsFor(brand, snapshot.requests)).map(recordFromEntry), STORY_RECORDS);
  const table = tableProps(state);
  const openBoats = () => { state.newRequest(); setPage("boats"); };
  const body: Record<Page, () => ReactNode> = {
    board: () => state.verified
      ? <LiveBoard {...table} deployed={deployed} fleetSize={fleet.length} pending={pending} onRequestBoats={openBoats} />
      : <UnverifiedBoard held={state.sent.filter((item) => item.kind === "held")} onRetry={state.retryVerification} />,
    sos: () => <SosPage {...table} />,
    signals: () => <SignalsPage />,
    boats: () => state.outcome
      ? <RequestResult key={state.outcome.id} outcome={state.outcome} onBoard={() => setPage("board")} onNew={() => state.newRequest()} />
      : <BoatRequest draft={state.draft} verified={state.verified} onChange={state.setDraft} onSend={state.send} onCancel={() => setPage("board")} onTryZone7={() => state.newRequest(true)} />,
    records: () => <RecordsPage sent={state.sent} earlier={earlier} />
  };
  return (
    <OrgShell<Page>
      brandName={brand.product} orgLine={`Incident command · ${INCIDENT.zone}`} brandIcon="buoy"
      nav={NAV} active={page} onNavigate={setPage} operator="Incident commander" operatorId={`${COMMANDER} · ${RESCUE_FORCE}`}
      title={TITLES[page]} context={`${INCIDENT.id} · ${INCIDENT.zone}`} status={<StatusPills verified={state.verified} onToggle={state.toggleVerified} />}
    >
      {body[page]()}
    </OrgShell>
  );
}
