import test from "node:test";
import assert from "node:assert/strict";
import { deriveVerifyStep, stepIndex, STEP_LABELS } from "../../src/lib/verify-step.ts";

const base = { address: "0xabc", codeSent: false, emailLinked: false, verified: false };

test("signed-out visitors start at sign in, even with a stale verified status", () => {
  assert.equal(deriveVerifyStep({ ...base, address: null }), "signin");
  assert.equal(deriveVerifyStep({ ...base, address: null, verified: true }), "signin");
});

test("verified students see the done screen", () => {
  assert.equal(deriveVerifyStep({ ...base, verified: true, codeSent: true, emailLinked: true }), "done");
  assert.equal(stepIndex("done"), STEP_LABELS.length);
});

test("a sent code shows the code input even when a personal sign-in email is linked", () => {
  assert.equal(deriveVerifyStep({ ...base, codeSent: true }), "code");
  assert.equal(deriveVerifyStep({ ...base, codeSent: true, emailLinked: true }), "code");
});

test("a linked email goes to confirm, otherwise ask for the school email", () => {
  assert.equal(deriveVerifyStep({ ...base, emailLinked: true }), "confirm");
  assert.equal(deriveVerifyStep(base), "email");
});
