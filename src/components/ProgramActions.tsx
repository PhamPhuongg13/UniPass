"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { formatTusdc } from "@/lib/programs/amount.mjs";
import { useUniPassWallet } from "@/components/WalletProvider";
import Link from "@/components/ui/AppLink";
import { ExternalLink } from "lucide-react";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { txUrl as txLink } from "@/lib/explorer";
type Program = { id:string; slug:string; kind:string; title:string; extra:unknown; amountPerClaim:string; hasStamped:boolean; stampTx:string|null; remaining:number };
export function ProgramActions({ program, passportReady = true }: { program: Program; passportReady?: boolean }) {
  const { address,login } = useUniPassWallet(); const [busy,setBusy] = useState(false); const [error,setError] = useState(""); const [tx,setTx] = useState(program.stampTx); const [stamped,setStamped] = useState(program.hasStamped); const [rejected,setRejected] = useState(""); const [answer,setAnswer] = useState(""); const [code,setCode] = useState(""); const [qr,setQr] = useState("");
  const extra = program.extra as Record<string,string>;
  useEffect(() => { if (program.kind !== "DISCOUNT" || !address) return; const saved = window.localStorage.getItem(`unipass-discount:${program.id}:${address.toLowerCase()}`); if (saved) { setCode(saved); void QRCode.toDataURL(JSON.stringify({ kind: "UniPassDiscount", programId: program.id, code: saved }), { errorCorrectionLevel: "Q", margin: 2, width: 320 }).then(setQr).catch(() => {}); } }, [address, program.id, program.kind]);
  async function action(retry=false) { if (!address) { login(); return; } setBusy(true); setError(""); try { const endpoint = program.kind === "SCHOLARSHIP" ? "apply" : "claim"; const res = await fetch(`/api/programs/${program.id}/${endpoint}${retry?"?attemptOnChain=1":""}`, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(program.kind === "SCHOLARSHIP" ? {answer}: {})}); const data = await res.json(); if (!res.ok) throw new Error(data.error||"Could not add stamp."); if (data.rejected) { setRejected(data.txHash); return; } setStamped(true); setTx(data.txHash); if (data.code) {setCode(data.code);window.localStorage.setItem(`unipass-discount:${program.id}:${address.toLowerCase()}`,data.code);setQr(await QRCode.toDataURL(data.qrPayload,{errorCorrectionLevel:"Q",margin:2,width:320}));} } catch(cause) {setError(cause instanceof Error?cause.message:"Could not add stamp.");} finally {setBusy(false);} }
  // UI only: which button started the request, so only that one shows the spinner.
  const [busyFor, setBusyFor] = useState<"main" | "retry" | null>(null);
  const start = (retry: boolean) => { setBusyFor(retry ? "retry" : "main"); void action(retry).finally(() => setBusyFor(null)); };
  const verb = program.kind === "SCHOLARSHIP" ? "apply" : "claim";
  const soldOut = program.remaining <= 0;
  const mainLabel = program.kind === "GIVEAWAY" ? `Claim ${formatTusdc(program.amountPerClaim)} tUSDC` : program.kind === "SCHOLARSHIP" ? "Apply and stamp passport" : "Get code";

  return (
    <div className="tool-panel program-actions">
      {program.kind === "DISCOUNT" && <p><b>{extra.discountText}</b> · {extra.terms}</p>}
      {program.kind === "SCHOLARSHIP" && !stamped && (
        <Field full label={extra.questionPrompt || "Why should you receive this award?"} help={`${answer.length}/1000 characters`}>
          {a11y => <textarea {...a11y} maxLength={1000} value={answer} onChange={e => setAnswer(e.target.value)} required />}
        </Field>
      )}

      {!address && <Notice tone="warning">Sign in to {verb}. <button type="button" className="text-link" onClick={login}>Sign in</button></Notice>}
      {address && !passportReady && <Notice tone="warning">This program needs a verified passport. <Link className="text-link" href="/verify-student">Get your UniPass</Link></Notice>}
      {!stamped && soldOut && <Notice>All stamps for this program have been claimed.</Notice>}

      {!stamped && (
        <button className="button button-dark button-block" type="button" disabled={busy || soldOut || (address !== null && !passportReady) || (program.kind === "SCHOLARSHIP" && !answer.trim())} aria-busy={busyFor === "main"} onClick={() => start(false)}>
          {busyFor === "main" ? "Stamping…" : mainLabel}
        </button>
      )}
      {stamped && (
        <Notice tone="success">
          Passport stamped.{" "}
          {tx && <a className="text-link" href={txLink(tx)} target="_blank" rel="noopener noreferrer">View transaction <ExternalLink size={14} aria-hidden="true" /></a>}
        </Notice>
      )}
      {code && (
        <div className="discount-receipt">
          <p className="eyebrow">SHOW THIS AT CHECKOUT</p>
          <strong>{code}</strong>
          {qr && <img src={qr} alt={`QR code for discount code ${code}`} width={230} height={230} />}
        </div>
      )}
      {stamped && program.kind === "GIVEAWAY" && <button className="button button-light" type="button" disabled={busy} aria-busy={busyFor === "retry"} onClick={() => start(true)}>Try claiming again</button>}
      {rejected && (
        <Notice tone="danger">
          <b>Rejected by the contract: this passport already claimed.</b>{" "}
          <a className="text-link" href={txLink(rejected)} target="_blank" rel="noopener noreferrer">View rejected transaction <ExternalLink size={14} aria-hidden="true" /></a>
        </Notice>
      )}
      {error && <Notice tone="danger">{error}</Notice>}
    </div>
  );
}
