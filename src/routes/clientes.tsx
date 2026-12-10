import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ClientForm } from "@/components/admin/ClientForm";
import { RealClientsTable } from "@/components/admin/RealClientsTable";
import {
  deleteClient,
  listClients,
  setClientStatus,
  type Client,
  type ClientStatus,
} from "@/lib/clients";
import { digitsOnly } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/clientes")({
  validateSearch: (search: Record<string, unknown>) => ({
    busca: typeof search["busca"] === "string" ? search["busca"] : "",
  }),
  component: ClientesPage,
});

type ModalState = { client: Client | null; mode: "create" | "edit" | "view" } | null;

const FILTERS: { value: "todos" | ClientStatus; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "ativo", label: "Ativos" },
  { value: "suspenso", label: "Suspensos" },
];

function ClientesPage() {
  const { busca } = Route.useSearch();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(busca);
  const [statusFilter, setStatusFilter] = useState<"todos" | ClientStatus>("todos");
  const [modal, setModal] = useState<ModalState>(null);

  useEffect(() => {
    setSearch(busca);
  }, [busca]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const list = await listClients();
        if (!cancelled) setClients(list);
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Não foi possível carregar os clientes.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const digits = digitsOnly(search);
    return clients.filter((c) => {
      const matchesSearch =
        !q ||
        c.nome.toLowerCase().includes(q) ||
        c.site_url.toLowerCase().includes(q) ||
        (digits.length > 0 && digitsOnly(c.whatsapp).includes(digits));
      const matchesStatus = statusFilter === "todos" || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [clients, search, statusFilter]);

  function saved(c: Client) {
    setClients((list) => {
      const exists = list.some((x) => x.id === c.id);
      return exists ? list.map((x) => (x.id === c.id ? c : x)) : [c, ...list];
    });
    setModal(null);
  }

  async function handleToggle(c: Client) {
    try {
      const updated = await setClientStatus(c.id, c.status === "ativo" ? "suspenso" : "ativo");
      setClients((list) => list.map((x) => (x.id === c.id ? updated : x)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível alterar o status.");
    }
  }

  async function handleDelete(c: Client) {
    if (!window.confirm("Tem certeza? Essa ação não pode ser desfeita")) return;
    try {
      await deleteClient(c.id);
      setClients((list) => list.filter((x) => x.id !== c.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível excluir.");
    }
  }

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Clientes</h1>
          <p className="mt-0.5 text-sm text-slate-400">
            {filtered.length} de {clients.length} clientes
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ client: null, mode: "create" })}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0075FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0063d8]"
        >
          <Plus className="h-4 w-4" />
          Novo cliente
        </button>
      </div>

      {error && (
        <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, site ou WhatsApp..."
            className="w-full rounded-xl border border-white/10 bg-[#0f1535]/80 py-2.5 pr-3 pl-9 text-sm text-white placeholder:text-slate-500 focus:border-[#0075FF] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setStatusFilter(f.value)}
              className={cn(
                "rounded-full px-3.5 py-2 text-xs font-semibold transition-colors",
                statusFilter === f.value
                  ? "bg-[#0075FF] text-white"
                  : "border border-white/10 bg-[#0f1535]/80 text-slate-300 hover:text-white",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="vw-glass mt-5 rounded-2xl p-5 sm:p-6">
        {loading ? (
          <div className="space-y-3 py-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-white/5" />
            ))}
          </div>
        ) : (
          <RealClientsTable
            clients={filtered}
            onView={(c) => setModal({ client: c, mode: "view" })}
            onEdit={(c) => setModal({ client: c, mode: "edit" })}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        )}
      </div>

      {modal && (
        <ClientForm
          client={modal.client}
          readOnly={modal.mode === "view"}
          onSaved={saved}
          onClose={() => setModal(null)}
        />
      )}
    </AdminLayout>
  );
}
