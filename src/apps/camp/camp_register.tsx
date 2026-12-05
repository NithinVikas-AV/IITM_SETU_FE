/* Camp Desk "Register": the household register, the only screen with names, and the totals that leave the camp.
   Corrections never overwrite: the old entry stays marked Superseded and is not counted; totals on the right are what gets published (BR-05, BR-08).
   Used by: camp_app.tsx. Depends on: ui_kit.tsx, form_kit.tsx, icon.tsx, flood_story.ts, camp_story.ts, camp_add_household.tsx. */
import { useState } from "react";
import { TextInput } from "../../shared/components/form_kit";
import { Icon } from "../../shared/components/icon";
import { Button, Card, Columns, KeyValues, Note, Pill, Table } from "../../shared/components/ui_kit";
import { formatCount } from "../../shared/data/flood_story";
import { AddHousehold } from "./camp_add_household";
import type { CampCounts, Household } from "./camp_story";

interface RegisterProps { households: Household[]; counts: CampCounts; onAdd: (household: Household) => void; onPublish: () => void }

const COLUMNS = [
  { label: "Household" }, { label: "Head of household" }, { label: "Members", align: "right" as const }, { label: "Under 5", align: "right" as const },
  { label: "Over 60", align: "right" as const }, { label: "Medical", align: "right" as const }, { label: "Arrived" }, { label: "Status" }
];

/** The status pill for one register row. */
function statusPill(household: Household) {
  if (household.status === "corrected") return <Pill tone="ok" label="Corrected at 13:10" />;
  if (household.status === "superseded") return <Pill tone="idle" label="Superseded" />;
  if (household.status === "hospital") return <Pill tone="warn" label="1 moved to hospital" icon="alert" />;
  return <Pill tone="ok" label="In camp" />;
}

/** Register rows matching the search text on ID or name. */
function matching(households: Household[], query: string): Household[] {
  const text = query.trim().toLowerCase();
  return text ? households.filter((entry) => entry.id.toLowerCase().includes(text) || entry.head.toLowerCase().includes(text)) : households;
}

/** The left card: privacy note, search, the table and the correction footnote. */
function RegisterCard({ households, total, onOpenAdd }: { households: Household[]; total: number; onOpenAdd: () => void }) {
  const [query, setQuery] = useState("");
  const shown = matching(households, query);
  const rows = shown.map((entry) => [
    <span className="mono">{entry.id}</span>, entry.head, entry.members, entry.under5, entry.over60, entry.medical, <span className="mono">{entry.arrived}</span>, statusPill(entry)
  ]);
  const dim = shown.flatMap((entry, index) => (entry.status === "superseded" ? [index] : []));
  return (
    <Card>
      <Note icon="lock" tone="accent" title="Private to this camp">
        This register stays on this device. Only the camp in-charge can see names. Other organisations receive only the totals shown on the right.
      </Note>
      <div className="cd-toolbar">
        <span className="cd-search"><TextInput value={query} onChange={setQuery} icon="search" placeholder="Search household ID or name" /></span>
        <span className="os-muted small">{formatCount(total)} households</span>
        <span className="spacer" />
        <Button kind="primary" icon="plus" onClick={onOpenAdd}>Add household</Button>
      </div>
      <Table caption="Household register" columns={COLUMNS} rows={rows} dim={dim} />
      {rows.length === 0 && <span className="os-muted small">No household matches “{query}”.</span>}
      <span className="cd-footnote"><Icon name="info" size={16} />HH-0403 was corrected at 13:10. The earlier entry is kept for the record, marked Superseded, and is no longer counted.</span>
    </Card>
  );
}

/** The right card: totals only, exactly what is published. */
function TotalsCard({ counts, onPublish }: { counts: CampCounts; onPublish: () => void }) {
  return (
    <Card title="What leaves the camp">
      <span className="os-muted small cd-flat">Totals only, recalculated from the register.</span>
      <KeyValues rows={[
        ["People", formatCount(counts.people)], ["Households", formatCount(counts.households)], ["Children under 5", formatCount(counts.under5)],
        ["Adults over 60", formatCount(counts.over60)], ["Need medical attention", formatCount(counts.medical)]
      ]} />
      <Button kind="primary" icon="send" onClick={onPublish}>Publish these counts</Button>
    </Card>
  );
}

/** The Register page. */
export function CampRegister({ households, counts, onAdd, onPublish }: RegisterProps) {
  const [adding, setAdding] = useState(false);
  return (
    <>
      <Columns side={340}>
        <RegisterCard households={households} total={counts.households} onOpenAdd={() => setAdding(true)} />
        <TotalsCard counts={counts} onPublish={onPublish} />
      </Columns>
      {adding && <AddHousehold nextId={`HH-0${405 + households.length}`} onCancel={() => setAdding(false)} onSave={(entry) => { onAdd(entry); setAdding(false); }} />}
    </>
  );
}
