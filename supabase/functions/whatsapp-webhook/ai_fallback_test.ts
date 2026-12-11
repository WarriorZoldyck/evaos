import { assertEquals, assertStringIncludes } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { fetchAiCompletions } from "../_shared/ai-gateway.ts";

async function withTransport(status: number, check: (calls: Array<{ url: string; body: Record<string, unknown> }>) => Promise<void>, incomplete = false) {
  const originalFetch = globalThis.fetch;
  const oldKey = Deno.env.get("LOVABLE_API_KEY");
  Deno.env.set("LOVABLE_API_KEY", "test-only-not-a-real-key");
  const calls: Array<{ url: string; body: Record<string, unknown> }> = [];
  globalThis.fetch = (input, init) => {
    const url = String(input);
    calls.push({ url, body: JSON.parse(String(init?.body)) });
    if (url.includes("generativelanguage.googleapis.com")) {
      return Promise.resolve(Response.json(status === 200
        ? { candidates: [{ content: { parts: [{ text: "Google respondeu" }] }, finishReason: "STOP" }] }
        : { error: { code: status } }, { status }));
    }
    const frames = [
      { choices: [{ index: 0, delta: { content: '{"friendly_message":' }, finish_reason: null }] },
      { choices: [{ index: 0, delta: { content: '"Documento recebido"}' }, finish_reason: null }] },
      ...(!incomplete ? [{ choices: [{ index: 0, delta: {}, finish_reason: "stop" }] }] : []),
    ];
    return Promise.resolve(new Response(frames.map(frame => `data: ${JSON.stringify(frame)}\n\n`).join("") + "data: [DONE]\n\n", { headers: { "Content-Type": "text/event-stream" } }));
  };
  try { await check(calls); }
  finally {
    globalThis.fetch = originalFetch;
    if (oldKey === undefined) Deno.env.delete("LOVABLE_API_KEY"); else Deno.env.set("LOVABLE_API_KEY", oldKey);
  }
}

const request = { model: "gemini-flash-latest", max_tokens: 2048, messages: [{ role: "user", content: "Responda em JSON" }], response_format: { type: "json_object" } };

Deno.test("Créditos Google esgotados usam uma única recuperação e concluem o JSON", async () => {
  await withTransport(402, async calls => {
    const response = await fetchAiCompletions(request, "AIza-test-only");
    assertEquals(response.status, 200);
    assertEquals((await response.json()).choices[0].message.content, '{"friendly_message":"Documento recebido"}');
    assertEquals(calls.length, 2);
    assertEquals(calls[1].body.model, "google/gemini-3-flash-preview");
    assertEquals(calls[1].body.max_tokens, 2048);
    assertEquals(calls[1].body.response_format, { type: "json_object" });
  });
});

for (const status of [200, 400, 401, 403, 429, 500, 503]) {
  Deno.test(`Google ${status} não é reenviado para outro provedor`, async () => {
    await withTransport(status, async calls => {
      const response = await fetchAiCompletions(request, "AIza-test-only");
      assertEquals(response.status, status);
      await response.body?.cancel();
      assertEquals(calls.length, 1);
    });
  });
}

Deno.test("Recuperação preserva PDF, áudio, imagem, instruções e modelo de análise", async () => {
  await withTransport(402, async calls => {
    const messages = [
      { role: "system", content: "Somente os dados autorizados" },
      { role: "user", content: [
        { type: "file", file: { filename: "document.pdf", file_data: "data:application/pdf;base64,dGVzdA==" } },
        { type: "file", file: { filename: "audio.webm", file_data: "data:audio/webm;codecs=opus;base64,dGVzdA==" } },
        { type: "image_url", image_url: { url: "data:image/png;base64,dGVzdA==" } },
      ] },
    ];
    const response = await fetchAiCompletions({ ...request, model: "gemini-pro-latest", messages }, "AIza-test-only");
    assertEquals(response.status, 200);
    await response.body?.cancel();
    assertEquals(calls[1].body.model, "google/gemini-3.1-pro-preview");
    assertEquals(calls[1].body.messages, messages);
  });
});

Deno.test("Stream incompleto não é tratado como conclusão nem reenviado", async () => {
  await withTransport(402, async calls => {
    const response = await fetchAiCompletions(request, "AIza-test-only");
    assertEquals(response.status, 502);
    assertStringIncludes((await response.json()).error, "incompleta");
    assertEquals(calls.length, 2);
  }, true);
});