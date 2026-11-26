"use client";

import { useEffect, useState } from "react";
import { formatDeadline } from "@/lib/contracts/format";
import { Notice } from "@/components/ui/Notice";

type ReadError = { summary: string; detail: string };

/** Turns an ethers v6 error into a sentence for people, keeping the raw text for the details toggle. */
function describeReadError(cause: unknown): ReadError {
  const err = (cause ?? {}) as { code?: string; shortMessage?: string; reason?: string; message?: string };
  const detail = err.shortMessage || err.message || "Unknown error";
  if (err.code === "CALL_EXCEPTION") return { summary: err.reason ? `This event is not on Avalanche Fuji yet (${err.reason}).` : "This event is not on Avalanche Fuji yet.", detail };
  if (err.code === "NETWORK_ERROR" || err.code === "TIMEOUT" || err.code === "SERVER_ERROR") return { summary: "Avalanche Fuji is not responding right now. Try again in a moment.", detail };
  return { summary: "Could not read this event from Avalanche Fuji.", detail };
}

type Status = { capacity: string; minted: string; deadline: string; organizer: string; active: boolean };

export function OnChainEventStatus({ eventId }: { eventId: string }) {
  const [status, setStatus] = useState<Status | null>(null);
  const [error, setError] = useState<ReadError | null>(null);
  useEffect(() => {
    let cancelled = false;
    setStatus(null);
    setError(null);
    let provider: import("ethers").JsonRpcProvider | undefined;
    async function read() {
      try {
        const { JsonRpcProvider } = await import("ethers");
        const { eventManager, verifyContractLink } = await import("@/lib/contracts/chain");
        const rpc = process.env.NEXT_PUBLIC_AVALANCHE_RPC_URL || "https://api.avax-test.network/ext/bc/C/rpc";
        provider = new JsonRpcProvider(rpc, 43113);
        const manager = await verifyContractLink(provider);
        const info = await manager.getFunction("getEvent")(BigInt(eventId));
        if (!cancelled) setStatus({ capacity: String(info[2]), minted: String(info[3]), deadline: formatDeadline(Number(info[4])), organizer: String(info[1]), active: Boolean(info[5]) });
      } catch (cause) { if (!cancelled) setError(describeReadError(cause)); }
    }
    void read();
    return () => { cancelled = true; provider?.destroy(); };
  }, [eventId]);
  if (error) return <Notice tone="warning"><p>{error.summary}</p><details className="error-detail"><summary>Technical details</summary><code>{error.detail}</code></details></Notice>;
  if (!status) return <p className="seed-note" role="status">Reading status from Avalanche Fuji…</p>;
  return <div className="chain-status"><span>{status.active ? "OPEN" : "CLOSED"}</span><span>{status.minted} / {status.capacity} tickets minted</span><span>Registration deadline: {status.deadline}</span><span className="chain-address">Organizer: {status.organizer}</span></div>;
}
