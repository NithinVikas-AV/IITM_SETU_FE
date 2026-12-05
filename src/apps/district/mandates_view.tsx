/* The Collector's "Mandates" tab: every mandate the district issued, its terms, and change / pause / issue in one place.
   Changing terms issues a replacement and revokes the old one; the list keeps both so the history stays visible (FR-81, spec §11).
   Used by: district_app.tsx. Depends on: mandate_store.ts, mandate_values.tsx, mandate_editor.tsx. */
import { useState } from "react";
import { useAction } from "../../shared/components/use_action";
import { hoursFromNow } from "../../shared/data/mandate_mock_data";
import { amendMandate, issueMandate, setMandatePaused, useMandateBook } from "../../shared/data/mandate_store";
import type { MandateRecord, PartnerAccreditationTerms } from "../../shared/data/mandate_types";
import { MandateEditor } from "./mandate_editor";
import { MandateDetail, MandateRow } from "./mandate_values";

type Mode = "view" | "amend" | "issue";

/** Starting terms for a new partner accreditation. */
function blankPartner(): PartnerAccreditationTerms {
  return {
    partner_did: "ORG-BC", partner_type: "resource_provider", resource_categories: ["boat"], hazards: ["flood"],
    capabilities: [], operating_districts: ["Chennai"], capacity_note: "", valid_until: hoursFromNow(24 * 90)
  };
}

/** Change / pause / reinstate under the detail panel; nothing for a replaced mandate. */
function DetailActions({ record, onAmend }: { record: MandateRecord; onAmend: () => void }) {
  const { busy, error, run } = useAction();
  if (record.superseded_by) return null;
  const active = record.status === "active";
  return (
    <div className="row mnd-actions">
      <button className="btn primary" onClick={onAmend}>✎ Change terms</button>
      <button className={active ? "btn danger" : "btn"} disabled={busy} onClick={() => void run(() => setMandatePaused(record.credential_id, active))}>
        {busy ? "Sending…" : active ? "⏸ Pause now" : "▶ Reinstate"}
      </button>
      <span className="muted small">{active ? "Pausing takes effect at every verifier's next check." : "Every request is refused until you reinstate it."}</span>
      {error && <span className="error-text">{error}</span>}
    </div>
  );
}

/** List on the left (replaced mandates hidden unless asked), detail or editor on the right. */
export function MandatesView() {
  const { mandates } = useMandateBook();
  const [selectedId, setSelectedId] = useState(mandates[0]?.credential_id ?? "");
  const [mode, setMode] = useState<Mode>("view");
  const [showReplaced, setShowReplaced] = useState(false);
  const selected = mandates.find((record) => record.credential_id === selectedId) ?? mandates[0];
  const listed = mandates.filter((record) => showReplaced || !record.superseded_by || record === selected);
  const open = (id: string) => { setSelectedId(id); setMode("view"); };
  return (
    <div className="mnd-layout">
      <div className="mnd-list">
        <button className="btn mnd-new" onClick={() => setMode("issue")}>+ Accredit a partner</button>
        {listed.map((record) => <MandateRow key={record.credential_id} record={record} selected={mode !== "issue" && record === selected} onSelect={() => open(record.credential_id)} />)}
        <label className="muted small mnd-toggle"><input type="checkbox" checked={showReplaced} onChange={(event) => setShowReplaced(event.target.checked)} /> Show replaced mandates</label>
      </div>
      <div className="mnd-pane">
        {mode === "issue" && <MandateEditor key="issue" mode="issue" base={blankPartner()} onCancel={() => setMode("view")} onSign={async (terms, signer) => open((await issueMandate(terms, signer)).credential_id)} />}
        {mode === "amend" && selected && (
          <MandateEditor key={selected.credential_id} mode="amend" base={selected.terms} onCancel={() => setMode("view")}
            onSign={async (terms, signer, note) => open((await amendMandate(selected.credential_id, terms, signer, note)).credential_id)} />
        )}
        {mode === "view" && selected && (<><MandateDetail record={selected} onOpen={open} /><DetailActions record={selected} onAmend={() => setMode("amend")} /></>)}
        {mode === "view" && !selected && <p className="all-clear muted">No mandates yet. Approved incident mandates and accredited partners will appear here.</p>}
      </div>
    </div>
  );
}
