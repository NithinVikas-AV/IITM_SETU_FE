/* Local state of Rescue Control: verification up or down, boats assigned to SOS, hand-overs, the boat draft and sent requests.
   Kept in React state until the backend serves it; a held request is re-sent when verification comes back (BR-11, FR-82).
   Used by: rescue_app.tsx. Depends on: request_rules.ts, rescue_story.ts. */
import { useState } from "react";
import { sendDraft, type RequestOutcome } from "./request_rules";
import { DEFAULT_DRAFT, STORY_FLEET, ZONE7_DRAFT, type BoatDraft } from "./rescue_story";

export interface RescueState {
  verified: boolean;
  assigned: Record<string, string>;
  handed: string[];
  draft: BoatDraft;
  outcome: RequestOutcome | null;
  sent: RequestOutcome[];
  setDraft: (draft: BoatDraft) => void;
  toggleVerified: () => void;
  retryVerification: () => void;
  assign: (sosId: string) => void;
  handOver: (sosId: string) => void;
  send: () => RequestOutcome;
  newRequest: (zone7?: boolean | undefined) => void;
}

const FREE_BOATS = STORY_FLEET.filter((unit) => unit.holder === null).map((unit) => unit.asset_id);

/** The next free boat not already assigned in this session, if any. */
export function nextFreeBoat(assigned: Record<string, string>): string | undefined {
  const taken = Object.values(assigned);
  return FREE_BOATS.find((id) => !taken.includes(id));
}

/** All of Rescue Control's local state and the actions that change it. */
export function useRescueState(): RescueState {
  const [verified, setVerified] = useState(true);
  const [assigned, setAssigned] = useState<Record<string, string>>({});
  const [handed, setHanded] = useState<string[]>([]);
  const [draft, setDraft] = useState<BoatDraft>(DEFAULT_DRAFT);
  const [outcome, setOutcome] = useState<RequestOutcome | null>(null);
  const [sent, setSent] = useState<RequestOutcome[]>([]);
  const resendHeld = () => setSent((all) => all.map((item) => (item.kind === "held" ? sendDraft(item.draft, true, item.seq) : item)));
  return {
    verified, assigned, handed, draft, outcome, sent, setDraft,
    toggleVerified: () => { if (!verified) resendHeld(); setVerified(!verified); setOutcome(null); },
    retryVerification: () => { resendHeld(); setVerified(true); setOutcome(null); },
    assign: (sosId) => { const boat = nextFreeBoat(assigned); if (boat) setAssigned({ ...assigned, [sosId]: boat }); },
    handOver: (sosId) => setHanded(handed.includes(sosId) ? handed : [...handed, sosId]),
    send: () => { const result = sendDraft(draft, verified, sent.length); setSent([result, ...sent]); setOutcome(result); return result; },
    newRequest: (zone7) => { setDraft(zone7 ? ZONE7_DRAFT : DEFAULT_DRAFT); setOutcome(null); }
  };
}
