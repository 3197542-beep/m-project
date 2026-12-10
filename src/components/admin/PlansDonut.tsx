import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Crown, TrendingUp } from "lucide-react";
import { brl } from "@/lib/format";

interface PlansDonutProps {
  split: { name: string; value: number; color: string }[];
  totalSites: number;
  mrr: number;
  mrrGrowth: string | null;
  hasPaymentData: boolean;
}

function DonutTooltip(props: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number | string }>;
}) {
  if (!props.active || !props.payload || props.payload.length === 0) return null;
  const entry = props.payload[0];
  return (
    <div className="rounded-xl border border-white/10 bg-[#0f1535] px-3 py-2 shadow-xl">
      <p className="text-sm font-semibold text-white">
        {entry?.name}: {entry?.value}%
      </p>
    </div>
  );
}

export function PlansDonut({ split, totalSites, mrr, mrrGrowth, hasPaymentData }: PlansDonutProps) {
  const hasData = split.some((s) => s.value > 0);
  const data = hasData ? split : [{ name: "Sem dados", value: 100, color: "rgba(255,255,255,0.12)" }];

  return (
    <div className="vw-glass rounded-2xl p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-white">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0075FF]/15 text-[#0075FF]">
          <Crown className="h-4 w-4" />
        </span>
        Planos e Assinaturas
      </h2>

      <div className="relative mx-auto mt-2 h-52 w-full max-w-xs">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<DonutTooltip />} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={3}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-white">{totalSites}</span>
          <span className="text-xs text-slate-400">Sites Ativos</span>
        </div>
      </div>

      <ul className="mt-2 space-y-2">
        {split.map((plan) => (
          <li key={plan.name} className="flex items-center gap-2 text-sm">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: plan.color }} />
            <span className="flex-1 text-slate-300">{plan.name}</span>
            <span className="font-bold text-white">{plan.value}%</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 rounded-2xl border border-[#0075FF]/25 bg-[#0075FF]/10 p-4">
        <div className="flex items-center gap-2">
          <Crown className="h-5 w-5 text-amber-400" />
          <p className="text-sm text-slate-300">Receita recorrente (MRR)</p>
        </div>
        <div className="mt-1 flex items-end justify-between gap-2">
          <p className="text-2xl font-bold text-white">
            {hasPaymentData ? brl(mrr) : "R$ 0,00"}
          </p>
          {mrrGrowth ? (
            <p className="flex items-center gap-1 text-sm font-semibold text-[#01B574]">
              <TrendingUp className="h-4 w-4" />
              {mrrGrowth}
            </p>
          ) : (
            <p className="text-xs text-slate-400">Sem dados de pagamento</p>
          )}
        </div>
      </div>
    </div>
  );
}
