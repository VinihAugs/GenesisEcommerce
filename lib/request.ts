import { translations, type Key } from "./i18n/translations"
import { cookies, headers } from "next/headers"
import { detect } from "./locale"
import { cache } from "react"
export const requestLocale = cache(async () => {
  const [jar, h] = await Promise.all([cookies(), headers()])
  return detect(jar.get("language")?.value, h.get("accept-language") ?? "")
})

export async function pageTitle(key: Key) {
  return { title: translations[key][await requestLocale()] + " | GenesiS" }
}
