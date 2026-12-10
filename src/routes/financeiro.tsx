import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { MonthlyReport } from "@/components/admin/MonthlyReport";
import { calculateTotals, listClients, type Client } from "@/lib/clients";
import { brl } from "@/lib/format";

export const Route = createFileRoute("/financeiro")({
  component: FinanceiroPage,
});

function FinanceiroPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    listClients()
      .then((list) => {
        if (!cancelled) setClients(list);
      })
      .catch((e) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Não foi possível carregar o financeiro.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const totals = useMemo(() => calculateTotals(clients), [clients]);

  return (
    <AdminLayout>
      <div>
        <h1 className="text-2xl font-bold text-white">Financeiro</h1>
        <p className="mt-0.5 text-sm text-slate-400">
          Valores contratados: a receita mensal é a soma dos valores mensais dos clientes ativos.
          Ainda não há controle de pagamentos confirmados (Pix, boleto, cartão).
        </p>
      </div>

      {error && (
        <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-5 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl bg-white/5" />
          ))}
        </div>
      ) : (
        <div className="mt-5 space-y-6">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <Kpi label="Receita mensal" value={brl(totals.receitaMensal, 2)} />
            <Kpi label="Ticket médio" value={brl(totals.ticketMedio, 2)} />
            <Kpi label="Clientes ativos" value={String(totals.clientesAtivos)} />
            <Kpi label="Clientes suspensos" value={String(totals.clientesSuspensos)} />
          </div>
          <MonthlyReport clients={clients} />
        </div>
      )}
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
