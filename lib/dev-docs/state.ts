import type { DevDocCategory } from "@/lib/dev-docs/types"

export const stateDocs: DevDocCategory = {
  id: "state",
  title: { en: "State Management", pt: "Gerenciamento de Estado" },
  docs: [
    {
      id: "server-actions",
      title: {
        en: "Server Actions for Mutations",
        pt: "Server Actions para Mutações",
      },
      challenge: {
        en: "Traditional approach requires creating API routes (/api/cart/add), managing fetch calls, handling loading states manually, and dealing with cache invalidation. That's a lot of boilerplate for a simple 'Add to Cart' button.",
        pt: "A abordagem tradicional requer criar rotas de API (/api/cart/add), gerenciar chamadas fetch, lidar com estados de loading manualmente e lidar com invalidação de cache. É muito boilerplate para um simples botão 'Adicionar ao carrinho'.",
      },
      solution: {
        en: "Server Actions! The addToCart function is marked with 'use server' and called directly from the form. No API route needed. The function runs on the server, can access databases directly, and Next.js handles the RPC automatically.",
        pt: "Server Actions! A função addToCart é marcada com 'use server' e chamada diretamente do formulário. Nenhuma rota de API necessária. A função roda no servidor, pode acessar bancos de dados diretamente, e o Next.js lida com o RPC automaticamente.",
      },
      tradeoffs: {
        en: "I chose Server Actions over API routes because they're co-located with the UI that uses them and have better TypeScript integration. The trade-off is they're newer and some developers are less familiar with them. For complex APIs consumed by multiple clients, traditional routes might still be better.",
        pt: "Escolhi Server Actions em vez de rotas de API porque elas estão co-localizadas com a UI que as usa e têm melhor integração com TypeScript. O trade-off é que são mais novas e alguns desenvolvedores são menos familiarizados. Para APIs complexas consumidas por múltiplos clientes, rotas tradicionais ainda podem ser melhores.",
      },
      codeExample: `'use server'
export async function addToCart(productId: string) {
  // This runs on the server!
  await db.insert('cart_items', { productId })
  revalidatePath('/')
  return { success: true }
}`,
      techTags: ["Server Actions", "RPC", "Next.js 15"],
    },
    {
      id: "useformstatus",
      title: {
        en: "useFormStatus for Loading States",
        pt: "useFormStatus para Estados de Loading",
      },
      challenge: {
        en: "The classic React pattern: useState for loading, try/catch for errors, disable button during submission. It's repetitive and error-prone. Every form ends up with the same boilerplate.",
        pt: "O padrão clássico React: useState para loading, try/catch para erros, desabilitar botão durante submissão. É repetitivo e propenso a erros. Todo formulário acaba com o mesmo boilerplate.",
      },
      solution: {
        en: "React 19's useFormStatus hook automatically tracks the parent form's submission state. The button component just reads { pending } and disables itself. No manual state management needed. The framework handles everything.",
        pt: "O hook useFormStatus do React 19 automaticamente rastreia o estado de submissão do formulário pai. O componente de botão apenas lê { pending } e se desabilita. Nenhum gerenciamento de estado manual necessário. O framework cuida de tudo.",
      },
      tradeoffs: {
        en: "useFormStatus only works with form submissions, not arbitrary async operations. For those, I'd use useTransition. But for Server Actions invoked via forms, useFormStatus is cleaner because it's automatic - no need to wrap the action in startTransition manually.",
        pt: "useFormStatus só funciona com submissões de formulário, não operações async arbitrárias. Para essas, eu usaria useTransition. Mas para Server Actions invocadas via formulários, useFormStatus é mais limpo porque é automático - não precisa envolver a action em startTransition manualmente.",
      },
      codeExample: `function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button disabled={pending}>
      {pending ? 'Adding...' : 'Add to Cart'}
    </Button>
  )
}`,
      techTags: ["useFormStatus", "React 19", "Forms"],
    },
    {
      id: "cart-context",
      title: {
        en: "Client-Side Cart with Context",
        pt: "Carrinho Client-Side com Context",
      },
      challenge: {
        en: "The cart needs to update instantly when users add items, persist across page navigations, and show the count in the header. This is inherently client-side state.",
        pt: "O carrinho precisa atualizar instantaneamente quando usuários adicionam itens, persistir entre navegações de página, e mostrar a contagem no header. Isso é inerentemente estado client-side.",
      },
      solution: {
        en: "React Context with useReducer for the cart state, wrapped at the layout level. The CartProvider is a Client Component ('use client'), but it wraps Server Components. This hybrid approach gives us instant UI updates with the option to sync to a backend.",
        pt: "React Context com useReducer para o estado do carrinho, envolvido no nível do layout. O CartProvider é um Client Component ('use client'), mas envolve Server Components. Essa abordagem híbrida nos dá atualizações instantâneas de UI com a opção de sincronizar com um backend.",
      },
      tradeoffs: {
        en: "I chose Context over Redux/Zustand because the cart state is simple and doesn't need middleware or devtools. For a real app, I'd add persistence to localStorage and eventually sync with a database via Server Actions. The current implementation is intentionally simple to focus on the RSC patterns.",
        pt: "Escolhi Context em vez de Redux/Zustand porque o estado do carrinho é simples e não precisa de middleware ou devtools. Para um app real, eu adicionaria persistência em localStorage e eventualmente sincronizaria com um banco via Server Actions. A implementação atual é intencionalmente simples para focar nos padrões RSC.",
      },
      codeExample: `// Layout wraps everything in CartProvider
<CartProvider>
  <Header /> {/* Can access cart count */}
  {children} {/* Mix of Server/Client */}
</CartProvider>`,
      techTags: ["Context API", "useReducer", "Client Components"],
    },
  ],
}


