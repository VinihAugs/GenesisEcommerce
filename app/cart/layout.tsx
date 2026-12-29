import { pageTitle } from "@/lib/request"
export const generateMetadata = () => pageTitle("cart.title")
export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children
}
