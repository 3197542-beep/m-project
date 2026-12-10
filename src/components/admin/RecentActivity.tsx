import { CalendarDays, CheckCircle2, CreditCard, Globe, Zap, type LucideIcon } from "lucide-react";
import type { DemoActivity } from "@/lib/demo";
import { cn } from "@/lib/utils";

const TONE: Record<DemoActivity["tone"], { icon: LucideIcon; classes: string }> = {
  green: { icon: CheckCircle2, classes: "bg-[#01B574]/15 text-[#01B574]" },
  blue: { icon: CreditCard, classes: "bg-[#0075FF]/15 text-[#0075FF]" },
  purple: { icon: Globe, classes: "bg-[#8B5CF6]/15 text-[#8B5CF6]" },
  orange: { icon: CalendarDays, classes: "bg-orange-500/15 text-orange-400" },
};

export function RecentActivity({ activities }: { activities: DemoActivity[] }) {
  return (
    <div className="vw-glass rounded-2xl p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <Zap className="h-5 w-5 text-[#0075FF]" />
          Atividade Recente
        </h2>
        <span className="text-sm font-semibold text-[#0075FF]">Ver todas →</span>
      </div>

      {activities.length === 0 ? (
        <p className="mt-6 text-sm text-slate-400">Nenhuma atividade registrada ainda.</p>
      ) : (
        <ul className="mt-5 space-y-5">
          {activities.map((item, index) => {
            const tone = TONE[item.tone];
            const Icon = tone.icon;
            const last = index === activities.length - 1;
            return (
              <li key={item.id} className="relative flex gap-3">
                {!last && (
                  <span className="absolute top-10 left-[19px] h-[calc(100%-24px)] w-px bg-white/10" aria-hidden="true" />
                )}
                <span
                  className={cn(
                    "z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                    tone.classes,
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="truncate text-sm text-slate-400">{item.subtitle}</p>
                </div>
                <span className="shrink-0 text-xs text-slate-500">{item.time}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
