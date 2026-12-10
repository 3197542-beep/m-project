import { Ban, Eye, ExternalLink, MessageCircle, Pencil, RotateCcw, Trash2 } from "lucide-react";
import type { Client, ClientStatus } from "@/lib/clients";
import { brl, digitsOnly, formatPhone, waLink } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ClientStatusBadge({ status }: { status: ClientStatus }) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-1 text-xs font-semibold",
        status === "ativo" ? "bg-emerald-500/15 text-emerald-300" : "bg-red-500/15 text-red-300",
      )}
    >
      {status === "ativo" ? "Ativo" : "Suspenso"}
    </span>
  );
}

interface RealClientsTableProps {
  clients: Client[];
  onView: (c: Client) => void;
  onEdit: (c: Client) => void;
  onToggle: (c: Client) => void;
  onDelete: (c: Client) => void;
}

/** Tabela de clientes com dados reais da tabela `public.clientes`. */
export function RealClientsTable({
  clients,
  onView,
  onEdit,
  onToggle,
  onDelete,
}: RealClientsTableProps) {
  if (clients.length === 0) {
    return <p className="py-8 text-center text-sm text-slate-400">Nenhum cliente encontrado.</p>;
  }

  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead>
          <tr className="border-b border-white/10 text-xs text-slate-400">
            <th className="p-3">Cliente</th>
            <th className="p-3">Site</th>
            <th className="p-3">WhatsApp</th>
            <th className="p-3">Endereço</th>
            <th className="p-3">Mensal</th>
            <th className="p-3">Status</th>
            <th className="p-3 text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          {clients.map((c) => (
            <tr key={c.id} className="border-b border-white/5">
              <td className="p-3 font-semibold text-white">{c.nome}</td>
              <td className="p-3">
                <a
                  href={c.site_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyan-300 hover:underline"
                >
                  {c.site_url.replace(/^https?:\/\//, "")}{" "}
                  <ExternalLink className="inline h-3 w-3" />
                </a>
              </td>
              <td className="p-3">
                <a
                  href={waLink(c.whatsapp)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-300"
                >
                  {formatPhone(c.whatsapp)} <MessageCircle className="inline h-3 w-3" />
                </a>
              </td>
              <td className="p-3 text-slate-400">{c.endereco || "—"}</td>
              <td className="p-3 text-white">{brl(Number(c.valor_mensal), 2)}</td>
              <td className="p-3">
                <ClientStatusBadge status={c.status} />
              </td>
              <td className="p-3">
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onView(c)}
                    className="rounded-lg p-2 hover:bg-white/5"
                    title="Visualizar"
                    aria-label={`Visualizar ${c.nome}`}
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEdit(c)}
                    className="rounded-lg p-2 hover:bg-white/5"
                    title="Editar"
                    aria-label={`Editar ${c.nome}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggle(c)}
                    className="rounded-lg p-2 hover:bg-white/5"
                    title={c.status === "ativo" ? "Suspender" : "Reativar"}
                    aria-label={c.status === "ativo" ? `Suspender ${c.nome}` : `Reativar ${c.nome}`}
                  >
                    {c.status === "ativo" ? (
                      <Ban className="h-4 w-4 text-red-300" />
                    ) : (
                      <RotateCcw className="h-4 w-4 text-emerald-300" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(c)}
                    className="rounded-lg p-2 hover:bg-white/5"
                    title="Excluir"
                    aria-label={`Excluir ${c.nome}`}
                  >
                    <Trash2 className="h-4 w-4 text-red-300" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function waHref(whatsapp: string) {
  return `https://wa.me/55${digitsOnly(whatsapp).replace(/^55/, "")}`;
}
