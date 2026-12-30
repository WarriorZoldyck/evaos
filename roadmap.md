# Security hardening

## December 30 WhatsApp recovery
- [x] Identify seven unanswered messages from three clients in Evolution; none recorded in EVA today.
- [x] Restore the Evolution handler; live diagnostics succeed and all 13 sender/AI-fallback tests pass.
- [x] Recover six distinct requests as pending drafts: Renato 2, Érika 3, Sabrina 1; mark all seven original messages handled, including the repeated proof.
- [x] Send outage/recovery messages to all three clients; Evolution confirms DELIVERY_ACK for each notice.
- [ ] Érika must confirm the sorvete payment method and review its account/status before approval; all six drafts await client review and approval.

## AI credit outage
- [x] Confirm Google prepayment exhaustion in WhatsApp logs; preserve the Google-primary configuration.
- [x] Test the managed fallback: 10 regressions pass, including media preservation and no replay of access denials/unknown failures; real text and synthetic-PDF inference succeed.
- [x] Deploy all six consuming AI functions; live WhatsApp health succeeds and chat rejects invalid sessions.
- [ ] Restore Google billing and replace the rejected Google key: logs show depleted prepayment; the native-key test reports a leaked-key denial. Key replacement was not approved.
- [ ] Verify an authenticated WhatsApp/document interaction after Google recovery; the external project has no managed preview session.

## Expense installment regression
- [x] Separate expense card/account selection from receipt terminal processing and preserve the chosen card across installments.
- [x] Run expense and receipt regressions: complete form submission preserves two R$1,000 expense installments and the payer's card in both contexts; receipt terminal/MDR tests pass.
- [ ] Verify a real authenticated save; external Supabase does not provide a managed test session.

## Selected security findings (21)
- [x] Protect terminal recalculation, Hub plan/invitation checks and member-role lookup.
- [x] Remove financial and email data from selected server logs; neutralize Hub audit CSV formulas.
- [x] Keep EVA personalization outside privileged system instructions.
- [x] Bind Pluggy tokens, accounts and synchronization to the authenticated owner.
- [x] Restrict WhatsApp broadcasts to server-stored notices.
- [x] Run focused regressions, deploy affected functions and update only the selected findings.

## EVA approval history
- [x] Show each analysis once with its current status and add a pending-review shortcut.
- [x] Test status/tab rules, single and series highlighting, and no automatic approval; 198 tests, typecheck and preview build pass.
- [ ] Verify authenticated approval with Sabrina; blocked because this external Supabase project has no managed test session.

## May statement reconciliation
- [x] Investigate the empty-month duplicate warning; identical statement rows collide on the import fingerprint.
- [ ] Distinguish repeated occurrences consistently in dedupe, creation and grouped reconciliation; run import regressions.
- [ ] Verify authenticated import for Paula; blocked by unavailable managed session on external Supabase.

## Card installment form
- [x] Restore terminal selection and existing MDR/receipt details inside installments, preserving the cash-payment flow.
- [x] Run installment regressions: 24 tests pass, including terminal/account persistence and installment-specific MDR; preview build OK.
- [ ] Verify a real authenticated card installment save; external Supabase has no supported managed test session.

## WhatsApp update announcement
- [x] Correct reconciliation regressions: preserve unrelated-merchant rejection; recognize joined merchant names; all matching tests pass.
- [x] Move budget follow-up to successful approval in single, bulk and reconciliation flows; exact persisted record checks, registered-only totals and server-only duplicate prevention implemented and deployed. Live authenticated approval/send remains unverified.
- [ ] Validate audio and documents in an authenticated user flow; blocked if no supported test session exists.
- [x] Run release checks: all 162 tests pass and preview build is OK; deployed notification denies unauthenticated calls. Authenticated audio/document/pricing/approval flows remain unverified on external Supabase.
- [ ] Broadcast option 1 blocked: authenticated audio, documents and post-approval send remain unverified on external Supabase; original complete-conciliation/all-exports wording overclaims coverage. No messages sent.

- [ ] Close clinic data access: Eva Clinic Bridge uses browser-side password matching and anonymous CRUD; requires authentication migration in that project before RLS lockdown.
- [ ] Restore secure Clinic subscription verification: its browser calls the now-restricted check_eva_subscriber_by_email RPC; requires authenticated verification in the Clinic project, not reopening anonymous financial access.
- [x] Review financial access rules and privileged operations; protect maintenance, invitation acceptance, documents, banking and payment-backed checkout.
- [x] Add and run access regression tests; verify deployed unauthorized requests are denied.
- [ ] Rotate exposed Google credential: requires a replacement key issued in Google, not merely removal from source.
- [ ] Verify authenticated billing and document flows: external Supabase has no managed test session; public routes and access denials can be verified.
- [ ] Supabase settings: leaked-password protection, OTP lifetime and database update require owner dashboard configuration.