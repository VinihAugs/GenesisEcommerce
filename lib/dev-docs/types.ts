export type DevDoc = {
  id: string
  title: {
    en: string
    pt: string
  }
  challenge: {
    en: string
    pt: string
  }
  solution: {
    en: string
    pt: string
  }
  tradeoffs: {
    en: string
    pt: string
  }
  codeExample?: string
  techTags: string[]
}

export type DevDocCategory = {
  id: string
  title: {
    en: string
    pt: string
  }
  docs: DevDoc[]
}


