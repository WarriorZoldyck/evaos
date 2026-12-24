import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import type { CreditCard, CardTerminalInfo } from "@/hooks/useTransactions";
import { validateInstallmentSplits, type InstallmentSplitPart } from "@/lib/installmentPaymentSplits";
import { InstallmentPreviewTable } from "./InstallmentPreviewTable";
import { PaymentMethodFields } from "./PaymentMethodFields";

beforeAll(() => { Element.prototype.scrollIntoView = vi.fn(); });
afterEach(cleanup);

describe("expense installment card selection", () => {
  it.each([null, "empresa"])("preserves the expense card in context %s without a terminal or MDR", async (companyId) => {
    const save = vi.fn();
    const card = { id: "itau-joao", name: "Itaú João", closing_day: 5, due_day: 15 } as CreditCard;
    function ExpenseForm() {
      const form = useForm({ defaultValues: { payment_method: "", credit_card_id: "", card_terminal_id: "", bank_account_id: "", wallet_id: "", competence_date: new Date(2026, 11, 9) } });
      const [method, setMethod] = useState("");
      const [payments, setPayments] = useState<Record<number, InstallmentSplitPart[]>>({});
      return <Form {...form}><form onSubmit={form.handleSubmit(() => save({ company_id: companyId, payments, ...form.getValues() }))}>
        <InstallmentPreviewTable transactionType="despesa" totalAmount={2000} installmentsCount={2}
          paymentDate={new Date(2026, 11, 15)} intervalType="monthly" interestRate={0}
          customAmounts={{}} onCustomAmountsChange={() => {}} customPayments={payments} onCustomPaymentsChange={setPayments}
          creditCards={[card]} defaultMethod={method} defaultAccount={form.watch("credit_card_id") ? `card:${form.watch("credit_card_id")}` : ""}
          onModalitiesChange={(methods) => { const next = methods.length === 1 ? methods[0] : ""; setMethod(next); form.setValue("payment_method", next); }}
          paymentFields={method ? <PaymentMethodFields form={form} activeTab="despesa" paymentMethod={method}
            creditCards={[card]} bankAccounts={[]} wallets={[]} cardTerminals={[]} /> : undefined}
        />
        <Button type="submit">Salvar</Button>
      </form></Form>;
    }
    render(<ExpenseForm />);
    fireEvent.click(screen.getByRole("button", { name: /Cartão de Crédito/ }));
    fireEvent.click(screen.getByRole("combobox"));
    fireEvent.click(await screen.findByRole("option", { name: "Itaú João" }));
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(save).toHaveBeenCalled());
    expect(save.mock.calls[0][0]).toMatchObject({ company_id: companyId, credit_card_id: "itau-joao", card_terminal_id: "", payments: {
      1: [{ method: "Cartão de Crédito", account: "card:itau-joao", amount: 1000 }],
      2: [{ method: "Cartão de Crédito", account: "card:itau-joao", amount: 1000 }],
    } });
    for (const part of Object.values(save.mock.calls[0][0].payments) as InstallmentSplitPart[][]) {
      expect(validateInstallmentSplits(1000, part, "despesa")).toBeNull();
    }
  });

  it("keeps a card selected in combined expense modalities when regenerating installments", async () => {
    const changed = vi.fn();
    render(<InstallmentPreviewTable transactionType="despesa" totalAmount={2000} installmentsCount={2}
      paymentDate={new Date(2026, 11, 15)} intervalType="monthly" interestRate={0}
      customAmounts={{}} onCustomAmountsChange={() => {}} onCustomPaymentsChange={changed}
      defaultMethod="Cartão de Crédito" defaultAccount="card:itau-joao"
      creditCards={[{ id: "itau-joao", name: "Itaú João" }]} bankAccounts={[{ id: "bank", name: "Conta" }]}
      cardTerminals={[{ id: "terminal", name: "Cielo" } as CardTerminalInfo]} />);
    fireEvent.click(screen.getByRole("button", { name: /Boleto/ }));
    fireEvent.change(screen.getAllByRole("spinbutton")[1], { target: { value: "3" } });
    await waitFor(() => expect(changed).toHaveBeenCalled());
    const parts = Object.values(changed.mock.calls.at(-1)?.[0] ?? {}).flat() as InstallmentSplitPart[];
    const cardParts = parts.filter((p) => p.method === "Cartão de Crédito");
    expect(cardParts).toHaveLength(3);
    expect(cardParts.map((p) => p.account)).toEqual(["card:itau-joao", "card:itau-joao", "card:itau-joao"]);
    expect(cardParts.reduce((sum, p) => sum + p.amount, 0)).toBe(2000);
  });
});

