# How it works

## The math, with a small example

You have $10,000: $7,000 in stocks and $3,000 in bonds. Your plan is 60% stocks, 40% bonds.

1. **Find each share today.** Stocks are 7,000 ÷ 10,000 = 70%. Bonds are 30%.
2. **Find the drift.** Drift is today's share minus the target. Stocks are 10 points over.
   Bonds are 10 points under.
3. **Find where each holding should be.** Target × total. Stocks should be $6,000 and bonds $4,000.
4. **The trade is the gap.** Sell $1,000 of stocks and buy $1,000 of bonds.

This is the first test in `tests/rebalance.test.ts`.

## New cash

New cash is added to the total first. With $2,000 more, the total is $12,000, so stocks should be
$7,200 and bonds $4,800. That means buying $200 of stocks and $1,800 of bonds, and selling nothing.

## Buy only

Selling can mean paying taxes, so sometimes you only want to use new cash. The app finds every
holding that is short of its target. It then shares the cash between them, and the ones that are
shorter get more. If one holding is short by $300 and another by $100, the first gets three
quarters of the cash.

## The drift limit

Tiny drift isn't worth a trade. If nothing has drifted past the limit, the app sells nothing and only
invests new cash. Once any holding passes the limit, everything goes back to target.

## Rounding

Trades are rounded to the cent. Rounding several numbers can leave the total a cent off, so the
largest trade absorbs the difference. The trades always add up to exactly the new cash.

## Why the math is in its own file

`lib/rebalance.ts` takes in numbers and gives back numbers. It knows nothing about buttons or
charts. That makes it easy to test, and the screen can change without breaking the math.

## How the screen updates

React keeps what you typed in one place, called state. When you change a number, React runs
`makePlan` again and redraws the parts that changed. Nothing about the trades is saved, because the
app can always work them out from what you typed.
