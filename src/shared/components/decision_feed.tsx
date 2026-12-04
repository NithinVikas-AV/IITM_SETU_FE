/* Feed of guarded requests in plain words: who asked whom for what, the four trust questions and the decision.
   Blocked and waiting rows say why in one sentence; a click shows every check; new arrivals flash once (FR-82, FR-91, NFR-05).
   Used by: every org app. Depends on: trust_question_row.tsx, status_badge.tsx, plain_language.ts. */
import { useState } from "react";
import type { RequestFeedEntry } from "../data/console_types";
import { partyLabel, reasonSentence, toolLabel } from "../data/plain_language";
import { Empty } from "./panel";
import { DecisionBadge } from "./status_badge";
import { CheckList, TrustQuestionRow } from "./trust_question_row";

/** Format an ISO time as HH:MM. */
export function clockTime(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/** "Rescue Force → Boat Co-operative", with the unknown sender marked. */
export function RequestParties({ entry }: { entry: RequestFeedEntry }) {
  const from = partyLabel(entry.requester);
  const to = partyLabel(entry.counterparty);
  return (
    <span className="parties">
      <strong className={from.unknown ? "unknown-party" : ""}>{from.unknown && "⚠ "}{from.name}</strong>
      <span className="muted"> → </span>
      <strong>{to.name}</strong>
    </span>
  );
}

export interface FeedOptions {
  /** Request ids that arrived while the page was open; they flash once. */
  arrived?: string[];
  /** Word for needs_approval in this app, e.g. "Waiting for you" for the Collector. */
  waitingWord?: string;
  /** Hide the expandable check list (the co-op's simpler view). */
  hideDetail?: boolean;
}

/** Time, parties, tool, decision and the four questions: the always-visible part of a row. */
function RowSummary({ entry, waitingWord }: { entry: RequestFeedEntry; waitingWord: string | undefined }) {
  return (
    <>
      <span className="feed-time mono muted">{clockTime(entry.at)}</span>
      <span className="feed-main">
        <RequestParties entry={entry} />
        <span className="feed-tool muted">{toolLabel(entry.tool)}</span>
      </span>
      <DecisionBadge decision={entry.decision} {...(waitingWord ? { waitingWord } : {})} />
      <span className="feed-questions"><TrustQuestionRow entry={entry} /></span>
    </>
  );
}

/** One request; unless detail is hidden, clicking toggles the full check list. */
function FeedRow({ entry, options }: { entry: RequestFeedEntry; options: FeedOptions }) {
  const [open, setOpen] = useState(false);
  const fresh = options.arrived?.includes(entry.request_id) ?? false;
  const summary = <RowSummary entry={entry} waitingWord={options.waitingWord} />;
  return (
    <li className={`feed-row ${entry.decision}${fresh ? " arrived" : ""}`}>
      {options.hideDetail ? (
        <div className="feed-summary">{summary}</div>
      ) : (
        <button type="button" className="feed-summary" onClick={() => setOpen(!open)} aria-expanded={open}>{summary}</button>
      )}
      {entry.decision !== "allow" && <p className="feed-why">{reasonSentence(entry.reason, entry.explanation)}</p>}
      {open && (
        <div className="feed-detail">
          <CheckList checks={entry.checks} />
          <div className="ids">request {entry.request_id} · {entry.requester} → {entry.counterparty} · {entry.reason}</div>
        </div>
      )}
    </li>
  );
}

/** The feed, in the order given; `emptyText` when nothing has happened yet. */
export function DecisionFeed({ entries, emptyText, options = {} }: { entries: RequestFeedEntry[]; emptyText: string; options?: FeedOptions }) {
  if (entries.length === 0) return <Empty text={emptyText} />;
  return (
    <ul className="feed">
      {entries.map((entry) => <FeedRow key={entry.request_id} entry={entry} options={options} />)}
    </ul>
  );
}
