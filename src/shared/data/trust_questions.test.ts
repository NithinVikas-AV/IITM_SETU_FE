/* Tests for grouping guard checks into the four trust questions.
   Proves every storyboard denial points at the right question and approvals show as waiting (FR-82, NFR-05).
   Depends on: trust_questions.ts, demo_snapshot.ts. */
import { describe, expect, it } from "vitest";
import { DEMO_SNAPSHOT } from "./demo_snapshot";
import { answerQuestions, questionOfReason, questionsOf, stoppedAt } from "./trust_questions";

/** The storyboard request with this reason code. */
function requestWithReason(reason: string) {
  const entry = DEMO_SNAPSHOT.requests.find((request) => request.reason === reason);
  if (!entry) throw new Error(`no storyboard request with ${reason}`);
  return entry;
}

describe("questionsOf", () => {
  it("files checks by name before step number", () => {
    expect(questionsOf({ step: "G11", name: "resource lock", pass: true, detail: null })).toEqual(["free"]);
    expect(questionsOf({ step: "G11", name: "disclosure", pass: true, detail: null })).toEqual(["allowed"]);
    expect(questionsOf({ step: "G4", name: "credential fresh", pass: true, detail: null })).toEqual(["valid"]);
    expect(questionsOf({ step: "G2", name: "nonce_valid", pass: true, detail: null })).toEqual(["genuine"]);
  });

  it("G3: a passing SETHU verify answers Genuine and Still valid; a revoked one fails Still valid only", () => {
    expect(questionsOf({ step: "G3", name: "verify_AgentMandate", pass: true, detail: null })).toEqual(["genuine", "valid"]);
    expect(questionsOf({ step: "G3", name: "verify_AgentMandate", pass: false, detail: "credential revoked" })).toEqual(["valid"]);
    expect(questionsOf({ step: "G3", name: "verify_AgentMandate", pass: false, detail: "issuer not trusted" })).toEqual(["genuine"]);
  });
});

describe("questionOfReason", () => {
  it("maps reason codes to a question", () => {
    expect(questionOfReason("RESOURCE_TAKEN")).toBe("free");
    expect(questionOfReason("VERIFY_FAILED:revoked")).toBe("valid");
    expect(questionOfReason("POLICY:max_spend")).toBe("allowed");
    expect(questionOfReason("NONCE_INVALID")).toBe("genuine");
  });
});

describe("answerQuestions", () => {
  it("AC-04: a double booking stops at Available", () => {
    expect(stoppedAt(answerQuestions(requestWithReason("RESOURCE_TAKEN")))?.key).toBe("free");
  });

  it("AC-14: a replayed request stops at Genuine", () => {
    expect(stoppedAt(answerQuestions(requestWithReason("NONCE_INVALID")))?.key).toBe("genuine");
  });

  it("AC-08: a request above the threshold waits instead of failing", () => {
    const results = answerQuestions(requestWithReason("POLICY:human_approval_above_inr"));
    expect(stoppedAt(results)).toBeNull();
    expect(results.find((result) => result.key === "allowed")?.state).toBe("wait");
  });

  it("an allowed request has no failed question", () => {
    expect(stoppedAt(answerQuestions(requestWithReason("POLICY:boat_zone_match")))).toBeNull();
  });
});