describe("expense and receipt payment boundaries", () => {
  it("rejects terminals for expenses", () => {
    expect(validateInstallmentSplits(1000, [{ method: "Cartão de Crédito", account: "terminal:cielo", amount: 1000 }], "despesa")).not.toBeNull();
  });
  it("requires the payer's credit card, not a bank account", () => {
    expect(validateInstallmentSplits(1000, [{ method: "Cartão de Crédito", account: "bank:b1", amount: 1000 }], "despesa")).not.toBeNull();
  });
  it("accepts debit expenses with a bank account and no terminal", () => {
    expect(validateInstallmentSplits(1000, [{ method: "Cartão de Débito", account: "bank:b1", amount: 1000 }], "despesa")).toBeNull();
  });
  it("still requires terminals for card receipts", () => {
    expect(validateInstallmentSplits(1000, [{ method: "Cartão de Crédito", account: "card:c1", amount: 1000 }], "receita")).not.toBeNull();
    expect(validateInstallmentSplits(1000, [{ method: "Cartão de Crédito", account: "terminal:cielo", amount: 1000 }], "receita")).toBeNull();
  });
});

describe("boleto installment count and amounts", () => {
  it("keeps the user's installment count and equal amounts when selecting Boleto", async () => {
    const onCountChange = vi.fn();
    const onPayments = vi.fn();
    render(
      <InstallmentPreviewTable
        transactionType="despesa"
        totalAmount={1000}
        installmentsCount={3}
        paymentDate={new Date(2026, 11, 17)}
        intervalType="monthly"
        interestRate={0}
        customAmounts={{}}
        onCustomAmountsChange={() => {}}
        onInstallmentsCountChange={onCountChange}
        onCustomPaymentsChange={onPayments}
        bankAccounts={[{ id: "bank-1", name: "Santander" }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Boleto/ }));
    await waitFor(() => expect(onPayments).toHaveBeenCalled());

    expect(onCountChange).not.toHaveBeenCalled();
    const lastPayments = onPayments.mock.calls.at(-1)?.[0] as Record<number, InstallmentSplitPart[]>;
    expect(Object.keys(lastPayments)).toHaveLength(3);
    expect(Object.values(lastPayments).map((p) => p[0].amount)).toEqual([333.33, 333.33, 333.34]);
  });

  it("clears multi-modality amounts when returning to Boleto alone", async () => {
    const onAmounts = vi.fn();
    render(
      <InstallmentPreviewTable
        transactionType="despesa"
        totalAmount={1000}
        installmentsCount={4}
        paymentDate={new Date(2026, 11, 17)}
        intervalType="monthly"
        interestRate={0}
        customAmounts={{}}
        onCustomAmountsChange={onAmounts}
        bankAccounts={[{ id: "bank-1", name: "Santander" }]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Boleto/ }));
    fireEvent.click(screen.getByRole("button", { name: /PIX/ }));
    fireEvent.click(screen.getByRole("button", { name: /PIX/ }));

    expect(onAmounts.mock.calls.at(-1)?.[0]).toEqual({});
  });

  it("allows editing installment amounts and dates when only Boleto is selected", async () => {
    function ControlledBoletoPreview() {
      const [amounts, setAmounts] = useState<Record<number, number>>({});
      const [dates, setDates] = useState<Record<number, Date>>({});
      const [payments, setPayments] = useState<Record<number, InstallmentSplitPart[]>>({});
      return (
        <div>
          <InstallmentPreviewTable
            transactionType="receita"
            totalAmount={3000}
            installmentsCount={4}
            paymentDate={new Date(2026, 11, 19)}
            intervalType="monthly"
            interestRate={0}
            customAmounts={amounts}
            onCustomAmountsChange={setAmounts}
            customDates={dates}
            onCustomDatesChange={setDates}
            customPayments={payments}
            onCustomPaymentsChange={setPayments}
            bankAccounts={[{ id: "bb", name: "Banco do Brasil" }]}
          />
          <output data-testid="amounts-json">{JSON.stringify(amounts)}</output>
          <output data-testid="payments-json">{JSON.stringify(payments)}</output>
        </div>
      );
    }

    render(<ControlledBoletoPreview />);
    fireEvent.click(screen.getByRole("button", { name: /Boleto/ }));

    // Os campos de data e valor de cada parcela aparecem mesmo com somente Boleto
    const firstAmountInput = screen.getByLabelText("Valor da parcela 1") as HTMLInputElement;
    expect(firstAmountInput.value).toBe("750");
    expect(screen.getByLabelText("Data da parcela 1")).toHaveTextContent("19/12/2026");

    // Altera valor da parcela 1 para 600 -> redistribui 2400 nas 3 seguintes (800 cada)
    fireEvent.change(firstAmountInput, { target: { value: "600" } });
    await waitFor(() => {
      const parsed = JSON.parse(screen.getByTestId("amounts-json").textContent || "{}");
      expect(parsed).toEqual({ 1: 600, 2: 800, 3: 800, 4: 800 });
    });

    // Trocar a conta bancária depois não apaga os valores editados
    fireEvent.click(screen.getByRole("combobox", { name: "Conta de Boleto" }));
    fireEvent.click(await screen.findByRole("option", { name: /Banco do Brasil/ }));

    await waitFor(() => {
      const parsedPayments = JSON.parse(screen.getByTestId("payments-json").textContent || "{}");
      expect(parsedPayments[1][0]).toMatchObject({ method: "Boleto", account: "bank:bb", amount: 600 });
      expect(parsedPayments[2][0]).toMatchObject({ method: "Boleto", account: "bank:bb", amount: 800 });
    });
  });

  it("automatically passes the remaining balance between payment modalities (PIX + Dinheiro + Boleto)", async () => {
    function MultiModalityPreview() {
      const [amounts, setAmounts] = useState<Record<number, number>>({});
      const [payments, setPayments] = useState<Record<number, InstallmentSplitPart[]>>({});
      return (
        <div>
          <InstallmentPreviewTable
            transactionType="receita"
            totalAmount={3000}
            installmentsCount={2}
            paymentDate={new Date(2026, 11, 19)}
            intervalType="monthly"
            interestRate={0}
            customAmounts={amounts}
            onCustomAmountsChange={setAmounts}
            customPayments={payments}
            onCustomPaymentsChange={setPayments}
            bankAccounts={[{ id: "bb", name: "Banco do Brasil" }]}
            wallets={[{ id: "w1", name: "Caixa" }]}
          />
          <output data-testid="multi-payments-json">{JSON.stringify(payments)}</output>
        </div>
      );
    }

    render(<MultiModalityPreview />);

    // Seleciona PIX + Boleto (total = 3000)
    fireEvent.click(screen.getByRole("button", { name: /PIX/ }));
    fireEvent.click(screen.getByRole("button", { name: /Boleto/ }));

    const pixInput = screen.getByLabelText("Valor da modalidade PIX") as HTMLInputElement;
    const boletoInput = screen.getByLabelText("Valor da modalidade Boleto") as HTMLInputElement;

    // Edita PIX para 500 -> Boleto recebe automaticamente os 2500 restantes (2x de 1250)
    fireEvent.change(pixInput, { target: { value: "500" } });
    await waitFor(() => {
      expect(boletoInput.value).toBe("2500");
    });

    // Adiciona Dinheiro e digita 700 -> PIX continua 500 e Boleto ajusta automaticamente para 1800 (2x de 900)
    fireEvent.click(screen.getByRole("button", { name: /Dinheiro/ }));
    const dinheiroInput = screen.getByLabelText("Valor da modalidade Dinheiro") as HTMLInputElement;
    fireEvent.change(dinheiroInput, { target: { value: "700" } });

    await waitFor(() => {
      expect(pixInput.value).toBe("500");
      expect(boletoInput.value).toBe("1800");
      const parsed = JSON.parse(screen.getByTestId("multi-payments-json").textContent || "{}");
      const allParts = Object.values(parsed).flat() as InstallmentSplitPart[];
      expect(allParts.filter((p) => p.method === "PIX").map((p) => p.amount)).toEqual([500]);
      expect(allParts.filter((p) => p.method === "Dinheiro").map((p) => p.amount)).toEqual([700]);
      expect(allParts.filter((p) => p.method === "Boleto").map((p) => p.amount)).toEqual([900, 900]);
    });
  });
});