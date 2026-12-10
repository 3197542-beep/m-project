import { createFileRoute } from "@tanstack/react-router";
import { Globe } from "lucide-react";
import { PlaceholderPage } from "@/components/admin/PlaceholderPage";

export const Route = createFileRoute("/sites")({
  component: SitesPage,
});

function SitesPage() {
  return (
    <PlaceholderPage
      title="Sites"
      description="Aqui vão aparecer todos os sites gerados pela Vision Web, com o link público, o status e o acesso rápido ao painel de cada cliente."
      icon={Globe}
    />
  );
}
