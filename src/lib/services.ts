import { DEMO_MODE, demoActivities, demoClients, demoKpis, demoMrr, demoMrrGrowth, demoPlanSplit, demoRevenueSeries, demoWeeklyNewClients, type AdminClient, type DemoActivity } from "./demo";
import { nicheLabel, planLabel, supabase, type Business } from "./supabase";

/**
 * Camada de dados do painel.
 *
 * - Modo demonstração (padrão, VITE_DEMO_MODE=true ou sem .env): devolve os
 *   dados de exemplo de `src/lib/demo.ts`, claramente marcados na tela com o
 *   selo "Dados de demonstração". Nenhum número de demonstração é real.
 * - Modo real (VITE_DEMO_MODE=false + Supabase configurado): lê a tabela
 *   `public.businesses` do Supabase. Como ainda não existe controle de
 *   pagamentos, os valores financeiros vêm como R$ 0,00 com
 *   `hasPaymentData: false` — a tela mostra "Sem dados de pagamento".
 */

export interface AdminStats {
  totalClients: number;
  totalClientsGrowth: string | null;
  monthlyRevenue: number;
  monthlyRevenueGrowth: string | null;
  monthlyProfit: number;
  monthlyProfitGrowth: string | null;
  activeSites: number;
  activeSitesGrowth: string | null;
  /** false = não há controle de pagamentos; a tela não inventa valores. */
  hasPaymentData: boolean;
  revenueSeries: { month: string; value: number }[];
  weeklyNewClients: { label: string; value: number }[];
  planSplit: { name: string; value: number; color: string }[];
  mrr: number;
  mrrGrowth: string | null;
  activities: DemoActivity[];
}

function businessToClient(b: Business): AdminClient {
  return {
    id: b.slug,
    name: b.name,
    segment: nicheLabel(b.niche),
    status: b.active ? "Ativo" : "Suspenso",
    plan: planLabel(b.plan),
    // Sem controle de pagamentos: sem valor mensal registrado.
    monthlyValue: 0,
    renewal: "",
    whatsapp: b.whatsapp ?? "",
    city: b.city ?? "",
    slug: b.slug,
  };
}

export async function getAdminStats(): Promise<AdminStats> {
  if (DEMO_MODE) {
    return {
      totalClients: demoKpis.totalClients,
      totalClientsGrowth: demoKpis.totalClientsGrowth,
      monthlyRevenue: demoKpis.monthlyRevenue,
      monthlyRevenueGrowth: demoKpis.monthlyRevenueGrowth,
      monthlyProfit: demoKpis.monthlyProfit,
      monthlyProfitGrowth: demoKpis.monthlyProfitGrowth,
      activeSites: demoKpis.activeSites,
      activeSitesGrowth: demoKpis.activeSitesGrowth,
      hasPaymentData: false,
      revenueSeries: demoRevenueSeries,
      weeklyNewClients: demoWeeklyNewClients,
      planSplit: demoPlanSplit,
      mrr: demoMrr,
      mrrGrowth: demoMrrGrowth,
      activities: demoActivities,
    };
  }

  const { data, error } = await supabase
    .from("businesses")
    .select("slug,name,niche,plan,active,whatsapp,city,instagram");
  if (error) throw new Error(error.message);

  const businesses = (data ?? []) as Business[];
  const active = businesses.filter((b) => b.active).length;
  const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];
  return {
    totalClients: businesses.length,
    totalClientsGrowth: null,
    monthlyRevenue: 0,
    monthlyRevenueGrowth: null,
    monthlyProfit: 0,
    monthlyProfitGrowth: null,
    activeSites: active,
    activeSitesGrowth: null,
    hasPaymentData: false,
    revenueSeries: months.map((month) => ({ month, value: 0 })),
    weeklyNewClients: [
      { label: "Sem 1", value: 0 },
      { label: "Sem 2", value: 0 },
      { label: "Sem 3", value: 0 },
      { label: "Sem 4", value: 0 },
    ],
    planSplit: [
      { name: "Plano Pro", value: 0, color: "#0075FF" },
      { name: "Plano Business", value: 0, color: "#00C2FF" },
      { name: "Plano Essencial", value: 0, color: "#8B5CF6" },
    ],
    mrr: 0,
    mrrGrowth: null,
    activities: [],
  };
}

export async function getClients(): Promise<AdminClient[]> {
  if (DEMO_MODE) return [...demoClients];

  const { data, error } = await supabase
    .from("businesses")
    .select("slug,name,niche,plan,active,whatsapp,city,instagram")
    .order("name");
  if (error) throw new Error(error.message);
  return ((data ?? []) as Business[]).map(businessToClient);
}

/** Suspende o site do negócio (active = false). Reversível com reactivateBusiness. */
export async function suspendBusiness(slug: string): Promise<{ ok: boolean; error?: string }> {
  if (DEMO_MODE) return { ok: true };
  const { error } = await supabase.from("businesses").update({ active: false }).eq("slug", slug);
  return error ? { ok: false, error: error.message } : { ok: true };
}

/** Reativa o site do negócio (active = true). */
export async function reactivateBusiness(slug: string): Promise<{ ok: boolean; error?: string }> {
  if (DEMO_MODE) return { ok: true };
  const { error } = await supabase.from("businesses").update({ active: true }).eq("slug", slug);
  return error ? { ok: false, error: error.message } : { ok: true };
}

/**
 * Salva um cliente no Supabase (cria quando não há slug, atualiza quando há).
 * Em modo demonstração não faz nada no banco — a página atualiza só a lista local.
 * Exige sessão: o RLS da tabela só deixa o dono mexer no próprio negócio.
 */
export async function saveClientToSupabase(client: AdminClient): Promise<{ ok: boolean; error?: string }> {
  if (DEMO_MODE) return { ok: true };
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) {
    return { ok: false, error: "Faça login para salvar no Supabase." };
  }
  const planDb = client.plan === "Pro" ? "avancado" : client.plan === "Business" ? "medio" : "basico";
  const { error } = await supabase.from("businesses").upsert(
    {
      slug: client.slug,
      name: client.name,
      niche: client.segment,
      plan: planDb,
      active: client.status !== "Suspenso",
      whatsapp: client.whatsapp || null,
      city: client.city || null,
      owner_id: userId,
    },
    { onConflict: "slug" },
  );
  return error ? { ok: false, error: error.message } : { ok: true };
}
