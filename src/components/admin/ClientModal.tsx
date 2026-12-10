import { useEffect, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import type { AdminClient, ClientStatus, PlanName } from "@/lib/demo";
import { waLink } from "@/lib/format";

export type ClientModalMode = "view" | "edit" | "create";

interface ClientModalProps {
  open: boolean;
  mode: ClientModalMode;
  client: AdminClient | null;
  onClose: () => void;
  onSave: (client: AdminClient) => void;
}

const SEGMENTS = ["Beleza", "Saúde", "Estética", "Restaurante", "Geral"];
const PLANS: PlanName[] = ["Pro", "Business", "Essencial"];
const STATUSES: ClientStatus[] = ["Ativo", "Pendente", "Suspenso"];

function emptyClient(): AdminClient {
  return {
    id: `novo-${Date.now()}`,
    name: "",
    segment: "Beleza",
    status: "Pendente",
    plan: "Essencial",
    monthlyValue: 0,
    renewal: "",
    whatsapp: "",
    city: "",
    slug: "",
  };
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#060b26]/80 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#0075FF] focus:outline-none disabled:opacity-60";

export function ClientModal({ open, mode, client, onClose, onSave }: ClientModalProps) {
  const [form, setForm] = useState<AdminClient>(emptyClient());
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setForm(client ?? emptyClient());
      setError("");
    }
  }, [open, client]);

  if (!open) return null;

  const readOnly = mode === "view";
  const title = mode === "create" ? "Novo cliente" : mode === "edit" ? "Editar cliente" : client?.name ?? "Cliente";

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Informe o nome do cliente.");
      return;
    }
    const slug = form.slug || slugify(form.name);
    onSave({ ...form, name: form.name.trim(), slug });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6">
      <button type="button" aria-label="Fechar" className="absolute inset-0" onClick={onClose} />
      <div className="vw-glass relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[#0f1535] p-6 sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <div>
            <label htmlFor="cli-name" className="mb-1.5 block text-sm font-medium text-slate-300">
              Nome do cliente / negócio
            </label>
            <input
              id="cli-name"
              value={form.name}
              disabled={readOnly}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ex: Barbearia Castro"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cli-segment" className="mb-1.5 block text-sm font-medium text-slate-300">
                Segmento
              </label>
              <select
                id="cli-segment"
                value={form.segment}
                disabled={readOnly}
                onChange={(e) => setForm({ ...form, segment: e.target.value })}
                className={inputClass}
              >
                {SEGMENTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cli-plan" className="mb-1.5 block text-sm font-medium text-slate-300">
                Plano
              </label>
              <select
                id="cli-plan"
                value={form.plan}
                disabled={readOnly}
                onChange={(e) => setForm({ ...form, plan: e.target.value as PlanName })}
                className={inputClass}
              >
                {PLANS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cli-whatsapp" className="mb-1.5 block text-sm font-medium text-slate-300">
                WhatsApp
              </label>
              <input
                id="cli-whatsapp"
                value={form.whatsapp}
                disabled={readOnly}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                placeholder="5531999999999"
                inputMode="tel"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="cli-city" className="mb-1.5 block text-sm font-medium text-slate-300">
                Cidade
              </label>
              <input
                id="cli-city"
                value={form.city}
                disabled={readOnly}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Jequeri"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cli-value" className="mb-1.5 block text-sm font-medium text-slate-300">
                Valor mensal (R$)
              </label>
              <input
                id="cli-value"
                type="number"
                min={0}
                step="0.01"
                value={form.monthlyValue || ""}
                disabled={readOnly}
                onChange={(e) => setForm({ ...form, monthlyValue: Number(e.target.value) || 0 })}
                placeholder="0"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="cli-renewal" className="mb-1.5 block text-sm font-medium text-slate-300">
                Vencimento
              </label>
              <input
                id="cli-renewal"
                type="date"
                value={form.renewal}
                disabled={readOnly}
                onChange={(e) => setForm({ ...form, renewal: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="cli-status" className="mb-1.5 block text-sm font-medium text-slate-300">
              Status do site/conta
            </label>
            <select
              id="cli-status"
              value={form.status}
              disabled={readOnly}
              onChange={(e) => setForm({ ...form, status: e.target.value as ClientStatus })}
              className={inputClass}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500">
              "Suspenso" desativa o site do cliente até ele ser reativado.
            </p>
          </div>

          {error && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            {readOnly ? (
              <>
                {form.whatsapp && (
                  <a
                    href={waLink(form.whatsapp)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#01B574] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#00a065]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Abrir no WhatsApp
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/5"
                >
                  Fechar
                </button>
              </>
            ) : (
              <>
                <button
                  type="submit"
                  className="rounded-xl bg-[#0075FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0063d8]"
                >
                  {mode === "create" ? "Adicionar cliente" : "Salvar alterações"}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/5"
                >
                  Cancelar
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
