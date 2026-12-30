import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { CreditCard } from "@/hooks/useTransactions";
import { TransactionFormModal } from "./TransactionFormModal";

const context = vi.hoisted(() => ({ companyId: null as string | null, user: { id: "test-user" } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: context.user }) }));
vi.mock("@/hooks/useEffectiveUserId", () => ({ useEffectiveUserId: () => "test-user" }));
vi.mock("@/contexts/CompanyContext", () => ({ useCompany: () => ({ selectedCompanyId: context.companyId, isPersonal: context.companyId === null }) }));
vi.mock("@/integrations/supabase/client", () => {
  const query = { select: vi.fn(), eq: vi.fn(), is: vi.fn(), order: vi.fn().mockResolvedValue({ data: [] }) };
  query.select.mockReturnValue(query); query.eq.mockReturnValue(query); query.is.mockReturnValue(query);
  return { supabase: { from: () => query } };
});
// Category lookup is unrelated to installment handling; supply a deterministic selection.
vi.mock("./CategorySelectWithCreate", () => ({ CategorySelectWithCreate: ({ onChange }: { onChange: (v: string) => void }) =>
  <input aria-label="Categoria de teste" onChange={(e) => onChange(e.target.value)} /> }));

beforeAll(() => { Element.prototype.scrollIntoView = vi.fn(); });
afterEach(cleanup);

describe("complete expense installment submission", () => {
  it.each([null, "empresa"])("submits full-value card purchases without a terminal in context %s", async (companyId) => {
    context.companyId = companyId;
    const saveMultiple = vi.fn().mockResolvedValue(true);
    render(<TransactionFormModal open onClose={vi.fn()} onSave={vi.fn()} onSaveMultiple={saveMultiple} onUpdate={vi.fn()}
      bankAccounts={[]} wallets={[]} suppliers={[]} clients={[]} categories={[]} cardTerminals={[]}
      creditCards={[{ id: "itau-joao", name: "Itaú João", closing_day: 5, due_day: 15 } as CreditCard]} />);
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Despesa" }), { button: 0, ctrlKey: false });
    fireEvent.change(screen.getByLabelText("Descrição *"), { target: { value: "Compra no fornecedor" } });
    fireEvent.change(screen.getByPlaceholderText("0,00"), { target: { value: "200000" } });
    fireEvent.change(screen.getByLabelText("Categoria de teste"), { target: { value: "compras" } });
    fireEvent.click(screen.getByRole("button", { name: "Parcelado" }));
    fireEvent.click(screen.getByRole("button", { name: /Cartão de Crédito/ }));
    fireEvent.click(screen.getByRole("combobox", { name: "Cartão de Crédito" }));
    fireEvent.click(await screen.findByRole("option", { name: /Itaú João/ }));
    fireEvent.click(screen.getByRole("button", { name: "Criar Lançamento" }));
    await waitFor(() => expect(saveMultiple).toHaveBeenCalledTimes(1));
    const rows = saveMultiple.mock.calls[0][0];
    expect(rows).toHaveLength(2);
    expect(rows.map((row: { amount: number }) => row.amount)).toEqual([1000, 1000]);
    for (const row of rows) {
      expect(row).toMatchObject({ type: "despesa", company_id: companyId, credit_card_id: "itau-joao", card_terminal_id: null,
        payment_method: "Cartão de Crédito", original_amount: 2000, description: "Compra no fornecedor" });
    }
    expect(rows[0].payment_date).not.toBe(rows[1].payment_date);
    expect(rows[0].competence_date).toBe(rows[1].competence_date);
  }, 20000);

  it("splits non-divisible totals so the installments always add up (R$ 1.000 em 3x)", async () => {
    context.companyId = null;
    const saveMultiple = vi.fn().mockResolvedValue(true);
    render(<TransactionFormModal open onClose={vi.fn()} onSave={vi.fn()} onSaveMultiple={saveMultiple} onUpdate={vi.fn()}
      bankAccounts={[]} wallets={[]} suppliers={[]} clients={[]} categories={[]} cardTerminals={[]}
      creditCards={[{ id: "itau-joao", name: "Itaú João", closing_day: 5, due_day: 15 } as CreditCard]} />);
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Despesa" }), { button: 0, ctrlKey: false });
    fireEvent.change(screen.getByLabelText("Descrição *"), { target: { value: "Compra 3x" } });
    fireEvent.change(screen.getByPlaceholderText("0,00"), { target: { value: "100000" } });
    fireEvent.change(screen.getByLabelText("Categoria de teste"), { target: { value: "compras" } });
    fireEvent.click(screen.getByRole("button", { name: "Parcelado" }));
    fireEvent.change(screen.getByLabelText("Número de parcelas"), { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: /Cartão de Crédito/ }));
    fireEvent.click(screen.getByRole("combobox", { name: "Cartão de Crédito" }));
    fireEvent.click(await screen.findByRole("option", { name: /Itaú João/ }));
    fireEvent.click(screen.getByRole("button", { name: "Criar Lançamento" }));
    await waitFor(() => expect(saveMultiple).toHaveBeenCalledTimes(1));
    const rows = saveMultiple.mock.calls[0][0];
    expect(rows.map((r: { amount: number }) => r.amount)).toEqual([333.33, 333.33, 333.34]);
    expect(Math.round(rows.reduce((s: number, r: { amount: number }) => s + r.amount, 0) * 100) / 100).toBe(1000);
  }, 20000);

  it("preserves credit_card_id when editing a card transaction whose payment_method is null", async () => {
    const onUpdate = vi.fn().mockResolvedValue(true);
    render(
      <TransactionFormModal
        open
        onClose={vi.fn()}
        onSave={vi.fn()}
        onSaveMultiple={vi.fn()}
        onUpdate={onUpdate}
        bankAccounts={[{ id: "bank-1", name: "Santander" }]}
        wallets={[]}
        suppliers={[]}
        clients={[]}
        categories={[]}
        cardTerminals={[]}
        creditCards={[{ id: "card-7014", name: "VISA SANTANDER 7014", closing_day: 5, due_day: 15 } as CreditCard]}
        editTransaction={{
          id: "tx-card-1",
          description: "APPLE COM/BILL",
          amount: 51.9,
          type: "despesa",
          category: "compras",
          subcategory: null,
          subcategory2: null,
          payment_date: "2026-09-15",
          competence_date: "2026-09-10",
          status: "Pago",
          payment_method: null,
          bank_account_id: "bank-1",
          credit_card_id: "card-7014",
          wallet_id: null,
          card_terminal_id: null,
        } as any}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Salvar Alterações" }));
    await waitFor(() => expect(onUpdate).toHaveBeenCalledTimes(1));
    expect(onUpdate.mock.calls[0][1]).toMatchObject({
      credit_card_id: "card-7014",
      payment_method: "Cartão de Crédito",
    });
  });
});