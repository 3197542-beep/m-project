import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { MonthlyReport } from "@/components/admin/MonthlyReport";
import { calculateTotals, listClients, type Client } from "@/lib/clients";
import { brl } from "@/lib/format";

export const Route = createFileRoute("/relatorios")({
  component: RelatoriosPage,
});

function RelatoriosPage() {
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
          setError(e instanceof Error ? e.message : "Não foi possível carregar os relatórios.");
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
        <h1 className="text-2xl font-bold text-white">Relatórios</h1>
        <p className="mt-0.5 text-sm text-slate-400">
          {totals.totalClientes} {totals.totalClientes === 1 ? "cliente" : "clientes"} no total
          {" · "}receita mensal de {brl(totals.receitaMensal, 2)}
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
        <div className="mt-5">
          <MonthlyReport clients={clients} />
        </div>
      )}
    </AdminLayout>
  );
}
