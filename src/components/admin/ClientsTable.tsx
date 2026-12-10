import { Ban, CheckCircle2, Eye, MessageCircle, Pencil, RotateCcw } from "lucide-react";
import type { AdminClient } from "@/lib/demo";
import { brl, formatDate, formatPhone, initials, waLink } from "@/lib/format";
import { cn } from "@/lib/utils";

export const STATUS_STYLE: Record<AdminClient["status"], string> = {
  Ativo: "bg-[#01B574]/15 text-[#01B574] border border-[#01B574]/30",
  Pendente: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
  Suspenso: "bg-red-500/15 text-red-400 border border-red-500/30",
};

const AVATAR_GRADIENTS = [
  "from-[#0075FF] to-[#00C2FF]",
  "from-[#8B5CF6] to-[#EC4899]",
  "from-[#01B574] to-[#00C2FF]",
  "from-orange-500 to-amber-400",
  "from-[#0075FF] to-[#8B5CF6]",
];

function avatarGradient(name: string): string {
  let sum = 0;
  for (const ch of name) sum += ch.charCodeAt(0);
  return AVATAR_GRADIENTS[sum % AVATAR_GRADIENTS.length] ?? "from-[#0075FF] to-[#00C2FF]";
}

export function StatusBadge({ status }: { status: AdminClient["status"] }) {
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", STATUS_STYLE[status])}>
      {status}
    </span>
  );
}

interface ClientsTableProps {
  clients: AdminClient[];
  compact?: boolean;
  onView: (client: AdminClient) => void;
  onEdit: (client: AdminClient) => void;
  onToggleStatus: (client: AdminClient) => void;
}

export function ClientsTable({ clients, compact, onView, onEdit, onToggleStatus }: ClientsTableProps) {
  if (clients.length === 0) {
    return <p className="py-8 text-center text-sm text-slate-400">Nenhum cliente encontrado.</p>;
  }

  return (
    <div className="vw-scroll -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-white/5 text-xs text-slate-400">
            <th className="py-3 pr-3 font-medium">Cliente</th>
            <th className="py-3 pr-3 font-medium">Segmento</th>
            <th className="py-3 pr-3 font-medium">Status</th>
            <th className="py-3 pr-3 font-medium">Plano</th>
            {!compact && <th className="py-3 pr-3 font-medium">Valor mensal</th>}
            {!compact && <th className="py-3 pr-3 font-medium">Vencimento</th>}
            {!compact && <th className="py-3 pr-3 font-medium">WhatsApp</th>}
            <th className="py-3 text-right font-medium">Ação</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr key={client.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
              <td className="py-3 pr-3">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white",
                      avatarGradient(client.name),
                    )}
                  >
                    {initials(client.name)}
                  </span>
                  <span>
                    <span className="block font-semibold text-white">{client.name}</span>
                    {!compact && client.city && (
                      <span className="block text-xs text-slate-500">{client.city}</span>
                    )}
                  </span>
                </div>
              </td>
              <td className="py-3 pr-3 text-slate-300">{client.segment}</td>
              <td className="py-3 pr-3">
                <StatusBadge status={client.status} />
              </td>
              <td className="py-3 pr-3 text-slate-300">{client.plan}</td>
              {!compact && (
                <td className="py-3 pr-3 text-slate-300">
                  {client.monthlyValue > 0 ? brl(client.monthlyValue, 2) : "—"}
                </td>
              )}
              {!compact && <td className="py-3 pr-3 text-slate-300">{formatDate(client.renewal)}</td>}
              {!compact && (
                <td className="py-3 pr-3">
                  {client.whatsapp ? (
                    <a
                      href={waLink(client.whatsapp)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#01B574]/15 px-2.5 py-1.5 text-xs font-semibold text-[#01B574] transition-colors hover:bg-[#01B574]/25"
                      title={`Abrir conversa no WhatsApp com ${client.name}`}
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {formatPhone(client.whatsapp)}
                    </a>
                  ) : (
                    <span className="text-slate-500">—</span>
                  )}
                </td>
              )}
              <td className="py-3 text-right">
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => onView(client)}
                    className="rounded-lg bg-[#0075FF]/15 p-2 text-[#00C2FF] transition-colors hover:bg-[#0075FF]/30"
                    title={`Ver ${client.name}`}
                    aria-label={`Ver ${client.name}`}
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEdit(client)}
                    className="rounded-lg bg-white/5 p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                    title={`Editar ${client.name}`}
                    aria-label={`Editar ${client.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleStatus(client)}
                    className={cn(
                      "rounded-lg p-2 transition-colors",
                      client.status === "Suspenso"
                        ? "bg-[#01B574]/15 text-[#01B574] hover:bg-[#01B574]/30"
                        : "bg-red-500/15 text-red-400 hover:bg-red-500/30",
                    )}
                    title={
                      client.status === "Suspenso"
                        ? `Reativar site de ${client.name}`
                        : `Suspender site de ${client.name}`
                    }
                    aria-label={
                      client.status === "Suspenso"
                        ? `Reativar ${client.name}`
                        : `Suspender ${client.name}`
                    }
                  >
                    {client.status === "Suspenso" ? (
                      <RotateCcw className="h-4 w-4" />
                    ) : (
                      <Ban className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
        <CheckCircle2 className="h-3.5 w-3.5 text-[#01B574]" />
        O botão de suspender desativa o site do cliente — dá para reativar depois.
      </p>
    </div>
  );
}
