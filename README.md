# GenesiS Ecommerce

[Português brasileiro](README.pt-BR.md) · [Published demo](https://genesis-ecommerce.vercel.app) · [Auditoria](docs/AUDIT.pt-BR.md)

A storefront for eight fictional products. The project explores where to put catalog queries, preference handling and cart rules in Next.js. Open Dev Mode to inspect the trade-offs. The public deployment may differ from this local build.

[Redesign report and desktop/mobile gallery](docs/redesign/README.md)

![Desktop](docs/desktop.png)

<img src="docs/mobile.png" width="260" alt="Mobile home page">

## Try the demo

Filter by category, search without accents and sort the active price list. Share a filtered URL or open a product to see other items in its category when available. Mark a favorite, add the same item twice and change its quantity. The demo caps quantities at the sample stock and rounds a fictional 10% tax once per subtotal. No real payment or account is involved.

### Simulated Pix checkout

Choose **Checkout · Pix** and keep the tab open. Scan the QR with a camera or open the link in another tab. Anyone with the link can approve or deny this simulation for ten minutes. With shared storage the first decision wins. Denial leaves the cart intact. Approval removes the purchased quantities and saves up to 30 orders on the originating browser with a simulated five-day delivery estimate. Open **My orders** via the package icon. History uses localStorage and is neither an authoritative receipt nor synchronized across devices.

#### Session lifetime and recovery

The API recalculates prices from product IDs and quantities. The browser polls every two seconds while the checkout is open. Reloading the tab restores the cart and pending session. Return through **Resume checkout** after editing the cart. The original quantities stay fixed. Items added later or removed and added again are kept. Closing the original tab can lose a pending purchase even if the phone approves later. History is written by the original checkout.

| Mode | What is shared | Limit |
| --- | --- | --- |
| Portable (default) | A signed URL carries a random ID, deadline, price list and total. All workers of one build can verify it. | Decisions live in each process. Conflicting decisions across isolated workers are possible. Enter the phone’s demo code if polling does not synchronize. |
| Redis REST | The URL contains an opaque ID. A Lua operation saves the first decision under the original deadline. | Requires a shared database. Partial configuration or an unavailable service returns HTTP 503. |

Use a network address reachable by both devices when testing with a phone. The QR is a link to the demo. Anyone who has the link can choose the result. Neither the HMAC nor the short code authenticates a person or proves payment.

#### Server configuration

No credentials are required for local use. For portable links that must survive a rebuild, set `PIX_SESSION_SECRET` to the same high-entropy random secret on every instance (at least 32 characters). Otherwise the server compiler generates a key per build. Keep server artifacts private. For shared decisions, set both `UPSTASH_REDIS_REST_URL` (HTTPS) and `UPSTASH_REDIS_REST_TOKEN`. Use server environment variables only. Do not commit values or prefix them with `NEXT_PUBLIC_`.

The API accepts JSON up to 4096 bytes. Each process limits a client bucket to 40 writes and 180 reads per minute. Outside Vercel, requests share a local bucket. Redis also limits writes across workers. These are demo limits, not comprehensive abuse protection.

[Cart](docs/cart-checkout.png) · [QR checkout](docs/pix-qr.png) · [Mobile decision](docs/pix-mobile.png) · [Approval](docs/pix-approved.png) · [Orders](docs/orders.png)

Screenshots come from a local production build. The phone view uses a 390 × 844 Chromium viewport. The displayed QR and demo code are temporary examples.

## Architecture

Next.js 16.5.3 App Router · React 19.3.1 · TypeScript · Tailwind CSS 4 · Radix Slot · next-themes

```mermaid
flowchart LR
  URL --> RSC
  Catalog --> RSC --> UI
  UI -->|ID| Action
  Catalog --> Action -->|Product| Context --> UI
  Cookie --> RSC
  Context -->|IDs + quantities| PixAPI
  PixAPI -->|QR URL| Checkout
  Phone -->|approve / deny| PixAPI
  PixAPI -->|HMAC| Portable[Process memory]
  PixAPI -->|Lua + TTL| Redis[(Optional Redis)]
  Checkout -->|poll / demo code| PixAPI
  Checkout -->|approved| Context
  Context --> sessionStorage
  Checkout -->|approved| localStorage --> Orders
```

Routes in `app/` read `lib/catalog/` on the server. Independent Suspense boundaries let home sections resolve separately. React cache shares one product lookup between metadata and detail per request. The Server Action checks the ID and returns a catalog record before the client changes state. This extra round trip illustrates the boundary and does not persist orders.

Interactive controls in `components/` use Context. Context restores cart IDs and quantities from sessionStorage using the sample catalog. Favorites reset on reload. Pure rules live in `lib/domain.ts`. Tests live in `tests/` and local images in `public/`.

## Language and prices

The language cookie takes priority over Accept-Language, with English as fallback. This makes rendering dynamic. Theme uses browser storage. English selects en-US and USD, Portuguese selects pt-BR and BRL. Prices are independent integer cents, with no exchange rate. A new language needs catalog text, typed keys in `lib/i18n/`, detection, labels and an explicit pricing policy.

## Local setup and verification

Node.js 22.22.0 · pnpm 9.15.5

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000. Set `DEMO_LATENCY=1` in `.env.local` and restart development to see delayed sections. Production ignores this flag.

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm e2e
pnpm audit
```

Node tests exercise pricing, storage, sessions, limits and Redis errors. Playwright starts the production build on port 3147, decodes the QR and runs axe on the home page and purchase flow. Set PIX_CAPTURE=1 for new checkout screenshots. Run pnpm test:redis separately with both Redis variables exported against a disposable test database. It writes short-lived keys and skips without credentials. Use `pnpm format` for Prettier. Deploy with a Node-compatible Next.js host using the frozen install, `pnpm build` and `pnpm start`. No external API keys required.

## Performance and limitations

The previous audit measured home FCP at 212 ms (desktop) and 228 ms (mobile viewport). Set `CAPTURE=1` when running `pnpm e2e` to replace the local screenshots and print timings. See the audit for conditions. These are lab observations only.

Next steps include screen reader checks, WebKit coverage and documenting asset provenance before reuse. The repository does not establish redistribution rights for the images.
