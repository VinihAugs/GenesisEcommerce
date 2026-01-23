export type TranslatedContent = {
  en: string
  pt: string
}

export type Product = {
  id: string
  name: TranslatedContent
  description: TranslatedContent
  price: number
  priceBRL: number
  image: string
  category: TranslatedContent
  rating: number
  reviews: number
  stock: number
  featured?: boolean
}

export type Category = {
  id: string
  name: TranslatedContent
  description: TranslatedContent
  image: string
  productCount: number
}


