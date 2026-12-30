// All the math for the app lives in this file. It has no React in it,
// so the tests can check it without opening a browser.

export type Holding = {
  id: number;
  name: string;
  value: number; // dollars held today
  target: number; // planned share of the portfolio, in percent
  color: number; // which color the chart uses
};

export type Method = "buyAndSell" | "buyOnly";

export type Settings = {
  newCash: number; // dollars waiting to be invested
  method: Method;
  band: number; // how many percentage points of drift to ignore
};

export type PlanRow = {
  id: number;
  nowPercent: number;
  drift: number; // nowPercent minus target, in percentage points
  trade: number; // dollars: above 0 means buy, below 0 means sell
  afterPercent: number;
};

export type Plan = {
  total: number; // portfolio value once the new cash is added
  rows: PlanRow[];
  largestDrift: number;
};

const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);

// Explains what is wrong with the inputs, or returns null if they are fine.
export function findProblem(holdings: Holding[], settings: Settings): string | null {
  if (holdings.length === 0) return "Add a holding to start.";
  if (holdings.some((h) => h.value < 0 || h.target < 0) || settings.newCash < 0) {
    return "Amounts and targets can't be below zero.";
  }
  const targetTotal = sum(holdings.map((h) => h.target));
  if (Math.abs(targetTotal - 100) > 0.01) {
    const gap = Math.abs(100 - targetTotal);
    const shown = Number(gap.toFixed(2));
    return targetTotal < 100
      ? `Targets need to add up to 100%. You have ${shown}% left to assign.`
      : `Targets need to add up to 100%. Take ${shown}% off.`;
  }
  if (sum(holdings.map((h) => h.value)) + settings.newCash === 0) {
    return "Enter what each holding is worth today.";
  }
  return null;
}

// Rounds every trade to the cent. Rounding can leave the trades a cent or two
// away from the cash available, so the largest trade absorbs the difference.
function roundToCents(trades: number[], cash: number): number[] {
  const cents = trades.map((t) => Math.round(t * 100));
  const leftover = Math.round(cash * 100) - sum(cents);
  if (leftover !== 0) {
    const sizes = cents.map(Math.abs);
    cents[sizes.indexOf(Math.max(...sizes))] += leftover;
  }
  return cents.map((c) => c / 100);
}

export function makePlan(holdings: Holding[], settings: Settings): Plan {
  const { newCash, method, band } = settings;
  const totalNow = sum(holdings.map((h) => h.value));
  const total = totalNow + newCash;

  const nowPercents = holdings.map((h) => (totalNow === 0 ? 0 : (h.value / totalNow) * 100));
  const drifts = holdings.map((h, i) => (totalNow === 0 ? 0 : nowPercents[i] - h.target));
  const largestDrift = Math.max(...drifts.map(Math.abs));

  // How far each holding is from where the plan wants it, in dollars.
  const gaps = holdings.map((h) => (h.target / 100) * total - h.value);

  // Selling is only worth it when something has drifted past the band.
  const canSell = method === "buyAndSell" && largestDrift > band;

  let trades: number[];
  if (canSell) {
    trades = gaps;
  } else {
    // Buy only: share the new cash between the holdings that are short,
    // in proportion to how short each one is.
    const shortfalls = gaps.map((gap) => Math.max(gap, 0));
    const totalShortfall = sum(shortfalls);
    trades = shortfalls.map((s) => (totalShortfall === 0 ? 0 : (s / totalShortfall) * newCash));
  }
  trades = roundToCents(trades, newCash);

  return {
    total,
    largestDrift,
    rows: holdings.map((h, i) => ({
      id: h.id,
      nowPercent: nowPercents[i],
      drift: drifts[i],
      trade: trades[i],
      afterPercent: total === 0 ? 0 : ((h.value + trades[i]) / total) * 100,
    })),
  };
}
