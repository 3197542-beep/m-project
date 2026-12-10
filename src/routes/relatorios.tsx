import { createFileRoute } from "@tanstack/react-router";
import { BarChart3 } from "lucide-react";
import { PlaceholderPage } from "@/components/admin/PlaceholderPage";

export const Route = createFileRoute("/relatorios")({
  component: RelatoriosPage,
});

function RelatoriosPage() {
  return (
    <PlaceholderPage
      title="Relatórios"
      description="Os relatórios vão reunir os números do negócio por período: novos clientes, cancelamentos, retenção e faturamento."
      icon={BarChart3}
    />
  );
}
