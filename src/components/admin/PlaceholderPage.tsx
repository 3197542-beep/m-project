import type { LucideIcon } from "lucide-react";
import { AdminLayout } from "./AdminLayout";

export function PlaceholderPage({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <AdminLayout>
      <div className="vw-glass mx-auto max-w-2xl rounded-2xl p-8 text-center sm:p-12">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0075FF]/15 text-[#00C2FF]">
          <Icon className="h-8 w-8" />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-white">{title}</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
          {description}
        </p>
        <p className="mt-4 inline-flex rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
          Em breve
        </p>
      </div>
    </AdminLayout>
  );
}
