import { assertEquals } from "https://deno.land/std@0.224.0/assert/assert_equals.ts";
import { canAccessPluggyItem, findPluggyAccountForIntegration } from "../_shared/pluggy.ts";

const userId = "11111111-1111-4111-8111-111111111111";
const otherUserId = "22222222-2222-4222-8222-222222222222";

Deno.test("Pluggy aceita item novo vinculado ao usuário do token", () => {
  assertEquals(canAccessPluggyItem({ clientUserId: userId }, [], userId), true);
});

Deno.test("Pluggy rejeita item sem vínculo ou vinculado a outro usuário", () => {
  assertEquals(canAccessPluggyItem({}, [], userId), false);
  assertEquals(canAccessPluggyItem({ clientUserId: otherUserId }, [], userId), false);
});

Deno.test("Pluggy rejeita item já registrado por outro usuário", () => {
  assertEquals(canAccessPluggyItem({ clientUserId: userId }, [{ user_id: otherUserId }], userId), false);
});

Deno.test("Pluggy mantém reconexão de integração legítima existente", () => {
  assertEquals(canAccessPluggyItem({}, [{ user_id: userId }], userId), true);
});

Deno.test("Pluggy sincroniza somente conta pertencente ao item vinculado", () => {
  const accounts = [{ id: "account-a" }, { id: "account-b" }];
  assertEquals(findPluggyAccountForIntegration(accounts, "account-b")?.id, "account-b");
  assertEquals(findPluggyAccountForIntegration(accounts, "outside-account"), null);
});
