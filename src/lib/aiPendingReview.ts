export type AIReviewStatus = "pending" | "approved" | "rejected" | "duplicate_suspect" | "other";
export type AIReviewTab = "whatsapp" | "outros";

export function getAIReviewStatus(status: string): AIReviewStatus {
  if (status === "pending" || status === "approved" || status === "rejected" || status === "duplicate_suspect") {
    return status;
  }
  return "other";
}

export function getAIReviewStatusLabel(status: string): string {
  switch (getAIReviewStatus(status)) {
    case "pending":
      return "Aguardando aprovação";
    case "approved":
      return "Aprovado";
    case "rejected":
      return "Rejeitado";
    case "duplicate_suspect":
      return "Revisão de duplicata";
    default:
      return "Em análise";
  }
}

export function getAIReviewTab(source: string): AIReviewTab {
  return source === "whatsapp" ? "whatsapp" : "outros";
}
