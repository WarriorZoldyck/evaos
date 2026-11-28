import { describe, expect, it } from "vitest";
import { findClosedCycleForTransaction, type ClosedCycle } from "./useClosedCycles";

const cardCycle: ClosedCycle = {
  id: "cyc-1",
  credit_card_id: "card-1",
  bank_account_id: null,
  cycle_key: "2026-06",
  closed_at: "2026-07-05T10:00:00Z",
  closed_by: "user-1",
  note: null,
};

const bankCycle: ClosedCycle = {
  id: "cyc-2",
  credit_card_id: null,
  bank_account_id: "bank-1",
  cycle_key: "2026-06",
  closed_at: "2026-07-05T10:00:00Z",
  closed_by: "user-1",
  note: null,
};

describe("findClosedCycleForTransaction", () => {
  it("blocks credit card transaction in a closed cycle", () => {
    expect(
      findClosedCycleForTransaction([cardCycle, bankCycle], {
        credit_card_id: "card-1",
        bank_account_id: null,
        payment_date: "2026-06-15",
      }),
    ).toEqual(cardCycle);
  });

  it("blocks bank account transaction in a closed cycle", () => {
    expect(
      findClosedCycleForTransaction([cardCycle, bankCycle], {
        credit_card_id: null,
        bank_account_id: "bank-1",
        payment_date: "2026-06-28",
      }),
    ).toEqual(bankCycle);
  });

  it("returns null for open month or unrelated account", () => {
    expect(
      findClosedCycleForTransaction([cardCycle, bankCycle], {
        credit_card_id: "card-1",
        bank_account_id: "bank-1",
        payment_date: "2026-07-10",
      }),
    ).toBeNull();

    expect(
      findClosedCycleForTransaction([cardCycle, bankCycle], {
        credit_card_id: null,
        bank_account_id: "bank-2",
        payment_date: "2026-06-10",
      }),
    ).toBeNull();
  });

  it("returns null when payment_date is missing", () => {
    expect(
      findClosedCycleForTransaction([cardCycle, bankCycle], {
        credit_card_id: "card-1",
        bank_account_id: "bank-1",
        payment_date: null,
      }),
    ).toBeNull();
  });
});
