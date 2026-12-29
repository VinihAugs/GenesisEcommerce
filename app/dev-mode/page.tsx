import { pageTitle } from "@/lib/request"
export const generateMetadata = () => pageTitle("nav.devMode")
import { DevModeContent } from "@/components/dev-mode-content"

export default function DevModePage() {
  return <DevModeContent />
}
