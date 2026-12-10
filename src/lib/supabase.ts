import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente Supabase do painel Vision Web.
 *
 * Variáveis (ver `.env.example` — nunca coloque valores reais no repo):
 * - VITE_SUPABASE_URL
 * - VITE_SUPABASE_ANON_KEY
 *
 * A chave ANON é a chave pública do projeto: ela respeita o RLS do banco.
 * A chave SERVICE_ROLE nunca entra aqui (ela passa por cima de toda a
 * segurança do banco e vive só nas variáveis do servidor/Vercel).
 */
const supabaseUrl = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
const supabaseAnonKey = import.meta.env["VITE_SUPABASE_ANON_KEY"] as
  | string
  | undefined;

/** true quando as duas variáveis estão configuradas. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient = createClient(
  supabaseUrl ?? "https://placeholder.supabase.co",
  supabaseAnonKey ?? "placeholder-anon-key",
);

/**
 * Linha da tabela `public.businesses` (projeto db-barbearia), o cadastro real
 * de negócios da Vision Web. Cada negócio vira um site em /b/:slug.
 */
export interface Business {
  slug: string;
  name: string;
  niche: string;
  plan: string; // basico | medio | avancado
  active: boolean;
  whatsapp: string | null;
  address: string | null;
  city: string | null;
  instagram: string | null;
  primary_color: string | null;
  logo_url: string | null;
  services: unknown;
  professionals: unknown;
  hours: unknown;
  owner_id: string | null;
}

/** Rótulo do nicho salvo no banco. */
export function nicheLabel(niche: string): string {
  switch (niche) {
    case "barbearia":
      return "Beleza";
    case "salao":
      return "Beleza";
    case "clinica":
      return "Saúde";
    case "estetica":
      return "Estética";
    case "restaurante":
      return "Restaurante";
    default:
      return niche || "Geral";
  }
}

/** Plano do banco (basico/medio/avancado) -> plano exibido no painel. */
export function planLabel(plan: string): "Pro" | "Business" | "Essencial" {
  switch (plan) {
    case "avancado":
      return "Pro";
    case "medio":
      return "Business";
    default:
      return "Essencial";
  }
}
