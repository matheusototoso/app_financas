# App Finanças — Contexto do Projeto

## O que é isso
Web app de gestão financeira pessoal (SaaS). Produto próprio da Tryangle para demonstração e uso educacional.

Construído com Next.js 16, TypeScript, Tailwind CSS v4, shadcn/ui e Supabase.

---

## Stack

- **Frontend:** Next.js 16 (App Router) + TypeScript + Tailwind v4
- **UI:** shadcn/ui (radix-nova preset) + Recharts
- **Backend:** Supabase (PostgreSQL + Auth + RLS)
- **Deploy:** Vercel

---

## Estrutura de pastas

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx            # Landing Page (pública)
│   ├── auth/               # Login e Cadastro
│   └── dashboard/          # Área autenticada
├── components/
│   ├── ui/                 # Componentes shadcn
│   ├── layout/             # Sidebar, Header
│   ├── dashboard/          # Cards, gráficos, resumo
│   └── transactions/       # Tabela, form, filtros
├── lib/
│   ├── supabase/           # Clients (browser + server)
│   ├── constants.ts        # Categorias, cores
│   └── utils.ts            # Utilitários shadcn
├── types/                  # Tipos TypeScript
└── middleware.ts           # Proteção de rotas
supabase/
└── migrations/             # Schema SQL
```

---

## Variáveis de ambiente necessárias

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

---

## Comandos

```bash
npm run dev      # Desenvolvimento
npm run build    # Build de produção
npm run lint     # Lint
```

---

## Regras do projeto

- Tudo tipado com TypeScript
- RLS ativo no Supabase (cada usuário vê só seus dados)
- `.env.local` nunca vai para o Git
- Commits em português
