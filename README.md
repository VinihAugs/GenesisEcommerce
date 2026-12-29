# GenesiS Ecommerce

[Português brasileiro](README.pt-BR.md) · [Published demo](https://genesis-ecommerce.vercel.app) · [Auditoria](docs/AUDIT.pt-BR.md)

A storefront for eight fictional products. The project explores where to put catalog queries, preference handling and cart rules in Next.js. Open Dev Mode to inspect the trade-offs. The public deployment may differ from this local build.

![Desktop](docs/desktop.png)

<img src="docs/mobile.png" width="260" alt="Mobile home page">

## Try the demo

Filter by category, search without accents and sort the active price list. Share a filtered URL or open a product to see other items in its category when available. Mark a favorite, add the same item twice and change its quantity. The demo caps quantities at the sample stock and rounds a fictional 10% tax once per subtotal. No real payment or account is involved.

### Simulated Pix checkout

Choose **Checkout · Pix** and keep the tab open. Scan the QR with a camera or open the link in another tab. Anyone with the link can approve or deny this simulation for ten minutes. With shared storage the first decision wins. Denial leaves the cart intact. Approval removes the purchased quantities and saves up to 30 orders on the originating browser with a simulated five-day delivery estimate. Open **My orders** via the package icon. History uses localStorage and is neither an authoritative receipt nor synchronized across devices.

For a physical phone, start the checkout from an address reachable by both devices, not localhost. Without Redis, the demo URL carries the amount, language, random identifier and deadline. Decisions are local to each process. If synchronization fails, enter the code from the phone in checkout. These simulation codes are not payment credentials or proof of payment. For multiple instances (including serverless deployments), configure server-only `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` together to share temporary state. Never expose these in client variables. The QR encodes a demo URL, never a bank transfer.

## Architecture

Next.js 16.5.3 App Router · React 19.3.1 · TypeScript · Tailwind CSS 4 · Radix Slot · next-themes

```mermaid
flowchart LR
  URL --> RSC
  Catalog --> RSC --> UI
  UI -->|ID| Action
  Catalog --> Action -->|Product| Context --> UI
  Cookie --> RSC
```

Routes in `app/` read `lib/catalog/` on the server. Independent Suspense boundaries let home sections resolve separately. React cache shares one product lookup between metadata and detail per request. The Server Action checks the ID and returns a catalog record before the client changes state. This extra round trip illustrates the boundary and does not persist orders.

Interactive controls in `components/` use Context. Cart and favorites survive client navigation and reset on full reload. Pure rules live in `lib/domain.ts`. Tests live in `tests/` and local images in `public/`.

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

Node tests exercise pricing, state and catalog data. Playwright starts production on port 3147 and checks flows plus axe on the home page. Use `pnpm format` for Prettier. Deploy with a Node-compatible Next.js host using the frozen install, `pnpm build` and `pnpm start`. No external API keys required.

## Performance and limitations

One local production run measured home FCP at 212 ms (desktop) and 228 ms (mobile viewport). Set `CAPTURE=1` when running `pnpm e2e` to replace the local screenshots and print timings. See the audit for conditions. These are lab observations only.

Next steps include screen reader checks, WebKit coverage and documenting asset provenance before reuse. The repository does not establish redistribution rights for the images.
