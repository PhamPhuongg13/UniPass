// Which screen of the school email verification flow a student sees.
// Pure so it can be unit tested without Privy or the DOM.

export type VerifyStep = "signin" | "email" | "code" | "confirm" | "done";

export type VerifyState = {
  /** Embedded wallet address, null until the student signs in. */
  address: string | null;
  /** A one-time code was sent to the school email typed in this session. */
  codeSent: boolean;
  /** Privy reports a linked email or Google account (this session or an earlier one). */
  emailLinked: boolean;
  /** The server holds an active, unexpired student eligibility for this wallet. */
  verified: boolean;
};

/** Labels shown in the stepper. "email" and "code" share the middle step. */
export const STEP_LABELS = ["Sign in", "Add school email", "Confirm"] as const;

const STEP_INDEX: Record<VerifyStep, number> = { signin: 0, email: 1, code: 1, confirm: 2, done: STEP_LABELS.length };

/** Position in the stepper; "done" is past the last item so every item renders as complete. */
export const stepIndex = (step: VerifyStep) => STEP_INDEX[step];

/**
 * Decide the current step from the flow state.
 *
 * Choices this function makes:
 * - Does `verified` win even when `address` is null (stale status after sign-out)?
 * - If a code was sent but Privy already reports a linked email (for example the
 *   student linked Google in the meantime), skip to "confirm" or keep asking for the code?
 * - `emailLinked` can be true because the student signed in with a personal email.
 *   Going straight to "confirm" is faster, but the server then answers NO_SCHOOL_EMAIL
 *   and the student has to come back to "email".
 */
export function deriveVerifyStep(state: VerifyState): VerifyStep {
  // TODO(you): replace this placeholder. It never leaves the email step.
  return state.address ? "email" : "signin";
}
