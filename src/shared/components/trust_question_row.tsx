/* The four trust questions as a row of pills: Genuine · Allowed · Still valid · Available.
   Replaces the G1–G11 strip so anyone sees at a glance where a request passed or stopped; every check stays one click away (FR-82, NFR-05).
   Used by: decision_feed.tsx, auditor drawer, boatcoop app. Depends on: trust_questions.ts, console_types.ts. */
import type { CheckResult, RequestFeedEntry } from "../data/console_types";
import { answerQuestions, type QuestionResult, type QuestionState } from "../data/trust_questions";

const STATE_ICON: Record<QuestionState, string> = { pass: "✓", fail: "✕", wait: "⏸", idle: "–" };
const STATE_WORD: Record<QuestionState, string> = { pass: "passed", fail: "failed", wait: "waiting", idle: "not reached" };

/** Tooltip: the question and each check behind it. */
function questionTitle(result: QuestionResult): string {
  const lines = result.checks.map((check) => `${check.pass ? "✓" : "✕"} ${check.step} ${check.name}${check.detail ? ` — ${check.detail}` : ""}`);
  return [result.question, ...lines].join("\n");
}

/** One pill per question, coloured and labelled by its state. */
export function TrustQuestionRow({ entry }: { entry: Pick<RequestFeedEntry, "checks" | "decision" | "reason"> }) {
  return (
    <span className="questions" role="list" aria-label="trust checks">
      {answerQuestions(entry).map((result) => (
        <span
          key={result.key} role="listitem" className={`question ${result.state}`} title={questionTitle(result)}
          aria-label={`${result.label}: ${STATE_WORD[result.state]}`}
        >
          <span aria-hidden="true">{STATE_ICON[result.state]}</span> {result.state === "wait" ? "Needs approval" : result.label}
        </span>
      ))}
    </span>
  );
}

/** Every recorded guard check, for engineers and auditors who want the detail. */
export function CheckList({ checks }: { checks: CheckResult[] }) {
  return (
    <ul className="check-list">
      {checks.map((check, index) => (
        <li key={`${check.step}-${index}`} className={check.pass ? "pass" : "fail"}>
          <span aria-hidden="true">{check.pass ? "✓" : "✕"}</span>
          <span className="mono">{check.step}</span>
          <span>{check.name.replaceAll("_", " ")}</span>
          {check.detail && <span className="muted"> — {check.detail}</span>}
        </li>
      ))}
    </ul>
  );
}
