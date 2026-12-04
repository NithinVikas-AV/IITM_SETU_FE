/* BoatPool: the Boat Co-operative's app (ORG-BC, the Co-op Secretary and AG-COOP), friendly and big for non-technical users.
   The fleet first, then requests at our door in plain words, receipts as proof for compensation, and our standing (AC-02, AC-03, AC-04).
   Used by: main.tsx. Depends on: boat_grid.tsx, shared components, party_filters.ts. */
import { ConnectionChip } from "../../shared/components/app_shell";
import { DecisionFeed } from "../../shared/components/decision_feed";
import { Panel } from "../../shared/components/panel";
import { ReceiptTimeline } from "../../shared/components/receipt_timeline";
import { StateBadge } from "../../shared/components/status_badge";
import { SwitchRow } from "../../shared/components/switch_control";
import { mentionsParty, newestFirst, receiptsForAssets, requestsFor, switchesControlledBy } from "../../shared/data/party_filters";
import { credentialLabel, humanizeIds } from "../../shared/data/plain_language";
import type { AppPageProps } from "../app_props";
import { BoatGrid } from "./boat_grid";
import "./boatcoop.css";

const COOP = "ORG-BC";

/** A friendly masthead that greets the secretary. */
function BoatHeader({ brand, connection }: Pick<AppPageProps, "brand" | "connection">) {
  return (
    <header className="bp-header">
      <div className="bp-header-inner">
        <span className="bp-mark" aria-hidden="true">⚓</span>
        <div>
          <h1>{brand.product}</h1>
          <span>{brand.orgName} · Hello, {brand.operator}</span>
        </div>
        <span className="spacer" />
        <ConnectionChip connection={connection} />
      </div>
    </header>
  );
}

/** The co-op's page. */
export function BoatcoopApp({ brand, snapshot, connection, live, arrived }: AppPageProps) {
  const requests = newestFirst(requestsFor(brand, snapshot.requests));
  const receipts = receiptsForAssets(snapshot.receipts, snapshot.fleet.map((unit) => unit.asset_id));
  const accreditations = snapshot.triangles.filter((item) => item.credential === "T3" && mentionsParty(item.holder, [COOP]));
  const ownSwitches = switchesControlledBy(COOP, snapshot.kill_switches, snapshot.agents);
  return (
    <>
      <BoatHeader brand={brand} connection={connection} />
      <main className="bp-main">
        <BoatGrid fleet={snapshot.fleet} receipts={receipts} />
        <div className="bp-columns">
          <Panel title="Requests at our door" count={requests.length} hint="Our gateway checks every request before a boat leaves. You don't have to.">
            <DecisionFeed entries={requests} emptyText="No requests yet." options={{ arrived, hideDetail: true }} />
          </Panel>
          <div className="bp-stack">
            <Panel title="Proof for compensation" count={receipts.length} hint="A signed receipt for every boat that went out.">
              <ReceiptTimeline entries={receipts} />
            </Panel>
            <Panel title="Our standing">
              {accreditations.map((item) => (
                <div key={item.credential} className="bp-standing">
                  <span>{credentialLabel(item.credential).name} from {humanizeIds(item.issuer)}</span>
                  <StateBadge state={item.status} />
                </div>
              ))}
              <div className="switch-list">{ownSwitches.map((entry) => <SwitchRow key={entry.credential} entry={entry} live={live} />)}</div>
            </Panel>
          </div>
        </div>
      </main>
    </>
  );
}
