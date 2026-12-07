import { assertEquals } from "https://deno.land/std@0.224.0/assert/assert_equals.ts";
import { hasConfirmedEmail, hubMemberLimit } from "../_shared/hub-invitation-rules.ts";

const now = new Date("2026-12-07T12:00:00Z").getTime();
const future = "2027-01-07T12:00:00Z";
const past = "2026-12-06T12:00:00Z";

Deno.test("Hub permite convites com assinatura ativa dentro da vigência", () => {
  assertEquals(hubMemberLimit({ status: "active", current_period_end: future, plan: { max_hub_members: 4 } }, now), 4);
});

Deno.test("Hub bloqueia convites com assinatura vencida ou cancelada", () => {
  assertEquals(hubMemberLimit({ status: "active", current_period_end: past, plan: { max_hub_members: 4 } }, now), 0);
  assertEquals(hubMemberLimit({ status: "canceled", current_period_end: future, plan: { max_hub_members: 4 } }, now), 0);
  assertEquals(hubMemberLimit({ status: "expired", current_period_end: future, plan: { max_hub_members: 4 } }, now), 0);
});

Deno.test("Hub aceita somente trial vigente", () => {
  assertEquals(hubMemberLimit({ status: "trialing", trial_ends_at: future }, now), 3);
  assertEquals(hubMemberLimit({ status: "trialing", trial_ends_at: past, plan: { max_hub_members: 4 } }, now), 0);
});

Deno.test("Convite exige e-mail confirmado", () => {
  assertEquals(hasConfirmedEmail({ email_confirmed_at: "2026-12-07T10:00:00Z" }), true);
  assertEquals(hasConfirmedEmail({ confirmed_at: "2026-12-07T10:00:00Z" }), true);
  assertEquals(hasConfirmedEmail({ email_confirmed_at: null, confirmed_at: null }), false);
});
