/* Kill-switch control for one credential: pause, withdraw, retire or expel it, and reinstate it.
   Sits beside the credential it acts on, in the app of the org allowed to pull it; live only (FR-70..FR-73, AC-10, AC-11).
   Used by: district, rescue, boatcoop and demo apps. Depends on: console_api.ts, use_action.ts, plain_language.ts. */
import { applyKillSwitch } from "../data/console_api";
import type { KillSwitchEntry } from "../data/console_types";
import { credentialLabel, partyLabel, switchActionLabel } from "../data/plain_language";
import { StateBadge } from "./status_badge";
import { useAction } from "./use_action";

/** The button that flips one switch; a short consequence line is shown before acting. */
export function SwitchButton({ entry, live }: { entry: KillSwitchEntry; live: boolean }) {
  const { busy, error, run } = useAction();
  const active = entry.status === "active";
  const flip = () => run(() => applyKillSwitch(entry, active ? "paused" : "active"));
  const label = active ? switchActionLabel(entry.level) : "Reinstate";
  return (
    <span className="switch-control">
      <button
        className={active ? "btn danger" : "btn primary"} disabled={busy || !live} onClick={() => void flip()}
        title={live ? `${label}: takes effect at every verifier's next check` : "Needs the live backend"}
      >
        {busy ? "Sending…" : label}
      </button>
      {error && <span className="error-text">{error}</span>}
    </span>
  );
}

/** One line: whose credential, which one, its state and the switch. */
export function SwitchRow({ entry, live }: { entry: KillSwitchEntry; live: boolean }) {
  const who = partyLabel(entry.subject);
  return (
    <div className={`switch-row ${entry.status}`}>
      <div>
        <strong>{entry.subject.startsWith("AG-") ? who.role : who.name}</strong>
        <div className="muted small">{credentialLabel(entry.credential).name} · {who.name}</div>
      </div>
      <span className="spacer" />
      <StateBadge state={entry.status} />
      <SwitchButton entry={entry} live={live} />
    </div>
  );
}
