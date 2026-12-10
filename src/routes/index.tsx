import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Plus, Search, Pencil, Eye, Ban, RotateCcw, Trash2, ExternalLink, MessageCircle } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import {
  buildMonthlyReports, calculateTotals, createClient, deleteClient, listClients,
  setClientStatus, updateClient, type Client, type ClientInput, type ClientStatus,
} from "@/lib/clients";
import { digitsOnly, formatPhone } from "@/lib/format";

export const Route = createFileRoute("/")({ component: VisionWebDashboard });

const emptyForm: ClientInput = {
  nome: "", site_url: "", whatsapp: "", endereco: "", valor_mensal: 0, status: "ativo",
};

function normalizeUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function validUrl(value: string) {
  try { new URL(normalizeUrl(value)); return true; } catch { return false; }
}

function maskWhatsApp(value: string) {
  const d = digitsOnly(value).replace(/^55/, "").slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : "";
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function moneyInput(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits) / 100 : 0;
}

function moneyDisplay(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="py-16 text-center">
      <p className="text-sm text-slate-300">Nenhum cliente cadastrado ainda.</p>
      <button onClick={onAdd} className="mt-4 rounded-xl bg-[#0075FF] px-4 py-2 text-sm font-semibold text-white">
        Adicionar cliente
      </button>
    </div>
  );
}

function ClientForm({
  client, onSaved, onClose,
}: { client: Client | null; onSaved: (c: Client) => void; onClose: () => void }) {
  const [form, setForm] = useState<ClientInput>(client ? {
    nome: client.nome, site_url: client.site_url, whatsapp: client.whatsapp,
    endereco: client.endereco ?? "", valor_mensal: Number(client.valor_mensal), status: client.status,
  } : emptyForm);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.nome.trim() || !form.site_url.trim() || !form.whatsapp.trim() || form.valor_mensal < 0) {
      setError("Preencha nome, site, WhatsApp e um valor mensal válido.");
      return;
    }
    if (!validUrl(form.site_url)) { setError("Informe uma URL válida."); return; }
    if (digitsOnly(form.whatsapp).replace(/^55/, "").length !== 11) {
      setError("Informe um WhatsApp brasileiro válido.");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, site_url: normalizeUrl(form.site_url), valor_mensal: Number(form.valor_mensal) };
      const saved = client ? await updateClient(client.id, payload) : await createClient(payload);
      onSaved(saved);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível salvar o cliente.");
    } finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6">
      <button className="absolute inset-0" onClick={onClose} aria-label="Fechar" />
      <form onSubmit={submit} className="vw-glass relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-[#0f1535] p-6 sm:rounded-3xl">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold text-white">{client ? "Editar cliente" : "Adicionar cliente"}</h2><button type="button" onClick={onClose}>✕</button></div>
        <div className="mt-5 grid gap-4">
          <Field label="Nome do cliente" value={form.nome} onChange={v => setForm({...form,nome:v})} required />
          <Field label="Site do cliente" placeholder="exemplo.com.br" value={form.site_url} onChange={v => setForm({...form,site_url:v})} required />
          <Field label="WhatsApp" placeholder="(00) 00000-0000" value={maskWhatsApp(form.whatsapp)} onChange={v => setForm({...form,whatsapp:v})} required />
          <Field label="Endereço" value={form.endereco ?? ""} onChange={v => setForm({...form,endereco:v})} />
          <label className="text-sm text-slate-300">Valor mensal (R$)
            <input required min="0" inputMode="numeric" value={form.valor_mensal ? moneyDisplay(form.valor_mensal) : ""} onChange={e=>setForm({...form,valor_mensal:moneyInput(e.target.value)})} className={input} placeholder="R$ 0,00" />
          </label>
          <label className="text-sm text-slate-300">Status do site
            <select value={form.status} onChange={e=>setForm({...form,status:e.target.value as ClientStatus})} className={input}>
              <option value="ativo">Ativo</option><option value="suspenso">Suspenso</option>
            </select>
          </label>
          {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
          <div className="flex gap-2">
            <button disabled={saving} className="rounded-xl bg-[#0075FF] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Salvando..." : "Salvar cliente"}</button>
            <button type="button" onClick={onClose} className="rounded-xl border border-white/10 px-5 py-2.5 text-sm">Cancelar</button>
          </div>
        </div>
      </form>
    </div>
  );
}

