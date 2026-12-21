# Which API each page calls

Use this table before changing a backend response or a contract method: it lists
every page, the HTTP API routes and Soroban contract calls it depends on, and how
often it refreshes. Routes are relative to `NEXT_PUBLIC_API_URL`. The helpers are in
[`src/lib/api.ts`](../src/lib/api.ts) and [`src/lib/adminApi.ts`](../src/lib/adminApi.ts).
For the reasoning behind each refresh policy see [DATA_FETCHING](./DATA_FETCHING.md),
and for contract arguments see [CONTRACT_CALLS](./CONTRACT_CALLS.md).

## Pages

| Page | API routes | Contract calls | Refresh |
| --- | --- | --- | --- |
| `/` | `GET /ngos`, `GET /ngos/:id` for each NGO (through `loadPlatformImpact`, for the stats strip) | none | Server fetch, revalidated every 30 s. No browser polling. |
| `/ngos` | `GET /ngos`, `GET /ngos/:id` for each NGO | none | Server fetch, revalidated every 30 s. Filtering, sorting and paging run locally. |
| `/ngos/[id]` | `GET /ngos/:id`, `GET /streams?ngo=:id&limit=` | none | `getNgo` is revalidated every 30 s. The streams request has no revalidation option. No browser polling. |
| `/ngos/compare?ids=` | `GET /ngos/:id` for each id (at most 3) | none | Server fetch, revalidated every 30 s. No browser polling. |
| `/ngos/[id]/donate` | `GET /ngos/:id` | `create_stream` on submit. Token reads `balance` and `decimals` through Soroban RPC simulation (no signature). | NGO profile revalidated every 30 s. The balance and decimals reads run when the wallet or token changes, or on retry. No polling. |
| `/ngos/[id]/donate/success` | `GET /ngos/:id`, `GET /streams?ngo=:id` | none | Fetched once per request. No polling to wait for the indexer. |
| `/embed/[ngoId]` | `GET /ngos/:id` | Same as `/ngos/[id]/donate`: `create_stream` plus the token `balance` and `decimals` reads. | NGO profile revalidated every 30 s. No polling. |
| `/dashboard` | `GET /streams?donor=:address` | `top_up`, `cancel_stream`, `modify_rate`, `pause_stream`, `resume_stream` from the stream controls. `modify_rate` first calls `GET /streams?donor=` again. | On wallet change, after a stream action, and every 30 s while the tab is visible. Balances are re-estimated locally every second with no request. |
| `/impact` | `GET /ngos`, `GET /ngos/:id` for each NGO (through `loadPlatformImpact`) | none | On mount and every 20 s while the tab is visible, plus retry. |
| `/ngo-admin` | `GET /ngos/lookup?address=`, `GET /streams?ngo=:id`, `GET /ngos/:id/withdrawals` (withdrawal history panel) | `pending_accrual` (read only, no signature) and `withdraw` from the withdraw button | On wallet change, retry and after a withdrawal. The history panel fetches again when it remounts. No timer. |
| `/apply` | `GET /ngo-applications/status?ownerAddress=`, `POST /ngo-applications` | `register` (called before the `POST`) | Status is read on wallet change. No polling. |
| `/platform-admin` | `GET /ngo-applications?status=&offset=` and `POST /ngo-applications/:id/approve` or `/reject` (both signed with a wallet message), `GET /ngos` | `approve_ngo` (called before the approve `POST`), `revoke_ngo` | On wallet or status filter change and after a review or revoke. No polling. |
| `/faq`, `/privacy`, `/terms`, `/accessibility`, `/verification`, `/offline` | none | none | Static content. |

## On every page

| Component | API routes | Contract calls | Refresh |
| --- | --- | --- | --- |
| Header (`src/components/layout/Header.tsx`) | `GET /ngos/lookup?address=`, to decide whether to show the NGO Admin link | none | When the connected address changes. |
| Backend status notice (`BackendStatusNotice`, in the app shell, not shown in the embed) | `GET /health/ready` | none | On mount and every 60 s while the tab is visible. Stops while hidden and checks once when the tab is visible again. |

## Keeping this table current

When a page adds or drops a call, change its row in the same pull request. The
contract arguments belong in [CONTRACT_CALLS](./CONTRACT_CALLS.md), not here.
