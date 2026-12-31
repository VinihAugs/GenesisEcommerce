# Genesis storefront redesign

[Baseline 5f4462e](https://github.com/VinihAugs/GenesisEcommerce/commit/5f4462e5d5ad8a8d2c3cb9179b1893d51132eba0) used a centered introduction and exposed the implementation on the home page. The new layout puts products first and keeps engineering notes in Dev Mode.

## Visual record

| Screen | Desktop · 1440 px | Mobile · 390 px |
| --- | --- | --- |
| Home before | [Viewport](before-desktop.png) | [Viewport](before-mobile.png) |
| Home after | [Viewport](../desktop.png) | [Viewport](../mobile.png) |
| Home · full | [Desktop](home-desktop.png) | [Mobile](home-mobile.png) |
| Catalog | [Desktop](catalog-desktop.png) | [Mobile](catalog-mobile.png) |
| Product | [Desktop](detail-desktop.png) | [Mobile](detail-mobile.png) |
| Cart | [Desktop](cart-desktop.png) | [Mobile](cart-mobile.png) |
| Simulated Pix | [Desktop](pix-desktop.png) | [Mobile](pix-mobile.png) |
| Confirmation | [Desktop](confirmation-desktop.png) | [Mobile](confirmation-mobile.png) |
| Local history | [Desktop](history-desktop.png) | [Mobile](history-mobile.png) |
| Dev Mode | [Desktop](dev-desktop.png) | [Mobile](dev-mobile.png) |

Playwright captured the production build locally in English with the dark theme and reduced motion. Run `pnpm build` and then `CAPTURE=1 PIX_CAPTURE=1 pnpm e2e` in a POSIX shell to refresh the after images. QR codes belong to temporary local simulations. Order numbers and dates change between runs.

## Design and implementation

- The header uses an inline vector mark, primary navigation, a keyboard-accessible category menu and grouped controls. At narrow widths the navigation occupies a second row. The footer links to the architecture and repository.
- The reference informed the cyan diagonal, split hero, dark panels, outlined hearts and square cart buttons. All photography comes from the existing catalog. The hero uses the computing collection. Stock, simulated Pix and local history replace unsupported commercial claims. Each product has one image with a zoom dialog. No new assets or licenses are needed.
- Global CSS holds semantic colors, type scales, spacing, shadows and focus tokens for both themes. Store, shopping and responsive styles cover the shared controls, grid and checkout. Tailwind utilities remain in use.
- Home sections and catalog queries remain server-rendered. Suspense isolates catalog loading from product routes so missing products retain HTTP 404. CatalogView switches layouts and submits the URL form when sorting changes. Favorites reuse the session context.
- ProductDetailContent and AddToCartButton handle quantity with the existing Server Action and stock-limited cart updates. The cart keeps the original currency, shipping and tax calculations.
- Checkout displays the server deadline and simulation status. The countdown only informs the user. The existing API decides the outcome. The receipt and local order history use the original order data. Payment endpoints, signing, validation, rate limits, storage and dependencies are unchanged.

## Verification

Baseline passed lint, type checking, 10 unit tests, build, 12 browser tests and dependency audit. After the redesign, pnpm lint, typecheck, test (10/10), build, e2e (14/14), audit (no known vulnerabilities) and git diff --check passed locally.

The local suite runs the app, Server Actions and simulated Pix API with no real credentials. It decodes the QR, uses separate browsers, checks denial, approval, reversal protection, recovery, alternate confirmation and local history. Mocked pending and HTTP 503 responses exercise failure and recovery paths. Browser storage restrictions are simulated. The two new tests cover shared filters and sorting, list view, favorites, keyboard zoom, quantity, countdown and the approved journey. They check document width on the eight screens at 320, 390, 768, 1024, 1440 and 1920 px. Existing tests also exercise Portuguese, light mode and automated axe checks on selected screens.

## Local measurements

| Metric | Baseline | Redesign | Change |
| --- | ---: | ---: | ---: |
| JS chunks (bytes) | 791,943 | 810,585 | +2.35% |
| Home JS, both widths (bytes) | 172,113 | 172,956 | +0.49% |
| Desktop FCP (ms) | 248 | 1,112 | +864 |
| Mobile FCP (ms) | 1,012 | 1,080 | +68 |

First paint was slower in this run, especially on desktop. Repeat on the target hosting environment before drawing conclusions about latency.

The JS total sums all JavaScript files under `.next/static/chunks`. The home measurement sums encoded JavaScript resource sizes after network idle. FCP comes from the browser Paint Timing API. Both builds used Node 22.22.0, pnpm 9.15.5 and headless Chrome 159 on the same machine, fresh en-US contexts, 1440 × 960 and 390 × 844, without throttling. One run per viewport is sensitive to local load and cache state. These values are not field metrics or a statistical benchmark.

## Limits

Viewport emulation does not cover physical devices, assistive technology or every browser. No live Redis service, banking app, external provider or production credentials were used. Favorites reset on reload and history stays in this browser. Manual preview review remains pending.