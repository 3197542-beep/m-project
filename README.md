# Vision Web — Painel Administrativo

Painel administrativo da **Vision Web** em React 19 + TypeScript + Vite +
Tailwind CSS v4 + TanStack Start (rotas em arquivos), com visual Dark
Glassmorphism: fundo azul-marinho profundo `#060B26`, cards translúcidos
`#0F1535`, azul neon `#0075FF` e verde esmeralda `#01B574`.

## O que tem pronto

- **Login (`/login`)** — e-mail e senha do Supabase (Auth). Sem sessão, o
  painel redireciona para o login; o botão "Sair" volta para `/login`.
- **Dashboard (`/`)** — KPIs (Receita mensal, Total de clientes, Clientes
  ativos, Clientes suspensos, Ticket médio, Novos no mês), tabela de clientes
  com busca e filtro por status, modal ver/adicionar/editar, suspender,
  reativar e excluir, e relatório mensal (gráficos + tabela dos últimos 12
  meses). Tudo com dados reais da tabela `public.clientes` no Supabase.
- **Clientes (`/clientes`)** — busca por nome, site ou WhatsApp, filtro por
  status (Todos, Ativos, Suspensos) e o mesmo CRUD do Dashboard.
- **Sites (`/sites`)** — lista dos sites dos clientes com link para abrir o
  site e para o WhatsApp.
- **Financeiro (`/financeiro`)** — KPIs e relatório mensal com os valores
  contratados dos clientes ativos.
- **Relatórios (`/relatorios`)** — relatório mensal dos últimos 12 meses.
- **Assinaturas (`/assinaturas`)** — cada cliente ativo é uma assinatura
  mensal; a receita recorrente (MRR) é a soma dos valores mensais ativos.
- **Suporte (`/suporte`)** — ainda não foi montada (placeholder honesto).
- **Configurações (`/configuracoes`)** — conta do administrador logado,
  status da conexão com o Supabase e informações de segurança (RLS).
- **Base Supabase** — `src/lib/supabase.ts` (cliente + `isSupabaseConfigured`)
  e `src/lib/clients.ts` (CRUD e totais da tabela `public.clientes`, com
  isolamento por `auth.uid()` via RLS).

## Dados reais — sem números inventados

O painel lê **apenas dados reais** da tabela `public.clientes`. Não há mais
modo demonstração nem dados de exemplo no painel: valores financeiros são a
soma dos valores mensais contratados dos clientes ativos. Ainda não há
controle de pagamentos confirmados (Pix, boleto, cartão), então o painel não
mostra "pagamentos recebidos" — só valores contratados.

## Rodar localmente

```sh
npm install
npm run dev
```

O painel abre em `http://localhost:3000` (porta padrão do Vite).

### Configurar o Supabase

1. Copie `.env.example` para `.env` e preencha com o projeto `db-barbearia`:
   `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
2. Rode a migration `supabase/migrations/20261210_clientes.sql` no editor SQL
   do Supabase (cria a tabela `public.clientes` com RLS: cada administrador
   só vê e edita os próprios clientes, `user_id = auth.uid()`).
3. Reinicie o `npm run dev`.

Sem as variáveis, o Dashboard mostra um aviso claro de configuração em vez
de falhar sem explicação. Sem a tabela, mostra o erro do Supabase.

## Estrutura

```
src/
  lib/
    clients.ts        # CRUD + totais da tabela public.clientes
    supabase.ts       # cliente Supabase + isSupabaseConfigured
    format.ts         # formatação pt-BR (R$, datas, telefone, wa.me)
    error-page.ts     # página de erro do servidor (pt-BR, tema escuro)
  components/admin/
    AdminLayout.tsx      # sidebar + header responsivos, guarda de sessão
    ClientForm.tsx       # formulário ver/adicionar/editar cliente
    RealClientsTable.tsx # tabela de clientes reais + selo de status
    MonthlyReport.tsx    # relatório mensal (gráficos + tabela 12 meses)
    PlaceholderPage.tsx  # placeholder honesto (Suporte)
  routes/
    index.tsx       # Dashboard
    login.tsx       # login por e-mail/senha
    clientes.tsx    # gestão de clientes
    sites.tsx / financeiro.tsx / relatorios.tsx / assinaturas.tsx /
    configuracoes.tsx  # dados reais
    suporte.tsx     # "ainda não foi montada"
```

## Limitações conhecidas

- O relatório mensal dos meses anteriores usa o status atual do cliente
  (não há histórico de status no banco), então a receita passada pode
  divergir se um cliente foi suspenso depois. Para corrigir, seria preciso
  registrar o histórico de status — isso exige mudança no banco e não foi
  feito aqui.
- A página de Suporte ainda não foi montada.

## Deploy

O projeto está pronto para a Vercel: conecte o repositório, configure as
variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no painel da
Vercel e faça o deploy. Não suba o arquivo `.env` para o Git. A chave
service_role nunca vai para o frontend.
