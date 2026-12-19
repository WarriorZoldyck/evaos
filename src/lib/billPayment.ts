/**
 * Regras puras da baixa de fatura de cartão.
 *
 * Invariante crítica: a baixa NUNCA altera `payment_date` nem `credit_card_id`
 * dos itens da fatura. Se alterasse, os itens sairiam do mês da fatura original
 * (foi o que fez as faturas da conta simoespaula "perderem" valores).
 */
export function buildBillItemsPaymentPatch(params: {
  isPartial: boolean;
  accountId: string | null | undefined;
  notes: string | null | undefined;
}) {
  return {
    status: "Pago" as const,
    // Parcial: a saída bancária é um lançamento único com o valor pago,
    // então os itens não podem apontar para a conta (senão o extrato duplica).
    bank_account_id: params.isPartial ? null : params.accountId || null,
    liquidation_notes: params.notes || null,
  };
}

/** Conta usada no lançamento avulso do saldo não pago (o banco exige uma conta). */
export function resolveStandaloneRemainderAccount(
  accountId: string | null | undefined,
  cardBankAccountId: string | null | undefined,
): string | null {
  return accountId || cardBankAccountId || null;
}
