import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { evolutionSenderPhone } from "./sender.ts";

Deno.test("Evolution LID uses the verified alternate phone JID", () => {
  assertEquals(evolutionSenderPhone({ remoteJid: "104148779409550@lid", remoteJidAlt: "556493299500@s.whatsapp.net" }), "556493299500");
});
Deno.test("Evolution ordinary phone JID remains unchanged", () => {
  assertEquals(evolutionSenderPhone({ remoteJid: "553598418248@s.whatsapp.net" }), "553598418248");
});
Deno.test("Opaque LIDs and groups never become phone numbers", () => {
  assertEquals(evolutionSenderPhone({ remoteJid: "104148779409550@lid" }), "");
  assertEquals(evolutionSenderPhone({ remoteJid: "556493299500@g.us" }), "");
  assertEquals(evolutionSenderPhone(undefined), "");
});