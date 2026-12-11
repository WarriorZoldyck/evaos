import type {} from "./ai-gateway/models.d.ts";
import { GatewayError, streamChatCompletion, type GeminiChatMessage } from "npm:@lovable.dev/ai-gateway@0.2.1";

interface FallbackRequest {
  model?: string;
  messages: GeminiChatMessage[];
  max_tokens?: number;
  temperature?: number;
  response_format?: { type: string };
}

// Only a definite pre-execution payment rejection is safe to send elsewhere.
// Never replay ambiguous failures, permission denials, or delivered streams.
export function canUseCreditFallback(status: number): boolean {
  return status === 402;
}

export async function callLovableFallback(options: FallbackRequest): Promise<Response> {
  try {
    const fields = {
      messages: options.messages,
      max_tokens: options.max_tokens,
      temperature: options.temperature,
      ...(options.response_format?.type === "json_object"
        ? { response_format: { type: "json_object" as const } } : {}),
    };
    const stream = options.model?.includes("pro")
      ? await streamChatCompletion({ model: "google/gemini-3.1-pro-preview", ...fields })
      : await streamChatCompletion({ model: "google/gemini-3-flash-preview", ...fields });
    let content = "";
    let finishReason: string | null = null;
    for await (const event of stream) {
      if (!("choices" in event)) continue;
      const choice = event.choices.find(c => c.index === 0);
      const delta = choice?.delta.content;
      if (typeof delta === "string") content += delta;
      if (choice?.finish_reason) finishReason = choice.finish_reason;
    }
    if (!content.trim() || !finishReason) {
      return Response.json({ error: "Resposta de IA incompleta. Tente novamente." }, { status: 502 });
    }
    return Response.json({ choices: [{ message: { role: "assistant", content }, finish_reason: finishReason }] });
  } catch (error) {
    const status = error instanceof GatewayError ? error.httpStatus ?? 503 : 503;
    console.error("[ai-fallback] Request failed", {
      code: error instanceof GatewayError ? error.code : "application_error",
      ids: error instanceof GatewayError ? error.ids : undefined,
    });
    return Response.json({ error: "Serviço de IA temporariamente indisponível. Tente novamente mais tarde." }, { status });
  }
}