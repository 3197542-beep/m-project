import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ClientForm } from "@/components/admin/ClientForm";
import { MonthlyReport } from "@/components/admin/MonthlyReport";
import { RealClientsTable } from "@/components/admin/RealClientsTable";
import {
  calculateTotals,
  deleteClient,
  listClients,
  setClientStatus,
  type Client,
  type ClientStatus,
} from "@/lib/clients";
import { isSupabaseConfigured } from "@/lib/supabase";
import { brl } from "@/lib/format";

export const Route = createFileRoute("/")({ component: VisionWebDashboard });

type ModalState = { client: Client | null; mode: "create" | "edit" | "view" } | null;

function EmptyState({ hasClients, onAdd }: { hasClients: boolean; onAdd: () => void }) {
  return (
    <div className="py-16 text-center">
      <p className="text-sm text-slate-300">
        {hasClients
          ? "Nenhum cliente encontrado para essa busca."
          : "Nenhum cliente cadastrado ainda."}
      </p>
      {!hasClients && (
        <button
          onClick={onAdd}
          className="mt-4 rounded-xl bg-[#0075FF] px-4 py-2 text-sm font-semibold text-white"
        >
          Adicionar cliente
        </button>
      )}
    </div>
  );
}

function VisionWebDashboard() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<ModalState>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"todos" | ClientStatus>("todos");

  const reload = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError("");
    if (!isSupabaseConfigured) {
      setClients([]);
      setError(
        "Supabase não configurado. Copie .env.example para .env e preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.",
      );
      setLoading(false);
      return;
    }
    try {
      setClients(await listClients());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao carregar clientes.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
    const sub = (async () => {
      const { supabase } = await import("@/lib/supabase");
      const c = supabase
        .channel("clientes-realtime")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "clientes" },
          () => void reload(true),
        )
        .subscribe();
      return c;
    })();
    return () => {
      void sub.then((c) => void c.unsubscribe());
    };
  }, [reload]);

  const totals = useMemo(() => calculateTotals(clients), [clients]);
  const filtered = useMemo(
    () =>
      clients.filter((c) => {
        const q = query.toLowerCase().trim();
        const found =
          !q || c.nome.toLowerCase().includes(q) || c.site_url.toLowerCase().includes(q);
        return found && (status === "todos" || c.status === status);
      }),
    [clients, query, status],
  );

  function saved(c: Client) {
    setClients((prev) => {
      const exists = prev.some((x) => x.id === c.id);
      return exists ? prev.map((x) => (x.id === c.id ? c : x)) : [c, ...prev];
    });
    setModal(null);
  }

  async function toggle(c: Client) {
    try {
      const updated = await setClientStatus(c.id, c.status === "ativo" ? "suspenso" : "ativo");
      setClients((p) => p.map((x) => (x.id === c.id ? updated : x)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível alterar o status.");
    }
  }

  async function remove(c: Client) {
    if (!window.confirm("Tem certeza? Essa ação não pode ser desfeita")) return;
    try {
      await deleteClient(c.id);
      setClients((p) => p.filter((x) => x.id !== c.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível excluir.");
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-end gap-4">
          <button
            onClick={() => setModal({ client: null, mode: "create" })}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0075FF] px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            Adicionar cliente
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-6">
          <Kpi label="Receita mensal" value={brl(totals.receitaMensal, 2)} />
          <Kpi label="Total de clientes" value={String(totals.totalClientes)} />
          <Kpi label="Clientes ativos" value={String(totals.clientesAtivos)} />
          <Kpi label="Clientes suspensos" value={String(totals.clientesSuspensos)} />
          <Kpi label="Ticket médio" value={brl(totals.ticketMedio, 2)} />
          <Kpi label="Novos no mês" value={String(totals.novosClientesMes)} />
        </div>

        <div className="vw-glass rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-white">Clientes</h2>
              <p className="text-xs text-slate-400">Dados reais do Supabase</p>
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar nome ou site"
                  className="rounded-xl border border-white/10 bg-[#060b26] py-2 pr-3 pl-9 text-sm"
                />
              </div>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ClientStatus | "todos")}
                className="rounded-xl border border-white/10 bg-[#060b26] px-3 py-2 text-sm"
              >
                <option value="todos">Todos</option>
                <option value="ativo">Ativos</option>
                <option value="suspenso">Suspensos</option>
              </select>
            </div>
          </div>
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">Carregando...</div>
          ) : filtered.length === 0 ? (
            <EmptyState
              hasClients={clients.length > 0}
              onAdd={() => setModal({ client: null, mode: "create" })}
            />
          ) : (
            <RealClientsTable
              clients={filtered}
              onView={(c) => setModal({ client: c, mode: "view" })}
              onEdit={(c) => setModal({ client: c, mode: "edit" })}
              onToggle={toggle}
              onDelete={remove}
            />
          )}
        </div>

        <MonthlyReport clients={clients} />

        {modal && (
          <ClientForm
            client={modal.client}
            readOnly={modal.mode === "view"}
            onSaved={saved}
            onClose={() => setModal(null)}
          />
        )}
      </div>
    </AdminLayout>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="vw-glass rounded-2xl p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-2 text-xl font-bold text-white sm:text-2xl">{value}</p>
    </div>
  );
}
