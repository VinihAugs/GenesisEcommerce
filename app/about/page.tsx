import { pageTitle } from "@/lib/request"
export const generateMetadata = () => pageTitle("nav.about")
import { AboutPageContent } from "@/components/about-page-content"

export default function AboutPage() {
  return <AboutPageContent />
}
