import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Globe, TrendingUp, Users, Wallet } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ClientModal, type ClientModalMode } from "@/components/admin/ClientModal";
import { ClientsTable } from "@/components/admin/ClientsTable";
import { KpiCard } from "@/components/admin/KpiCard";
import { PlansDonut } from "@/components/admin/PlansDonut";
import { RecentActivity } from "@/components/admin/RecentActivity";
import { RevenueChart } from "@/components/admin/RevenueChart";
import { WeeklyClientsChart } from "@/components/admin/WeeklyClientsChart";
import { DEMO_MODE, type AdminClient } from "@/lib/demo";
import { brl } from "@/lib/format";
import {
  getAdminStats,
  getClients,
  reactivateBusiness,
  suspendBusiness,
  type AdminStats,
} from "@/lib/services";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function Dashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [clients, setClients] = useState<AdminClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ClientModalMode>("view");
  const [selectedClient, setSelectedClient] = useState<AdminClient | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [s, c] = await Promise.all([getAdminStats(), getClients()]);
        if (!cancelled) {
          setStats(s);
          setClients(c);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Não foi possível carregar o painel.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  function openModal(mode: ClientModalMode, client: AdminClient) {
    setModalMode(mode);
    setSelectedClient(client);
    setModalOpen(true);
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
      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="vw-glass h-28 animate-pulse rounded-2xl" />
            ))}
          </div>
          <div className="vw-glass h-96 animate-pulse rounded-2xl" />
        </div>
      ) : !stats ? (
        <div className="vw-glass rounded-2xl p-6 text-center">
          <p className="font-semibold text-white">Não foi possível carregar o painel.</p>
          <p className="mt-1 text-sm text-slate-400">{error}</p>
        </div>
      ) : (
        <>
          {error && (
            <p className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </p>
          )}

          {/* KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Total de Clientes"
              value={String(stats.totalClients)}
              growth={stats.totalClientsGrowth}
              note="Sem dados de crescimento"
              icon={Users}
              iconClass="bg-[#0075FF]/15 text-[#0075FF]"
              spark={[8, 12, 10, 15, 13, 18]}
              sparkColor="#0075FF"
            />
            <KpiCard
              label="Faturamento Mensal"
              value={stats.hasPaymentData ? brl(stats.monthlyRevenue) : "R$ 0,00"}
              growth={stats.monthlyRevenueGrowth}
              note="Sem dados de pagamento"
              icon={Wallet}
              iconClass="bg-[#8B5CF6]/15 text-[#8B5CF6]"
              spark={stats.revenueSeries.map((s) => s.value)}
              sparkColor="#8B5CF6"
            />
            <KpiCard
              label="Lucro Mensal"
              value={stats.hasPaymentData ? brl(stats.monthlyProfit) : "R$ 0,00"}
              growth={stats.monthlyProfitGrowth}
              note="Sem dados de pagamento"
              icon={TrendingUp}
              iconClass="bg-[#01B574]/15 text-[#01B574]"
              spark={stats.revenueSeries.map((s) => s.value * 0.6)}
              sparkColor="#01B574"
              highlight
            />
            <KpiCard
              label="Sites Ativos"
              value={String(stats.activeSites)}
              growth={stats.activeSitesGrowth}
              note="Sem dados de crescimento"
              icon={Globe}
              iconClass="bg-[#0075FF]/15 text-[#00C2FF]"
              spark={[90, 96, 102, 108, 112, 118]}
              sparkColor="#00C2FF"
            />
          </div>

          {/* Gráfico de faturamento + atividade */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <RevenueChart
                series={stats.revenueSeries}
                total={stats.monthlyRevenue}
                growth={stats.monthlyRevenueGrowth}
                hasPaymentData={stats.hasPaymentData}
              />
            </div>
            <RecentActivity activities={stats.activities} />
          </div>

          {/* Clientes recentes + planos */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="vw-glass rounded-2xl p-5 sm:p-6 lg:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <Users className="h-5 w-5 text-[#0075FF]" />
                  Clientes Recentes
                </h2>
                <Link
                  to="/clientes"
                  search={{ busca: "" }}
                  className="text-sm font-semibold text-[#0075FF] hover:text-[#00C2FF]"
                >
                  Ver todos →
                </Link>
              </div>
              <div className="mt-4">
                <ClientsTable
                  clients={clients.slice(0, 5)}
                  compact
                  onView={(c) => openModal("view", c)}
                  onEdit={(c) => openModal("edit", c)}
                  onToggleStatus={handleToggleStatus}
                />
              </div>
            </div>
            <PlansDonut
              split={stats.planSplit}
              totalSites={stats.activeSites}
              mrr={stats.mrr}
              mrrGrowth={stats.mrrGrowth}
              hasPaymentData={stats.hasPaymentData}
            />
          </div>

          {/* Novos clientes por semana */}
          <div className="mt-6">
            <WeeklyClientsChart data={stats.weeklyNewClients} />
          </div>

          <ClientModal
            open={modalOpen}
            mode={modalMode}
            client={selectedClient}
            onClose={() => setModalOpen(false)}
            onSave={(updated) => {
              setClients((list) => list.map((c) => (c.id === updated.id ? updated : c)));
              setModalOpen(false);
            }}
          />
        </>
      )}
    </AdminLayout>
  );
}
