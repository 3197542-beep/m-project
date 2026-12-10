import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setChecking(false);
      if (data.session) void navigate({ to: "/" });
    });
    return () => {
      mounted = false;
    };
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Informe e-mail e senha.");
      return;
    }
    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (signInError) {
      setError("E-mail ou senha inválidos. Tente novamente.");
      return;
    }
    void navigate({ to: "/" });
  }

  return (
    <div className="vw-bg flex min-h-screen items-center justify-center px-4 py-8">
      <div className="vw-glass w-full max-w-md rounded-3xl p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0075FF] to-[#00C2FF] text-2xl font-black text-white shadow-lg shadow-[#0075FF]/40">
            W
          </div>
          <div className="leading-tight">
            <p className="text-lg font-bold text-white">Vision Web</p>
            <p className="text-xs text-slate-400">Sua ideia, nossa tecnologia</p>
          </div>
        </div>

        <h1 className="mt-8 text-2xl font-bold text-white">Entrar no painel</h1>
        <p className="mt-1 text-sm text-slate-400">
          Use o e-mail e a senha da sua conta de administrador.
        </p>

        {!isSupabaseConfigured && (
          <p className="mt-4 rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-sm text-amber-300">
            Supabase não configurado neste ambiente. Copie <code>.env.example</code> para{" "}
            <code>.env</code> e preencha <code>VITE_SUPABASE_URL</code> e{" "}
            <code>VITE_SUPABASE_ANON_KEY</code>.
          </p>
        )}

        {checking ? (
          <p className="py-10 text-center text-sm text-slate-400">Carregando...</p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block text-sm text-slate-300">
              E-mail
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060b26]/80 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#0075FF] focus:outline-none"
              />
            </label>
            <label className="block text-sm text-slate-300">
              Senha
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sua senha"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#060b26]/80 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#0075FF] focus:outline-none"
              />
            </label>
            {error && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#0075FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0063d8] disabled:opacity-50"
            >
              {loading ? "Entrando..." : "Entrar"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
