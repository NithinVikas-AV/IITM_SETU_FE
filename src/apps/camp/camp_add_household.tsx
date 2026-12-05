/* Camp Desk "Add household" dialog: enter one arriving household into the on-site register.
   The name stays on this device; only the member counts feed the published totals (BR-05, BR-08).
   Used by: camp_register.tsx. Depends on: ui_kit.tsx, form_kit.tsx, camp_story.ts. */
import { useState } from "react";
import { Field, TextInput } from "../../shared/components/form_kit";
import { Button, Dialog, Note } from "../../shared/components/ui_kit";
import type { Household } from "./camp_story";

interface AddProps { nextId: string; onCancel: () => void; onSave: (household: Household) => void }
interface Draft { head: string; members: string; under5: string; over60: string; medical: string }

const EMPTY: Draft = { head: "", members: "", under5: "0", over60: "0", medical: "0" };
const count = (text: string) => Number(text.replace(/[^\d]/g, "")) || 0;

/** Problems that stop the household being saved. */
function draftProblems(draft: Draft): string[] {
  const members = count(draft.members);
  return [
    ...(draft.head.trim() ? [] : ["Enter the head of household."]),
    ...(members > 0 ? [] : ["A household has at least one member."]),
    ...(count(draft.under5) + count(draft.over60) <= members ? [] : ["Under 5 and over 60 cannot be more than the members."])
  ];
}

/** The dialog: name and counts, saved as a new current entry arriving now. */
export function AddHousehold({ nextId, onCancel, onSave }: AddProps) {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const set = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));
  const problems = draftProblems(draft);
  const save = () => onSave({
    id: nextId, head: draft.head.trim(), members: count(draft.members), under5: count(draft.under5), over60: count(draft.over60),
    medical: count(draft.medical), arrived: "14:32", status: "current"
  });
  return (
    <Dialog title={`Add household ${nextId}`} onClose={onCancel}>
      <div className="os-form">
        <Field label="Head of household" hint="Stays on this device. Never published."><TextInput value={draft.head} onChange={(head) => set({ head })} /></Field>
        <div className="os-grid-2">
          <Field label="Members"><TextInput value={draft.members} onChange={(members) => set({ members })} inputMode="numeric" /></Field>
          <Field label="Children under 5"><TextInput value={draft.under5} onChange={(under5) => set({ under5 })} inputMode="numeric" /></Field>
          <Field label="Adults over 60"><TextInput value={draft.over60} onChange={(over60) => set({ over60 })} inputMode="numeric" /></Field>
          <Field label="Need medical attention"><TextInput value={draft.medical} onChange={(medical) => set({ medical })} inputMode="numeric" /></Field>
        </div>
      </div>
      {problems.length > 0 && draft !== EMPTY && <Note icon="alert" tone="warn" title="Before saving">{problems.join(" ")}</Note>}
      <div className="os-actions">
        <Button onClick={onCancel}>Cancel</Button>
        <Button kind="primary" disabled={problems.length > 0} onClick={save}>Add to register</Button>
      </div>
    </Dialog>
  );
}
