import { createFileRoute } from "@tanstack/react-router";
import { Headphones } from "lucide-react";
import { PlaceholderPage } from "@/components/admin/PlaceholderPage";

export const Route = createFileRoute("/suporte")({
  component: SuportePage,
});

function SuportePage() {
  return (
    <PlaceholderPage
      title="Suporte"
      description="O suporte vai reunir os pedidos de ajuda dos clientes, com o histórico de cada conversa e o status do atendimento."
      icon={Headphones}
    />
  );
}
