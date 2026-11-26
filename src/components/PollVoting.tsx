"use client";
import { useState, type CSSProperties } from "react";
import Link from "@/components/ui/AppLink";
import { ExternalLink } from "lucide-react";
import { Notice } from "@/components/ui/Notice";
import { useUniPassWallet } from "@/components/WalletProvider";
import { txUrl } from "@/lib/explorer";
type Poll = { id:string; slug:string; options:string[]; results:number[]; totalVotes:number; hasVoted:boolean; voteTx:string|null; eligible:boolean; open:boolean; eligibility:string };
export function PollVoting({ poll: initial, passportReady = true }: { poll: Poll; passportReady?: boolean }) {
  const { address, login } = useUniPassWallet();
  const [poll,setPoll] = useState(initial);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [rejectedTx,setRejectedTx] = useState("");
  // UI only: which button started the request, so only that one shows the spinner.
  const [votingFor,setVotingFor] = useState<number | "retry" | null>(null);
  async function vote(option:number, attemptOnChain=false) {
    setBusy(true);setError("");
    try {
      const response = await fetch(`/api/polls/${poll.id}/vote${attemptOnChain?"?attemptOnChain=1":""}`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({option}) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Vote failed.");
      if (result.rejected) setRejectedTx(result.txHash);
      else { const latest = await fetch(`/api/polls/${poll.id}`,{cache:"no-store"}); const data = await latest.json(); setPoll(data.poll); }
    } catch(cause) { setError(cause instanceof Error?cause.message:"Vote failed."); }
    finally { setBusy(false); }
  }
  const resultsOnly = poll.hasVoted || !poll.open;
  const canVote = Boolean(address) && passportReady && poll.eligible;
  const percent = (index: number) => poll.totalVotes ? Math.round((poll.results[index] || 0) / poll.totalVotes * 100) : 0;
  const start = (target: number | "retry") => { setVotingFor(target); void vote(target === "retry" ? 0 : target, target === "retry").finally(() => setVotingFor(null)); };

  return (
    <section className="tool-panel" aria-labelledby="poll-vote-title">
      <h2 id="poll-vote-title">{resultsOnly ? "Results" : "Choose one option"}</h2>
      <p className="seed-note">{poll.totalVotes} {poll.totalVotes === 1 ? "vote" : "votes"} counted on Avalanche</p>

      {!address && poll.open && <Notice tone="warning">Sign in to vote. <button className="text-link" type="button" onClick={login}>Sign in</button></Notice>}
      {address && !passportReady && poll.open && <Notice tone="warning">This poll needs a verified passport. <Link className="text-link" href="/verify-student">Get your UniPass</Link></Notice>}
      {address && passportReady && !poll.eligible && poll.eligibility !== "OPEN" && poll.open && <Notice tone="warning">Your school is not eligible for this poll.</Notice>}

      <ul className="result-list">
        {poll.options.map((option, index) => (
          <li className="result-row" key={index}>
            <div>
              <b>{option}</b>
              <span>{poll.results[index] || 0} {(poll.results[index] || 0) === 1 ? "vote" : "votes"} · {percent(index)}%</span>
            </div>
            <div className="result-track" aria-hidden="true"><span style={{ "--value": `${percent(index)}%` } as CSSProperties} /></div>
            {!resultsOnly && (
              <button className="button button-light poll-vote-option" type="button" disabled={busy || !canVote} aria-busy={votingFor === index} onClick={() => start(index)}>
                {votingFor === index ? "Voting…" : <>Vote for {option}</>}
              </button>
            )}
          </li>
        ))}
      </ul>

      {poll.hasVoted && (
        <>
          <Notice tone="success">
            Your vote is recorded on Avalanche, without your wallet address.{" "}
            {poll.voteTx && <a className="text-link" href={txUrl(poll.voteTx)} target="_blank" rel="noopener noreferrer">View transaction <ExternalLink size={14} aria-hidden="true" /></a>}
          </Notice>
          {poll.open && <button className="button button-light" type="button" disabled={busy} aria-busy={votingFor === "retry"} onClick={() => start("retry")}>Try voting again</button>}
        </>
      )}
      {rejectedTx && (
        <Notice tone="danger">
          <b>Rejected by the contract: this passport already voted.</b>{" "}
          <a className="text-link" href={txUrl(rejectedTx)} target="_blank" rel="noopener noreferrer">View rejected transaction <ExternalLink size={14} aria-hidden="true" /></a>
        </Notice>
      )}
      {error && <Notice tone="danger">{error}</Notice>}
    </section>
  );
}
