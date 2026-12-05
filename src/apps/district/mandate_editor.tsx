/* Set or change a mandate's terms: the form on the left; what changes, what is wrong and the signature on the right.
   One editor for all three moments: review a drafted T2 before approving, change a live mandate, issue a new accreditation.
   Used by: approval_cards.tsx, mandates_view.tsx. Depends on: mandate_form_fields.tsx, mandate_rules.ts, mandate_types.ts. */
import { useState } from "react";
import { useAction } from "../../shared/components/use_action";
import {
  COUNTERPARTY_TYPES, COUNTERPARTY_WORD, HAZARD_KINDS, LIMIT_PRESETS, RESOURCE_CATEGORIES, T2_ACTIONS, THRESHOLD_PRESETS, ZONES,
  ACTION_WORD, termChanges, termProblems
} from "../../shared/data/mandate_rules";
import type { IncidentCommandTerms, MandateTerms, PartnerAccreditationTerms, PartnerType } from "../../shared/data/mandate_types";
import { categoryLabel, sentenceCase } from "../../shared/data/plain_language";
import { EndTimeInput, Field, ListInput, MoneyInput, Pills, toggled } from "./mandate_form_fields";

export type EditorMode = "draft" | "amend" | "issue";
// A staff ID or role label, never a person's name: it is written to the audit log (decisions.md, W3-07).
export const DEFAULT_SIGNER = "DA-COLLECTOR-01";

/** The T2 controls: where, what, how much, with whom, until when. */
function IncidentForm({ terms, base, patch }: { terms: IncidentCommandTerms; base: IncidentCommandTerms; patch: (change: Partial<IncidentCommandTerms>) => void }) {
  const changed = (key: keyof IncidentCommandTerms) => JSON.stringify(terms[key]) !== JSON.stringify(base[key]);
  return (
    <div className="mnd-form">
      <Field label="Zones it covers" changed={changed("area")}><Pills options={ZONES} chosen={terms.area} onToggle={(zone) => patch({ area: toggled(terms.area, zone) })} /></Field>
      <Field label="What the commander's agent may do" changed={changed("actions")}>
        <Pills options={T2_ACTIONS} chosen={terms.actions} word={(action) => ACTION_WORD[action] ?? action} onToggle={(action) => patch({ actions: toggled(terms.actions, action) })} />
      </Field>
      <Field label="Total spending limit" hint="The gateway refuses any request that would go past this." changed={changed("max_spend_inr")}>
        <MoneyInput value={terms.max_spend_inr} presets={LIMIT_PRESETS} onChange={(max_spend_inr) => patch({ max_spend_inr })} />
      </Field>
      <Field label="Ask me above" hint="A single request above this waits for your approval." changed={changed("human_approval_above_inr")}>
        <MoneyInput value={terms.human_approval_above_inr} presets={THRESHOLD_PRESETS} onChange={(human_approval_above_inr) => patch({ human_approval_above_inr })} />
      </Field>
      <Field label="May deal with" changed={changed("allowed_counterparty_types")}>
        <Pills options={COUNTERPARTY_TYPES} chosen={terms.allowed_counterparty_types} word={(type) => COUNTERPARTY_WORD[type] ?? type} onToggle={(type) => patch({ allowed_counterparty_types: toggled(terms.allowed_counterparty_types, type) })} />
      </Field>
      <Field label="Ends" changed={changed("valid_until")}><EndTimeInput value={terms.valid_until} onChange={(valid_until) => patch({ valid_until })} /></Field>
    </div>
  );
}

const PARTNERS: { id: string; type: PartnerType; name: string }[] = [
  { id: "ORG-BC", type: "resource_provider", name: "Boat Co-operative" },
  { id: "ORG-NGO", type: "relief_ngo", name: "Relief NGO" }
];

interface PartnerFormProps {
  terms: PartnerAccreditationTerms;
  base: PartnerAccreditationTerms;
  pickPartner: boolean;
  patch: (change: Partial<PartnerAccreditationTerms>) => void;
}