const input = "mt-1.5 w-full rounded-xl border border-white/10 bg-[#060b26]/80 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#0075FF] focus:outline-none";

function Field({label,value,onChange,placeholder,required}:{label:string;value:string;onChange:(v:string)=>void;placeholder?:string;required?:boolean}) {
  return <label className="text-sm text-slate-300">{label}<input required={required} value={value} placeholder={placeholder} onChange={e=>onChange(e.target.value)} className={input}/></label>;
}

function VisionWebDashboard() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState<Client | null | "new">(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"todos" | ClientStatus>("todos");

  async function reload() {
    setLoading(true); setError("");
    try { setClients(await listClients()); } catch(e) { setError(e instanceof Error ? e.message : "Erro ao carregar clientes."); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    void reload();
    const channel = "clientes-realtime";
    const sub = (async () => {
      const c = (await import("@/lib/supabase")).supabase.channel(channel)
        .on("postgres_changes", { event: "*", schema: "public", table: "clientes" }, () => void reload())
        .subscribe();
      return c;
    })();
    return () => { void sub.then(c => c.unsubscribe()); };
  }, []);

  const totals = useMemo(() => calculateTotals(clients), [clients]);
  const reports = useMemo(() => buildMonthlyReports(clients), [clients]);
  const filtered = useMemo(() => clients.filter(c => {
    const q = query.toLowerCase().trim();
    const found = !q || c.nome.toLowerCase().includes(q) || c.site_url.toLowerCase().includes(q);
    return found && (status === "todos" || c.status === status);
  }), [clients, query, status]);

  async function saved(c: Client) { setClients(prev => { const exists=prev.some(x=>x.id===c.id); return exists ? prev.map(x=>x.id===c.id?c:x) : [c,...prev]; }); setModal(null); }
  async function toggle(c: Client) {
    try { const updated=await setClientStatus(c.id,c.status==="ativo"?"suspenso":"ativo"); setClients(p=>p.map(x=>x.id===c.id?updated:x)); }
    catch(e){setError(e instanceof Error?e.message:"Não foi possível alterar o status.");}
  }
  async function remove(c: Client) {
    if (!window.confirm("Tem certeza? Essa ação não pode ser desfeita")) return;
    try { await deleteClient(c.id); setClients(p=>p.filter(x=>x.id!==c.id)); }
    catch(e){setError(e instanceof Error?e.message:"Não foi possível excluir.");}
  }

  return <AdminLayout hideDemoBadge>
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-end gap-4">
        <button onClick={()=>setModal("new")} className="inline-flex items-center gap-2 rounded-xl bg-[#0075FF] px-4 py-2.5 text-sm font-semibold text-white"><Plus className="h-4 w-4"/>Adicionar cliente</button>
      </div>

      {error && <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-6">
        <Kpi label="Receita mensal" value={moneyDisplay(totals.receitaMensal)} />
        <Kpi label="Total de clientes" value={String(totals.totalClientes)} />
        <Kpi label="Clientes ativos" value={String(totals.clientesAtivos)} />
        <Kpi label="Clientes suspensos" value={String(totals.clientesSuspensos)} />
        <Kpi label="Ticket médio" value={moneyDisplay(totals.ticketMedio)} />
        <Kpi label="Novos no mês" value={String(totals.novosClientesMes)} />
      </div>

      <div className="vw-glass rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-white">Clientes</h2><p className="text-xs text-slate-400">Dados reais do Supabase</p></div>
          <div className="flex gap-2"><div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar nome ou site" className="rounded-xl border border-white/10 bg-[#060b26] py-2 pl-9 pr-3 text-sm"/></div>
          <select value={status} onChange={e=>setStatus(e.target.value as any)} className="rounded-xl border border-white/10 bg-[#060b26] px-3 py-2 text-sm"><option value="todos">Todos</option><option value="ativo">Ativos</option><option value="suspenso">Suspensos</option></select></div>
        </div>
        {loading ? <div className="py-12 text-center text-sm text-slate-400">Carregando...</div> :
        filtered.length===0 ? <EmptyState onAdd={()=>setModal("new")}/> :
        <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead><tr className="border-b border-white/10 text-xs text-slate-400"><th className="p-3">Cliente</th><th className="p-3">Site</th><th className="p-3">WhatsApp</th><th className="p-3">Endereço</th><th className="p-3">Mensal</th><th className="p-3">Status</th><th className="p-3 text-right">Ações</th></tr></thead>
        <tbody>{filtered.map(c=><tr key={c.id} className="border-b border-white/5"><td className="p-3 font-semibold text-white">{c.nome}</td><td className="p-3"><a href={c.site_url} target="_blank" rel="noreferrer" className="text-cyan-300 hover:underline">{c.site_url.replace(/^https?:\/\//,"")} <ExternalLink className="inline h-3 w-3"/></a></td><td className="p-3"><a href={`https://wa.me/55${digitsOnly(c.whatsapp).replace(/^55/,"")}`} target="_blank" rel="noreferrer" className="text-emerald-300">{formatPhone(c.whatsapp)} <MessageCircle className="inline h-3 w-3"/></a></td><td className="p-3 text-slate-400">{c.endereco || "—"}</td><td className="p-3 text-white">{moneyDisplay(Number(c.valor_mensal))}</td><td className="p-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${c.status==="ativo"?"bg-emerald-500/15 text-emerald-300":"bg-red-500/15 text-red-300"}`}>{c.status==="ativo"?"Ativo":"Suspenso"}</span></td><td className="p-3"><div className="flex justify-end gap-1"><button onClick={()=>setModal(c)} className="rounded-lg p-2 hover:bg-white/5" title="Editar"><Pencil className="h-4 w-4"/></button><button onClick={()=>void toggle(c)} className="rounded-lg p-2 hover:bg-white/5" title={c.status==="ativo"?"Suspender":"Reativar"}>{c.status==="ativo"?<Ban className="h-4 w-4 text-red-300"/>:<RotateCcw className="h-4 w-4 text-emerald-300"/>}</button><button onClick={()=>void remove(c)} className="rounded-lg p-2 hover:bg-white/5" title="Excluir"><Trash2 className="h-4 w-4 text-red-300"/></button><button onClick={()=>setModal(c)} className="rounded-lg p-2 hover:bg-white/5" title="Visualizar"><Eye className="h-4 w-4 text-cyan-300"/></button></div></td></tr>)}</tbody></table></div>}
      </div>

      <div className="vw-glass rounded-2xl p-5 sm:p-6">
        <h2 className="font-bold text-white">Relatório mensal</h2>
        {clients.length===0 ? <p className="py-10 text-center text-sm text-slate-400">Nenhum cliente cadastrado ainda. Clique em Adicionar cliente para começar.</p> :
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <div className="h-72"><ResponsiveContainer width="100%" height="100%"><AreaChart data={reports}><CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false}/><XAxis dataKey="mes" tick={{fill:"#94a3b8",fontSize:11}}/><YAxis allowDecimals={false} tick={{fill:"#94a3b8",fontSize:11}}/><Tooltip/><Area type="monotone" dataKey="totalClientes" stroke="#00C2FF" fill="#00C2FF" fillOpacity={.12}/></AreaChart></ResponsiveContainer></div>
          <div className="h-72"><ResponsiveContainer width="100%" height="100%"><AreaChart data={reports}><CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false}/><XAxis dataKey="mes" tick={{fill:"#94a3b8",fontSize:11}}/><YAxis tick={{fill:"#94a3b8",fontSize:11}}/><Tooltip formatter={(v)=>moneyDisplay(Number(v))}/><Area type="monotone" dataKey="receitaMes" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={.12}/></AreaChart></ResponsiveContainer></div>
          <div className="overflow-x-auto lg:col-span-2"><table className="w-full text-sm"><thead><tr className="border-b border-white/10 text-left text-xs text-slate-400"><th className="p-3">Mês</th><th className="p-3">Novos clientes</th><th className="p-3">Total</th><th className="p-3">Receita</th></tr></thead><tbody>{reports.map(r=><tr key={r.key} className="border-b border-white/5"><td className="p-3 text-white">{r.mes}</td><td className="p-3">{r.novosClientes}</td><td className="p-3">{r.totalClientes}</td><td className="p-3">{moneyDisplay(r.receitaMes)}</td></tr>)}</tbody></table></div>
        </div>}
      </div>

      {modal && <ClientForm client={modal==="new"?null:modal} onSaved={saved} onClose={()=>setModal(null)}/>}
    </div>
  </AdminLayout>;
}

function Kpi({label,value}:{label:string;value:string}) {
  return <div className="vw-glass rounded-2xl p-4"><p className="text-xs text-slate-400">{label}</p><p className="mt-2 text-xl font-bold text-white sm:text-2xl">{value}</p></div>;
}
