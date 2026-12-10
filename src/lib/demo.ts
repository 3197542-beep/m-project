/**
 * DADOS DE DEMONSTRAÇÃO — NÃO SÃO DADOS REAIS DO NEGÓCIO.
 * ---------------------------------------------------------------------------
 * Todos os números abaixo (127 clientes, R$ 18.450 de faturamento, R$ 11.200
 * de lucro, 118 sites ativos, MRR de R$ 16.870, divisão de planos 52/34/14,
 * o feed de atividades e clientes como "Clínica Vida Saudável" e "Studio
 * Bella") existem só para o painel carregar 100% funcional e navegável no
 * modelo da imagem de referência.
 *
 * A realidade hoje: a Vision Web tem 1 negócio cadastrado (Barbearia Castro,
 * site-modelo/portfólio) e NENHUM controle de pagamentos — ou seja, o
 * faturamento real é R$ 0,00. Quando o modo demonstração estiver desligado,
 * o painel lê a tabela real `public.businesses` do Supabase e mostra
 * R$ 0,00 + "Sem dados de pagamento" até existir controle de pagamentos.
 *
 * COMO TROCAR PARA DADOS REAIS: crie um `.env` com VITE_SUPABASE_URL e
 * VITE_SUPABASE_ANON_KEY e defina VITE_DEMO_MODE=false. Veja o README.
 */
export const DEMO_MODE = import.meta.env["VITE_DEMO_MODE"] !== "false";

export type ClientStatus = "Ativo" | "Pendente" | "Suspenso";
export type PlanName = "Pro" | "Business" | "Essencial";

export interface AdminClient {
  id: string;
  name: string;
  segment: string;
  status: ClientStatus;
  plan: PlanName;
  /** Valor mensal em reais. 0 = sem valor/pagamento registrado. */
  monthlyValue: number;
  /** Data de renovação/vencimento em ISO (aaaa-mm-dd) ou "" quando não há. */
  renewal: string;
  /** Telefone/WhatsApp só com dígitos (ex: 553190063352). */
  whatsapp: string;
  city: string;
  slug: string;
}

export const demoKpis = {
  totalClients: 127,
  totalClientsGrowth: "+12%",
  monthlyRevenue: 18450,
  monthlyRevenueGrowth: "+18%",
  monthlyProfit: 11200,
  monthlyProfitGrowth: "+22%",
  activeSites: 118,
  activeSitesGrowth: "+8%",
};

export const demoRevenueSeries = [
  { month: "Jan", value: 7500 },
  { month: "Fev", value: 11500 },
  { month: "Mar", value: 14200 },
  { month: "Abr", value: 15200 },
  { month: "Mai", value: 16800 },
  { month: "Jun", value: 18450 },
];

export const demoWeeklyNewClients = [
  { label: "Sem 1", value: 8 },
  { label: "Sem 2", value: 12 },
  { label: "Sem 3", value: 9 },
  { label: "Sem 4", value: 15 },
];

export interface DemoActivity {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  tone: "green" | "blue" | "purple" | "orange";
}

export const demoActivities: DemoActivity[] = [
  { id: "a1", title: "Novo cliente cadastrado", subtitle: "Clínica Vida Saudável", time: "há 5 min", tone: "green" },
  { id: "a2", title: "Pagamento recebido", subtitle: "R$ 497,00 - Plano Pro", time: "há 12 min", tone: "blue" },
  { id: "a3", title: "Novo site publicado", subtitle: "Barbearia Castro", time: "há 27 min", tone: "purple" },
  { id: "a4", title: "Agendamento realizado", subtitle: "Estética Bella", time: "há 1 h", tone: "orange" },
];

export const demoPlanSplit = [
  { name: "Plano Pro", value: 52, color: "#0075FF" },
  { name: "Plano Business", value: 34, color: "#00C2FF" },
  { name: "Plano Essencial", value: 14, color: "#8B5CF6" },
];

export const demoMrr = 16870;
export const demoMrrGrowth = "+20%";

/** Clientes de demonstração. A Barbearia Castro é o negócio real (modelo); os demais são fictícios. */
export const demoClients: AdminClient[] = [
  { id: "c1", name: "Clínica Vida Saudável", segment: "Saúde", status: "Ativo", plan: "Pro", monthlyValue: 497, renewal: "2026-12-28", whatsapp: "5531999990001", city: "Ponte Nova", slug: "clinica-vida-saudavel" },
  { id: "c2", name: "Barbearia Castro", segment: "Beleza", status: "Ativo", plan: "Pro", monthlyValue: 50, renewal: "2027-01-10", whatsapp: "553198084519", city: "Jequeri", slug: "barbearia-castro" },
  { id: "c3", name: "Studio Bella", segment: "Estética", status: "Pendente", plan: "Essencial", monthlyValue: 147, renewal: "2026-12-20", whatsapp: "5531999990003", city: "Viçosa", slug: "studio-bella" },
  { id: "c4", name: "Salão Estilo & Cia", segment: "Beleza", status: "Ativo", plan: "Business", monthlyValue: 297, renewal: "2027-01-05", whatsapp: "5531999990004", city: "Ponte Nova", slug: "salao-estilo-e-cia" },
  { id: "c5", name: "Restaurante Sabor Mineiro", segment: "Restaurante", status: "Ativo", plan: "Business", monthlyValue: 297, renewal: "2026-12-30", whatsapp: "5531999990005", city: "Jequeri", slug: "restaurante-sabor-mineiro" },
  { id: "c6", name: "Clínica Odonto Sorriso", segment: "Saúde", status: "Suspenso", plan: "Essencial", monthlyValue: 147, renewal: "2026-11-15", whatsapp: "5531999990006", city: "Viçosa", slug: "clinica-odonto-sorriso" },
  { id: "c7", name: "Barbearia do Zé", segment: "Beleza", status: "Ativo", plan: "Essencial", monthlyValue: 147, renewal: "2027-01-12", whatsapp: "5531999990007", city: "Jequeri", slug: "barbearia-do-ze" },
  { id: "c8", name: "Estética Bella", segment: "Estética", status: "Pendente", plan: "Pro", monthlyValue: 497, renewal: "2026-12-22", whatsapp: "5531999990008", city: "Ponte Nova", slug: "estetica-bella" },
];
