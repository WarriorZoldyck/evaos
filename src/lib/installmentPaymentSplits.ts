import { addDays } from "date-fns";
import { addBusinessDays } from "@/lib/utils";

export interface InstallmentSplitPart {
  method: string;
  /** "bank:<id>" | "wallet:<id>" | "card:<id>" | "terminal:<id>" | "" */
  account: string;
  amount: number;
  status?: "Pendente" | "Pago";
}

export const AVAILABLE_PAYMENT_MODALITIES = [
  { id: "PIX", label: "PIX", icon: "⚡" },
  { id: "Cartão de Crédito", label: "Cartão de Crédito", icon: "💳" },
  { id: "Boleto", label: "Boleto", icon: "📄" },
  { id: "Dinheiro", label: "Dinheiro", icon: "💵" },
  { id: "Cartão de Débito", label: "Cartão de Débito", icon: "💳" },
  { id: "Transferência", label: "Transferência", icon: "🏦" },
  { id: "Cheque", label: "Cheque", icon: "📝" },
  { id: "Outro", label: "Outro", icon: "➕" },
] as const;

export const FLEXIBLE_PAYMENT_METHODS = [
  "PIX",
  "Dinheiro",
  "Cartão de Crédito",
  "Cartão de Débito",
  "Boleto",
  "Transferência",
  "Cheque",
  "Depósito",
  "Débito Automático",
  "Outro",
] as const;

const toCents = (v: number) => Math.round((Number(v) || 0) * 100);

export function installmentSplitsRemaining(
  installmentAmount: number,
  parts: InstallmentSplitPart[],
): number {
  const used = parts.reduce((sum, p) => sum + toCents(p.amount), 0);
  return (toCents(installmentAmount) - used) / 100;
}

export function validateInstallmentSplits(
  installmentAmount: number,
  parts: InstallmentSplitPart[],
  transactionType: "receita" | "despesa" = "receita",
): string | null {
  if (!parts.length) return "Adicione ao menos uma forma de pagamento.";
  for (const p of parts) {
    if (!p.method) return "Selecione a forma de pagamento de cada parte.";
    if (toCents(p.amount) <= 0) return "Cada parte precisa ter valor maior que zero.";
    const acc = parseFlexibleAccount(p.account || "");
    const isCard = p.method === "Cartão de Crédito" || p.method === "Cartão de Débito";
    if (transactionType === "receita" && isCard) {
      if (!acc.card_terminal_id) return "Escolha a maquininha do cartão.";
      continue;
    }
    if (transactionType === "despesa" && acc.card_terminal_id) return "Selecione o cartão ou a conta utilizada na despesa.";
    if (transactionType === "despesa" && p.method === "Cartão de Crédito") {
      if (!acc.credit_card_id) return "Selecione o cartão de crédito da despesa.";
      continue;
    }
    if (transactionType === "despesa" && p.method === "Cartão de Débito" && !acc.bank_account_id) return "Selecione a conta bancária da despesa.";
    if (p.method === "Dinheiro" && !acc.wallet_id) return "Selecione a carteira da parte em Dinheiro.";
    if (!acc.bank_account_id && !acc.wallet_id && !acc.credit_card_id) return `Selecione a conta da parte em ${p.method}.`;
  }
  const rem = installmentSplitsRemaining(installmentAmount, parts);
  if (rem !== 0) {
    return `A soma das formas (${((toCents(installmentAmount) - toCents(rem)) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}) difere do valor da parcela.`;
  }
  return null;
}

export function parseFlexibleAccount(account: string): {
  bank_account_id: string | null;
  wallet_id: string | null;
  credit_card_id: string | null;
  card_terminal_id?: string | null;
} {
  if (account.startsWith("terminal:")) {
    return { bank_account_id: null, wallet_id: null, credit_card_id: null, card_terminal_id: account.slice(9) };
  }
  if (account.startsWith("bank:")) {
    return { bank_account_id: account.slice(5), wallet_id: null, credit_card_id: null };
  }
  if (account.startsWith("wallet:")) {
    return { bank_account_id: null, wallet_id: account.slice(7), credit_card_id: null };
  }
  if (account.startsWith("card:")) {
    return { bank_account_id: null, wallet_id: null, credit_card_id: account.slice(5) };
  }
  return { bank_account_id: null, wallet_id: null, credit_card_id: null };
}


export interface TerminalRateSource {
  debit_rate: number | null;
  credit_rate: number | null;
  settlement_days_debit: number | null;
  settlement_days_credit: number | null;
  rates_info: string | null;
}

