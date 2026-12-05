/* The Collector's kill switch: the top-bar button and the "Stop all authority?" dialog that needs STOP typed to confirm.
   One action revokes every mandate the district issued; boats already handed over stay where they are (BR-11, AC-10).
   Used by: district_app.tsx. Depends on: ui_kit.tsx, form_kit.tsx, console_api.ts (live revocation). */
import { useState } from "react";
import { RadioCards, TextInput, Field } from "../../shared/components/form_kit";
import { Button, Dialog, Pill } from "../../shared/components/ui_kit";
import { applyKillSwitch } from "../../shared/data/console_api";
import type { KillSwitchEntry } from "../../shared/data/console_types";
import { AUTHORITY } from "./collector_story";

type Scope = "all" | "one";

/** Revoke every switchable credential the District issued, except the Collector's own; returns a plain summary (BR-11, FR-81). */
export async function revokeDistrictAuthority(switches: KillSwitchEntry[]): Promise<string> {
  const targets = switches.filter((entry) => entry.issuer_org === "da" && entry.credential_id && entry.enabled !== false && entry.status !== "revoked" && entry.subject !== "AG-COL");
  const results = await Promise.allSettled(targets.map((entry) => applyKillSwitch(entry, "revoked")));
  const failed = results.filter((result) => result.status === "rejected").length;
  const done = targets.length - failed;
  return failed === 0 ? `${done} credentials revoked on the ledger.` : `${done} credentials revoked; ${failed} could not be revoked. Try again from Mandates.`;
}

/** Top-bar status: the Live pill and the kill switch (red outline, or solid once stopped). */
export function StopButton({ stopped, live, onOpen }: { stopped: boolean; live: boolean; onOpen: () => void }) {
  return (
    <>
      <Pill tone={live ? "ok" : "idle"} label={live ? "Live" : "Demo data"} />
      {stopped
        ? <Button kind="solid-danger" icon="power" disabled>Authority stopped</Button>
        : <Button kind="danger" icon="power" onClick={onOpen}>Stop all authority</Button>}
    </>
  );
}

/** The confirm dialog: what will happen, what to stop, and the typed STOP. */
export function StopDialog({ onCancel, onStop }: { onCancel: () => void; onStop: () => void }) {
  const [scope, setScope] = useState<Scope>("all");
  const [typed, setTyped] = useState("");
  const count = AUTHORITY.length;
  return (
    <Dialog title="Stop all authority?" onClose={onCancel}>
      <p>
        This revokes {count} mandates on the ledger right now. Rescue, Camp, Relief and Supply agents are denied on their very next request,
        and anything waiting for approval is cancelled.
      </p>
      <p className="os-muted">Boats already handed over stay with Rescue Force. You can grant new mandates afterwards.</p>
      <Field label="What to stop">
        <RadioCards<Scope>
          name="stop-scope" value={scope} onChange={setScope}
          options={[
            { value: "all", label: "Everything", sub: `All ${count} mandates, every agent` },
            { value: "one", label: "One agent only", sub: "Choose from the authority list" }
          ]}
        />
      </Field>
      <Field label="Type STOP to confirm">
        <TextInput value={typed} onChange={setTyped} mono placeholder="STOP" />
      </Field>
      <div className="os-actions">
        <Button onClick={onCancel}>Keep authority</Button>
        <Button kind="solid-danger" icon="power" disabled={typed.trim() !== "STOP" || scope !== "all"} onClick={onStop}>Stop all authority</Button>
      </div>
    </Dialog>
  );
}
