import { createFileRoute } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import { PlaceholderPage } from "@/components/admin/PlaceholderPage";

export const Route = createFileRoute("/assinaturas")({
  component: AssinaturasPage,
});

function AssinaturasPage() {
  return (
    <PlaceholderPage
      title="Assinaturas"
      description="Aqui vão ficar os planos da Vision Web (Essencial, Business e Pro), quem assina cada um e quando cada assinatura renova ou cancela."
      icon={RefreshCw}
    />
  );
}
