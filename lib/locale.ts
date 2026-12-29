import type { Locale } from "./i18n/types"
export function detect(cookie?: string, header = ""): Locale {
  if (cookie === "pt" || cookie === "en") return cookie
  const languages = header
    .toLowerCase()
    .split(",")
    .map((part) => {
      const [tag, q = "1"] = part.trim().split(/;\s*q=/)
      return { lang: tag.split("-")[0], weight: Number(q) }
    })
    .filter((x) => x.weight > 0 && x.weight <= 1)
    .sort((a, b) => b.weight - a.weight)
  return languages.find((x) => ["pt", "en"].includes(x.lang))?.lang === "pt" ? "pt" : "en"
}
