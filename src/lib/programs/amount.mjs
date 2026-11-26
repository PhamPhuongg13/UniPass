import { formatUnits } from "ethers";

export const TUSDC_DECIMALS = 6;

// Every tUSDC base unit fits in 6 fraction digits, so this never rounds a real amount away.
const display = new Intl.NumberFormat("en-US", { maximumFractionDigits: TUSDC_DECIMALS });

/** Base units → display text: "5000000" → "5", "1234500000" → "1,234.5". ethers alone would print "5.0". */
export function formatTusdc(raw) {
  return display.format(Number(formatUnits(BigInt(raw), TUSDC_DECIMALS)));
}
