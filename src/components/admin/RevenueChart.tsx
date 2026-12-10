import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, TrendingUp } from "lucide-react";
import { brl, brlAxis } from "@/lib/format";

interface RevenueChartProps {
  series: { month: string; value: number }[];
  total: number;
  growth: string | null;
  hasPaymentData: boolean;
}

function ChartTooltip(props: {
  active?: boolean;
  payload?: Array<{ value?: number | string }>;
  label?: string;
}) {
  if (!props.active || !props.payload || props.payload.length === 0) return null;
  const value = Number(props.payload[0]?.value ?? 0);
  return (
    <div className="rounded-xl border border-white/10 bg-[#0f1535] px-3 py-2 shadow-xl">
      <p className="text-xs text-slate-400">{props.label}</p>
      <p className="text-sm font-bold text-white">{brl(value)}</p>
    </div>
  );
}

export function RevenueChart({ series, total, growth, hasPaymentData }: RevenueChartProps) {
  const [period, setPeriod] = useState<"6m" | "3m">("6m");
  const shown = period === "6m" ? series : series.slice(-3);

  return (
    <div className="vw-glass rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <BarChart3 className="h-5 w-5 text-[#00C2FF]" />
          Evolução do Faturamento
        </h2>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as "6m" | "3m")}
          className="rounded-xl border border-white/10 bg-[#0f1535] px-3 py-2 text-sm text-slate-200 focus:border-[#0075FF] focus:outline-none"
          aria-label="Período do gráfico"
        >
          <option value="6m">Últimos 6 meses</option>
          <option value="3m">Últimos 3 meses</option>
        </select>
      </div>

      <p className="mt-4 text-3xl font-bold text-white sm:text-4xl">{brl(total)}</p>
      {growth ? (
        <p className="mt-1 flex items-center gap-1 text-sm text-slate-300">
          <TrendingUp className="h-4 w-4 text-[#01B574]" />
          <span className="font-semibold text-[#01B574]">{growth}</span> em relação ao mês anterior
        </p>
      ) : (
        <p className="mt-1 text-sm text-slate-400">
          Sem dados de pagamento — os valores aparecem aqui quando houver controle de pagamentos.
        </p>
      )}

      <div className="mt-4 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={shown} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00C2FF" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#00C2FF" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              tickFormatter={brlAxis}
              axisLine={false}
              tickLine={false}
              width={56}
            />
            <Tooltip content={<ChartTooltip />} />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#00C2FF"
              strokeWidth={2.5}
              fill="url(#revenueFill)"
              dot={{ r: 4, fill: "#00C2FF", stroke: "#060b26", strokeWidth: 2 }}
              activeDot={{ r: 6, fill: "#00C2FF", stroke: "#fff", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {!hasPaymentData && (
        <p className="mt-2 text-xs text-slate-500">
          * Os valores acima são de demonstração. Com dados reais, o gráfico mostra o faturamento
          registrado no controle de pagamentos.
        </p>
      )}
    </div>
  );
}
