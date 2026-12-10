import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export const Route = createFileRoute("/configuracoes")({
  component: ConfiguracoesPage,
});

function ConfiguracoesPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      setEmail(data.user?.email ?? "");
      setUserId(data.user?.id ?? "");
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    void navigate({ to: "/login" });
  }

  const supabaseUrl = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
  let supabaseHost = "";
  try {
    supabaseHost = supabaseUrl ? new URL(supabaseUrl).host : "";
  } catch {
    supabaseHost = "";
  }

  return (
    <AdminLayout>
      <div>
        <h1 className="text-2xl font-bold text-white">Configurações</h1>
        <p className="mt-0.5 text-sm text-slate-400">
          Conta, banco de dados e informações do painel.
        </p>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <section className="vw-glass rounded-2xl p-5 sm:p-6">
          <h2 className="font-bold text-white">Conta do administrador</h2>
          {loading ? (
            <p className="mt-3 text-sm text-slate-400">Carregando...</p>
          ) : (
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-slate-400">E-mail</dt>
                <dd className="mt-0.5 font-semibold text-white">{email || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">ID do usuário</dt>
                <dd className="mt-0.5 font-mono text-xs break-all text-slate-300">
                  {userId || "—"}
                </dd>
              </div>
            </dl>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-300 transition-colors hover:bg-red-500/20"
          >
            <LogOut className="h-4 w-4" />
            Sair do painel
          </button>
        </section>

        <section className="vw-glass rounded-2xl p-5 sm:p-6">
          <h2 className="font-bold text-white">Banco de dados</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs text-slate-400">Supabase</dt>
              <dd className="mt-0.5 font-semibold text-white">
                {isSupabaseConfigured ? `Conectado (${supabaseHost})` : "Não configurado"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Tabela de clientes</dt>
              <dd className="mt-0.5 font-mono text-xs text-slate-300">public.clientes</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Segurança</dt>
              <dd className="mt-0.5 text-slate-300">
                RLS ativado: cada administrador só vê e edita os próprios clientes (user_id =
                auth.uid()).
              </dd>
            </div>
          </dl>
          {!isSupabaseConfigured && (
            <p className="mt-4 rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-sm text-amber-300">
              Configure <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> no
              arquivo <code>.env</code> (veja <code>.env.example</code>) e reinicie o servidor.
            </p>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
