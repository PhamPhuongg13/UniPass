// Which screen of the school email verification flow a student sees.
// Pure so it can be unit tested without Privy or the DOM.

export type VerifyStep = "signin" | "email" | "code" | "confirm" | "done";

export type VerifyState = {
  /** Embedded wallet address, null until the student signs in. */
  address: string | null;
  /** A one-time code was sent to the school email typed in this session. */
  codeSent: boolean;
  /**
   * An email to check is linked: one linked in this session, or one Privy already had that the
   * server has not rejected yet. Callers drop emails the server answered NO_SCHOOL_EMAIL for.
   */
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
 * - No wallet means sign in first, even if a stale `verified` survived a sign-out.
 * - A code in flight wins over `emailLinked`: students often sign in with a personal email,
 *   which Privy reports as linked, and that must not skip the code they were just sent.
 *   Callers clear `codeSent` once the code is linked.
 */
export function deriveVerifyStep(state: VerifyState): VerifyStep {
  if (!state.address) return "signin";
  if (state.verified) return "done";
  if (state.codeSent) return "code";
  return state.emailLinked ? "confirm" : "email";
}
