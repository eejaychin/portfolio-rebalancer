import { describe, expect, it } from "vitest";
import { findProblem, makePlan, type Holding, type Settings } from "../lib/rebalance";

const holding = (id: number, value: number, target: number): Holding => ({
  id,
  name: `Holding ${id}`,
  value,
  target,
  color: id,
});

const settings = (changes: Partial<Settings> = {}): Settings => ({
  newCash: 0,
  method: "buyAndSell",
  band: 0,
  ...changes,
});

const trades = (holdings: Holding[], s: Settings) => makePlan(holdings, s).rows.map((r) => r.trade);
const total = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);

describe("buy and sell", () => {
  it("sells what is over target and buys what is under", () => {
    // $10,000 split 70/30, planned 60/40: move $1,000 from the first to the second.
    expect(trades([holding(1, 7000, 60), holding(2, 3000, 40)], settings())).toEqual([-1000, 1000]);
  });

  it("puts new cash to work while hitting every target", () => {
    const plan = makePlan([holding(1, 7000, 60), holding(2, 3000, 40)], settings({ newCash: 2000 }));
    expect(plan.rows.map((r) => r.trade)).toEqual([200, 1800]);
    expect(plan.rows.map((r) => r.afterPercent)).toEqual([60, 40]);
  });

  it("does nothing when the portfolio is already on plan", () => {
    expect(trades([holding(1, 6000, 60), holding(2, 4000, 40)], settings())).toEqual([0, 0]);
  });
});

describe("the drift band", () => {
  const nearlyOnPlan = [holding(1, 6200, 60), holding(2, 3800, 40)]; // 2 points off

  it("leaves small drift alone", () => {
    expect(trades(nearlyOnPlan, settings({ band: 5 }))).toEqual([0, 0]);
  });

  it("trades once drift is past the band", () => {
    expect(trades(nearlyOnPlan, settings({ band: 1 }))).toEqual([-200, 200]);
  });

  it("still invests new cash when drift is inside the band", () => {
    const result = trades(nearlyOnPlan, settings({ band: 5, newCash: 500 }));
    expect(total(result)).toBeCloseTo(500, 2);
    expect(Math.min(...result)).toBeGreaterThanOrEqual(0);
  });
});

describe("buy only", () => {
  it("never sells", () => {
    const result = trades(
      [holding(1, 9000, 50), holding(2, 500, 25), holding(3, 500, 25)],
      settings({ method: "buyOnly", newCash: 1000 }),
    );
    expect(result).toEqual([0, 500, 500]);
  });

  it("makes no trades when there is no new cash", () => {
    expect(
      trades([holding(1, 9000, 50), holding(2, 1000, 50)], settings({ method: "buyOnly" })),
    ).toEqual([0, 0]);
  });
});

describe("rounding", () => {
  it("spends exactly the new cash, to the cent", () => {
    const thirds = [holding(1, 100, 33.33), holding(2, 100, 33.33), holding(3, 100, 33.34)];
    for (const newCash of [0.01, 10, 99.99, 1234.56]) {
      const cents = trades(thirds, settings({ newCash })).map((t) => Math.round(t * 100));
      expect(total(cents)).toBe(Math.round(newCash * 100));
    }
  });

  it("starts an empty portfolio from cash alone", () => {
    expect(trades([holding(1, 0, 60), holding(2, 0, 40)], settings({ newCash: 1000 }))).toEqual([600, 400]);
  });
});

describe("checking the inputs", () => {
  it("accepts a complete plan", () => {
    expect(findProblem([holding(1, 100, 60), holding(2, 100, 40)], settings())).toBeNull();
  });

  it("says how much is left when targets fall short of 100%", () => {
    expect(findProblem([holding(1, 100, 60), holding(2, 100, 30)], settings())).toContain("10% left");
  });

  it("says how much to remove when targets go past 100%", () => {
    expect(findProblem([holding(1, 100, 60), holding(2, 100, 45)], settings())).toContain("Take 5% off");
  });

  it("rejects negative amounts, an empty list and an empty portfolio", () => {
    expect(findProblem([holding(1, -5, 100)], settings())).toContain("below zero");
    expect(findProblem([], settings())).toContain("Add a holding");
    expect(findProblem([holding(1, 0, 100)], settings())).toContain("worth today");
  });
});
