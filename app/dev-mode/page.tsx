import { TechShowcase } from "@/components/home/tech-showcase"
import { DevModeContent } from "@/components/dev-mode-content"
import { pageTitle } from "@/lib/request"
export const generateMetadata = () => pageTitle("nav.devMode")
export default function DevModePage() {
  return (
    <>
      <DevModeContent />
      <TechShowcase />
    </>
  )
}
