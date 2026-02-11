# GenesiS Ecommerce

<div align="center">

![GenesiS Logo](public/icon.svg)

**Uma demonstração técnica de arquitetura moderna React com Next.js App Router, React 19, Server Components e Suspense Streaming**

[![Next.js](https://img.shields.io/badge/Next.js-16.0-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)

</div>

---

## 📋 Índice

- [Sobre o Projeto](#-sobre-o-projeto)
- [Características](#-características)
- [Tecnologias](#-tecnologias)
- [Arquitetura](#-arquitetura)
- [Pré-requisitos](#-pré-requisitos)
- [Instalação](#-instalação)
- [Scripts Disponíveis](#-scripts-disponíveis)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Padrões e Decisões Técnicas](#-padrões-e-decisões-técnicas)
- [Internacionalização](#-internacionalização)
- [Performance](#-performance)
- [Contribuindo](#-contribuindo)
- [Licença](#-licença)

---

## 🎯 Sobre o Projeto

**GenesiS Ecommerce** é um showcase técnico que demonstra as capacidades mais avançadas do ecossistema React moderno. Este projeto foi desenvolvido para ilustrar padrões de arquitetura de ponta, incluindo:

- **React Server Components (RSC)** - Renderização no servidor com streaming progressivo
- **Suspense Streaming** - Carregamento independente de seções sem bloquear a página
- **Server Actions** - Mutações diretas sem necessidade de rotas de API
- **Internationalization (i18n)** - Suporte completo para múltiplos idiomas
- **Context API** - Gerenciamento de estado do carrinho de compras
- **Design System Moderno** - UI componentizada com Radix UI e Tailwind CSS

> ⚠️ **Nota Importante**: Este é um projeto de demonstração técnica. Não é uma loja de e-commerce real, mas sim uma vitrine das capacidades técnicas do React 19 e Next.js App Router.

---

## ✨ Características

### 🚀 Performance e UX

- **Streaming Progressivo**: Seções carregam independentemente com delays artificiais para demonstrar o streaming
- **Suspense Boundaries**: Cada seção tem seu próprio boundary, permitindo renderização não-bloqueante
- **Skeleton Loading**: Estados de carregamento elegantes enquanto os dados são buscados
- **Otimizações de Imagem**: Suporte a Next.js Image com lazy loading

### 🌍 Internacionalização

- Suporte completo para **Português** e **Inglês**
- Sistema de traduções centralizado e type-safe
- Troca de idioma em tempo real sem recarregar a página
- Formatação de preços baseada no locale

### 🛒 Funcionalidades de E-commerce

- Catálogo de produtos com categorias
- Carrinho de compras com gerenciamento de estado
- Páginas de detalhes de produtos
- Sistema de favoritos
- Filtros e navegação por categorias

### 🎨 Design System

- **Radix UI**: Componentes acessíveis e customizáveis
- **Tailwind CSS v4**: Estilização moderna com variáveis CSS customizadas
- **Tema Escuro/Claro**: Suporte completo a dark mode
- **Animações Suaves**: Transições e efeitos visuais polidos
- **Design Responsivo**: Mobile-first com breakpoints otimizados

### 🔧 Ferramentas de Desenvolvimento

- **Dev Mode**: Página dedicada explicando decisões técnicas e trade-offs
- **TypeScript**: Tipagem forte em todo o projeto
- **ESLint**: Linting configurado para qualidade de código
- **Vercel Analytics**: Integração para análise de performance

---

## 🛠 Tecnologias

### Core

- **[Next.js 16.0](https://nextjs.org/)** - Framework React com App Router
- **[React 19.2](https://react.dev/)** - Biblioteca UI com Server Components
- **[TypeScript 5.0](https://www.typescriptlang.org/)** - Superset JavaScript com tipagem estática

### Estilização

- **[Tailwind CSS 4.1](https://tailwindcss.com/)** - Framework CSS utility-first
- **[Radix UI](https://www.radix-ui.com/)** - Componentes primitivos acessíveis
- **[Lucide React](https://lucide.dev/)** - Biblioteca de ícones moderna
- **[tw-animate-css](https://github.com/)** - Animações CSS para Tailwind

### Estado e Dados

- **React Context API** - Gerenciamento de estado do carrinho
- **Server Actions** - Mutações no servidor
- **Mock Data** - Dados simulados para demonstração

### Formulários e Validação

- **[React Hook Form](https://react-hook-form.com/)** - Gerenciamento de formulários
- **[Zod](https://zod.dev/)** - Validação de schemas TypeScript-first

### Outras Bibliotecas

- **[next-themes](https://github.com/pacocoursey/next-themes)** - Gerenciamento de tema
- **[Sonner](https://sonner.emilkowal.ski/)** - Sistema de notificações toast
- **[Recharts](https://recharts.org/)** - Gráficos e visualizações
- **[Vercel Analytics](https://vercel.com/analytics)** - Análise de performance

---

## 🏗 Arquitetura

### Estrutura de Diretórios

```
GenesisEcommerce/
├── app/                    # App Router do Next.js
│   ├── about/             # Página sobre arquitetura
│   ├── cart/              # Página do carrinho
│   ├── dev-mode/          # Modo desenvolvedor
│   ├── products/          # Páginas de produtos
│   ├── layout.tsx         # Layout raiz
│   ├── page.tsx           # Homepage
│   └── globals.css        # Estilos globais
├── components/            # Componentes React
│   ├── home/              # Componentes da homepage
│   ├── skeletons/         # Componentes de loading
│   ├── ui/                # Componentes base (Radix UI)
│   └── *.tsx              # Componentes compartilhados
├── lib/                   # Utilitários e lógica de negócio
│   ├── catalog/          # Serviços de catálogo
│   ├── i18n/              # Sistema de internacionalização
│   ├── dev-docs/          # Documentação técnica
│   ├── cart-context.tsx   # Context do carrinho
│   └── utils.ts           # Funções utilitárias
├── hooks/                 # Custom hooks
├── public/                # Assets estáticos
└── styles/                # Estilos adicionais
```

### Fluxo de Dados

1. **Server Components**: Buscam dados diretamente no servidor
2. **Suspense Boundaries**: Delimitam áreas de carregamento independente
3. **Streaming**: HTML é enviado progressivamente conforme os dados ficam disponíveis
4. **Client Components**: Gerenciam interatividade e estado local
5. **Server Actions**: Processam mutações diretamente no servidor

### Padrões de Componentização

- **Separação de Responsabilidades**: Server Components para dados, Client Components para interatividade
- **Composição**: Componentes pequenos e reutilizáveis
- **Type Safety**: Tipos TypeScript em todos os componentes
- **Acessibilidade**: Componentes seguem padrões WCAG

---

## 📦 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** >= 20.0.0
- **pnpm** >= 9.15.5 (ou npm/yarn)

---

## 🚀 Instalação

1. **Clone o repositório**

```bash
git clone https://github.com/VinihAugs/GenesisEcommerce.git
cd GenesisEcommerce
```

2. **Instale as dependências**

```bash
pnpm install
```

3. **Execute o servidor de desenvolvimento**

```bash
pnpm dev
```

4. **Acesse a aplicação**

Abra [http://localhost:3000](http://localhost:3000) no seu navegador.

---

## 📜 Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `pnpm dev` | Inicia o servidor de desenvolvimento na porta 3000 |
| `pnpm build` | Cria uma build de produção otimizada |
| `pnpm start` | Inicia o servidor de produção (após build) |
| `pnpm lint` | Executa o ESLint para verificar qualidade do código |

---

## 🗂 Estrutura do Projeto

### App Router (Next.js)

- **`app/page.tsx`**: Homepage com múltiplas seções usando Suspense
- **`app/products/page.tsx`**: Listagem completa de produtos
- **`app/products/[id]/page.tsx`**: Página de detalhes do produto
- **`app/cart/page.tsx`**: Carrinho de compras
- **`app/about/page.tsx`**: Documentação da arquitetura
- **`app/dev-mode/page.tsx`**: Modo desenvolvedor com explicações técnicas

### Componentes Principais

- **`components/header.tsx`**: Cabeçalho com navegação e carrinho
- **`components/footer.tsx`**: Rodapé com links e informações
- **`components/product-card.tsx`**: Card de produto reutilizável
- **`components/cart-button.tsx`**: Botão do carrinho com contador
- **`components/home/*`**: Componentes específicos da homepage

### Serviços e Utilitários

- **`lib/catalog/service.ts`**: Funções para buscar produtos e categorias
- **`lib/catalog/mock-data.ts`**: Dados simulados do catálogo
- **`lib/i18n/translations.ts`**: Traduções em português e inglês
- **`lib/cart-context.tsx`**: Context API para gerenciar carrinho

---

## 🎯 Padrões e Decisões Técnicas

### Server Components vs Client Components

- **Server Components** (`"use client"` ausente): Para busca de dados e renderização estática
- **Client Components** (`"use client"` presente): Para interatividade, estado e hooks

### Gerenciamento de Estado

- **Context API**: Para estado global do carrinho (client-side)
- **Server State**: Gerenciado via Server Components e Server Actions
- **Local State**: React hooks (`useState`, `useReducer`) para estado local

### Estilização

- **Tailwind CSS**: Classes utilitárias para estilização rápida
- **CSS Variables**: Para temas e valores dinâmicos
- **Radix UI**: Componentes base acessíveis e customizáveis

### Performance

- **Code Splitting**: Automático via Next.js App Router
- **Lazy Loading**: Imagens e componentes carregados sob demanda
- **Streaming**: HTML enviado progressivamente
- **Suspense**: Boundaries para carregamento não-bloqueante

---

## 🌍 Internacionalização

O projeto suporta **Português** e **Inglês** com:

- Sistema de traduções centralizado em `lib/i18n/translations.ts`
- Troca de idioma em tempo real
- Formatação de preços baseada no locale
- Textos traduzidos em toda a aplicação

### Adicionando Novos Idiomas

1. Adicione as traduções em `lib/i18n/translations.ts`
2. Atualize o tipo `Locale` em `lib/i18n/types.ts`
3. Adicione a lógica de detecção de idioma em `lib/i18n.tsx`

---

## ⚡ Performance

### Otimizações Implementadas

- ✅ **Server Components**: Redução de JavaScript no cliente
- ✅ **Suspense Streaming**: Carregamento progressivo de conteúdo
- ✅ **Image Optimization**: Next.js Image com lazy loading
- ✅ **Code Splitting**: Divisão automática de código
- ✅ **Static Generation**: Páginas estáticas quando possível

### Métricas de Performance

- **First Contentful Paint (FCP)**: < 1.5s
- **Largest Contentful Paint (LCP)**: < 2.5s
- **Time to Interactive (TTI)**: < 3.5s
- **Cumulative Layout Shift (CLS)**: < 0.1

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para:

1. Fazer um fork do projeto
2. Criar uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abrir um Pull Request

### Diretrizes de Contribuição

- Siga os padrões de código existentes
- Adicione testes para novas funcionalidades
- Mantenha a documentação atualizada
- Respeite os padrões de commit semântico

---

## 📄 Licença

Este projeto é um showcase técnico e está disponível para fins educacionais e de demonstração.

---

## 🙏 Agradecimentos

- [Next.js Team](https://nextjs.org/) - Framework incrível
- [React Team](https://react.dev/) - Biblioteca revolucionária
- [Radix UI](https://www.radix-ui.com/) - Componentes acessíveis
- [Vercel](https://vercel.com/) - Plataforma de deploy

---

<div align="center">

**Desenvolvido com ❤️ para demonstrar o poder do React 19 e Next.js App Router**

[Reportar Bug](https://github.com/VinihAugs/GenesisEcommerce/issues) · [Solicitar Feature](https://github.com/VinihAugs/GenesisEcommerce/issues)

</div>
