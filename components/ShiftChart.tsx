import { percent } from "../lib/format";
import type { Holding, Plan } from "../lib/rebalance";

type Props = {
  holdings: Holding[];
  plan: Plan | null; // null while the inputs have a problem
};

// Two bars, one above the other: what the portfolio looks like now, and after
// the trades. The bands between them show each holding growing or shrinking.
export function ShiftChart({ holdings, plan }: Props) {
  const totalNow = holdings.reduce((total, h) => total + h.value, 0);

  // Work out where each holding starts and ends along both bars, in percent.
  let nowStart = 0;
  let afterStart = 0;
  const pieces = holdings.map((holding, i) => {
    const now = totalNow === 0 ? 0 : (holding.value / totalNow) * 100;
    const after = plan ? plan.rows[i].afterPercent : 0;
    const piece = { holding, now, after, nowStart, afterStart };
    nowStart += now;
    afterStart += after;
    return piece;
  });

  const bar = (which: "now" | "after") => (
    <div className="bar">
      {pieces
        .filter((piece) => piece[which] > 0)
        .map((piece) => (
          <div
            key={piece.holding.id}
            className={`piece color-${piece.holding.color % 8}`}
            style={{ width: `${piece[which]}%` }}
          >
            <b>{percent(piece[which])}</b>
            <span>{piece.holding.name}</span>
          </div>
        ))}
    </div>
  );

  const summary = pieces
    .map((p) => `${p.holding.name} ${percent(p.now)}${plan ? ` to ${percent(p.after)}` : ""}`)
    .join(", ");

  return (
    <figure className="shift" role="img" aria-label={`Share of the portfolio. ${summary}.`}>
      <p>Today</p>
      {bar("now")}
      {plan ? (
        <>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            {pieces.map((p) => {
              const nowEnd = p.nowStart + p.now;
              const afterEnd = p.afterStart + p.after;
              const rightEdge = `M${nowEnd} 0 C${nowEnd} 50 ${afterEnd} 50 ${afterEnd} 100`;
              const leftEdge = `L${p.afterStart} 100 C${p.afterStart} 50 ${p.nowStart} 50 ${p.nowStart} 0 Z`;
              return (
                <path
                  key={p.holding.id}
                  className={`color-${p.holding.color % 8}`}
                  d={`${rightEdge} ${leftEdge}`}
                />
              );
            })}
          </svg>
          {bar("after")}
        </>
      ) : (
        <div className="waiting">The trades show up here once the inputs are fixed.</div>
      )}
      <p>After these trades</p>
    </figure>
  );
}
