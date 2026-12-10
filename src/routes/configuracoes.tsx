import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "lucide-react";
import { PlaceholderPage } from "@/components/admin/PlaceholderPage";

export const Route = createFileRoute("/configuracoes")({
  component: ConfiguracoesPage,
});

function ConfiguracoesPage() {
  return (
    <PlaceholderPage
      title="Configurações"
      description="Nas configurações vão ficar os dados da Vision Web, as chaves do Supabase, o modo demonstração e as preferências do painel."
      icon={Settings}
    />
  );
}
