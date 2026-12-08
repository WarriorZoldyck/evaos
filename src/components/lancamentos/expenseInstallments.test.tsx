import { useState } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { InstallmentPreviewTable } from "./InstallmentPreviewTable";
import { TransactionFormModal } from "./TransactionFormModal";
import type { InstallmentSplitPart } from "@/lib/installmentPaymentSplits";
import { validateInstallmentSplits, resolveInstallmentAccount } from "@/lib/installmentPaymentSplits";
import type { CardTerminalInfo, CreditCard } from "@/hooks/useTransactions";

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "test-user" } }) }));
vi.mock("@/hooks/useEffectiveUserId", () => ({ useEffectiveUserId: () => "test-user" }));
vi.mock("@/contexts/CompanyContext", () => ({ useCompany: () => ({ selectedCompanyId: null, isPersonal: true }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => {
  const query = { select: () => query, eq: () => query, is: () => query,
    order: async () => ({ data: [{ id: "category", name: "Compras", type: "ambos", parent_id: null }] }) };
  return query;
} } }));
vi.mock("./ContactSelectWithCreate", () => ({ ContactSelectWithCreate: () => null }));
vi.mock("./CategorySelectWithCreate", () => ({ CategorySelectWithCreate: ({ value, onChange }: { value: string; onChange: (v: string) => void }) =>
  <select aria-label="Categoria de teste" value={value} onChange={(e) => onChange(e.target.value)}><option value="" /><option value="category">Compras</option></select> }));

const date = new Date(2026, 11, 8, 12);
const card = { id: "itau", name: "Itaú João", last_four_digits: "1234", closing_day: 20, due_day: 28, bank_account_id: "bank" } as CreditCard;
const terminal = { id: "cielo", name: "Cielo", bank_account_id: "bank", credit_rate: 5, debit_rate: 1.5,
  settlement_days_credit: 1, settlement_days_debit: 1, rates_info: null } as CardTerminalInfo;
beforeAll(() => { Element.prototype.scrollIntoView = vi.fn(); });
afterEach(cleanup);

function Preview({ type }: { type: "despesa" | "receita" }) {
  const [amounts, setAmounts] = useState<Record<number, number>>({});
  const [payments, setPayments] = useState<Record<number, InstallmentSplitPart[]>>({});
  const [dates, setDates] = useState<Record<number, Date>>({});
  const [count, setCount] = useState(2);
  return <><InstallmentPreviewTable transactionType={type} totalAmount={2000} installmentsCount={count}
    paymentDate={date} intervalType="monthly" interestRate={0} customAmounts={amounts}
    onCustomAmountsChange={setAmounts} customPayments={payments} onCustomPaymentsChange={setPayments}
    customDates={dates} onCustomDatesChange={setDates} onInstallmentsCountChange={setCount}
    creditCards={[card]} bankAccounts={[{ id: "bank", name: "Itaú" }]} cardTerminals={[terminal]} />
    <output data-testid="payments">{JSON.stringify(payments)}</output></>;
}

describe("purchase installments never require merchant terminals", () => {
  it.each(["Pessoal", "Empresa"])("accepts a purchase card without a terminal in %s", () => {
    expect(validateInstallmentSplits(960, [{ method: "Cartão de Crédito", account: "card:itau", amount: 960 }], "despesa")).toBeNull();
    expect(resolveInstallmentAccount("Cartão de Crédito", "card:itau", "despesa")).toBe("card:itau");
  });
  it("rejects a merchant terminal as a purchase card", () => {
    expect(validateInstallmentSplits(960, [{ method: "Cartão de Crédito", account: "terminal:cielo", amount: 960 }], "despesa")).not.toBeNull();
    expect(resolveInstallmentAccount("Cartão de Crédito", "terminal:cielo", "despesa")).toBe("");
  });
  it("uses the bank account for debit expenses", () => {
    expect(validateInstallmentSplits(960, [{ method: "Cartão de Débito", account: "bank:bank", amount: 960 }], "despesa")).toBeNull();
  });
  it("still requires a terminal for a card receipt", () => {
    expect(validateInstallmentSplits(960, [{ method: "Cartão de Crédito", account: "card:itau", amount: 960 }], "receita")).not.toBeNull();
    expect(validateInstallmentSplits(960, [{ method: "Cartão de Crédito", account: "terminal:cielo", amount: 960 }], "receita")).toBeNull();
  });
  it("keeps the purchase card in every installment when combined with boleto", async () => {
    render(<Preview type="despesa" />);
    fireEvent.click(screen.getByRole("button", { name: /Cartão de Crédito/ }));
    fireEvent.click(screen.getByRole("combobox", { name: "Conta de Cartão de Crédito" }));
    fireEvent.click(await screen.findByRole("option", { name: /Itaú João/ }));
    fireEvent.click(screen.getByRole("button", { name: /Boleto/ }));
    await waitFor(() => {
      const payments = JSON.parse(screen.getByTestId("payments").textContent || "{}") as Record<string, InstallmentSplitPart[]>;
      const cardParts = Object.values(payments).flat().filter((p) => p.method === "Cartão de Crédito");
      expect(cardParts).toHaveLength(2);
      expect(cardParts.map((p) => p.account)).toEqual(["card:itau", "card:itau"]);
      expect(cardParts.map((p) => p.amount)).toEqual([1000, 1000]);
    });
  });
  it.each([null, "company"])("submits expense installments at full value without a terminal (context %s)", async (companyId) => {
    const saveMultiple = vi.fn().mockResolvedValue(true);
    render(<TransactionFormModal open onClose={vi.fn()} onSave={vi.fn()} onSaveMultiple={saveMultiple}
      onUpdate={vi.fn()} bankAccounts={[{ id: "bank", name: "Itaú" }]} creditCards={[card]} wallets={[]}
      suppliers={[]} clients={[]} categories={[]} cardTerminals={[terminal]}
      companies={[{ id: "company", name: "Empresa", user_id: "test-user" } as never]} />);
    if (companyId) {
      fireEvent.click(screen.getAllByRole("combobox")[0]);
      fireEvent.click(await screen.findByRole("option", { name: "Empresa" }));
      fireEvent.click(screen.getByRole("tab", { name: "Despesa" }));
    }
    fireEvent.change(screen.getByPlaceholderText("Ex: Aluguel"), { target: { value: "Compra parcelada" } });
    fireEvent.change(screen.getByPlaceholderText("0,00"), { target: { value: "200000" } });
    fireEvent.change(await screen.findByLabelText("Categoria de teste"), { target: { value: "category" } });
    fireEvent.click(screen.getByRole("switch", { name: /Parcelado/ }));
    fireEvent.click(screen.getByRole("button", { name: /Cartão de Crédito/ }));
    fireEvent.click(screen.getByRole("combobox", { name: "Conta de Cartão de Crédito" }));
    fireEvent.click(await screen.findByRole("option", { name: /Itaú João/ }));
    fireEvent.click(screen.getByRole("button", { name: "Criar Lançamento" }));
    await waitFor(() => expect(saveMultiple).toHaveBeenCalledTimes(1));
    const rows = saveMultiple.mock.calls[0][0];
    expect(rows).toHaveLength(2);
    expect(rows.map((r: { amount: number }) => r.amount)).toEqual([1000, 1000]);
    for (const row of rows) {
      expect(row.type).toBe("despesa");
      expect(row.company_id).toBe(companyId);
      expect(row.credit_card_id).toBe("itau");
      expect(row.card_terminal_id).toBeNull();
    }
  });
});