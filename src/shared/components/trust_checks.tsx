/* The four trust questions as a stacked list of cards: question, plain answer, and the result word on the right.
   Shown wherever a request is reviewed or sent, so anyone sees which check passed, failed or is still waiting (FR-82, NFR-05).
   Used by: every redesigned org app. Depends on: icon.tsx, trust_questions.ts, console_types.ts. */
import type { RequestFeedEntry } from "../data/console_types";
import { answerQuestions, type QuestionState } from "../data/trust_questions";
import { Icon, type IconName } from "./icon";

export type CheckResult = "pass" | "fail" | "waiting";
export interface TrustCheck { question: string; answer: string; result: CheckResult; resultLabel?: string | undefined }

const RESULT_ICON: Record<CheckResult, IconName> = { pass: "check", fail: "x", waiting: "clock" };
const RESULT_WORD: Record<CheckResult, string> = { pass: "Pass", fail: "Fail", waiting: "Checking" };

/** One question card. */
function CheckCard({ check }: { check: TrustCheck }) {
  const word = check.resultLabel ?? RESULT_WORD[check.result];
  return (
    <li className={`os-check ${check.result}`}>
      <span className="os-check-dot"><Icon name={RESULT_ICON[check.result]} size={15} /></span>
      <span className="os-check-text"><strong>{check.question}</strong><span className="os-muted small">{check.answer}</span></span>
      <span className="os-check-word">{word}</span>
    </li>
  );
}

/** All checks for one request, in the order they are asked. */
export function TrustChecks({ checks, label = "Trust checks" }: { checks: TrustCheck[]; label?: string | undefined }) {
  return <ul className="os-checks" aria-label={label}>{checks.map((check) => <CheckCard key={check.question} check={check} />)}</ul>;
}

const STATE_RESULT: Record<QuestionState, CheckResult> = { pass: "pass", fail: "fail", wait: "waiting", idle: "waiting" };

/** The four questions for a live request from the gateway, worded as questions with their first check's detail. */
export function checksFromRequest(entry: Pick<RequestFeedEntry, "checks" | "decision" | "reason">): TrustCheck[] {
  return answerQuestions(entry).map((result) => {
    const failed = result.checks.find((check) => !check.pass);
    const detail = (failed ?? result.checks[0])?.detail ?? (result.state === "idle" ? "Not checked yet" : result.question);
    return {
      question: `${result.label}?`, answer: detail, result: STATE_RESULT[result.state],
      resultLabel: result.state === "wait" ? "Approval" : result.state === "idle" ? "Skipped" : undefined
    };
  });
}
