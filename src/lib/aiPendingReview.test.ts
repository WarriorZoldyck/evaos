import { describe, expect, it } from "vitest";
import { getAIReviewStatusLabel, getAIReviewTab } from "./aiPendingReview";

describe("AI pending review history", () => {
  it("shows pending items as awaiting approval instead of created", () => {
    expect(getAIReviewStatusLabel("pending")).toBe("Aguardando aprovação");
  });

  it("shows the final state of approved and rejected items", () => {
    expect(getAIReviewStatusLabel("approved")).toBe("Aprovado");
    expect(getAIReviewStatusLabel("rejected")).toBe("Rejeitado");
  });

  it("keeps duplicate suspects identifiable without treating them as approved", () => {
    expect(getAIReviewStatusLabel("duplicate_suspect")).toBe("Revisão de duplicata");
  });

  it("opens the WhatsApp review tab only for WhatsApp items", () => {
    expect(getAIReviewTab("whatsapp")).toBe("whatsapp");
    expect(getAIReviewTab("email")).toBe("outros");
    expect(getAIReviewTab("upload")).toBe("outros");
  });
});