/** The T3 controls: which partner (new only), what it may supply, for which hazards, where, until when. */
function PartnerForm({ terms, base, pickPartner, patch }: PartnerFormProps) {
  const changed = (key: keyof PartnerAccreditationTerms) => JSON.stringify(terms[key]) !== JSON.stringify(base[key]);
  const pick = (id: string) => patch({ partner_did: id, partner_type: PARTNERS.find((partner) => partner.id === id)?.type ?? terms.partner_type });
  return (
    <div className="mnd-form">
      {pickPartner && (
        <Field label="Partner">
          <select className="field" value={terms.partner_did} onChange={(event) => pick(event.target.value)}>
            {PARTNERS.map((partner) => <option key={partner.id} value={partner.id}>{partner.name}</option>)}
          </select>
        </Field>
      )}
      <Field label="May supply" changed={changed("resource_categories")}>
        <Pills options={RESOURCE_CATEGORIES} chosen={terms.resource_categories} word={categoryLabel} onToggle={(category) => patch({ resource_categories: toggled(terms.resource_categories, category) })} />
      </Field>
      <Field label="For hazards" changed={changed("hazards")}><Pills options={HAZARD_KINDS} chosen={terms.hazards} word={sentenceCase} onToggle={(hazard) => patch({ hazards: toggled(terms.hazards, hazard) })} /></Field>
      <Field label="Operating districts" hint="Comma-separated" changed={changed("operating_districts")}>
        <ListInput value={terms.operating_districts} placeholder="Chennai, Tiruvallur" onChange={(operating_districts) => patch({ operating_districts })} />
      </Field>
      <Field label="Capacity note" changed={changed("capacity_note")}>
        <input className="field" maxLength={256} value={terms.capacity_note} onChange={(event) => patch({ capacity_note: event.target.value })} />
      </Field>
      <Field label="Ends" changed={changed("valid_until")}><EndTimeInput value={terms.valid_until} onChange={(valid_until) => patch({ valid_until })} /></Field>
    </div>
  );
}

const SIGN_WORD: Record<EditorMode, string> = { draft: "Approve and sign", amend: "Sign the change", issue: "Sign and issue" };

/** Right column: the change list, problems, reason and signature. */
function SignPanel({ mode, base, draft, onSign, onCancel }: { mode: EditorMode; base: MandateTerms; draft: MandateTerms; onSign: (signer: string, note: string) => Promise<unknown>; onCancel: () => void }) {
  const [signer, setSigner] = useState(DEFAULT_SIGNER);
  const [note, setNote] = useState("");
  const { busy, error, run } = useAction();
  const changes = mode === "issue" ? [] : termChanges(base, draft);
  const problems = termProblems(draft);
  const needsNote = mode === "amend";
  const blocked = busy || problems.length > 0 || !signer || (needsNote && (!note.trim() || changes.length === 0));
  return (
    <aside className="mnd-preview">
      <span className="approval-kind">{mode === "amend" ? "You are changing" : mode === "draft" ? "Your edits to the draft" : "New mandate"}</span>
      {mode !== "issue" && (changes.length === 0 ? <p className="muted small">No changes yet{mode === "draft" ? ": you can approve the draft as it is." : "."}</p> : (
        <ul className="mnd-changes">{changes.map((change) => <li key={change.label}><strong>{change.label}</strong><span className="mnd-before">{change.before}</span><span>→ {change.after}</span></li>)}</ul>
      ))}
      {problems.length > 0 && <ul className="mnd-problems">{problems.map((problem) => <li key={problem}>{problem}</li>)}</ul>}
      {needsNote && <Field label="Reason (goes to the audit log)"><input className="field" value={note} maxLength={200} placeholder="e.g. Zone-3 embankment breached" onChange={(event) => setNote(event.target.value)} /></Field>}
      <Field label="Signing as"><input className="field mono" value={signer} onChange={(event) => setSigner(event.target.value.trim())} title="Staff ID or role label, never a name" /></Field>
      {mode === "amend" && <p className="muted small">A new mandate is issued with these terms and the current one is revoked at once. The commander keeps working without a gap.</p>}
      <div className="row">
        <button className="btn ghost" onClick={onCancel} disabled={busy}>Cancel</button>
        <button className={`btn large ${mode === "draft" ? "approve" : "primary"}`} disabled={blocked} onClick={() => void run(() => onSign(signer, note.trim()))}>
          {busy ? "Signing…" : SIGN_WORD[mode]}
        </button>
      </div>
      {error && <span className="error-text">{error}</span>}
      <span className="muted small">Sample data: saved in this browser tab only until the backend is connected.</span>
    </aside>
  );
}

interface EditorProps { mode: EditorMode; base: MandateTerms; onSign: (terms: MandateTerms, signer: string, note: string) => Promise<unknown>; onCancel: () => void }

/** The editor: form plus sign panel, starting from `base` (the draft, the live terms or a blank). */
export function MandateEditor({ mode, base, onSign, onCancel }: EditorProps) {
  const [draft, setDraft] = useState<MandateTerms>(base);
  const patch = (change: Partial<MandateTerms>) => setDraft((current) => ({ ...current, ...change }) as MandateTerms);
  return (
    <div className="mnd-editor">
      {"commander_agent" in draft && "commander_agent" in base
        ? <IncidentForm terms={draft} base={base} patch={patch} />
        : <PartnerForm terms={draft as PartnerAccreditationTerms} base={base as PartnerAccreditationTerms} pickPartner={mode === "issue"} patch={patch} />}
      <SignPanel mode={mode} base={base} draft={draft} onSign={(signer, note) => onSign(draft, signer, note)} onCancel={onCancel} />
    </div>
  );
}
