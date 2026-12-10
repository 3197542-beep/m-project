import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ClientStatusBadge } from "@/components/admin/RealClientsTable";
import { calculateTotals, listClients, type Client } from "@/lib/clients";
import { brl, formatDate } from "@/lib/format";

export const Route = createFileRoute("/assinaturas")({
  component: AssinaturasPage,
});

function AssinaturasPage() {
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
          setError(e instanceof Error ? e.message : "Não foi possível carregar as assinaturas.");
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
        <h1 className="text-2xl font-bold text-white">Assinaturas</h1>
        <p className="mt-0.5 text-sm text-slate-400">
          Cada cliente ativo é uma assinatura mensal. Receita recorrente (MRR):{" "}
          <span className="font-semibold text-white">{brl(totals.receitaMensal, 2)}</span>
        </p>
      </div>

      {error && (
        <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="vw-glass mt-5 rounded-2xl p-5 sm:p-6">
        {loading ? (
          <div className="space-y-3 py-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-white/5" />
            ))}
          </div>
        ) : clients.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">
            Nenhuma assinatura ainda. Adicione um cliente no Dashboard para começar.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs text-slate-400">
                  <th className="p-3">Cliente</th>
                  <th className="p-3">Valor mensal</th>
                  <th className="p-3">Desde</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c.id} className="border-b border-white/5">
                    <td className="p-3 font-semibold text-white">{c.nome}</td>
                    <td className="p-3 text-white">{brl(Number(c.valor_mensal), 2)}</td>
                    <td className="p-3 text-slate-400">{formatDate(c.created_at)}</td>
                    <td className="p-3">
                      <ClientStatusBadge status={c.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
