# How the estimated balance is calculated

The donor dashboard shows each active stream's balance with an "(est)" label. It is not read from the chain. It is a local estimate worked out in the browser, so it can differ from the on-chain balance. The code is `LiveBalance` in [`src/app/(main)/dashboard/page.tsx`](../src/app/(main)/dashboard/page.tsx).

## Formula

```text
elapsed   = max(0, floor((now - max(updatedAt, startsAt)) / 1000))
estimate  = max(0, balance - rate * elapsed)
```

| Input | Where it comes from |
| --- | --- |
| `balance` | the last stored balance returned by `GET /streams`, as a raw integer string |
| `rate` | the stream's raw amount per second, from the same response |
| `updatedAt` | when the backend last stored that balance |
| `startsAt` | the optional delayed start time. When it is missing it counts as 0. |
| `now` | `Date.now()` from the shared one-second clock in [`useSharedClock`](../src/lib/useSharedClock.ts) |

All amounts use `BigInt`, so there is no floating point. `elapsed` is a whole number of seconds.

## Clamps and stops

- **Clamps to zero.** If `rate * elapsed` is larger than `balance`, the estimate shows 0 and does not go negative.
- **Not started.** While `now` is before `startsAt`, the stored balance is shown with a "Scheduled" badge and the start date. Nothing is subtracted.
- **Paused or cancelled.** Only `ACTIVE` streams are estimated. A `PAUSED` or `CANCELLED` stream shows the stored balance as is, without the "(est)" label, and it does not tick.
- **Drained.** The estimate stops at 0, but the stream is not treated as ended because of it. The dashboard moves a stream to the ended list only when the stored balance is 0 or less, or the status is `CANCELLED`. That happens after a fetch returns the new values.
- **First render.** The server render has no clock, so it shows the stored balance. The estimate appears once the page is in the browser.

## Why it drifts from the chain

- **Device clock.** `now` is the browser's clock. A clock that is ahead or behind moves the estimate by the same amount.
- **Stored time, not ledger time.** The estimate counts from `updatedAt`, which is when the backend stored the balance. The indexer can lag behind a confirmed transaction, so the stored balance can be older than `updatedAt` suggests.
- **Changes the page has not seen.** A top-up, rate change, pause, resume, cancellation or withdrawal is on chain right away. The estimate only follows once a fetch returns the new `balance`, `rate`, `status` and `updatedAt`. After an action made in the app, the dashboard applies an optimistic update first.
- **Refresh jumps.** The stream list is fetched again every 30 seconds while the tab is visible. Each fetch replaces the stored values, so the shown amount can step to a new figure.
- **Whole seconds.** Seconds are floored, and the real accrual may use different time steps.
- **Uneven rate.** The rate is a whole number, calculated by integer division of the deposit by the duration. A deposit that does not divide evenly leaves a small remainder that the estimate keeps subtracting from.

Treat the figure as a guide. The chain is the source of truth, and a withdrawal reads the amount from the contract (`pending_accrual`), not from this estimate.
