import type { Category, Product } from "@/lib/catalog/types"

export const products: Product[] = [
  {
    id: "1",
    name: {
      en: "Neural Interface Headset",
      pt: "Headset de interface neural",
    },
    description: {
      en: "Direct brain-computer interface with haptic feedback and neural sync capabilities. Experience reality like never before.",
      pt: "Interface cérebro-computador direta com feedback háptico e capacidades de sincronização neural. Experimente a realidade como nunca antes.",
    },
    price: 249900,
    priceBRL: 1249900,
    image: "/futuristic-neural-headset-cyberpunk-neon.jpg",
    category: { en: "Neural Tech", pt: "Tecnologia Neural" },
    rating: 4.9,
    reviews: 1247,
    stock: 15,
    featured: true,
  },
  {
    id: "2",
    name: {
      en: "Quantum Processing Unit",
      pt: "Unidade de processamento quântico",
    },
    description: {
      en: "Desktop quantum computer with 128 qubits. Run complex simulations and AI models in seconds.",
      pt: "Computador quântico de mesa com 128 qubits. Execute simulações complexas e modelos de IA em segundos.",
    },
    price: 1299900,
    priceBRL: 6499900,
    image: "/quantum-computer-processor-glowing-blue.jpg",
    category: { en: "Computing", pt: "Computação" },
    rating: 4.8,
    reviews: 432,
    stock: 8,
    featured: true,
  },
  {
    id: "3",
    name: {
      en: "Holographic Display Pro",
      pt: "Display holográfico Pro",
    },
    description: {
      en: "8K holographic display with gesture control. Project 3D images into thin air.",
      pt: "Display holográfico 8K com controle por gestos. Projete imagens 3D no ar.",
    },
    price: 349900,
    priceBRL: 1749900,
    image: "/holographic-display-futuristic-cyan-glow.jpg",
    category: { en: "Displays", pt: "Displays" },
    rating: 4.7,
    reviews: 892,
    stock: 23,
    featured: true,
  },
  {
    id: "4",
    name: {
      en: "Biometric Smart Watch",
      pt: "Relógio inteligente biométrico",
    },
    description: {
      en: "Advanced health monitoring with DNA-level analysis. Predicts health issues 6 months in advance.",
      pt: "Monitoramento avançado de saúde com análise a nível de DNA. Prevê problemas de saúde com 6 meses de antecedência.",
    },
    price: 89900,
    priceBRL: 449900,
    image: "/futuristic-smartwatch-hologram-display.jpg",
    category: { en: "Wearables", pt: "Vestíveis" },
    rating: 4.6,
    reviews: 2341,
    stock: 156,
  },
  {
    id: "5",
    name: {
      en: "Anti-Gravity Hover Board",
      pt: "Prancha antigravidade",
    },
    description: {
      en: "Magnetic levitation personal transport. Reaches speeds up to 60mph with zero emissions.",
      pt: "Transporte pessoal por levitação magnética. Atinge velocidades de até 100km/h com zero emissões.",
    },
    price: 499900,
    priceBRL: 2499900,
    image: "/hoverboard-magnetic-levitation-neon-lights.jpg",
    category: { en: "Transport", pt: "Transporte" },
    rating: 4.5,
    reviews: 567,
    stock: 12,
  },
  {
    id: "6",
    name: {
      en: "Nano-Fiber Exoskeleton",
      pt: "Exoesqueleto de nanofibra",
    },
    description: {
      en: "Lightweight exoskeleton suit. Enhances strength by 500% with neural control integration.",
      pt: "Traje de exoesqueleto leve. Aumenta a força em 500% com integração de controle neural.",
    },
    price: 899900,
    priceBRL: 4499900,
    image: "/exoskeleton-suit-futuristic-carbon-fiber.jpg",
    category: { en: "Wearables", pt: "Vestíveis" },
    rating: 4.9,
    reviews: 234,
    stock: 5,
  },
  {
    id: "7",
    name: {
      en: "Memory Crystal Storage",
      pt: "Armazenamento em cristal de memória",
    },
    description: {
      en: "Quantum crystal storage device. Stores 1 Petabyte in a crystal the size of a sugar cube.",
      pt: "Dispositivo de armazenamento em cristal quântico. Armazena 1 Petabyte em um cristal do tamanho de um cubo de açúcar.",
    },
    price: 129900,
    priceBRL: 649900,
    image: "/crystal-data-storage-glowing-purple.jpg",
    category: { en: "Storage", pt: "Armazenamento" },
    rating: 4.7,
    reviews: 1892,
    stock: 89,
  },
  {
    id: "8",
    name: {
      en: "AI Companion Drone",
      pt: "Drone companheiro com IA",
    },
    description: {
      en: "Personal AI assistant drone with personality matrix. Learns and adapts to your lifestyle.",
      pt: "Drone assistente pessoal com IA e matriz de personalidade. Aprende e se adapta ao seu estilo de vida.",
    },
    price: 199900,
    priceBRL: 999900,
    image: "/drone-companion-robot-floating-lights.jpg",
    category: { en: "Robotics", pt: "Robótica" },
    rating: 4.8,
    reviews: 3421,
    stock: 67,
  },
]

export const categories: Category[] = [
  {
    id: "neural-tech",
    name: { en: "Neural Tech", pt: "Tecnologia Neural" },
    description: {
      en: "Brain-computer interfaces and neural enhancement",
      pt: "Interfaces cérebro-computador e aprimoramento neural",
    },
    image: "/neural-technology-brain-interface-cyber.jpg",
  },
  {
    id: "computing",
    name: { en: "Computing", pt: "Computação" },
    description: {
      en: "Quantum processors and advanced computing systems",
      pt: "Processadores quânticos e sistemas de computação avançados",
    },
    image: "/quantum-computing-processor-futuristic.jpg",
  },
  {
    id: "wearables",
    name: { en: "Wearables", pt: "Vestíveis" },
    description: {
      en: "Smart devices and enhancement suits",
      pt: "Dispositivos inteligentes e trajes de aprimoramento",
    },
    image: "/futuristic-wearable-tech-suit.jpg",
  },
  {
    id: "robotics",
    name: { en: "Robotics", pt: "Robótica" },
    description: {
      en: "AI companions and automation systems",
      pt: "Companheiros de IA e sistemas de automação",
    },
    image: "/robot-companion-ai-assistant.jpg",
  },
]
