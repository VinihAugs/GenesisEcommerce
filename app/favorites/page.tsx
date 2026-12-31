import { getAllProducts } from "@/lib/data"
import { pageTitle } from "@/lib/request"
import { SavedProducts } from "@/components/saved-products"
export const generateMetadata = () => pageTitle("saved")
export default async function FavoritesPage() {
  return <SavedProducts products={await getAllProducts()} />
}
