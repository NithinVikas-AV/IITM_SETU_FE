/* Small badges for decisions and credential states, always an icon plus a word.
   One vocabulary everywhere: Allowed / Blocked / Awaiting approval; Active / Paused / Revoked (FR-80, FR-82, NFR-06).
   Used by: every org app and shared component. Depends on: plain_language.ts, console_types.ts. */
import type { CredentialState, DecisionOutcome } from "../data/console_types";
import { DECISION_ICON, DECISION_WORD, STATE_WORD } from "../data/plain_language";

export type Tone = "ok" | "bad" | "warn" | "neutral";

const DECISION_TONE: Record<DecisionOutcome, Tone> = { allow: "ok", deny: "bad", needs_approval: "warn" };
const STATE_TONE: Record<CredentialState, Tone> = { active: "ok", paused: "warn", revoked: "bad" };
const STATE_ICON: Record<CredentialState, string> = { active: "●", paused: "⏸", revoked: "✕" };

/** A pill with a tone colour, an optional icon and a word. */
export function Badge({ text, tone, icon, big }: { text: string; tone: Tone; icon?: string; big?: boolean }) {
  const classes = ["badge", tone === "neutral" ? "" : tone, big ? "big" : ""].filter(Boolean).join(" ");
  return (
    <span className={classes}>
      {icon && <span aria-hidden="true">{icon}</span>}
      {text}
    </span>
  );
}

/** The gateway's decision as a pill; `waitingWord` lets the Collector read "Waiting for you". */
export function DecisionBadge({ decision, waitingWord, big }: { decision: DecisionOutcome; waitingWord?: string; big?: boolean }) {
  const word = decision === "needs_approval" && waitingWord ? waitingWord : DECISION_WORD[decision];
  return <Badge text={word} tone={DECISION_TONE[decision]} icon={DECISION_ICON[decision]} big={big ?? false} />;
}

/** A credential's live status as a pill. */
export function StateBadge({ state }: { state: CredentialState }) {
  return <Badge text={STATE_WORD[state]} tone={STATE_TONE[state]} icon={STATE_ICON[state]} />;
}
