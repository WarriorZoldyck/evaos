import { describe, expect, it } from "vitest";
import {
  installmentSplitsRemaining,
  parseFlexibleAccount,
  validateInstallmentSplits,
} from "./installmentPaymentSplits";

describe("installmentPaymentSplits", () => {
  it("parses bank, wallet, card, and empty accounts", () => {
    expect(parseFlexibleAccount("bank:b1")).toEqual({
      bank_account_id: "b1",
      wallet_id: null,
      credit_card_id: null,
    });
    expect(parseFlexibleAccount("wallet:w1")).toEqual({
      bank_account_id: null,
      wallet_id: "w1",
      credit_card_id: null,
    });
    expect(parseFlexibleAccount("card:c1")).toEqual({
      bank_account_id: null,
      wallet_id: null,
      credit_card_id: "c1",
    });
    expect(parseFlexibleAccount("")).toEqual({
      bank_account_id: null,
      wallet_id: null,
      credit_card_id: null,
    });
  });

  it("validates mixed payment splits within a single installment", () => {
    expect(
      validateInstallmentSplits(1000, [
        { method: "Cartão de Crédito", account: "card:c1", amount: 400 },
        { method: "Boleto", account: "bank:b1", amount: 600 },
      ], "despesa"),
    ).toBeNull();

    expect(
      validateInstallmentSplits(1000, [
        { method: "Cartão de Crédito", account: "card:c1", amount: 400 },
        { method: "Cheque", account: "", amount: 500 },
      ], "despesa"),
    ).not.toBeNull();

    expect(
      installmentSplitsRemaining(1000, [
        { method: "Cartão de Crédito", account: "card:c1", amount: 350.25 },
      ]),
    ).toBe(649.75);
  });
});


import { validateInstallmentSplits as vSplit } from "./installmentPaymentSplits";
describe("parcela com várias formas de pagamento", () => {
  it("aceita boleto com conta + dinheiro com carteira", () => {
    expect(vSplit(960, [
      { method: "Boleto", account: "bank:b1", amount: 500 },
      { method: "Dinheiro", account: "wallet:w1", amount: 460 },
    ] as any)).toBeNull();
  });
  it("rejeita boleto sem conta", () => {
    expect(vSplit(960, [{ method: "Boleto", account: "", amount: 960 }] as any)).not.toBeNull();
  });
  it("rejeita dinheiro sem carteira", () => {
    expect(vSplit(960, [{ method: "Dinheiro", account: "bank:b1", amount: 960 }] as any)).not.toBeNull();
  });
});

import { computeTerminalBatchReceivables, redistributeModalityAmounts, resolveDefaultInstallmentStatus, terminalReceivable as _tr, validateInstallmentSplits as _vs } from "./installmentPaymentSplits";
describe("cartão combinado com maquininha", () => {
  const term = { debit_rate: 1.5, credit_rate: 3.19, settlement_days_debit: 1, settlement_days_credit: 30, rates_info: JSON.stringify([{ installments: 3, rate: 5 }]) };
  const termAntecipado = { debit_rate: 1.5, credit_rate: 3.19, settlement_days_debit: 1, settlement_days_credit: 1, rates_info: JSON.stringify([{ installments: 10, rate: 10 }]) };
  it("8.000 em 3x usa taxa de 3x e cai mês a mês", () => {
    const sale = new Date(2026, 11, 20);
    const r = [0, 1, 2].map((i) => _tr({ terminal: term, method: "Cartão de Crédito", gross: 2666.67, cardCount: 3, indexInCard: i, saleDate: sale }));
    expect(r[0].rate).toBe(5);
    expect(r[0].net).toBe(2533.34);
    expect(r.map((x) => x.paymentDate.getMonth())).toEqual([0, 1, 2]);
  });
  it("cartão antecipado (D+1) em múltiplas modalidades consolida em 1 único recebível líquido", () => {
    const sale = new Date(2026, 10, 24);
    const batch = computeTerminalBatchReceivables({
      terminal: termAntecipado,
      method: "Cartão de Crédito",
      grossParts: Array(10).fill(500),
      saleDate: sale,
    });
    expect(batch.isLumpSum).toBe(true);
    expect(batch.rate).toBe(10);
    expect(batch.totalGross).toBe(5000);
    expect(batch.totalFee).toBe(500);
    expect(batch.totalNet).toBe(4500);
    expect(batch.paymentDate).toEqual(new Date(2026, 10, 25));
  });
  it("cartão sem antecipação (D+30) em múltiplas modalidades cai mês a mês em datas diferentes", () => {
    const sale = new Date(2026, 10, 24);
    const batch = computeTerminalBatchReceivables({
      terminal: term,
      method: "Cartão de Crédito",
      grossParts: [1000, 1000, 1000],
      saleDate: sale,
    });
    expect(batch.isLumpSum).toBe(false);
    expect(batch.items.map((i) => i.paymentDate.getMonth())).toEqual([11, 0, 1]);
    expect(batch.items.every((i) => i.net === 950)).toBe(true);
  });
  it("cartão sem maquininha bloqueia", () => {
    expect(_vs(100, [{ method: "Cartão de Crédito", account: "", amount: 100 }])).toBe("Escolha a maquininha do cartão.");
    expect(_vs(100, [{ method: "Cartão de Crédito", account: "terminal:x", amount: 100 }])).toBeNull();
  });
});

