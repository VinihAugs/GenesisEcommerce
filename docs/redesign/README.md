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

## Repeated production benchmark

This follow-up supersedes the single observation above for performance comparisons. [Individual measurements in execution order](performance.csv) include warm-server navigations and a separate script-blocking control. All timings are in milliseconds from navigation start unless indicated.

### Protocol

- Built the unchanged Git archive of `5f4462e` and the storefront at `5333346` with the same lockfile, Node 22.22.0, pnpm 9.15.5 and Next 16.5.3. Both ran with `next start` on the same Windows machine. No branch switch, deployment traffic or production credentials.
- Playwright used one headless Chrome 159.0.8154.113 process per batch. Each navigation used a new context (empty browser cache), en-US, reduced motion, DPR 1, desktop 1440 × 960 or mobile viewport 390 × 844. Requests used IPv4 loopback with no CPU or network throttling. Mobile refers to viewport size only.
- Discarded one warm-up per build and viewport in each batch to prime server and image caches. Alternated build order and viewport order each round. Rounds 1–8 used ports 3217/3218 for baseline/redesign. Restarted the same builds with ports reversed for rounds 9–14. Timed one navigation at a time with no concurrent build or test suite.
- Used Navigation Timing responseStart for TTFB, Paint Timing for FCP, and the last buffered largest-contentful-paint entry seen through 1.3 seconds after window load, without interaction. Resource Timing supplies encoded body sizes, initiators, responseEnd and renderBlockingStatus. Reported ranges are min–max. Differences between timestamps were calculated per navigation before taking medians.

### Results

Each row summarizes 14 navigations. FCP and LCP fell on the same frame in all 56 normal runs. The LCP candidate changed from the heading to the hero photo.

| Viewport and build | TTFB | FCP | LCP | FCP minus TTFB |
| --- | ---: | ---: | ---: | ---: |
| Desktop baseline | 894.7 (868.3–920.3) | 1104 (1064–1136) | 1104 (1064–1136) | 214.8 |
| Desktop redesign | 902.7 (877.2–930.6) | 1128 (1068–1152) | 1128 (1068–1152) | 225.3 |
| Mobile baseline | 894.1 (866.2–916.4) | 1106 (1040–1140) | 1106 (1040–1140) | 212.2 |
| Mobile redesign | 903.2 (874.8–927.0) | 1120 (1088–1156) | 1120 (1088–1156) | 213.5 |

The median gaps were +24 ms on desktop (+2.2%) and +14 ms on mobile (+1.3%). Desktop differences between batch medians fell from +38 to +4 ms after restarting with swapped ports. Mobile differences were +14 and +12 ms. The earlier +864 ms desktop gap did not recur. The small mobile difference deserves monitoring, especially given that the median time from first byte to paint increased by just 1.3 ms. TTFB covers most of the elapsed time in both versions. These observations cannot isolate server processing from local network overhead.

### Critical path

- **Hero preload.** The baseline hero has no photo. In every redesign run, Chrome fetched exactly one matching image, initiated by a link. For desktop, the optimized 750 px image was 38,440 bytes, median start/end 916.5/931.0 ms, duration 18.0 ms (11.4–25.0). For mobile, the 640 px image was 29,454 bytes, start/end 915.2/926.6 ms, duration 12.9 ms (9.0–17.8). All 28 transfers finished before CSS. These are resource timings, excluding decode and presentation.
- **Client boundary.** Both hero versions use client components with server-rendered HTML. A frame observer sampled the first React fiber property on the main heading as a proxy for React attaching to it. This is an internal marker, not a measurement of full hydration. Median marker times were 1218.4 → 1252.4 ms desktop and 1223.4 → 1211.6 ms mobile. All normal paints preceded the marker. A separate Playwright control blocked script requests while retaining inline code (CSV mode `noJS`, three runs per cell). FCP/LCP medians were 1152 → 1096 ms desktop and 1108 → 1124 ms mobile. The page can paint without the client bundles. Interception also affects other scripts and request timing, so this control cannot quantify hydration cost.
- **Styles and environment.** Chrome flagged one blocking stylesheet and one Kaspersky script in both builds on all normal visits. The latter was absent from the repository. Its impact was not isolated. The imports of store, shopping and responsive CSS were bundled into the one stylesheet. Encoded CSS grew from 7,867 to 10,806 bytes. Median CSS completion relative to TTFB was 31.9 → 39.8 ms desktop and 35.1 → 31.7 ms mobile. No consistent extra stylesheet waterfall appeared.
- **JavaScript.** Rebuilt chunk totals matched the earlier 791,943 → 810,585 bytes. Home encoded JS was 172,113 → 172,956 bytes (+843) on both viewport sizes. This includes resources matching `.js` as in the original capture. It measures transfer size, not execution time.

**Decision.** No specific application bottleneck was demonstrated. The preload, client boundary and styles remain unchanged. No visual change required new screenshots. The sample covers warm local servers, a short observation window and a single machine with security software. It cannot predict cold image optimization, CDN latency, slower devices or field performance.

## Limits

Viewport emulation does not cover physical devices, assistive technology or every browser. No live Redis service, banking app, external provider or production credentials were used. Favorites reset on reload and history stays in this browser. Manual preview review remains pending.