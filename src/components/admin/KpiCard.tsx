import { TrendingUp, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  value: string;
  growth: string | null;
  /** Texto exibido no lugar do crescimento quando não há dado real. */
  note?: string;
  icon: LucideIcon;
  iconClass: string;
  spark: number[];
  sparkColor: string;
  highlight?: boolean;
}

function sparkline(data: number[], width: number, height: number, color: string) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - 4 - ((v - min) / range) * (height - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const line = points.join(" ");
  const area = `0,${height} ${line} ${width},${height}`;
  return (
    <svg width={width} height={height} className="opacity-80" aria-hidden="true">
      <polygon points={area} fill={color} opacity={0.15} />
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function KpiCard({
  label,
  value,
  growth,
  note,
  icon: Icon,
  iconClass,
  spark,
  sparkColor,
  highlight,
}: KpiCardProps) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl p-5", highlight ? "vw-glass-green" : "vw-glass")}>
      <div className="flex items-start gap-4">
        <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl", iconClass)}>
          <Icon className="h-6 w-6" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm text-slate-400">{label}</p>
          <p className="mt-0.5 text-2xl font-bold text-white sm:text-3xl">{value}</p>
          {growth ? (
            <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#01B574]">
              <TrendingUp className="h-3.5 w-3.5" />
              {growth} este mês
            </p>
          ) : (
            <p className="mt-1 text-xs text-slate-400">{note ?? "Sem dados"}</p>
          )}
        </div>
      </div>
      <div className="pointer-events-none absolute right-3 bottom-3 hidden sm:block">
        {sparkline(spark, 96, 36, sparkColor)}
      </div>
    </div>
  );
}
