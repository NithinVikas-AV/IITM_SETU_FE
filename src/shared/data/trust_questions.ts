/* Groups the gateway's guard checks (G1–G11) into the four questions every responder asks.
   Who are you? May you? Still valid? Is it free? (SRS §2.2) so a non-technical reader sees why a request passed or stopped (FR-82, NFR-05, NFR-06).
   Used by: trust_question_row.tsx, audit drawer. Depends on: console_types.ts. */
import type { CheckResult, DecisionOutcome, RequestFeedEntry } from "./console_types";

export type QuestionKey = "genuine" | "allowed" | "valid" | "free";
export type QuestionState = "pass" | "fail" | "wait" | "idle";

export interface TrustQuestion { key: QuestionKey; label: string; question: string }

/** The four questions, in the order SRS §2.2 asks them. */
export const TRUST_QUESTIONS: TrustQuestion[] = [
  { key: "genuine", label: "Genuine", question: "Who are you? Is the sender who it claims to be?" },
  { key: "allowed", label: "Allowed", question: "May you do this? Is it inside the mandate, limits and rules?" },
  { key: "valid", label: "Still valid", question: "Is that still true now? Not paused, withdrawn or expired?" },
  { key: "free", label: "Available", question: "Is the thing still free? Not already promised to someone else?" }
];

// Names first: the storyboard and the live gateway number some steps differently, but name the checks alike.
const VALID_WORDS = /revok|suspend|paus|expir|fresh|status|withdraw/i;
const FREE_WORDS = /lock|asset|resource|taken|owner/i;
const GENUINE_STEPS = new Set(["G1", "G2", "G3", "G4", "G6"]);
const HUMAN_APPROVAL = /human.?approval/i;

// G3 checks are named verify_<Schema>; SETHU's verify covers signature, issuer AND revocation status together.
const SETHU_VERIFY = /^verify_/;

/** The questions one guard check answers; a passing SETHU verification answers both Genuine and Still valid. */
export function questionsOf(check: CheckResult): QuestionKey[] {
  const text = `${check.name} ${check.detail ?? ""}`;
  if (VALID_WORDS.test(text)) return ["valid"];
  if (FREE_WORDS.test(check.name)) return ["free"];
  if (SETHU_VERIFY.test(check.name) && check.pass) return ["genuine", "valid"];
  return [GENUINE_STEPS.has(check.step) ? "genuine" : "allowed"];
}

/** The question a deny reason code points at, for denials that recorded no failing check. */
export function questionOfReason(reason: string): QuestionKey {
  if (/^RESOURCE_TAKEN|OWNER/.test(reason)) return "free";
  if (VALID_WORDS.test(reason)) return "valid";
  if (/^(POLICY|ACTION|DELEGATION|CREDENTIAL_MISSING|OVER_DISCLOSURE|APPROVAL)/.test(reason)) return "allowed";
  return "genuine";
}

/** State of one question from its checks: a failed human approval while waiting counts as "wait". */
function stateOf(checks: CheckResult[], decision: DecisionOutcome): QuestionState {
  if (checks.length === 0) return "idle";
  const failed = checks.filter((check) => !check.pass);
  if (failed.length === 0) return "pass";
  const onlyWaiting = decision === "needs_approval" && failed.every((check) => HUMAN_APPROVAL.test(check.name));
  return onlyWaiting ? "wait" : "fail";
}

export interface QuestionResult extends TrustQuestion { state: QuestionState; checks: CheckResult[] }

/** Answer all four questions for one request. */
export function answerQuestions(entry: Pick<RequestFeedEntry, "checks" | "decision" | "reason">): QuestionResult[] {
  const results = TRUST_QUESTIONS.map((question) => {
    const checks = entry.checks.filter((check) => questionsOf(check).includes(question.key));
    return { ...question, checks, state: stateOf(checks, entry.decision) };
  });
  if (entry.decision === "deny" && !results.some((result) => result.state === "fail")) {
    const blamed = results.find((result) => result.key === questionOfReason(entry.reason));
    if (blamed) blamed.state = "fail";
  }
  return results;
}

/** The first question that stopped the request, if any. */
export function stoppedAt(results: QuestionResult[]): QuestionResult | null {
  return results.find((result) => result.state === "fail") ?? null;
}
