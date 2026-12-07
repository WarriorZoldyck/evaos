import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AnalisesEva from "./AnalisesEva";

const state = vi.hoisted(() => ({
  items: [] as any[],
  approve: vi.fn(),
}));

vi.mock("@/hooks/useAIPendingTransactions", () => ({
  useAIPendingTransactions: () => ({
    allTransactions: state.items,
    pendingTransactions: state.items.filter((item) => item.status === "pending"),
    reviewedTransactions: state.items.filter((item) => item.status !== "pending"),
    duplicateClusters: [],
    pendingCount: state.items.filter((item) => item.status === "pending").length,
    isLoading: false,
    approve: state.approve,
    reject: vi.fn(),
    approveAll: vi.fn(),
    rejectAll: vi.fn(),
    updatePendingAsync: vi.fn(),
    keepOne: vi.fn(),
    keepAll: vi.fn(),
    rejectCluster: vi.fn(),
    isApproving: false,
    isRejecting: false,
  }),
}));
vi.mock("@/contexts/CompanyContext", () => ({
  useCompany: () => ({ companies: [], selectedCompanyId: null, setSelectedCompanyId: vi.fn(), isPersonal: true }),
}));
vi.mock("@/hooks/useCategories", () => ({ useCategories: () => ({ categories: [] }) }));
vi.mock("@/hooks/useAccounts", () => ({
  useAccounts: () => ({ bankAccounts: [], creditCards: [], wallets: [], cardTerminals: [] }),
}));
vi.mock("@/hooks/useEffectiveUserId", () => ({ useEffectiveUserId: () => null }));
vi.mock("@/hooks/useFormFieldSettings", () => ({ useFormFieldSettings: () => ({ settings: {} }) }));
vi.mock("@/hooks/useContacts", () => ({ useContacts: () => ({ suppliers: [], clients: [] }) }));
vi.mock("@/hooks/useSignedAttachmentUrl", () => ({ useSignedAttachmentUrl: () => null }));
vi.mock("@/components/lancamentos/TransactionFormModal", () => ({ TransactionFormModal: () => null }));
vi.mock("@/components/analises-eva/AdjustInterestModal", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/components/analises-eva/AdjustInterestModal")>()),
  AdjustInterestModal: () => null,
}));

function analysisItem(overrides: Record<string, unknown>) {
  return {
    id: "item-1",
    user_id: "user-1",
    source: "whatsapp",
    status: "pending",
    confidence_score: null,
    ai_response_message: null,
    original_message: null,
    reviewed_at: null,
    description: "Supermercado",
    amount: 165.34,
    type: "despesa",
    category: null,
    subcategory: null,
    subcategory2: null,
    competence_date: "2026-12-06",
    payment_date: "2026-12-06",
    transaction_status: "Pago",
    bank_account_id: null,
    wallet_id: null,
    credit_card_id: null,
    card_terminal_id: null,
    company_id: null,
    payment_method: "PIX",
    supplier_id: null,
    client_id: null,
    contact_name: null,
    notes: null,
    attachment_url: null,
    barcode: null,
    installments: null,
    installment_number: null,
    installments_total: null,
    series_id: null,
    original_amount: null,
    created_at: "2026-12-06T12:00:00Z",
    ...overrides,
  };
}

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AnalisesEva />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

beforeEach(() => {
  cleanup();
  state.approve.mockClear();
  state.items = [
    analysisItem({}),
    analysisItem({
      id: "item-2",
      description: "Bebida Gelada",
      amount: 36,
      status: "approved",
      reviewed_at: "2026-12-06T13:00:00Z",
      created_at: "2026-12-05T12:00:00Z",
    }),
  ];
});

async function openHistoryTab() {
  const tab = screen.getByRole("tab", { name: "Histórico" });
  fireEvent.mouseDown(tab, { button: 0, ctrlKey: false });
  await waitFor(() => expect(tab).toHaveAttribute("data-state", "active"));
}

describe("Análises EVA history review", () => {
  it("shows one current status per item and opens review without approving", async () => {
    renderPage();
    await openHistoryTab();

    expect(screen.getByText("Supermercado")).toBeInTheDocument();
    expect(screen.getByText("Bebida Gelada")).toBeInTheDocument();
    expect(screen.getByText("Aguardando aprovação")).toBeInTheDocument();
    expect(screen.getByText("Aprovado")).toBeInTheDocument();
    expect(screen.queryByText("Criado")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Revisar e aprovar" }));

    await waitFor(() => {
      expect(screen.getByRole("tab", { name: /WhatsApp/ })).toHaveAttribute("data-state", "active");
    });
    expect(state.approve).not.toHaveBeenCalled();
    expect(document.getElementById("pending-card-item-1")).toHaveClass("ring-2");
  });

  it("highlights the whole series when reviewing one of its installments", async () => {
    state.items = [analysisItem({
      id: "installment-1",
      description: "Compra Organzza (1/5)",
      series_id: "series-1",
      installment_number: 1,
      installments_total: 5,
    })];
    renderPage();
    await openHistoryTab();

    expect(screen.getByText("Compra Organzza (1/5)")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Revisar e aprovar" }));

    await waitFor(() => {
      expect(document.getElementById("pending-series-series-1")).toHaveClass("ring-2");
    });
  });
});
