// Block explorer links for Avalanche Fuji. Safe to import from client components.
export const FUJI_EXPLORER = "https://testnet.snowtrace.io";

export const txUrl = (hash: string) => `${FUJI_EXPLORER}/tx/${hash}`;
export const addressUrl = (address: string) => `${FUJI_EXPLORER}/address/${address}`;

/** `0x1234ab…cdef` — keeps hashes and addresses readable in tight layouts. */
export const shortHash = (value: string, head = 6, tail = 4) =>
  value.length <= head + tail + 1 ? value : `${value.slice(0, head)}…${value.slice(-tail)}`;
