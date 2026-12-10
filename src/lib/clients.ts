import { supabase } from "@/lib/supabase";

export type ClientStatus = "ativo" | "suspenso";

export interface Client {
  id: string;
  user_id: string;
  nome: string;
  site_url: string;
  whatsapp: string;
  endereco: string | null;
  valor_mensal: number;
  status: ClientStatus;
  created_at: string;
  updated_at: string;
}

export interface ClientInput {
  nome: string;
  site_url: string;
  whatsapp: string;
  endereco?: string;
  valor_mensal: number;
  status: ClientStatus;
}

export interface DashboardTotals {
  receitaMensal: number;
  totalClientes: number;
  clientesAtivos: number;
  clientesSuspensos: number;
  ticketMedio: number;
  novosClientesMes: number;
}

export async function listClients(): Promise<Client[]> {
  const { data, error } = await supabase
    .from("clientes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Client[];
}

export async function createClient(input: ClientInput): Promise<Client> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Sua sessão expirou. Faça login novamente.");

  const { data, error } = await supabase
    .from("clientes")
    .insert({ ...input, user_id: auth.user.id, endereco: input.endereco || null })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as Client;
}

export async function updateClient(id: string, input: ClientInput): Promise<Client> {
  const { data, error } = await supabase
    .from("clientes")
    .update({ ...input, endereco: input.endereco || null })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as Client;
}

export async function deleteClient(id: string): Promise<void> {
  const { error } = await supabase.from("clientes").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function setClientStatus(id: string, status: ClientStatus): Promise<Client> {
  const { data, error } = await supabase
    .from("clientes")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as Client;
}

export function calculateTotals(clients: Client[], now = new Date()): DashboardTotals {
  const ativos = clients.filter((c) => c.status === "ativo");
  const receitaMensal = ativos.reduce((sum, c) => sum + Number(c.valor_mensal), 0);
  const novosClientesMes = clients.filter((c) => {
    const d = new Date(c.created_at);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;

  return {
    receitaMensal,
    totalClientes: clients.length,
    clientesAtivos: ativos.length,
    clientesSuspensos: clients.length - ativos.length,
    ticketMedio: ativos.length ? receitaMensal / ativos.length : 0,
    novosClientesMes,
  };
}

export interface MonthlyReport {
  key: string;
  mes: string;
  novosClientes: number;
  totalClientes: number;
  receitaMes: number;
}

export function buildMonthlyReports(clients: Client[], now = new Date()): MonthlyReport[] {
  const result: MonthlyReport[] = [];
  for (let offset = 11; offset >= 0; offset--) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const year = date.getFullYear();
    const month = date.getMonth();
    const key = `${year}-${String(month + 1).padStart(2, "0")}`;
    const createdUntil = clients.filter(
      (c) => new Date(c.created_at) <= new Date(year, month + 1, 0, 23, 59, 59, 999),
    );
    const newCount = clients.filter((c) => {
      const d = new Date(c.created_at);
      return d.getFullYear() === year && d.getMonth() === month;
    }).length;
    const revenue = createdUntil
      .filter((c) => c.status === "ativo")
      .reduce((sum, c) => sum + Number(c.valor_mensal), 0);

    result.push({
      key,
      mes: date.toLocaleDateString("pt-BR", { month: "short", year: "numeric" }),
      novosClientes: newCount,
      totalClientes: createdUntil.length,
      receitaMes: revenue,
    });
  }
  return result;
}
