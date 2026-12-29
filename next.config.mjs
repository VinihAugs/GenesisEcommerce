import { randomBytes } from "node:crypto"

// A build-scoped demo key shared by workers of this build. Runtime secrets take precedence.
const config = {
  turbopack: { root: process.cwd() },
  poweredByHeader: false,
  images: { remotePatterns: [] },
  compiler: { defineServer: { GENESIS_PIX_BUILD_KEY: randomBytes(32).toString("hex") } },
  async headers() {
    return ["/pix/:path*", "/checkout", "/orders"].map((source) => ({
      source,
      headers: [
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
      ],
    }))
  },
}
export default config
