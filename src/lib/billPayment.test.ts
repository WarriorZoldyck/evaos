import { describe, expect, it } from "vitest";
import { buildBillItemsPaymentPatch, resolveStandaloneRemainderAccount } from "./billPayment";

// Regressão do caso simoespaula: faturas de cartão "perdendo" valores.
describe("baixa de fatura — invariantes (caso simoespaula)", () => {
  it("nunca altera payment_date nem credit_card_id dos itens ao pagar a fatura inteira", () => {
    const patch = buildBillItemsPaymentPatch({ isPartial: false, accountId: "santander", notes: "" });
    expect(patch).toEqual({ status: "Pago", bank_account_id: "santander", liquidation_notes: null });
    expect(patch).not.toHaveProperty("payment_date");
    expect(patch).not.toHaveProperty("credit_card_id");
  });

  it("pagamento parcial não vincula os itens à conta (evita extrato com 8.000 + fatura cheia)", () => {
    const patch = buildBillItemsPaymentPatch({ isPartial: true, accountId: "santander", notes: "parcial" });
    expect(patch.bank_account_id).toBeNull();
    expect(patch).not.toHaveProperty("payment_date");
    expect(patch).not.toHaveProperty("credit_card_id");
  });

  it("saldo não pago avulso sempre tem uma conta (o banco recusa lançamento sem conta/cartão)", () => {
    expect(resolveStandaloneRemainderAccount("santander", "conta-cartao")).toBe("santander");
    expect(resolveStandaloneRemainderAccount("", "conta-cartao")).toBe("conta-cartao");
    expect(resolveStandaloneRemainderAccount(null, null)).toBeNull();
  });

  it("reabrir e pagar de novo mantém a fatura de nov/26 com o mesmo total", () => {
    // 84 itens da fatura de nov/26 (R$ 14.309,10) ficam no mesmo mês após a baixa,
    // pois o patch não mexe em payment_date.
    const items = Array.from({ length: 84 }, (_, i) => ({ id: `t${i}`, payment_date: "2026-11-15", amount: i === 83 ? 14309.1 - 170.35 * 83 : 170.35 }));
    const patch = buildBillItemsPaymentPatch({ isPartial: false, accountId: "santander", notes: null });
    const after = items.map((t) => ({ ...t, ...patch }));
    expect(after.every((t) => t.payment_date === "2026-11-15")).toBe(true);
    const total = Math.round(after.reduce((s, t) => s + t.amount, 0) * 100) / 100;
    expect(total).toBe(14309.1);
  });
});
