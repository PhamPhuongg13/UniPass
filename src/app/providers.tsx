"use client";

import { PrivyProvider } from "@privy-io/react-auth";
import { avalancheFuji } from "viem/chains";
import { APP_ID_STATE, PRIVY_APP_ID } from "@/lib/privy/app-id";
import { WalletProvider } from "@/components/WalletProvider";
import { PendingNavigationProvider } from "@/components/navigation/PendingNavigation";

export function Providers({ children }: { children: React.ReactNode }) {
  if (APP_ID_STATE !== "ok") return <WalletProvider><PendingNavigationProvider>{children}</PendingNavigationProvider></WalletProvider>;
  return <PrivyProvider appId={PRIVY_APP_ID} config={{
    loginMethods: ["email", "google", "wallet"],
    defaultChain: avalancheFuji,
    supportedChains: [avalancheFuji],
    embeddedWallets: { ethereum: { createOnLogin: "all-users" } },
    appearance: { theme: "light", accentColor: "#fb2a68", logo: "/brand/unipass-logo.png" },
  }}><WalletProvider><PendingNavigationProvider>{children}</PendingNavigationProvider></WalletProvider></PrivyProvider>;
}
