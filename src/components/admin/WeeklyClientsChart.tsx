import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { UserPlus } from "lucide-react";

interface WeeklyClientsChartProps {
  data: { label: string; value: number }[];
}

function BarTooltip(props: {
  active?: boolean;
  payload?: Array<{ value?: number | string }>;
  label?: string;
}) {
  if (!props.active || !props.payload || props.payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-[#0f1535] px-3 py-2 shadow-xl">
      <p className="text-xs text-slate-400">{props.label}</p>
      <p className="text-sm font-bold text-white">
        {props.payload[0]?.value} novos clientes
      </p>
    </div>
  );
}

export function WeeklyClientsChart({ data }: WeeklyClientsChartProps) {
  return (
    <div className="vw-glass rounded-2xl p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-white">
        <UserPlus className="h-5 w-5 text-[#01B574]" />
        Novos clientes por semana
      </h2>
      <p className="mt-1 text-sm text-slate-400">Aquisição de novos usuários neste mês.</p>
      <div className="mt-4 h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0075FF" />
                <stop offset="100%" stopColor="#00C2FF" />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              width={32}
            />
            <Tooltip content={<BarTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
            <Bar dataKey="value" fill="url(#barFill)" radius={[6, 6, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
