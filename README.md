# Vision Web — Painel Administrativo

Painel administrativo da **Vision Web** em React 19 + TypeScript + Vite +
Tailwind CSS v4 + TanStack Start (rotas em arquivos), com visual Dark
Glassmorphism: fundo azul-marinho profundo `#060B26`, cards translúcidos
`#0F1535`, azul neon `#0075FF` e verde esmeralda `#01B574`.

## O que tem pronto

- **Dashboard (`/`)** — KPIs (Total de Clientes, Faturamento Mensal, Lucro
  Mensal, Sites Ativos), gráfico de área "Evolução do Faturamento" (Recharts),
  gráfico de barras "Novos clientes por semana", "Atividade Recente",
  "Clientes Recentes" e "Planos e Assinaturas" (donut + MRR).
- **Clientes (`/clientes`)** — busca, filtro por status (Ativo, Pendente,
  Suspenso), plano, valor mensal, vencimento, link rápido para o WhatsApp
  (abre a conversa), modal para ver/adicionar/editar cliente e botão para
  suspender ou reativar o site do cliente.
- **Sites, Financeiro, Relatórios, Assinaturas, Suporte e Configurações** —
  páginas "Em breve", com a estrutura pronta para crescer.
- **Base Supabase** — `src/lib/supabase.ts` (cliente + tipos da tabela
  `public.businesses`) e `src/lib/services.ts` (listar, suspender, reativar e
  salvar negócios, com isolamento por `auth.uid()` e pronto para RLS).

## Rodar localmente

```sh
npm install
npm run dev
```

O painel abre em `http://localhost:3000` (porta padrão do Vite).

## Dados de demonstração x dados reais — leia com atenção

O painel nasce em **modo demonstração** (`VITE_DEMO_MODE=true`, padrão). Os
números da tela nesse modo — 127 clientes, R$ 18.450 de faturamento,
R$ 11.200 de lucro, 118 sites ativos, MRR de R$ 16.870, divisão de planos
52/34/14, o feed de atividades e clientes como "Clínica Vida Saudável" e
"Studio Bella" — são **dados de exemplo** para o painel carregar 100%
funcional. Eles ficam em `src/lib/demo.ts` e a tela mostra o selo
"Dados de demonstração" enquanto o modo estiver ligado.

A realidade hoje: a Vision Web tem 1 negócio cadastrado (Barbearia Castro,
site-modelo) e nenhum controle de pagamentos — o faturamento real é
**R$ 0,00**. No modo real o painel nunca inventa valores: mostra R$ 0,00 com
"Sem dados de pagamento" até existir controle de pagamentos.

### Trocar para os dados reais do Supabase

1. Copie `.env.example` para `.env` e preencha com o projeto `db-barbearia`:
   `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
2. Em `.env`, coloque `VITE_DEMO_MODE=false`.
3. Reinicie o `npm run dev`.

No modo real o painel lê a tabela `public.businesses` (slug, nome, nicho,
plano, ativo, WhatsApp, cidade, Instagram) e calcula os KPIs a partir dela.
Suspender/reativar um site grava `active` na tabela. A leitura pública do
Supabase hoje só enxerga negócios ativos; para o administrador listar todos
os clientes (inclusive suspensos) é preciso uma política RLS para o admin, por
exemplo no editor SQL do Supabase:

```sql
create policy "admin full access" on public.businesses
  for all to authenticated
  using (auth.uid() = '<uid-do-admin>')
  with check (auth.uid() = '<uid-do-admin>');
```

Troque `'<uid-do-admin>'` pelo `id` do usuário administrador em
Authentication > Users. Sem essa política, o painel em modo real só consegue
ler os negócios ativos e o dono só edita o próprio negócio.

## Estrutura

```
src/
  lib/
    demo.ts       # dados de exemplo + flag DEMO_MODE
    supabase.ts   # cliente Supabase + tipos de public.businesses
    services.ts   # listar/suspender/reativar/salvar (demo ou Supabase)
    format.ts     # formatação pt-BR (R$, datas, telefone, wa.me)
  components/admin/
    AdminLayout.tsx      # sidebar + header responsivos
    KpiCard.tsx          # card de métrica com sparkline
    RevenueChart.tsx     # gráfico de área do faturamento
    WeeklyClientsChart.tsx
    RecentActivity.tsx
    PlansDonut.tsx
    ClientsTable.tsx     # tabela (compacta no Dashboard, completa em Clientes)
    ClientModal.tsx      # ver/adicionar/editar cliente
    PlaceholderPage.tsx
  routes/
    index.tsx       # Dashboard
    clientes.tsx    # gestão de clientes
    sites.tsx / financeiro.tsx / relatorios.tsx / assinaturas.tsx /
    suporte.tsx / configuracoes.tsx   # "Em breve"
```

## Deploy

O projeto está pronto para a Vercel: conecte o repositório, configure as
variáveis `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` e `VITE_DEMO_MODE`
no painel da Vercel e faça o deploy. Não suba o arquivo `.env` para o Git.
