"use client";

import { useEffect, useState } from "react";
import { dollars, tradeText } from "../lib/format";
import { findProblem, makePlan, type Holding, type Method, type Settings } from "../lib/rebalance";
import { sampleHoldings, sampleSettings } from "../lib/sample";
import { HoldingsTable } from "./HoldingsTable";
import { NumberInput } from "./NumberInput";
import { ShiftChart } from "./ShiftChart";

type Portfolio = { holdings: Holding[]; settings: Settings };

const STORAGE_KEY = "portfolio-rebalancer";
const sample: Portfolio = { holdings: sampleHoldings, settings: sampleSettings };

export function Rebalancer() {
  const [portfolio, setPortfolio] = useState<Portfolio>(sample);
  const [undo, setUndo] = useState<{ message: string; before: Portfolio } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState("");

  const { holdings, settings } = portfolio;

  // Bring back what this person typed last time, if this browser kept it.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setPortfolio(JSON.parse(saved));
    } catch {
      // Storage can be switched off. The page still works without it.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolio));
    } catch {
      // Same as above.
    }
  }, [portfolio, loaded]);

  const problem = findProblem(holdings, settings);
  const plan = problem ? null : makePlan(holdings, settings);
  const tradeRows = plan?.rows.filter((row) => row.trade !== 0) ?? [];

  const setSettings = (changes: Partial<Settings>) =>
    setPortfolio({ holdings, settings: { ...settings, ...changes } });

  const changeHolding = (id: number, changes: Partial<Holding>) =>
    setPortfolio({
      settings,
      holdings: holdings.map((h) => (h.id === id ? { ...h, ...changes } : h)),
    });

  const addHolding = () => {
    const nextId = Math.max(0, ...holdings.map((h) => h.id)) + 1;
    const usedColors = holdings.map((h) => h.color);
    const freeColor = [0, 1, 2, 3, 4, 5, 6, 7].find((c) => !usedColors.includes(c)) ?? nextId;
    setPortfolio({
      settings,
      holdings: [...holdings, { id: nextId, name: `Holding ${nextId}`, value: 0, target: 0, color: freeColor }],
    });
  };

  const removeHolding = (id: number) => {
    const name = holdings.find((h) => h.id === id)?.name ?? "Holding";
    setUndo({ message: `${name} removed.`, before: portfolio });
    setPortfolio({ settings, holdings: holdings.filter((h) => h.id !== id) });
  };

  const showExample = () => {
    setUndo({ message: "Example loaded.", before: portfolio });
    setPortfolio(sample);
  };

  const copyTrades = async () => {
    const lines = tradeRows.map((row) => {
      const holding = holdings.find((h) => h.id === row.id);
      return `${tradeText(row.trade)} of ${holding?.name}`;
    });
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied("Copied");
    } catch {
      setCopied("Couldn't copy");
    }
    setTimeout(() => setCopied(""), 2000);
  };

  let headline: string;
  if (problem) headline = problem;
  else if (tradeRows.length === 0) headline = "No trades needed.";
  else headline = `${tradeRows.length} ${tradeRows.length === 1 ? "trade" : "trades"} to make`;

  let reason = "";
  if (plan) {
    const drift = `The largest drift is ${plan.largestDrift.toFixed(1)} points`;
    if (settings.method === "buyOnly") {
      reason = settings.newCash > 0
        ? `${drift}. New cash goes to whatever is under target, and nothing is sold.`
        : `${drift}. Add new cash to close it without selling.`;
    } else if (plan.largestDrift > settings.band) {
      reason = `${drift}, past your ${settings.band}-point limit, so every holding goes back to target.`;
    } else {
      reason = `${drift}, within your ${settings.band}-point limit${settings.newCash > 0 ? ", so only the new cash is invested" : ""}.`;
    }
  }

  return (
    <main>
      <header>
        <h1>Portfolio rebalancer</h1>
        <p>See how far a portfolio has moved from its plan, and the trades that bring it back.</p>
      </header>

      <section className={`answer ${problem ? "problem" : ""}`} aria-live="polite">
        <h2>{headline}</h2>
        <p>{reason}</p>
      </section>

      <ShiftChart holdings={holdings} plan={plan} />

      <section className="settings" aria-label="Settings">
        <label>
          New cash to invest
          <NumberInput
            label="New cash to invest, in dollars"
            before="$"
            value={settings.newCash}
            onChange={(newCash) => setSettings({ newCash })}
          />
        </label>
        <label>
          How to rebalance
          <select
            value={settings.method}
            onChange={(event) => setSettings({ method: event.target.value as Method })}
          >
            <option value="buyAndSell">Buy and sell</option>
            <option value="buyOnly">Buy only, with new cash</option>
          </select>
        </label>
        {settings.method === "buyAndSell" && (
          <label>
            Ignore drift up to
            <NumberInput
              label="Ignore drift up to this many points"
              after="points"
              value={settings.band}
              onChange={(band) => setSettings({ band })}
            />
          </label>
        )}
      </section>

      <HoldingsTable holdings={holdings} plan={plan} onChange={changeHolding} onRemove={removeHolding} />

      <div className="actions">
        <button type="button" className="main" onClick={addHolding}>Add holding</button>
        <button type="button" onClick={copyTrades} disabled={tradeRows.length === 0}>
          {copied || "Copy trades"}
        </button>
        <button type="button" onClick={showExample}>Show the example</button>
        {plan && <p>{dollars(plan.total)} in total, with new cash</p>}
      </div>

      {undo && (
        <div className="undo" role="status">
          {undo.message}
          <button
            type="button"
            onClick={() => {
              setPortfolio(undo.before);
              setUndo(null);
            }}
          >
            Undo
          </button>
          <button type="button" onClick={() => setUndo(null)}>Dismiss</button>
        </div>
      )}

      <footer>
        A practice project with made-up numbers. It doesn&apos;t look up prices, and it leaves out taxes and
        fees. It isn&apos;t investment advice. What you type stays in this browser.
      </footer>
    </main>
  );
}
