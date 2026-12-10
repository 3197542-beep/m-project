import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { buildMonthlyReports, type Client } from "@/lib/clients";
import { brl } from "@/lib/format";

/**
 * Relatório mensal a partir dos clientes reais.
 * Os valores de cada mês somam os valores mensais dos clientes ativos
 * cadastrados até aquele mês. Não há histórico de status: um cliente
 * suspenso hoje não conta na receita de nenhum mês, mesmo dos meses em
 * que esteve ativo.
 */
export function MonthlyReport({ clients }: { clients: Client[] }) {
  const reports = useMemo(() => buildMonthlyReports(clients), [clients]);

  return (
    <div className="vw-glass rounded-2xl p-5 sm:p-6">
      <h2 className="font-bold text-white">Relatório mensal</h2>
      {clients.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-400">
          Nenhum cliente cadastrado ainda. Clique em Adicionar cliente para começar.
        </p>
      ) : (
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={reports}>
                <CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} />
                <XAxis dataKey="mes" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="totalClientes"
                  stroke="#00C2FF"
                  fill="#00C2FF"
                  fillOpacity={0.12}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={reports}>
                <CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} />
                <XAxis dataKey="mes" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Tooltip formatter={(v) => brl(Number(v), 2)} />
                <Area
                  type="monotone"
                  dataKey="receitaMes"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.12}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="overflow-x-auto lg:col-span-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs text-slate-400">
                  <th className="p-3">Mês</th>
                  <th className="p-3">Novos clientes</th>
                  <th className="p-3">Total</th>
                  <th className="p-3">Receita</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.key} className="border-b border-white/5">
                    <td className="p-3 text-white">{r.mes}</td>
                    <td className="p-3">{r.novosClientes}</td>
                    <td className="p-3">{r.totalClientes}</td>
                    <td className="p-3">{brl(r.receitaMes, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
