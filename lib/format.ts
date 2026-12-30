// Small helpers that turn numbers into text people can read.

export const dollars = (amount: number) =>
  amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  });

export const percent = (value: number) => `${value.toFixed(1)}%`;

export function driftText(drift: number): string {
  if (Math.abs(drift) < 0.05) return "On target";
  return `${Math.abs(drift).toFixed(1)} ${drift > 0 ? "over" : "under"}`;
}

export function tradeText(trade: number): string {
  if (trade === 0) return "Hold";
  return `${trade > 0 ? "Buy" : "Sell"} ${dollars(Math.abs(trade))}`;
}