/** Taxa MDR aplicável à parte do cartão, conforme nº de parcelas no cartão. */
export function terminalRateFor(terminal: TerminalRateSource, method: string, cardCount: number): { rate: number; settlementDays: number } {
  if (method === "Cartão de Débito") {
    return { rate: terminal.debit_rate ?? 0, settlementDays: terminal.settlement_days_debit ?? 1 };
  }
  let rate = terminal.credit_rate ?? 0;
  if (cardCount >= 2 && terminal.rates_info) {
    try {
      const arr = JSON.parse(terminal.rates_info);
      const m = Array.isArray(arr) ? arr.find((r: { installments: number }) => r.installments === cardCount) : null;
      if (m) rate = m.rate;
    } catch { /* ignore */ }
  }
  return { rate, settlementDays: terminal.settlement_days_credit ?? 2 };
}

/**
 * Recebível de uma parcela do cartão via maquininha.
 * indexInCard é 0-based dentro da parte do cartão.
 * Sem antecipação (D+30 ou mais): cada parcela cai N meses após a venda.
 * Com antecipação (< 30 dias): todas caem em venda + D dias.
 */
export function terminalReceivable(params: {
  terminal: TerminalRateSource;
  method: string;
  gross: number;
  cardCount: number;
  indexInCard: number;
  saleDate: Date;
}): { rate: number; fee: number; net: number; paymentDate: Date } {
  const { rate, settlementDays } = terminalRateFor(params.terminal, params.method, params.cardCount);
  const fee = Math.round(params.gross * (rate / 100) * 100) / 100;
  const net = Math.round((params.gross - fee) * 100) / 100;
  const d = new Date(params.saleDate);
  if (params.method === "Cartão de Crédito" && params.cardCount >= 2 && settlementDays >= 30) {
    d.setMonth(d.getMonth() + params.indexInCard + 1);
  } else {
    d.setDate(d.getDate() + settlementDays);
  }
  return { rate, fee, net, paymentDate: d };
}

export interface TerminalBatchResult {
  isLumpSum: boolean;
  rate: number;
  settlementDays: number;
  totalGross: number;
  totalFee: number;
  totalNet: number;
  paymentDate: Date;
  items: { gross: number; fee: number; net: number; paymentDate: Date }[];
}

/**
 * Consolida recebíveis de cartão via maquininha em parcelamentos combinados:
 * - Com antecipação (settlementDays < 30), débito ou 1x: gera 1 único recebível líquido em D+settlementDays.
 * - Sem antecipação (settlementDays >= 30 e 2+ parcelas): gera 1 recebível líquido por mês (D + 1 mês, 2 meses...).
 */
export function computeTerminalBatchReceivables(params: {
  terminal: TerminalRateSource;
  method: string;
  grossParts: number[];
  saleDate: Date;
}): TerminalBatchResult {
  const cardCount = Math.max(1, params.grossParts.length);
  const { rate, settlementDays } = terminalRateFor(params.terminal, params.method, cardCount);
  const isDebit = params.method === "Cartão de Débito";
  const isLumpSum = isDebit || cardCount === 1 || (params.method === "Cartão de Crédito" && settlementDays < 30);
  const totalGross = Math.round(params.grossParts.reduce((s, g) => s + g, 0) * 100) / 100;

  if (isLumpSum) {
    const totalFee = Math.round(totalGross * (rate / 100) * 100) / 100;
    const totalNet = Math.round((totalGross - totalFee) * 100) / 100;
    const paymentDate = isDebit
      ? addBusinessDays(params.saleDate, settlementDays)
      : addDays(params.saleDate, settlementDays);
    return {
      isLumpSum: true,
      rate,
      settlementDays,
      totalGross,
      totalFee,
      totalNet,
      paymentDate,
      items: [],
    };
  }

  const items = params.grossParts.map((gross, i) => {
    const fee = Math.round(gross * (rate / 100) * 100) / 100;
    const net = Math.round((gross - fee) * 100) / 100;
    const d = new Date(params.saleDate);
    d.setMonth(d.getMonth() + i + 1);
    return { gross, fee, net, paymentDate: d };
  });
  const totalFee = Math.round(items.reduce((s, x) => s + x.fee, 0) * 100) / 100;
  const totalNet = Math.round(items.reduce((s, x) => s + x.net, 0) * 100) / 100;

  return {
    isLumpSum: false,
    rate,
    settlementDays,
    totalGross,
    totalFee,
    totalNet,
    paymentDate: items[0]?.paymentDate ?? params.saleDate,
    items,
  };
}

/**
 * Status padrão de uma parcela:
 * - Só pode nascer como "Pago" se a data da parcela for a data de HOJE (todayISO)
 *   e for a 1ª parcela herdando mainStatus === "Pago".
 * - Qualquer parcela cuja data não seja a de hoje nasce como "Pendente".
 */
export function resolveDefaultInstallmentStatus(params: {
  instNumber: number;
  installmentDateISO: string;
  todayISO: string;
  mainStatus?: "Pendente" | "Pago";
  customStatus?: "Pendente" | "Pago";
}): "Pendente" | "Pago" {
  if (params.customStatus) return params.customStatus;
  if (params.installmentDateISO !== params.todayISO) return "Pendente";
  return params.instNumber === 1 ? (params.mainStatus || "Pendente") : "Pendente";
}

