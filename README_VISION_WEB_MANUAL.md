# Vision Web — atualização zerada

Esta pasta substitui a lógica de demonstração do painel por dados reais da tabela `public.clientes`.

## Arquivos
- `src/routes/index.tsx`: dashboard + cadastro/edição/filtros/relatório.
- `src/lib/clients.ts`: CRUD, totais e relatório.
- `src/lib/supabase.ts`: somente URL + anon key pública.
- `supabase/migrations/20261210_clientes.sql`: tabela, trigger e RLS.
- `.env.example`: variáveis esperadas.

## Aplicação manual
1. Faça upload/substituição dos arquivos nos mesmos caminhos do projeto.
2. Rode a migration SQL no Supabase.
3. Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` na Vercel.
4. Remova/desative a antiga camada `src/lib/demo.ts`/`DEMO_MODE` das telas que ainda a importarem.
5. Faça o deploy.

A `service_role` não deve ser colocada no frontend.

## Teste
Com login ativo:
1. Cadastre Cliente A com R$ 80,00 e status Ativo.
2. Cadastre Cliente B com R$ 200,00 e status Ativo.
3. Receita mensal deve ser R$ 280,00.
4. Suspenda um dos dois.
5. Receita mensal deve cair para R$ 200,00 (se suspender o de R$ 80) ou R$ 80,00 (se suspender o de R$ 200).
6. Reative e confirme que o total volta a R$ 280,00.
7. Teste excluir e confirme o modal do navegador.
