import { createFileRoute } from "@tanstack/react-router";
import { Wallet } from "lucide-react";
import { PlaceholderPage } from "@/components/admin/PlaceholderPage";

export const Route = createFileRoute("/financeiro")({
  component: FinanceiroPage,
});

function FinanceiroPage() {
  return (
    <PlaceholderPage
      title="Financeiro"
      description="O financeiro vai mostrar os pagamentos recebidos, os vencimentos e o faturamento real. Hoje ainda não há controle de pagamentos — por isso nenhum valor financeiro é exibido como real no painel."
      icon={Wallet}
    />
  );
}
