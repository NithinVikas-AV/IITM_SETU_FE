/* Collector "Overview": the incident's clock and limits, what waits for a decision, the authority in force and recent receipts.
   After Stop all authority the same page shows the stopped banner, revoked mandates and cancelled requests (BR-03, BR-04, BR-10, BR-11).
   Used by: district_app.tsx. Depends on: ui_kit.tsx, form_kit.tsx, flood_story.ts, collector_story.ts. */
import { ProgressBar } from "../../shared/components/form_kit";
import { Button, Card, Columns, ListRow, Note, Pill } from "../../shared/components/ui_kit";
import { INCIDENT, LIMITS, formatInr } from "../../shared/data/flood_story";
import { AUTHORITY, QUEUE, RECEIPTS, type Authority, type QueueItem } from "./collector_story";

interface OverviewProps { stopped: boolean; onReview: (id: string) => void; onGrant: () => void }

/** The incident card: hazard, time left on the mandate and the three limits. */
function IncidentCard({ stopped }: { stopped: boolean }) {
  return (
    <Card
      title={`${INCIDENT.hazard}, ${INCIDENT.zone}`}
      aside={<>{stopped ? <Pill tone="idle" label="Mandate revoked" /> : <Pill tone="ok" label="Mandate active" />}<Button>Extend by 24 h</Button></>}
    >
      <div className="os-split-line">
        <strong>Expires in {INCIDENT.hoursLeft} h 12 m</strong>
        <span className="os-muted small">Mandates last {INCIDENT.validHours} h and must be extended on purpose</span>
      </div>
      <ProgressBar fraction={INCIDENT.hoursLeft / INCIDENT.validHours} />
      <div className="os-split">
        <Fact label="Needs your approval above" value={`${formatInr(LIMITS.approvalAboveInr)} per request`} />
        <Fact label="Always denied above" value={`${formatInr(LIMITS.hardLimitInr)} per request`} />
        <Fact label="Food kits per camp" value={`Up to ${LIMITS.kitDays} days of headcount`} />
      </div>
    </Card>
  );
}

/** A small label over a bold value. */
function Fact({ label, value }: { label: string; value: string }) {
  return <div className="os-fact"><span className="os-label">{label}</span><strong>{value}</strong></div>;
}

/** One queue row: title, who asked, the reason it waits, the amount and Review. */
function DecisionRow({ item, stopped, onReview }: { item: QueueItem; stopped: boolean; onReview: (id: string) => void }) {
  const flag = stopped ? <Pill tone="idle" label="Cancelled when authority stopped" /> : <Pill tone="warn" label={item.flag} />;
  return (
    <ListRow
      title={item.title}
      detail={`${item.from} · ${item.kind === "draft" ? "drafted" : "asked"} ${item.ago}`}
      aside={<span className="os-row-aside">{flag}{item.figure && <strong className="os-figure">{item.figure}</strong>}<Button disabled={stopped} onClick={() => onReview(item.id)}>Review</Button></span>}
    />
  );
}

/** One agent the Collector has granted authority to. */
function AuthorityRow({ item, stopped }: { item: Authority; stopped: boolean }) {
  const pill = stopped ? <Pill tone="idle" label="Revoked" /> : item.state === "expiring" ? <Pill tone="warn" label="Expires in 2 h" /> : <Pill tone="ok" label="Active" />;
  return <div className="os-tree-item"><ListRow title={item.agent} meta={`${item.id} · ${item.scope}`} aside={pill} /></div>;
}

/** Right column: the chain of authority under the Collector, then the latest receipts. */
function AuthorityColumn({ stopped }: { stopped: boolean }) {
  return (
    <div className="os-stack">
      <Card title="Authority in force">
        <div className="os-tree-root"><strong>You · District Collector</strong><span className="mono os-muted small">AG-COL grants every mandate below</span></div>
        <div className="os-tree">{AUTHORITY.map((item) => <AuthorityRow key={item.id} item={item} stopped={stopped} />)}</div>
        <span className="os-muted small">Stopping a mandate also stops every sub-agent it created.</span>
      </Card>
      <Card title="Recent receipts">
        {RECEIPTS.map((receipt) => <ListRow key={receipt.id} title={receipt.what} meta={`${receipt.id} · hash ${receipt.hash}`} detail={receipt.where} />)}
      </Card>
    </div>
  );
}

/** The Overview page. */
export function CollectorOverview({ stopped, onReview, onGrant }: OverviewProps) {
  return (
    <>
      {stopped && (
        <div className="os-banner bad">
          <Note icon="power" tone="bad" title="All authority stopped at 15:42">
            {AUTHORITY.length} mandates revoked on the ledger by the District Collector. Agents are denied on their next request. Boats already handed over stay with Rescue Force.
          </Note>
          <Button onClick={onGrant}>Grant new mandates</Button>
        </div>
      )}
      <Columns side={400}>
        <div className="os-stack">
          <IncidentCard stopped={stopped} />
          <Card title="Needs your decision" aside={<Pill tone="warn" label={stopped ? `${QUEUE.length} cancelled` : `${QUEUE.length} waiting`} />}>
            {QUEUE.map((item) => <DecisionRow key={item.id} item={item} stopped={stopped} onReview={onReview} />)}
          </Card>
        </div>
        <AuthorityColumn stopped={stopped} />
      </Columns>
    </>
  );
}
