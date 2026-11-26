"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/ui/AppLink";
import { ArrowLeft, Check, Copy, Mail, ShieldCheck, Upload } from "lucide-react";
import { usePrivy, useLinkEmail } from "@privy-io/react-auth";
import { useUniPassWallet } from "@/components/WalletProvider";
import { Notice } from "@/components/ui/Notice";
import { APP_ID_STATE } from "@/lib/privy/app-id";
import { deriveVerifyStep, STEP_LABELS, stepIndex } from "@/lib/verify-step";

type Challenge = { challengeId: string; challenge: string; expiresAt: string; subject: string; body: string };
type Status = { verified: boolean; school?: string; expiresAt?: string };

const formatDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { timeZone: "Asia/Ho_Chi_Minh" });

function ActiveStudentEmailVerification({ wallet: _wallet }: { wallet: string | null }) {
  const { address, login, ready, getAccessToken } = useUniPassWallet();
  const { linkGoogle, user } = usePrivy();
  const { sendCode, linkWithCode } = useLinkEmail();
  const [schoolEmail, setSchoolEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [linkedNow, setLinkedNow] = useState(false);
  const [status, setStatus] = useState<Status>({ verified: false });
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const linkedEmails = [user?.email?.address, user?.google?.email].filter((value): value is string => Boolean(value));
  const step = deriveVerifyStep({ address, codeSent, emailLinked: linkedNow || linkedEmails.length > 0, verified: status.verified });
  const current = stepIndex(step);

  // Move focus to the new step's heading, but only after the student acted —
  // the wallet resolving on page load must not steal focus.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const acted = useRef(false);
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    if (acted.current) headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (!ready || !address) return;
    void fetch("/api/student-verification/status", { cache: "no-store" }).then(response => response.json()).then(data => setStatus(data)).catch(() => {});
  }, [ready, address]);

  async function run(action: () => Promise<void>) {
    acted.current = true;
    setBusy(true); setError(""); setMessage("");
    try { await action(); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not complete verification."); }
    finally { setBusy(false); }
  }
  async function confirmPrivy() {
    await run(async () => {
      const accessToken = await getAccessToken();
      if (!accessToken) throw new Error("Sign in to UniPass first.");
      const response = await fetch("/api/student-verification/privy", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accessToken }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.code === "NO_SCHOOL_EMAIL" ? "No verified school email found in Privy. Add your school email or link your school Google account." : data.error || "Could not verify school email.");
      setStatus(data); setMessage(`Verified ${data.school}. Valid until ${formatDate(data.expiresAt)}.`);
    });
  }
  async function verifyDkim() {
    await run(async () => {
      if (!challenge || !file) throw new Error("Create a challenge and choose an .eml file first.");
      if (new Date(challenge.expiresAt) <= new Date()) throw new Error("Challenge expired. Create a new one.");
      if (file.size > 2_000_000) throw new Error(".eml file exceeds 2 MB.");
      const response = await fetch("/api/student-verification/verify-dkim", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ challengeId: challenge.challengeId, challenge: challenge.challenge, eml: await file.text() }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not verify DKIM signature.");
      const refreshed = await fetch("/api/student-verification/status", { cache: "no-store" }).then(res => res.json());
      setStatus(refreshed); setMessage(`Verified ${refreshed.school}.`);
    });
  }
  const sendSchoolCode = () => run(async () => { await sendCode({ email: schoolEmail }); setCodeSent(true); setMessage(`Code sent to ${schoolEmail}. Check your school inbox.`); });
  const linkCode = () => run(async () => { await linkWithCode({ code }); setLinkedNow(true); setMessage("Email linked. Confirm to finish."); });
  const changeEmail = () => { acted.current = true; setCodeSent(false); setCode(""); setError(""); setMessage(""); };
  const createChallenge = () => run(async () => { const response = await fetch("/api/student-verification/challenge", { method: "POST" }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not create challenge."); setChallenge(data); });

  return (
    <section className="student-verify" aria-label="School email verification">
      <ol className="stepper" aria-label="Verification progress">
        {STEP_LABELS.map((label, index) => {
          const done = index < current;
          return (
            <li key={label} className={done ? "is-done" : undefined} aria-current={index === current ? "step" : undefined}>
              <span className="step-dot" aria-hidden="true">{done ? <Check size={14} /> : index + 1}</span>
              <span>{label}{done && <span className="sr-only"> (done)</span>}</span>
            </li>
          );
        })}
      </ol>

      {step === "signin" && (
        <div className="verify-step">
          <h2 ref={headingRef} tabIndex={-1}>Sign in to UniPass</h2>
          <p>UniPass creates a wallet for you. No seed phrase, no gas to pay.</p>
          <button className="button button-dark" type="button" onClick={() => { acted.current = true; login(); }}>Sign in</button>
        </div>
      )}

      {step === "email" && (
        <form className="verify-step" onSubmit={event => { event.preventDefault(); void sendSchoolCode(); }}>
          <h2 ref={headingRef} tabIndex={-1}>Add your school email</h2>
          <p>We send a one-time code to your school inbox. UniPass stores only a hash of the address.</p>
          <div className="verify-inline-form">
            <label className="field">School email<input type="email" required value={schoolEmail} onChange={event => setSchoolEmail(event.target.value)} placeholder="name@school.edu.vn" autoComplete="email" /></label>
            <button className="button button-dark" type="submit" disabled={busy || !schoolEmail} aria-busy={busy}>Send code</button>
          </div>
          <p className="or-divider">or</p>
          <button className="button button-light" type="button" disabled={busy} onClick={() => { acted.current = true; linkGoogle(); }}><Mail size={18} aria-hidden="true" /> Link your school Google account</button>
        </form>
      )}

      {step === "code" && (
        <form className="verify-step" onSubmit={event => { event.preventDefault(); void linkCode(); }}>
          <h2 ref={headingRef} tabIndex={-1}>Enter the code</h2>
          <p>Sent to <b>{schoolEmail}</b>. It can take a minute to arrive.</p>
          <div className="verify-inline-form">
            <label className="field">Confirmation code<input required value={code} onChange={event => setCode(event.target.value)} inputMode="numeric" autoComplete="one-time-code" /></label>
            <button className="button button-dark" type="submit" disabled={busy || !code} aria-busy={busy}>Link email</button>
          </div>
          <button className="verify-back" type="button" onClick={changeEmail}><ArrowLeft size={16} aria-hidden="true" /> Use a different email</button>
        </form>
      )}

      {step === "confirm" && (
        <div className="verify-step">
          <h2 ref={headingRef} tabIndex={-1}>Confirm your school</h2>
          <p>
            {linkedEmails.length ? <>UniPass checks <b>{linkedEmails.join(" and ")}</b> against the list of school domains, </> : <>UniPass checks your linked email against the list of school domains, </>}
            then saves a one-way hash. The email itself never goes on-chain.
          </p>
          <button className="button button-dark" type="button" disabled={busy || !ready} aria-busy={busy} onClick={() => void confirmPrivy()}><ShieldCheck size={18} aria-hidden="true" /> Confirm school email</button>
        </div>
      )}

      {step === "done" && (
        <div className="verify-done">
          <span className="verify-done-icon" aria-hidden="true"><ShieldCheck size={26} /></span>
          <div>
            <h2 ref={headingRef} tabIndex={-1}>You&apos;re a verified student</h2>
            <p>{status.school ?? "School email verified"}{status.expiresAt ? ` · valid until ${formatDate(status.expiresAt)}` : ""}</p>
            <div className="actions">
              <Link className="button button-dark" href="/my-passport">Go to my passport</Link>
              <Link className="button button-light" href="/discover">Browse events</Link>
            </div>
          </div>
        </div>
      )}

      {error && <Notice tone="danger">{error}</Notice>}
      {message && step !== "done" && <Notice tone="success">{message}</Notice>}

      {address && step !== "done" && (
        <details className="card verify-fallback">
          <summary>No code? Verify with an .eml file</summary>
          <p>Send an email from your school account and upload the original .eml file. UniPass checks its DKIM signature, then deletes the message content.</p>
          <button className="button button-light" type="button" disabled={busy} aria-busy={busy} onClick={() => void createChallenge()}>Create email challenge</button>
          {challenge && (
            <div className="student-challenge-card">
              <p className="eyebrow">SEND FROM YOUR SCHOOL EMAIL</p>
              <div className="student-template-row"><b>Subject</b><code>{challenge.subject}</code><button type="button" aria-label="Copy subject" onClick={() => void navigator.clipboard.writeText(challenge.subject)}><Copy size={15} aria-hidden="true" /></button></div>
              <div className="student-template-body"><b>Body</b><pre>{challenge.body}</pre><button type="button" onClick={() => void navigator.clipboard.writeText(challenge.body)}>Copy body</button></div>
              <p className="seed-note">Send it to your own inbox, open “Show original” and download the .eml file.</p>
            </div>
          )}
          <label className="student-file-picker">
            <Upload size={18} aria-hidden="true" />
            <span><b>{file?.name || "Choose original email (.eml)"}</b><small>Maximum 2 MB</small></span>
            <input type="file" accept=".eml,message/rfc822" disabled={!challenge || busy} onChange={event => setFile(event.target.files?.[0] ?? null)} />
          </label>
          <button className="button button-dark student-proof-button" type="button" disabled={!file || !challenge || busy} aria-busy={busy} onClick={() => void verifyDkim()}>Verify DKIM signature</button>
        </details>
      )}
    </section>
  );
}

export function StudentEmailVerification(props: { wallet: string | null }) {
  if (APP_ID_STATE !== "ok") return <Notice tone="warning">Sign-in isn&apos;t configured on this deployment, so school email verification is unavailable.</Notice>;
  return <ActiveStudentEmailVerification {...props} />;
}
