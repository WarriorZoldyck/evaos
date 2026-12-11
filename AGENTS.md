# Security boundaries

- Native Gemini payment rejections may use the SDK-managed AI fallback; never replay unknown outcomes or access denials, and consume fallback streams fully before transaction parsing.

- Installment previews and split validation receive the transaction type explicitly; expense card payments preserve the payer's card/account and never enter terminal MDR processing, so purchases cannot become receivables.

- Statement fingerprints must distinguish identical occurrences across all source rows and reuse those keys for dedupe, creation and grouped links; legitimate repeated bank movements must not collide on import.

- Installment card receipts reuse PaymentMethodFields and MdrInfoCard; keep modality selection mounted while choosing a terminal so the method and terminal cannot reset each other.

- Edge functions must validate caller authority before privileged writes; shared access guards centralize secret, company-owner and document-path checks to prevent cross-tenant access.
- CSV exports must use `src/lib/csvSecurity.ts` for every cell so stored user text cannot execute spreadsheet formulas.
- System-only database maintenance RPCs are executable only by trusted service clients; scheduled database jobs retain their owner privileges.
- Payment-backed checkout must persist pending until provider-confirmed payment; free courtesy grants remain administrative to avoid unverified entitlement.
- Chat accepts reconstructed user/assistant messages and supported inline media only; personalization never overrides authorization or action boundaries.
- Shared clinic access must be hardened together with the consuming application's authenticated session; do not reopen anonymous subscriber lookup or trust browser-side password comparisons for compatibility.
- Budget approval notifications use persisted pending-to-transaction identity, caller RLS/writer checks and a server-only unique send ledger; never infer approval from response text or the latest record.- DOM guard: index.html declares pt-BR + notranslate and src/main.tsx patches removeChild/insertBefore; browser translators crashed React into white screens.
