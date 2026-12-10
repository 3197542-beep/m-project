import { useEffect, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import {
  createClient,
  updateClient,
  type Client,
  type ClientInput,
  type ClientStatus,
} from "@/lib/clients";
import { digitsOnly, waLink } from "@/lib/format";

const emptyForm: ClientInput = {
  nome: "",
  site_url: "",
  whatsapp: "",
  endereco: "",
  valor_mensal: 0,
  status: "ativo",
};

function toForm(client: Client | null): ClientInput {
  if (!client) return emptyForm;
  return {
    nome: client.nome,
    site_url: client.site_url,
    whatsapp: client.whatsapp,
    endereco: client.endereco ?? "",
    valor_mensal: Number(client.valor_mensal),
    status: client.status,
  };
}

function normalizeUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function validUrl(value: string) {
  try {
    new URL(normalizeUrl(value));
    return true;
  } catch {
    return false;
  }
}

function maskWhatsApp(value: string) {
  const d = digitsOnly(value).replace(/^55/, "").slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : "";
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

const input =
  "mt-1.5 w-full rounded-xl border border-white/10 bg-[#060b26]/80 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#0075FF] focus:outline-none disabled:opacity-60";

function Field({
  label,
  value,
  onChange,
  placeholder,
  required,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <label className="text-sm text-slate-300">
      {label}
      <input
        required={required}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={input}
      />
    </label>
  );
}

interface ClientFormProps {
  client: Client | null;
  readOnly?: boolean;
  onSaved: (c: Client) => void;
  onClose: () => void;
}

export function ClientForm({ client, readOnly = false, onSaved, onClose }: ClientFormProps) {
  const [form, setForm] = useState<ClientInput>(() => toForm(client));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // O modal é reutilizado entre clientes sem desmontar: sincroniza o
  // formulário sempre que outro cliente é aberto.
  useEffect(() => {
    setForm(toForm(client));
    setError("");
  }, [client]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (
      !form.nome.trim() ||
      !form.site_url.trim() ||
      !form.whatsapp.trim() ||
      form.valor_mensal < 0
    ) {
      setError("Preencha nome, site, WhatsApp e um valor mensal válido.");
      return;
    }
    if (!validUrl(form.site_url)) {
      setError("Informe uma URL válida.");
      return;
    }
    if (digitsOnly(form.whatsapp).replace(/^55/, "").length !== 11) {
      setError("Informe um WhatsApp brasileiro válido (DDD + 9 dígitos).");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        site_url: normalizeUrl(form.site_url),
        valor_mensal: Number(form.valor_mensal),
      };
      const saved = client ? await updateClient(client.id, payload) : await createClient(payload);
      onSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar o cliente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6">
      <button type="button" className="absolute inset-0" onClick={onClose} aria-label="Fechar" />
      <form
        onSubmit={submit}
        className="vw-glass relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-[#0f1535] p-6 sm:rounded-3xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">
            {readOnly ? client?.nome : client ? "Editar cliente" : "Adicionar cliente"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-5 grid gap-4">
          <Field
            label="Nome do cliente"
            value={form.nome}
            onChange={(v) => setForm({ ...form, nome: v })}
            required
            disabled={readOnly}
          />
          <Field
            label="Site do cliente"
            placeholder="exemplo.com.br"
            value={form.site_url}
            onChange={(v) => setForm({ ...form, site_url: v })}
            required
            disabled={readOnly}
          />
          <Field
            label="WhatsApp"
            placeholder="(00) 00000-0000"
            value={maskWhatsApp(form.whatsapp)}
            onChange={(v) => setForm({ ...form, whatsapp: v })}
            required
            disabled={readOnly}
          />
          <Field
            label="Endereço"
            value={form.endereco ?? ""}
            onChange={(v) => setForm({ ...form, endereco: v })}
            disabled={readOnly}
          />
          <label className="text-sm text-slate-300">
            Valor mensal (R$)
            <input
              required
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={form.valor_mensal || ""}
              disabled={readOnly}
              onChange={(e) => setForm({ ...form, valor_mensal: Number(e.target.value) || 0 })}
              className={input}
              placeholder="0,00"
            />
          </label>
          <label className="text-sm text-slate-300">
            Status do site
            <select
              value={form.status}
              disabled={readOnly}
              onChange={(e) => setForm({ ...form, status: e.target.value as ClientStatus })}
              className={input}
            >
              <option value="ativo">Ativo</option>
              <option value="suspenso">Suspenso</option>
            </select>
          </label>
          {error && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </p>
          )}
          {readOnly ? (
            <div className="flex flex-wrap gap-2">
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
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                disabled={saving}
                className="rounded-xl bg-[#0075FF] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saving ? "Salvando..." : "Salvar cliente"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 px-5 py-2.5 text-sm"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
