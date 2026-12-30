"use client";

import { driftText, percent, tradeText } from "../lib/format";
import type { Holding, Plan } from "../lib/rebalance";
import { NumberInput } from "./NumberInput";

type Props = {
  holdings: Holding[];
  plan: Plan | null; // null while the inputs have a problem
  onChange: (id: number, changes: Partial<Holding>) => void;
  onRemove: (id: number) => void;
};

export function HoldingsTable({ holdings, plan, onChange, onRemove }: Props) {
  const targetTotal = holdings.reduce((total, h) => total + h.target, 0);

  return (
    <table>
      <thead>
        <tr>
          <th scope="col">Holding</th>
          <th scope="col">Worth today</th>
          <th scope="col">Target</th>
          <th scope="col">Now</th>
          <th scope="col">Drift, in points</th>
          <th scope="col">Trade</th>
          <th scope="col"><span className="hidden">Remove</span></th>
        </tr>
      </thead>
      <tbody>
        {holdings.map((holding) => {
          const row = plan?.rows.find((r) => r.id === holding.id);
          const kind = !row || row.trade === 0 ? "hold" : row.trade > 0 ? "buy" : "sell";
          return (
            <tr key={holding.id}>
              <td className="name">
                <div>
                  <i className={`swatch color-${holding.color % 8}`} />
                  <input
                    aria-label="Holding name"
                    value={holding.name}
                    onChange={(event) => onChange(holding.id, { name: event.target.value })}
                  />
                </div>
              </td>
              <td data-label="Worth today">
                <NumberInput
                  label={`${holding.name}, worth today in dollars`}
                  before="$"
                  value={holding.value}
                  onChange={(value) => onChange(holding.id, { value })}
                />
              </td>
              <td data-label="Target">
                <NumberInput
                  label={`${holding.name}, target percent`}
                  after="%"
                  value={holding.target}
                  onChange={(target) => onChange(holding.id, { target })}
                />
              </td>
              <td data-label="Now">{row ? percent(row.nowPercent) : "–"}</td>
              <td data-label="Drift">{row ? driftText(row.drift) : "–"}</td>
              <td data-label="Trade" className={`trade ${kind}`}>{row ? tradeText(row.trade) : "–"}</td>
              <td className="remove">
                <button type="button" onClick={() => onRemove(holding.id)} aria-label={`Remove ${holding.name}`}>
                  Remove
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
      <tfoot>
        <tr>
          <td>Targets add up to</td>
          <td />
          <td className={Math.abs(targetTotal - 100) > 0.01 ? "off" : ""}>
            {Number(targetTotal.toFixed(2))}%
          </td>
          <td colSpan={4} />
        </tr>
      </tfoot>
    </table>
  );
}
