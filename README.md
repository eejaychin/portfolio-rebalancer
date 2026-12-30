# Portfolio rebalancer

See how far a portfolio has moved from its plan, and the trades that bring it back.

**Live app:** https://eejaychin.github.io/portfolio-rebalancer/

Say the plan is 50% US stocks, and a good year has pushed them to 57%. The app shows that
drift, then lists what to buy and sell to get back to plan. If you have new cash, it can
fix the drift by buying only, so nothing has to be sold.

## What it does

- Shows each holding's share today, its target, and how far apart they are
- Lists the trades, either buying and selling or buying only with new cash
- Ignores small drift up to a limit you set, so you don't trade for no reason
- Explains what's wrong when the targets don't add up to 100%
- Remembers what you typed in your own browser, and sends it nowhere

## How it works

| File | What it holds |
| --- | --- |
| `lib/rebalance.ts` | All the math, with no screen code in it |
| `tests/rebalance.test.ts` | 14 tests for that math |
| `components/Rebalancer.tsx` | The page: what you typed, and which parts to show |
| `components/HoldingsTable.tsx` | The table of holdings |
| `components/ShiftChart.tsx` | The before-and-after chart |

[HOW-IT-WORKS.md](HOW-IT-WORKS.md) walks through the math with a small example.

Built with TypeScript, React and Next.js. Vitest runs the tests. GitHub Actions runs them on
every change, and publishes the site only if they pass.

## Run it yourself

You need [Node.js](https://nodejs.org) 22 or newer.

```
npm install
npm run dev
```

Then open http://localhost:3000. Run the tests with `npm test`.

## Limits

This is a practice project with made-up numbers. It doesn't look up prices, and it leaves out
taxes and trading fees. It isn't investment advice.

## How it was built

I built this with Claude, an AI coding assistant, to learn TypeScript and React. Claude wrote
the first version. The commit history shows what I changed after that.
