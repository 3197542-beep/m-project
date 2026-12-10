import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Bell,
  ChevronDown,
  FlaskConical,
  Globe,
  Headphones,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Rocket,
  Search,
  Settings,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { DEMO_MODE } from "@/lib/demo";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

const NAV: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/clientes", label: "Clientes", icon: Users },
  { to: "/sites", label: "Sites", icon: Globe },
  { to: "/financeiro", label: "Financeiro", icon: Wallet },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
  { to: "/assinaturas", label: "Assinaturas", icon: RefreshCw },
  { to: "/suporte", label: "Suporte", icon: Headphones },
  { to: "/configuracoes", label: "Configurações", icon: Settings },
];

function Logo() {
  return (
    <div className="flex items-center gap-3 px-2">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0075FF] to-[#00C2FF] text-2xl font-black text-white shadow-lg shadow-[#0075FF]/40">
        W
      </div>
      <div className="leading-tight">
        <p className="text-lg font-bold text-white">Vision Web</p>
        <p className="text-[11px] text-slate-400">Sua ideia, nossa tecnologia</p>
      </div>
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  async function handleSignOut() {
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pt-6 pb-4">
        <Logo />
      </div>

      <nav className="vw-scroll flex-1 space-y-1 overflow-y-auto px-3">
        {NAV.map((item) => {
          const active = pathname === item.to;
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[#0075FF] text-white shadow-lg shadow-[#0075FF]/30"
                  : "text-slate-300 hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-5 w-5" />
          Sair
        </button>
      </nav>

      <div className="p-4">
        <div className="vw-glass rounded-2xl p-4 text-center">
          <Rocket className="mx-auto h-8 w-8 text-[#00C2FF]" />
          <p className="mt-2 text-sm font-bold text-white">Cresça ainda mais!</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Indique novos clientes e ganhe comissões.
          </p>
          <button
            type="button"
            className="mt-3 w-full rounded-xl bg-[#0075FF] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0063d8]"
          >
            Indicar agora →
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminLayout({ children, hideDemoBadge }: { children: ReactNode; hideDemoBadge?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    void navigate({ to: "/clientes", search: { busca: search.trim() } });
  }

  return (
    <div className="vw-bg min-h-screen text-slate-100">
      {/* Sidebar fixa no desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/5 bg-[#05081d]/90 lg:block">
        <SidebarContent />
      </aside>

      {/* Sidebar móvel */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            className="absolute inset-0 bg-black/60"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-[#05081d] shadow-2xl">
            <button
              type="button"
              aria-label="Fechar menu"
              className="absolute top-4 right-4 rounded-lg p-1 text-slate-400 hover:text-white"
              onClick={() => setMenuOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setMenuOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-white/5 bg-[#060b26]/85 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <button
              type="button"
              aria-label="Abrir menu"
              className="rounded-lg p-2 text-slate-300 hover:bg-white/5 hover:text-white lg:hidden"
              onClick={() => setMenuOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </button>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xl font-bold text-white sm:text-2xl">
                Olá, Lucas!
              </h1>
              <p className="hidden text-sm text-slate-400 sm:block">
                Aqui está o resumo do seu negócio hoje.
              </p>
            </div>

            {DEMO_MODE && !hideDemoBadge && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
                <FlaskConical className="h-3.5 w-3.5" />
                Dados de demonstração
              </span>
            )}

            <form onSubmit={handleSearch} className="relative hidden md:block">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar cliente..."
                className="w-56 rounded-xl border border-white/10 bg-[#0f1535]/80 py-2 pr-3 pl-9 text-sm text-white placeholder:text-slate-500 focus:border-[#0075FF] focus:outline-none"
              />
            </form>

            <button
              type="button"
              aria-label="Notificações"
              className="relative rounded-xl border border-white/10 bg-[#0f1535]/80 p-2.5 text-slate-300 transition-colors hover:text-white"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                3
              </span>
            </button>

            <button
              type="button"
              className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#0f1535]/80 py-1.5 pr-2.5 pl-1.5 transition-colors hover:bg-[#0f1535]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#0075FF] to-[#8B5CF6] text-sm font-bold text-white">
                L
              </span>
              <span className="hidden text-left leading-tight sm:block">
                <span className="block text-sm font-semibold text-white">Lucas</span>
                <span className="block text-xs text-slate-400">Administrador</span>
              </span>
              <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
