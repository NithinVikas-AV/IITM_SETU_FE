/* RescueOps: the Rescue Force's app (ORG-FR, the Incident Commander's agent AG-CMD), styled as a dark operations console.
   Authority and resources on the left, the mission log of every request and its outcome on the right (AC-01, AC-02, AC-04, AC-08, AC-11).
   Used by: main.tsx. Depends on: authority_card.tsx, shared components, party_filters.ts. */
import { ConnectionChip } from "../../shared/components/app_shell";
import { DecisionFeed } from "../../shared/components/decision_feed";
import { SwitchRow } from "../../shared/components/switch_control";
import type { FleetView } from "../../shared/data/console_types";
import { mentionsParty, newestFirst, requestsFor, switchesControlledBy } from "../../shared/data/party_filters";
import { categoryLabel } from "../../shared/data/plain_language";
import type { AppPageProps } from "../app_props";
import { AuthorityCard, heldMandates } from "./authority_card";
import "./rescue.css";

const COMMANDER = "AG-CMD";
const RESCUE_FORCE = "ORG-FR";

/** Free units per category, e.g. "Boats 2 / 3", from the providers' registries. */
function ResourceBoard({ fleet }: { fleet: FleetView[] }) {
  const categories = [...new Set(fleet.map((unit) => unit.resource_category))];
  return (
    <section className="ro-box">
      <span className="ro-label">Resources available to requisition</span>
      <ul className="ro-resources">
        {categories.map((category) => {
          const units = fleet.filter((unit) => unit.resource_category === category);
          const free = units.filter((unit) => unit.holder === null).length;
          return (
            <li key={category}>
              <span>{categoryLabel(category)}</span>
              <strong className="mono">{free}<span className="muted"> / {units.length} free</span></strong>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The commander's console. */
export function RescueApp({ brand, snapshot, connection, live, arrived }: AppPageProps) {
  const requests = newestFirst(requestsFor(brand, snapshot.requests));
  const held = snapshot.triangles.filter((item) => mentionsParty(item.holder, [COMMANDER]));
  const mandates = heldMandates(held, snapshot.kill_switches, COMMANDER);
  const ownSwitches = switchesControlledBy(RESCUE_FORCE, snapshot.kill_switches, snapshot.agents);
  return (
    <>
      <header className="ro-header">
        <span className="ro-mark" aria-hidden="true">RO</span>
        <div>
          <h1>{brand.product}</h1>
          <span className="ro-sub">{brand.orgName} · {brand.operator}</span>
        </div>
        <span className="spacer" />
        <ConnectionChip connection={connection} />
      </header>
      <main className="ro-main">
        <div className="ro-side">
          <AuthorityCard mandates={mandates} approvals={snapshot.approvals} />
          <ResourceBoard fleet={snapshot.fleet} />
          <section className="ro-box">
            <span className="ro-label">Our agent</span>
            <div className="switch-list">{ownSwitches.map((entry) => <SwitchRow key={entry.credential} entry={entry} live={live} />)}</div>
          </section>
        </div>
        <section className="ro-log">
          <h2>Mission log <span className="muted">{requests.length}</span></h2>
          <DecisionFeed entries={requests} emptyText="No requests yet. The commander needs an approved incident mandate first." options={{ arrived, waitingWord: "Waiting for Collector" }} />
        </section>
      </main>
    </>
  );
}