describe("resolveDefaultInstallmentStatus", () => {
  it("marca como Pendente qualquer parcela fora da data do dia mesmo em PIX (mainStatus=Pago)", () => {
    expect(
      resolveDefaultInstallmentStatus({
        instNumber: 1,
        installmentDateISO: "2026-12-10",
        todayISO: "2026-12-01",
        mainStatus: "Pago",
      }),
    ).toBe("Pendente");

    expect(
      resolveDefaultInstallmentStatus({
        instNumber: 2,
        installmentDateISO: "2027-01-01",
        todayISO: "2026-12-01",
        mainStatus: "Pago",
      }),
    ).toBe("Pendente");
  });

  it("permite 1ª parcela como Pago apenas quando a data é hoje", () => {
    expect(
      resolveDefaultInstallmentStatus({
        instNumber: 1,
        installmentDateISO: "2026-12-01",
        todayISO: "2026-12-01",
        mainStatus: "Pago",
      }),
    ).toBe("Pago");

    expect(
      resolveDefaultInstallmentStatus({
        instNumber: 2,
        installmentDateISO: "2026-12-01",
        todayISO: "2026-12-01",
        mainStatus: "Pago",
      }),
    ).toBe("Pendente");
  });
});

describe("redistributeModalityAmounts", () => {
  it("repassa automaticamente o saldo restante na outra modalidade quando há 2 formas", () => {
    // PIX + Boleto num total de R$ 3.000: editou PIX para 500 -> Boleto vira 2.500
    const step1 = redistributeModalityAmounts({
      totalAmount: 3000,
      selectedModalities: ["PIX", "Boleto"],
      currentAmounts: { PIX: 3000, Boleto: 0 },
      editedMethod: "PIX",
      newAmount: 500,
      manuallyEdited: ["PIX"],
    });
    expect(step1).toEqual({ PIX: 500, Boleto: 2500 });

    // Se depois editar Boleto para 2.200 -> PIX vira 800
    const step2 = redistributeModalityAmounts({
      totalAmount: 3000,
      selectedModalities: ["PIX", "Boleto"],
      currentAmounts: step1,
      editedMethod: "Boleto",
      newAmount: 2200,
      manuallyEdited: ["PIX", "Boleto"],
    });
    expect(step2).toEqual({ PIX: 800, Boleto: 2200 });
  });

  it("preserva modalidades já editadas e joga o restante na modalidade livre quando há 3 formas", () => {
    // Total 3.000 em PIX + Dinheiro + Boleto
    const s1 = redistributeModalityAmounts({
      totalAmount: 3000,
      selectedModalities: ["PIX", "Dinheiro", "Boleto"],
      currentAmounts: { PIX: 3000, Dinheiro: 0, Boleto: 0 },
      editedMethod: "PIX",
      newAmount: 500,
      manuallyEdited: ["PIX"],
    });
    expect(s1).toEqual({ PIX: 500, Dinheiro: 1250, Boleto: 1250 });

    // Editou Dinheiro para 700 -> PIX permanece 500 e Boleto recebe 1.800
    const s2 = redistributeModalityAmounts({
      totalAmount: 3000,
      selectedModalities: ["PIX", "Dinheiro", "Boleto"],
      currentAmounts: s1,
      editedMethod: "Dinheiro",
      newAmount: 700,
      manuallyEdited: ["PIX", "Dinheiro"],
    });
    expect(s2).toEqual({ PIX: 500, Dinheiro: 700, Boleto: 1800 });

    // Se todas as 3 já foram editadas e o usuário muda Boleto para 2.000,
    // preserva a mais recente (Dinheiro = 700) e ajusta a mais antiga (PIX = 300)
    const s3 = redistributeModalityAmounts({
      totalAmount: 3000,
      selectedModalities: ["PIX", "Dinheiro", "Boleto"],
      currentAmounts: s2,
      editedMethod: "Boleto",
      newAmount: 2000,
      manuallyEdited: ["PIX", "Dinheiro", "Boleto"],
    });
    expect(s3).toEqual({ PIX: 300, Dinheiro: 700, Boleto: 2000 });
  });

  it("zera as demais quando o valor digitado atinge ou supera o total", () => {
    const res = redistributeModalityAmounts({
      totalAmount: 1000,
      selectedModalities: ["PIX", "Boleto"],
      currentAmounts: { PIX: 400, Boleto: 600 },
      editedMethod: "PIX",
      newAmount: 1200,
      manuallyEdited: ["PIX"],
    });
    expect(res).toEqual({ PIX: 1200, Boleto: 0 });
  });
});
