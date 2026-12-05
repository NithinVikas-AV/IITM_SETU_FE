/* The boat-request rules as the commander sees them: value, the four checks, and what happens when the request is sent.
   Mirrors the gateway locally for the demo: zone outside the mandate or above the hard limit is denied, above the approval limit waits, verification down holds (BR-02, BR-03, BR-04, BR-11).
   Used by: boat_request.tsx, request_result.tsx, rescue_state.ts. Depends on: flood_story.ts, trust_checks.tsx, rescue_story.ts. */
import type { TrustCheck } from "../../shared/components/trust_checks";
import { INCIDENT, LIMITS, formatInr } from "../../shared/data/flood_story";
import { BOAT_TYPES, COOP, SOS_QUEUE, type BoatDraft, type RecordOutcome } from "./rescue_story";

export interface DraftFigures { boats: number; days: number; valueInr: number; sosIds: string[]; outsideZone: string | null; people: number }

/** Whole number from a text field; anything else counts as 0. */
function wholeNumber(text: string): number {
  const value = Number.parseInt(text, 10);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/** The numbers behind a draft: boats, days, value, the SOS it serves and any zone outside the mandate. */
export function draftFigures(draft: BoatDraft): DraftFigures {
  const boats = wholeNumber(draft.count);
  const days = wholeNumber(draft.days);
  const sosIds = draft.sos.split(/[\s,]+/).filter(Boolean);
  const calls = SOS_QUEUE.filter((sos) => sosIds.includes(sos.id));
  const outside = calls.find((sos) => sos.zone !== INCIDENT.zone);
  const people = calls.reduce((sum, sos) => sum + sos.people, 0);
  return { boats, days, valueInr: boats * days * BOAT_TYPES[draft.type].perDayInr, sosIds, outsideZone: outside?.zone ?? null, people };
}

/** The check that fails, if any: zone first (BR-02), then the hard limit (BR-04). */
function refusal(figures: DraftFigures): string | null {
  if (figures.outsideZone) return `${figures.outsideZone} is not in your mandate (BR-02)`;
  if (figures.valueInr > LIMITS.hardLimitInr) return `${formatInr(figures.valueInr)} is above the ${formatInr(LIMITS.hardLimitInr)} limit (BR-04)`;
  return null;
}

/** What sending this draft leads to. */
export function outcomeFor(figures: DraftFigures, verified: boolean): RecordOutcome {
  if (refusal(figures)) return "denied";
  if (!verified) return "held";
  return figures.valueInr > LIMITS.approvalAboveInr ? "waiting" : "committed";
}

const AVAILABLE: Record<RecordOutcome | "draft", TrustCheck> = {
  draft: { question: "Available?", answer: "Confirmed by the cooperative when the boats are committed", result: "waiting" },
  denied: { question: "Available?", answer: "Not checked, because an earlier check failed", result: "waiting", resultLabel: "Skipped" },
  held: { question: "Available?", answer: "Not checked until verification is back", result: "waiting", resultLabel: "Skipped" },
  waiting: { question: "Available?", answer: "Checked once the Collector approves", result: "waiting", resultLabel: "Approval" },
  committed: { question: "Available?", answer: `${COOP} committed them first`, result: "pass" }
};

/** The four checks for a draft or a sent request; while verification is down the identity checks show as unverified. */
export function checksFor(figures: DraftFigures, verified: boolean, stage: RecordOutcome | "draft"): TrustCheck[] {
  const failed = refusal(figures);
  const unverified = (question: string): TrustCheck => ({ question, answer: "Cannot be checked while verification is down", result: "waiting", resultLabel: "Unverified" });
  const genuine: TrustCheck = verified ? { question: "Genuine?", answer: "Signed by AG-CMD, Rescue Force", result: "pass" } : unverified("Genuine?");
  const allowed: TrustCheck = failed
    ? { question: "Allowed?", answer: failed, result: "fail" }
    : { question: "Allowed?", answer: `${INCIDENT.zone} and "request boats" are in your mandate`, result: "pass" };
  const valid: TrustCheck = verified ? { question: "Still valid?", answer: `Mandate valid for ${INCIDENT.hoursLeft} more hours`, result: "pass" } : unverified("Still valid?");
  return [genuine, allowed, valid, failed && stage === "draft" ? AVAILABLE.denied : AVAILABLE[stage]];
}

export interface RequestOutcome {
  kind: RecordOutcome;
  id: string;
  at: string;
  title: string;
  summary: string;
  checks: TrustCheck[];
  facts: [string, string][];
  receipt: { title: string; id: string; note: string };
  outsideZone: string | null;
  sosIds: string[];
  boats: number;
  /** Value in rupees, formatted. */
  value: string;
  /** Kept so a held request can be sent again when verification is back. */
  draft: BoatDraft;
  seq: number;
}

/** Headline and explanation for each outcome. */
function wording(kind: RecordOutcome, figures: DraftFigures): { title: string; summary: string } {
  const value = formatInr(figures.valueInr);
  if (kind === "denied" && figures.outsideZone) {
    return { title: `Boats for ${figures.outsideZone} were not requested`, summary: `${figures.outsideZone} is outside your mandate. You can request boats in ${INCIDENT.zone} only. Nothing was sent to the cooperative.` };
  }
  if (kind === "denied") return { title: "Boats were not requested", summary: `${value} is above the ${formatInr(LIMITS.hardLimitInr)} limit, so it is always denied. Nothing was sent to the cooperative.` };
  if (kind === "held") return { title: `${figures.boats} boats on hold`, summary: "Verification is unreachable, so nothing was sent. The request goes automatically when verification is back (BR-11)." };
  if (kind === "waiting") {
    return { title: `${figures.boats} boats requested, waiting for the Collector`, summary: `${value} is above ${formatInr(LIMITS.approvalAboveInr)}, so the Collector must approve before the cooperative can release the boats. You will see the decision on the live board.` };
  }
  return { title: `${figures.boats} boats committed`, summary: `${COOP} committed the boats. The first valid commit wins, so no other request can take them. No payment is made here.` };
}

/** The receipt line for each outcome; denials are receipts too. */
function receiptFor(kind: RecordOutcome, seq: number, id: string): RequestOutcome["receipt"] {
  const num = (base: number) => String(base + seq).padStart(4, "0");
  if (kind === "denied") return { title: "Denial receipt", id: `rn-DEN-${num(31)}`, note: "Denials are receipts too. The Collector can see this one." };
  if (kind === "held") return { title: "Held, not sent", id: `local-${id}`, note: "Kept here until verification is back. Nothing is on the ledger yet." };
  if (kind === "waiting") return { title: "Request receipt", id: `rn-${id}`, note: "The Collector sees it in the approvals queue." };
  return { title: "Handover receipt", id: `rn-RCPT-${num(43)}`, note: "The cooperative and the Collector see the same receipt." };
}

/** Demo clock: the first request of the session is at 15:12, then two minutes apart. */
function clockAt(seq: number): string {
  const minutes = 15 * 60 + 12 + seq * 2;
  return `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Send a draft: work out the outcome, its checks, facts and receipt. `seq` numbers requests made in this session. */
export function sendDraft(draft: BoatDraft, verified: boolean, seq: number): RequestOutcome {
  const figures = draftFigures(draft);
  const kind = outcomeFor(figures, verified);
  const id = `REQ-${String(123 + seq).padStart(4, "0")}`;
  const single = figures.sosIds.length === 1 ? SOS_QUEUE.find((sos) => sos.id === figures.sosIds[0]) : undefined;
  const type = BOAT_TYPES[draft.type].label.toLowerCase();
  const facts: [string, string][] = [
    ["SOS", single ? `${single.id} · ${single.where}` : figures.sosIds.join(", ") || "None given"],
    ["People waiting", String(figures.people)],
    ["Asked for", `${figures.boats} ${type}s, ${figures.days} ${figures.days === 1 ? "day" : "days"}`],
    ["Value", formatInr(figures.valueInr)],
    ["Your mandate covers", `${INCIDENT.zone} only`]
  ];
  return {
    kind, id, at: clockAt(seq), ...wording(kind, figures), checks: checksFor(figures, verified, kind), facts,
    receipt: receiptFor(kind, seq, id), outsideZone: figures.outsideZone, sosIds: figures.sosIds, boats: figures.boats, value: formatInr(figures.valueInr), draft, seq
  };
}
