/** Formatação em pt-BR usada em todo o painel. */

export function brl(value: number, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits,
  }).format(value);
}

/** Valor curto para eixos de gráfico: 18450 -> "R$ 18k". */
export function brlAxis(value: number): string {
  if (value >= 1000) return `R$ ${Math.round(value / 1000)}k`;
  return `R$ ${value}`;
}

export function digitsOnly(phone: string): string {
  return phone.replace(/\D/g, "");
}

/** Link direto para abrir a conversa no WhatsApp. */
export function waLink(phone: string): string {
  return `https://wa.me/${digitsOnly(phone)}`;
}

/** ISO (aaaa-mm-dd ou timestamp completo) -> dd/mm/aaaa. Retorna "—" quando vazio/inválido. */
export function formatDate(iso: string): string {
  if (!iso) return "—";
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [y, m, d] = iso.split("-");
    if (!y || !m || !d) return "—";
    return `${d}/${m}/${y}`;
  }
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("pt-BR");
}

/** Iniciais para o avatar: "Barbearia Castro" -> "BC". */
export function initials(name: string): string {
  const parts = name.split(" ").filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const second = parts[1]?.[0] ?? "";
  return (first + second).toUpperCase() || "?";
}

/** (31) 9808-4519 a partir de dígitos. Devolve o original se não der para formatar. */
export function formatPhone(phone: string): string {
  const d = digitsOnly(phone);
  const local = d.startsWith("55") ? d.slice(2) : d;
  if (local.length === 11) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  }
  if (local.length === 10) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  }
  return phone;
}
