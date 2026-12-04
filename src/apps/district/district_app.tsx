/* Collectorate Command: the District Administration's app (ORG-DA, the Collector).
   Decisions first; then activity, the credentials the district issued with their switches in place, and camp counts (FR-81, FR-83, AC-01, AC-08, AC-10, AC-11).
   Used by: main.tsx. Depends on: approval_cards.tsx, shared components, party_filters.ts. */
import { ConnectionChip } from "../../shared/components/app_shell";
import { CampNeedsTable } from "../../shared/components/asset_tables";
import { DecisionFeed } from "../../shared/components/decision_feed";
import { SwitchRow } from "../../shared/components/switch_control";
import { TabBar } from "../../shared/components/tab_bar";
import { TrustTriangleList } from "../../shared/components/trust_triangle_list";
import type { TrustTriangle } from "../../shared/data/console_types";
import { mentionsParty, newestFirst, requestsFor, switchesControlledBy } from "../../shared/data/party_filters";
import { credentialCode } from "../../shared/data/plain_language";
import type { AppPageProps } from "../app_props";
import { ApprovalCards } from "./approval_cards";
import "./district.css";

const DISTRICT = "ORG-DA";
// A staff ID or role label, never a person's name: it is written to the audit log (decisions.md, W3-07).
const DEFAULT_APPROVER = "DA-COLLECTOR-01";

/** Government-style masthead with the office's name and the connection. */
function DistrictHeader({ brand, connection }: Pick<AppPageProps, "brand" | "connection">) {
  return (
    <header className="da-header">
      <div className="da-header-inner">
        <div className="da-seal" aria-hidden="true">DA</div>
        <div>
          <div className="da-office">{brand.orgName} · District Disaster Management Authority</div>
          <h1>{brand.product}</h1>
        </div>
        <span className="spacer" />
        <ConnectionChip connection={connection} />
      </div>
    </header>
  );
}

/** The Collector's page: decisions on top, everything else one tab away. */
export function DistrictApp({ brand, snapshot, connection, live, arrived }: AppPageProps) {
  const requests = newestFirst(requestsFor(brand, snapshot.requests));
  const issued = snapshot.triangles.filter((item) => mentionsParty(item.issuer, [DISTRICT]));
  const switches = switchesControlledBy(DISTRICT, snapshot.kill_switches, snapshot.agents);
  const controlsFor = (item: TrustTriangle) => {
    const own = switches.filter((entry) => credentialCode(entry.credential) === item.credential);
    if (own.length === 0) return null;
    return <div className="switch-list">{own.map((entry) => <SwitchRow key={entry.subject} entry={entry} live={live} />)}</div>;
  };
  const tabs = [
    {
      key: "activity", label: "Activity", count: requests.length,
      render: () => <DecisionFeed entries={requests} emptyText="No requests yet. A flood alert starts the incident." options={{ arrived, waitingWord: "Waiting for you" }} />
    },
    { key: "credentials", label: "Credentials we issued", count: issued.length, render: () => <TrustTriangleList items={issued} controlsFor={controlsFor} /> },
    { key: "camps", label: "Relief camps", count: snapshot.camp_needs.length, render: () => <CampNeedsTable camps={snapshot.camp_needs} /> }
  ];
  return (
    <>
      <DistrictHeader brand={brand} connection={connection} />
      <main className="da-main">
        <ApprovalCards entries={snapshot.approvals} live={live} defaultApprover={DEFAULT_APPROVER} />
        <TabBar tabs={tabs} label="District views" />
      </main>
    </>
  );
}
