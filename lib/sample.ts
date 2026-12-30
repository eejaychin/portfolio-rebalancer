import type { Holding, Settings } from "./rebalance";

// Made-up numbers, so the page has something to show when it opens.
export const sampleHoldings: Holding[] = [
  { id: 1, name: "US stocks", value: 68400, target: 50, color: 0 },
  { id: 2, name: "World stocks", value: 21500, target: 20, color: 1 },
  { id: 3, name: "Bonds", value: 24100, target: 20, color: 2 },
  { id: 4, name: "Real estate", value: 6000, target: 5, color: 3 },
  { id: 5, name: "Cash", value: 2000, target: 5, color: 4 },
];

export const sampleSettings: Settings = { newCash: 5000, method: "buyAndSell", band: 5 };
