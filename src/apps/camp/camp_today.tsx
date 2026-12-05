/* Camp Desk "Camp today": headcount tiles, the 3-day needs with the gap per item, arrivals and the last zone signal.
   Counts are worked out from the register and are exactly what Relief sees; names stay in the camp (BR-05, BR-07, BR-08).
   Used by: camp_app.tsx. Depends on: ui_kit.tsx, icon.tsx, flood_story.ts, camp_story.ts. */
import { Icon } from "../../shared/components/icon";
import { Button, Card, Columns, Pill, Stat, Table } from "../../shared/components/ui_kit";
import { formatCount } from "../../shared/data/flood_story";
import { ARRIVALS, LAST_PUBLISHED, needRows, type CampCounts, type NeedRow, type SentSignal } from "./camp_story";

interface TodayProps { counts: CampCounts; publishedAt: string | null; signal: SentSignal | undefined; onPublish: () => void }

/** Covered, Short or Critical (more than half missing) for one supply line. */
function needPill(row: NeedRow) {
  const gap = row.needed - row.stock;
  if (gap <= 0) return <Pill tone="ok" label="Covered" />;
  return gap / row.needed > 0.5 ? <Pill tone="bad" label="Critical" /> : <Pill tone="warn" label="Short" />;
}

/** The four headcount tiles. */
function CountTiles({ counts }: { counts: CampCounts }) {
  return (
    <div className="os-stats">
      <Stat label="People in camp" value={formatCount(counts.people)} sub={`→ ${counts.people - LAST_PUBLISHED.people} arrived since 08:00`} />
      <Stat label="Households" value={formatCount(counts.households)} sub={`${counts.households - LAST_PUBLISHED.households} new today`} />
      <Stat label="Children under 5" value={formatCount(counts.under5)} sub="Need baby food and ORS" />
      <Stat label="Need medical attention" value={formatCount(counts.medical)} sub="2 moved to hospital" />
    </div>
  );
}

/** The needs table with the share footer. */
function NeedsCard({ counts, publishedAt, onPublish }: Omit<TodayProps, "signal">) {
  const rows = needRows(counts).map((row) => [
    row.item, <span className="mono">{formatCount(row.stock)}</span>, <span className="mono">{formatCount(row.needed)}</span>,
    <span className="mono">{formatCount(Math.max(0, row.needed - row.stock))}</span>, needPill(row)
  ]);
  const since = counts.people - LAST_PUBLISHED.people;
  const footer = publishedAt
    ? `Last shared with Relief and Rescue at ${publishedAt}. No changes since.`
    : `Last shared with Relief and Rescue at ${LAST_PUBLISHED.at}. ${since} people have arrived since.`;
  return (
    <Card title="Needs for the next 3 days" aside={<span className="os-muted small">Worked out from {formatCount(counts.people)} people</span>}>
      <Table
        caption="Needs for the next 3 days"
        columns={[{ label: "Item" }, { label: "In stock", align: "right" }, { label: "Needed", align: "right" }, { label: "Gap", align: "right" }, { label: "Status" }]}
        rows={rows}
      />
      <div className="os-split-line">
        <span className="cd-footnote"><Icon name="clock" size={16} />{footer}</span>
        <Button kind="primary" onClick={onPublish}>Publish counts</Button>
      </div>
    </Card>
  );
}

/** Right column: the privacy promise, today's changes and the last zone signal. */
function SideColumn({ signal }: { signal: SentSignal | undefined }) {
  return (
    <div className="os-stack">
      <Card>
        <h2 className="cd-icon-title"><Icon name="eyeoff" size={20} />Names stay in this camp</h2>
        <p className="os-muted cd-flat">Relief, Rescue and the Collector see only the numbers on this screen. Names, phone numbers and ID numbers never leave this device.</p>
      </Card>
      <Card title="Arrivals and changes today">
        <ul className="cd-timeline">{ARRIVALS.map(([at, what]) => <li key={at}><span className="mono os-muted">{at}</span>{what}</li>)}</ul>
      </Card>
      {signal && (
        <Card title="Zone signal sent">
          <div className="cd-signal">
            <strong>{signal.summary}</strong>
            <span className="mono os-muted small">{signal.id} · to Rescue at {signal.at}</span>
            {signal.acknowledged ? <Pill tone="ok" label="Acknowledged" /> : <Pill tone="warn" label="Sent, not yet seen" />}
          </div>
        </Card>
      )}
    </div>
  );
}

/** The Camp today page. */
export function CampToday({ counts, publishedAt, signal, onPublish }: TodayProps) {
  return (
    <>
      <CountTiles counts={counts} />
      <Columns side={370}>
        <NeedsCard counts={counts} publishedAt={publishedAt} onPublish={onPublish} />
        <SideColumn signal={signal} />
      </Columns>
    </>
  );
}