/**
 * Redistribui automaticamente o saldo restante entre as modalidades selecionadas
 * quando o usuário edita o valor de uma modalidade (ou remove uma modalidade).
 *
 * `manuallyEdited` guarda a ordem cronológica (mais antiga -> mais recente) das
 * modalidades cujo valor foi digitado manualmente, preservando o que o usuário
 * acabou de definir e jogando o restante nas modalidades ainda não editadas
 * (ou na menos recentemente editada quando todas já foram tocadas).
 */
export function redistributeModalityAmounts(params: {
  totalAmount: number;
  selectedModalities: string[];
  currentAmounts: Record<string, number>;
  editedMethod?: string;
  newAmount?: number;
  manuallyEdited?: string[];
}): Record<string, number> {
  const {
    totalAmount,
    selectedModalities,
    currentAmounts,
    editedMethod,
    newAmount,
    manuallyEdited = [],
  } = params;

  const out: Record<string, number> = {};
  for (const m of selectedModalities) {
    out[m] = Math.max(0, Math.round((currentAmounts[m] || 0) * 100) / 100);
  }
  if (selectedModalities.length <= 1) {
    if (selectedModalities.length === 1) {
      out[selectedModalities[0]] = Math.max(0, Math.round(totalAmount * 100) / 100);
    }
    return out;
  }

  const totalCents = Math.max(0, toCents(totalAmount));

  if (editedMethod && selectedModalities.includes(editedMethod)) {
    const editedCents = Math.max(0, toCents(newAmount ?? 0));
    out[editedMethod] = editedCents / 100;

    const others = selectedModalities.filter((m) => m !== editedMethod);
    const remainingCents = Math.max(0, totalCents - editedCents);

    if (remainingCents === 0) {
      for (const m of others) out[m] = 0;
      return out;
    }

    if (others.length === 1) {
      out[others[0]] = remainingCents / 100;
      return out;
    }

    const editedSet = new Set(manuallyEdited.filter((m) => m !== editedMethod));
    const fixed = others.filter((m) => editedSet.has(m));
    const unfixed = others.filter((m) => !editedSet.has(m));
    const fixedCents = fixed.reduce((s, m) => s + toCents(out[m]), 0);

    if (unfixed.length > 0 && fixedCents <= remainingCents) {
      const freeCents = remainingCents - fixedCents;
      const eachCents = Math.floor(freeCents / unfixed.length);
      unfixed.forEach((m, idx) => {
        const cents = idx === unfixed.length - 1 ? freeCents - eachCents * (unfixed.length - 1) : eachCents;
        out[m] = cents / 100;
      });
      return out;
    }

    // Todas já foram editadas (ou as fixas excedem o restante):
    // preserva primeiro as editadas mais recentemente e ajusta a menos recente.
    const priorityOrder = [...others].sort((a, b) => {
      const ia = manuallyEdited.lastIndexOf(a);
      const ib = manuallyEdited.lastIndexOf(b);
      return ib - ia; // mais recente primeiro; última absorve a diferença
    });

    let budget = remainingCents;
    priorityOrder.forEach((m, idx) => {
      if (idx === priorityOrder.length - 1) {
        out[m] = budget / 100;
      } else {
        const keep = Math.min(toCents(out[m]), budget);
        out[m] = keep / 100;
        budget -= keep;
      }
    });
    return out;
  }

  // Sem editedMethod explícito (ex.: remoção de modalidade ou alteração do total bruto):
  const editedSet = new Set(manuallyEdited.filter((m) => selectedModalities.includes(m)));
  const fixed = selectedModalities.filter((m) => editedSet.has(m));
  const unfixed = selectedModalities.filter((m) => !editedSet.has(m));
  const fixedCents = fixed.reduce((s, m) => s + toCents(out[m]), 0);

  if (unfixed.length > 0 && fixedCents <= totalCents) {
    const freeCents = totalCents - fixedCents;
    const eachCents = Math.floor(freeCents / unfixed.length);
    unfixed.forEach((m, idx) => {
      const cents = idx === unfixed.length - 1 ? freeCents - eachCents * (unfixed.length - 1) : eachCents;
      out[m] = cents / 100;
    });
    return out;
  }

  const priorityOrder = [...selectedModalities].sort((a, b) => {
    const ia = manuallyEdited.lastIndexOf(a);
    const ib = manuallyEdited.lastIndexOf(b);
    return ib - ia;
  });
  let budget = totalCents;
  priorityOrder.forEach((m, idx) => {
    if (idx === priorityOrder.length - 1) {
      out[m] = budget / 100;
    } else {
      const keep = Math.min(toCents(out[m]), budget);
      out[m] = keep / 100;
      budget -= keep;
    }
  });
  return out;
}
