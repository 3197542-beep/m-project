import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink, MessageCircle } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ClientStatusBadge } from "@/components/admin/RealClientsTable";
import { listClients, type Client } from "@/lib/clients";
import { formatPhone, waLink } from "@/lib/format";

export const Route = createFileRoute("/sites")({
  component: SitesPage,
});

function SitesPage() {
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
          setError(e instanceof Error ? e.message : "Não foi possível carregar os sites.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AdminLayout>
      <div>
        <h1 className="text-2xl font-bold text-white">Sites</h1>
        <p className="mt-0.5 text-sm text-slate-400">
          {clients.length} {clients.length === 1 ? "site publicado" : "sites publicados"}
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
            Nenhum site cadastrado ainda. Adicione um cliente no Dashboard para começar.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs text-slate-400">
                  <th className="p-3">Cliente</th>
                  <th className="p-3">Site</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">WhatsApp</th>
                  <th className="p-3 text-right">Ação</th>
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
                        {c.site_url.replace(/^https?:\/\//, "")}
                      </a>
                    </td>
                    <td className="p-3">
                      <ClientStatusBadge status={c.status} />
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
                    <td className="p-3 text-right">
                      <a
                        href={c.site_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0075FF]/15 px-2.5 py-1.5 text-xs font-semibold text-[#00C2FF] hover:bg-[#0075FF]/30"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Abrir site
                      </a>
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
