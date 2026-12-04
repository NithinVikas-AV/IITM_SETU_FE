/* ReliefDesk: the Relief NGO's app (ORG-NGO, the NGO Coordinator and AG-NGO), warm and humanitarian.
   Our accreditation first, then what camps shared (counts, never names), our kit lots, requests and receipts (AC-05, AC-06, AC-07, AC-10, BR-08).
   Used by: main.tsx. Depends on: disclosure_card.tsx, shared components, party_filters.ts. */
import { ConnectionChip } from "../../shared/components/app_shell";
import { DecisionFeed } from "../../shared/components/decision_feed";
import { Panel } from "../../shared/components/panel";
import { ReceiptTimeline } from "../../shared/components/receipt_timeline";
import type { KillSwitchEntry, StockView } from "../../shared/data/console_types";
import { newestFirst, receiptsForAssets, requestsFor, switchesFor } from "../../shared/data/party_filters";
import { assetLabel, credentialLabel } from "../../shared/data/plain_language";
import type { AppPageProps } from "../app_props";
import { DisclosureCards } from "./disclosure_card";
import "./ngo.css";

/** Green when every credential that lets us help is active; red, and loud, when one was withdrawn (AC-10). */
function StandingBanner({ switches }: { switches: KillSwitchEntry[] }) {
  const stopped = switches.filter((entry) => entry.status !== "active");
  if (stopped.length === 0) {
    return <div className="rd-banner ok">✓ Accredited by the District Administration. Camps and rescuers will accept our help.</div>;
  }
  return (
    <div className="rd-banner stopped" role="alert">
      <strong>⚠ {stopped.map((entry) => credentialLabel(entry.credential).name).join(" and ")} withdrawn</strong>
      <span>Camps and the district will refuse our requests until it is reinstated.</span>
    </div>
  );
}

/** Kit lots: how many kits, and whether they are promised to a camp. */
function KitLots({ lots }: { lots: StockView[] }) {
  return (
    <ul className="rd-lots">
      {lots.map((lot) => (
        <li key={lot.asset_id} className={lot.committed_to ? "committed" : "free"}>
          <strong>{assetLabel(lot.asset_id)}</strong>
          <span className="rd-qty">{lot.quantity.toLocaleString("en-IN")} kits</span>
          <span>{lot.committed_to ? `Promised to Camp ${lot.committed_to}` : "Not promised yet"}</span>
        </li>
      ))}
    </ul>
  );
}

/** The NGO's page. */
export function NgoApp({ brand, snapshot, connection, arrived }: AppPageProps) {
  const requests = newestFirst(requestsFor(brand, snapshot.requests));
  const receipts = receiptsForAssets(snapshot.receipts, snapshot.stock.map((lot) => lot.asset_id));
  return (
    <>
      <header className="rd-header">
        <span className="rd-mark" aria-hidden="true">❦</span>
        <div><h1>{brand.product}</h1><span className="muted">{brand.orgName} · {brand.operator}</span></div>
        <span className="spacer" />
        <ConnectionChip connection={connection} />
      </header>
      <main className="rd-main">
        <StandingBanner switches={switchesFor(brand, snapshot.kill_switches)} />
        <section>
          <h2 className="rd-title">What the camps told us</h2>
          <DisclosureCards camps={snapshot.camp_needs} />
        </section>
        <div className="rd-columns-main">
          <Panel title="Our kit lots" count={snapshot.stock.length}><KitLots lots={snapshot.stock} /></Panel>
          <Panel title="Kits promised (receipts)" count={receipts.length}><ReceiptTimeline entries={receipts} /></Panel>
        </div>
        <Panel title="Our requests" count={requests.length}>
          <DecisionFeed entries={requests} emptyText="No requests yet." options={{ arrived }} />
        </Panel>
      </main>
    </>
  );
}
