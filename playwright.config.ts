import { defineConfig } from "@playwright/test"
const baseURL = "http://127.0.0.1:3147"
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL,
    locale: "en-US",
    reducedMotion: "reduce",
    launchOptions: { executablePath: process.env.CHROME_PATH },
  },
  webServer: { command: "next start -H 127.0.0.1 -p 3147", url: baseURL },
})
