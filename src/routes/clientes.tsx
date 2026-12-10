import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ClientModal, type ClientModalMode } from "@/components/admin/ClientModal";
import { ClientsTable } from "@/components/admin/ClientsTable";
import { DEMO_MODE, type AdminClient, type ClientStatus } from "@/lib/demo";
import {
  getClients,
  reactivateBusiness,
  saveClientToSupabase,
  suspendBusiness,
} from "@/lib/services";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/clientes")({
  validateSearch: (search: Record<string, unknown>) => ({
    busca: typeof search["busca"] === "string" ? search["busca"] : "",
  }),
  component: ClientesPage,
});

const FILTERS: ("Todos" | ClientStatus)[] = ["Todos", "Ativo", "Pendente", "Suspenso"];

function ClientesPage() {
  const { busca } = Route.useSearch();
  const [clients, setClients] = useState<AdminClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(busca);
  const [statusFilter, setStatusFilter] = useState<"Todos" | ClientStatus>("Todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ClientModalMode>("create");
  const [selectedClient, setSelectedClient] = useState<AdminClient | null>(null);

  useEffect(() => {
    setSearch(busca);
  }, [busca]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const list = await getClients();
        if (!cancelled) setClients(list);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Não foi possível carregar os clientes.");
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
    return clients.filter((c) => {
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.segment.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "Todos" || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [clients, search, statusFilter]);

  function openModal(mode: ClientModalMode, client: AdminClient | null) {
    setModalMode(mode);
    setSelectedClient(client);
    setModalOpen(true);
  }

  async function handleSave(updated: AdminClient) {
    if (DEMO_MODE) {
      setClients((list) => {
        const exists = list.some((c) => c.id === updated.id);
        return exists ? list.map((c) => (c.id === updated.id ? updated : c)) : [updated, ...list];
      });
      setModalOpen(false);
      return;
    }
    const res = await saveClientToSupabase(updated);
    if (!res.ok) {
      setError(res.error ?? "Não foi possível salvar o cliente.");
      return;
    }
    setClients((list) => {
      const exists = list.some((c) => c.id === updated.id);
      return exists ? list.map((c) => (c.id === updated.id ? updated : c)) : [updated, ...list];
    });
    setModalOpen(false);
  }

  async function handleToggleStatus(client: AdminClient) {
    const suspending = client.status !== "Suspenso";
    if (DEMO_MODE) {
      setClients((list) =>
        list.map((c) => (c.id === client.id ? { ...c, status: suspending ? "Suspenso" : "Ativo" } : c)),
      );
      return;
    }
    const res = suspending
      ? await suspendBusiness(client.slug)
      : await reactivateBusiness(client.slug);
    if (!res.ok) {
      setError(res.error ?? "Não foi possível alterar o status.");
      return;
    }
    setClients((list) =>
      list.map((c) => (c.id === client.id ? { ...c, status: suspending ? "Suspenso" : "Ativo" } : c)),
    );
  }

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Clientes</h1>
          <p className="mt-0.5 text-sm text-slate-400">
            {filtered.length} de {clients.length} clientes
            {DEMO_MODE ? " (demonstração)" : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal("create", null)}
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
            placeholder="Buscar por nome, segmento ou cidade..."
            className="w-full rounded-xl border border-white/10 bg-[#0f1535]/80 py-2.5 pr-3 pl-9 text-sm text-white placeholder:text-slate-500 focus:border-[#0075FF] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setStatusFilter(f)}
              className={cn(
                "rounded-full px-3.5 py-2 text-xs font-semibold transition-colors",
                statusFilter === f
                  ? "bg-[#0075FF] text-white"
                  : "border border-white/10 bg-[#0f1535]/80 text-slate-300 hover:text-white",
              )}
            >
              {f}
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
          <ClientsTable
            clients={filtered}
            onView={(c) => openModal("view", c)}
            onEdit={(c) => openModal("edit", c)}
            onToggleStatus={handleToggleStatus}
          />
        )}
      </div>

      <ClientModal
        open={modalOpen}
        mode={modalMode}
        client={selectedClient}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
    </AdminLayout>
  );
}
