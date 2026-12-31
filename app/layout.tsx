import { categories } from "@/lib/catalog/mock-data"
import "./globals.css"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { CartProvider } from "@/lib/cart-context"
import { I18nProvider } from "@/lib/i18n"
import { FavoritesProvider } from "@/components/favorite-button"
import { ThemeProvider } from "@/components/theme-provider"
import { requestLocale } from "@/lib/request"
export async function generateMetadata() {
  const pt = (await requestLocale()) === "pt"
  const title = "Genesis Ecommerce"
  const description = pt
    ? "Catálogo demonstrativo de tecnologia futurista com React e Next.js."
    : "A futuristic technology catalog demonstrating React and Next.js."
  return {
    title,
    description,
    icons: { icon: "/favicon.svg" },
    openGraph: { title, description, locale: pt ? "pt_BR" : "en_US" },
  }
}
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await requestLocale()
  return (
    <html lang={locale === "pt" ? "pt-BR" : "en"} suppressHydrationWarning>
      <body className="font-sans antialiased min-h-screen flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <I18nProvider initial={locale}>
            <FavoritesProvider>
              <CartProvider>
                <a className="sr-only focus:not-sr-only" href="#main">
                  {locale === "pt" ? "Ir ao conteúdo" : "Skip to content"}
                </a>
                <Header categories={categories.map(({ id, name }) => ({ id, name }))} />
                <main id="main" className="flex-1">
                  {children}
                </main>
                <Footer />
              </CartProvider>
            </FavoritesProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
