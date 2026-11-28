import { useState, useEffect } from "react";
import { format, addMonths } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useEffectiveUserId } from "@/hooks/useEffectiveUserId";
import { useCompany } from "@/contexts/CompanyContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { useClosedCycles, findClosedCycleForTransaction } from "@/hooks/useClosedCycles";
import { Loader2, AlertCircle, ArrowRight, ArrowLeft, Lock } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Plus, Trash2 } from "lucide-react";
import { LIQUIDATION_METHODS, parseAccount, splitsRemaining, validateSplits, type PaymentSplit } from "@/lib/paymentSplit";

interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: "receita" | "despesa";
  payment_date: string;
  bank_account_id: string | null;
  series_id: string | null;
  credit_card_id: string | null;
  category?: string;
  subcategory?: string | null;
  subcategory2?: string | null;
  installment_number?: number | null;
  installments_total?: number | null;
  original_amount?: number | null;
  payment_method?: string | null;
  wallet_id?: string | null;
  competence_date?: string | null;
  client_id?: string | null;
  supplier_id?: string | null;
  contact_name?: string | null;
}

interface LiquidateModalProps {
  transaction: Transaction | null;
  bulkTransactionIds?: string[];
  onClose: () => void;
  onSuccess: () => void;
}

interface BankAccount {
  id: string;
  name: string;
}

type DifferenceAction =
  | "discard"
  | "create_pending"
  | "apply_interest"
  | "redistribute";

type ExcessAction =
  | "register_as_is"
  | "create_separate";

const formatCurrency = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function LiquidateModal({ transaction, bulkTransactionIds, onClose, onSuccess }: LiquidateModalProps) {
  const { user } = useAuth();
  const effectiveUserId = useEffectiveUserId();
  const { selectedCompanyId, isPersonal } = useCompany();
  const { toast } = useToast();

  // Step 1 fields
  const [finalAmount, setFinalAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [accountId, setAccountId] = useState("");
  const [notes, setNotes] = useState("");
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [wallets, setWallets] = useState<BankAccount[]>([]);
  const [method, setMethod] = useState("");
  const [splitMode, setSplitMode] = useState(false);
  const [splits, setSplits] = useState<PaymentSplit[]>([]);
  const [saving, setSaving] = useState(false);

  // Series liquidation scope
  const [seriesScope, setSeriesScope] = useState<"only" | "all">("only");

  // Credit card bill installment
  const [parcelarFatura, setParcelarFatura] = useState(false);
  const [faturaInstallments, setFaturaInstallments] = useState("2");
  const [faturaInterest, setFaturaInterest] = useState("0");

  // Step management
  const [step, setStep] = useState(1);

  // Step 2: difference handling
  const [differenceAction, setDifferenceAction] = useState<DifferenceAction>("discard");
  const [interestRate, setInterestRate] = useState("0");
  const [excessAction, setExcessAction] = useState<ExcessAction>("register_as_is");
  const [excessDescription, setExcessDescription] = useState("");

  // Series info for redistribution preview
  const [pendingInstallmentsCount, setPendingInstallmentsCount] = useState(0);
  const [pendingInstallments, setPendingInstallments] = useState<Array<{ id: string; installment_number: number | null; amount: number; payment_date: string }>>([]);

  const isBulk = bulkTransactionIds && bulkTransactionIds.length > 1;

  useEffect(() => {
    if (!transaction || !user || !effectiveUserId) return;

    setFinalAmount(String(transaction.amount));
    setPaymentDate(format(new Date(), "yyyy-MM-dd"));
    setAccountId(transaction.wallet_id ? `wallet:${transaction.wallet_id}` : transaction.bank_account_id ? `bank:${transaction.bank_account_id}` : "");
    setMethod(transaction.payment_method || "");
    setSplitMode(false);
    setSplits([]);
    setNotes("");
    setSeriesScope("only");
    setParcelarFatura(false);
    setFaturaInstallments("2");
    setFaturaInterest("0");
    setStep(1);
    setDifferenceAction("discard");
    setInterestRate("0");
    setExcessAction("register_as_is");
    setExcessDescription("");
    setPendingInstallmentsCount(0);
    setPendingInstallments([]);
    const fetchAccounts = async () => {
      let query = supabase.from("bank_accounts").select("id, name").eq("user_id", effectiveUserId);
      if (isPersonal) {
        query = query.is("company_id", null);
      } else if (selectedCompanyId) {
        query = query.eq("company_id", selectedCompanyId);
      }
      const { data } = await query.order("name");
      if (data) setAccounts(data);
      let wq = supabase.from("wallets").select("id, name").eq("user_id", effectiveUserId);
      if (isPersonal) wq = wq.is("company_id", null);
      else if (selectedCompanyId) wq = wq.eq("company_id", selectedCompanyId);
      const { data: w } = await wq.order("name");
      if (w) setWallets(w);
    };

    fetchAccounts();

    // If part of a series, fetch pending installments with details
    if (transaction.series_id) {
      supabase
        .from("transactions")
        .select("id, installment_number, amount, payment_date")
        .eq("user_id", effectiveUserId)
        .eq("series_id", transaction.series_id)
        .eq("status", "Pendente")
        .neq("id", transaction.id)
        .order("installment_number", { ascending: true })
        .then(({ data, count }) => {
          setPendingInstallmentsCount(data?.length || 0);
          setPendingInstallments(data || []);
        });
    }
  }, [transaction, user, effectiveUserId, selectedCompanyId, isPersonal]);

  const originalAmount = transaction?.amount || 0;
  const finalAmountNum = Number(finalAmount) || 0;
  const difference = Math.round((originalAmount - finalAmountNum) * 100) / 100;
  const hasDifference = seriesScope === "only" && !isBulk && Math.abs(difference) >= 0.01;
  const isUnderpayment = difference > 0;
  const isOverpayment = difference < 0;
  const absDifference = Math.abs(difference);

  const hasSeries = !!transaction?.series_id && pendingInstallmentsCount > 0;

  // Interest calculation for underpayment
  const interestRateNum = Number(interestRate) || 0;
  const interestAmount = Math.round(absDifference * (interestRateNum / 100) * 100) / 100;
  const totalWithInterest = Math.round((absDifference + interestAmount) * 100) / 100;

  // Redistribution preview
  const newAmountPerInstallment = hasSeries && pendingInstallmentsCount > 0
    ? Math.round(((originalAmount * pendingInstallmentsCount + difference) / pendingInstallmentsCount) * 100) / 100
    : 0;

  const acctFields = { ...parseAccount(accountId), ...(method ? { payment_method: method } : {}) };
  const { cycles: closedCycles, isTransactionCycleClosed } = useClosedCycles();
  const sourceClosedCycle = transaction ? isTransactionCycleClosed(transaction) : null;
  const targetClosedCycle = findClosedCycleForTransaction(closedCycles, {
    credit_card_id: transaction?.credit_card_id || acctFields.credit_card_id || null,
    bank_account_id: acctFields.bank_account_id || transaction?.bank_account_id || null,
    payment_date: paymentDate,
  });
  const closedCycle = sourceClosedCycle || targetClosedCycle;
  const canSplit = !isBulk && seriesScope === "only";
  const splitError = splitMode && canSplit ? validateSplits(finalAmountNum, splits) : null;
  const startSplit = () => {
    const half = Math.round((finalAmountNum / 2) * 100) / 100;
    setSplits([
      { method: method || "Dinheiro", account: accountId, amount: half },
      { method: "", account: "", amount: Math.round((finalAmountNum - half) * 100) / 100 },
    ]);
    setSplitMode(true);
  };
  const updateSplit = (i: number, patch: Partial<PaymentSplit>) =>
    setSplits((prev) => prev.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));

  const handleNext = () => {
    if (splitError || closedCycle) return;
    if (hasDifference) {
      setStep(2);
    } else {
      handleLiquidate();
    }
  };

  const handleLiquidate = async () => {
    if (!transaction || !user) return;
    if (closedCycle) {
      toast({
        title: "Mês fechado",
        description: `Fechado em ${new Date(closedCycle.closed_at).toLocaleDateString("pt-BR")}. Reabra o mês para dar baixa.`,
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    const useSplit = splitMode && canSplit && splits.length > 0;

    try {
      if (isBulk) {
        const { error } = await supabase
          .from("transactions")
          .update({
            status: "Pago" as const,
            payment_date: paymentDate,
            ...acctFields,
            liquidation_notes: notes || null,
          })
          .in("id", bulkTransactionIds!);
        if (error) throw error;
      } else if (transaction.series_id && seriesScope === "all") {
        const { error } = await supabase
          .from("transactions")
          .update({
            status: "Pago" as const,
            payment_date: paymentDate,
            ...acctFields,
            liquidation_notes: notes || null,
          })
          .eq("series_id", transaction.series_id)
          .eq("status", "Pendente");
        if (error) throw error;
      } else {
        // Liquidate this single transaction
        const { error } = await supabase
          .from("transactions")
          .update({
            status: "Pago" as const,
            amount: useSplit ? Number(splits[0].amount) : finalAmountNum,
            payment_date: paymentDate,
            ...(useSplit ? { ...parseAccount(splits[0].account), payment_method: splits[0].method } : acctFields),
            liquidation_notes: notes || null,
          })
          .eq("id", transaction.id);
        if (error) throw error;

        if (useSplit && splits.length > 1) {
          const extra = splits.slice(1).map((sp) => ({
            user_id: effectiveUserId,
            company_id: isPersonal ? null : selectedCompanyId,
            type: transaction.type,
            description: `${transaction.description} (${sp.method})`,
            amount: Number(sp.amount),
            payment_date: paymentDate,
            competence_date: transaction.competence_date || paymentDate,
            status: "Pago" as const,
            category: transaction.category || "Outros",
            subcategory: transaction.subcategory || null,
            subcategory2: transaction.subcategory2 || null,
            client_id: transaction.client_id || null,
            supplier_id: transaction.supplier_id || null,
            contact_name: transaction.contact_name || null,
            parent_id: transaction.id,
            payment_method: sp.method,
            ...parseAccount(sp.account),
            liquidation_notes: notes ? `${notes} • Pagamento dividido` : "Pagamento dividido",
          }));
          const { error: splitErr } = await supabase.from("transactions").insert(extra);
          if (splitErr) throw splitErr;
        }

        // Handle difference actions
        if (hasDifference && isUnderpayment) {
          await handleUnderpaymentAction(transaction);
        } else if (hasDifference && isOverpayment) {
          await handleOverpaymentAction(transaction);
        }
      }

      // Create installment transactions if parcelar fatura
      if (parcelarFatura && transaction.credit_card_id && !isBulk) {
        const parcelas = Number(faturaInstallments);
        const juros = Number(faturaInterest);
        const totalComJuros = finalAmountNum * (1 + juros / 100);
        const valorParcela = Math.round((totalComJuros / parcelas) * 100) / 100;
        const seriesId = crypto.randomUUID();

        const installments = [];
        for (let i = 0; i < parcelas; i++) {
          const payDate = addMonths(new Date(paymentDate), i + 1);
          installments.push({
            user_id: effectiveUserId,
            company_id: isPersonal ? null : selectedCompanyId,
            type: transaction.type,
            description: `${transaction.description} (Parcela Fatura ${i + 1}/${parcelas})`,
            amount: valorParcela,
            payment_date: format(payDate, "yyyy-MM-dd"),
            competence_date: format(payDate, "yyyy-MM-dd"),
            status: "Pendente" as const,
            category: "Cartão de Crédito",
            ...acctFields,
            credit_card_id: transaction.credit_card_id,
            parent_id: transaction.id,
            series_id: seriesId,
            installment_number: i + 1,
            installments_total: parcelas,
            original_amount: totalComJuros,
            notes: juros > 0 ? `Juros de ${juros}% sobre fatura parcelada` : null,
          });
        }

        const { error: instError } = await supabase.from("transactions").insert(installments);
        if (instError) throw instError;
      }

      toast({
        title: isBulk ? "Fatura liquidada!" : "Lançamento liquidado!",
        description: buildSuccessDescription(transaction),
      });
      onSuccess();
    } catch (error: any) {
      toast({
        title: "Erro ao liquidar",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUnderpaymentAction = async (t: Transaction) => {
    if (!user) return;

    switch (differenceAction) {
      case "discard":
        // Nothing extra to do
        break;

      case "create_pending": {
        const { error } = await supabase.from("transactions").insert({
          user_id: effectiveUserId,
          company_id: isPersonal ? null : selectedCompanyId,
          type: t.type,
          description: `${t.description} (Saldo restante)`,
          amount: absDifference,
          payment_date: t.payment_date,
          competence_date: t.payment_date,
          status: "Pendente" as const,
          category: t.category || "Outros",
          subcategory: t.subcategory || null,
          subcategory2: t.subcategory2 || null,
          ...acctFields,
        });
        if (error) throw error;
        break;
      }

      case "apply_interest": {
        const { error } = await supabase.from("transactions").insert({
          user_id: effectiveUserId,
          company_id: isPersonal ? null : selectedCompanyId,
          type: t.type,
          description: `${t.description} (Saldo + juros ${interestRate}%)`,
          amount: totalWithInterest,
          payment_date: t.payment_date,
          competence_date: t.payment_date,
          status: "Pendente" as const,
          category: t.category || "Outros",
          subcategory: t.subcategory || null,
          subcategory2: t.subcategory2 || null,
          ...acctFields,
        });
        if (error) throw error;
        break;
      }

      case "redistribute": {
        if (!t.series_id) break;
        // Calculate what the remaining installments should total
        // The difference is the amount NOT paid on this installment
        // Add it evenly to the pending ones
        const { data: pending } = await supabase
          .from("transactions")
          .select("id, amount")
          .eq("series_id", t.series_id)
          .eq("status", "Pendente")
          .neq("id", t.id)
          .order("installment_number", { ascending: true });

        if (pending && pending.length > 0) {
          const currentTotal = pending.reduce((sum, p) => sum + p.amount, 0);
          const newTotal = currentTotal + absDifference;
          const perInstallment = Math.round((newTotal / pending.length) * 100) / 100;

          const ids = pending.map((p) => p.id);
          const { error } = await supabase
            .from("transactions")
            .update({ amount: perInstallment })
            .in("id", ids);
          if (error) throw error;
        }
        break;
      }
    }
  };

  const handleOverpaymentAction = async (t: Transaction) => {
    if (!user) return;

    if (excessAction === "create_separate") {
      const { error } = await supabase.from("transactions").insert({
        user_id: effectiveUserId,
        company_id: isPersonal ? null : selectedCompanyId,
        type: t.type,
        description: excessDescription || `${t.description} (Excedente)`,
        amount: absDifference,
        payment_date: paymentDate,
        competence_date: paymentDate,
        status: "Pago" as const,
        category: t.category || "Outros",
        bank_account_id: accountId || null,
      });
      if (error) throw error;
    }
    // "register_as_is" — nothing extra
  };

  const buildSuccessDescription = (t: Transaction) => {
    if (isBulk) return `${bulkTransactionIds!.length} lançamentos da fatura marcados como pagos.`;
    if (seriesScope === "all") return `Todos os pendentes da série "${t.description}" foram liquidados.`;

    let msg = `"${t.description}" marcado como pago.`;
    if (parcelarFatura) msg += ` ${faturaInstallments} parcelas criadas.`;
    if (hasDifference && isUnderpayment) {
      if (differenceAction === "create_pending") msg += ` Lançamento pendente de ${formatCurrency(absDifference)} criado.`;
      if (differenceAction === "apply_interest") msg += ` Lançamento com juros de ${formatCurrency(totalWithInterest)} criado.`;
      if (differenceAction === "redistribute") msg += ` Saldo redistribuído entre ${pendingInstallmentsCount} parcelas.`;
    }
    if (hasDifference && isOverpayment && excessAction === "create_separate") {
      msg += ` Excedente de ${formatCurrency(absDifference)} registrado separadamente.`;
    }
    return msg;
  };

  const totalComJuros = parcelarFatura
    ? finalAmountNum * (1 + Number(faturaInterest) / 100)
    : 0;
  const valorParcela = parcelarFatura && Number(faturaInstallments) > 0
    ? Math.round((totalComJuros / Number(faturaInstallments)) * 100) / 100
    : 0;

  const renderAccountItems = (preferWallet: boolean) => {
    const bankGroup = accounts.length > 0 && (
      <SelectGroup key="b"><SelectLabel>Contas bancárias</SelectLabel>
        {accounts.map((a) => <SelectItem key={a.id} value={`bank:${a.id}`}>{a.name}</SelectItem>)}
      </SelectGroup>
    );
    const walletGroup = (
      <SelectGroup key="w"><SelectLabel>Carteiras (dinheiro)</SelectLabel>
        {wallets.length > 0
          ? wallets.map((w) => <SelectItem key={w.id} value={`wallet:${w.id}`}>{w.name}</SelectItem>)
          : <div className="px-2 py-1.5 text-xs text-muted-foreground">Nenhuma carteira. Crie em Contas &gt; Carteiras.</div>}
      </SelectGroup>
    );
    return preferWallet ? [walletGroup, bankGroup] : [bankGroup, walletGroup];
  };

  return (
    <Dialog open={!!transaction} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isBulk ? "Liquidar Fatura" : "Liquidar Lançamento"}</DialogTitle>
          <DialogDescription>
            {step === 1
              ? "Confirme os dados para marcar como pago."
              : isUnderpayment
                ? "O valor é menor que o previsto. O que fazer com a diferença?"
                : "O valor é maior que o previsto. Como registrar o excedente?"}
          </DialogDescription>
        </DialogHeader>

        {transaction && step === 1 && (
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-sm font-medium text-foreground">{transaction.description}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {isBulk
                  ? `${bulkTransactionIds!.length} lançamentos • Total: ${formatCurrency(transaction.amount)}`
                  : transaction.type === "receita" ? "Receita" : "Despesa"}
              </p>
            </div>

            {/* Series liquidation option */}
            {transaction.series_id && !isBulk && (
              <div className="rounded-lg border border-border p-3 space-y-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Este lançamento faz parte de uma série</span>
                </div>
                <RadioGroup value={seriesScope} onValueChange={(v) => setSeriesScope(v as "only" | "all")}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="only" id="scope-only" />
                    <Label htmlFor="scope-only" className="text-sm">Liquidar somente este</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="all" id="scope-all" />
                    <Label htmlFor="scope-all" className="text-sm">Liquidar todos pendentes da série</Label>
                  </div>
                </RadioGroup>
              </div>
            )}

            {!isBulk && (
              <div className="space-y-2">
                <Label htmlFor="finalAmount">Valor Final (R$)</Label>
                <Input
                  id="finalAmount"
                  type="number"
                  step="0.01"
                  value={finalAmount}
                  onChange={(e) => setFinalAmount(e.target.value)}
                  disabled={seriesScope === "all"}
                />
                {hasDifference && (
                  <p className={`text-xs ${isUnderpayment ? "text-amber-600 dark:text-amber-400" : "text-blue-600 dark:text-blue-400"}`}>
                    {isUnderpayment
                      ? `Pagamento parcial: ${formatCurrency(absDifference)} a menos`
                      : `Pagamento excedente: ${formatCurrency(absDifference)} a mais`}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="paymentDate">Data de Pagamento</Label>
              <Input
                id="paymentDate"
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
              />
            </div>

            {!splitMode && (
              <>
                <div className="space-y-2">
                  <Label>Forma de pagamento</Label>
                  <Select value={method} onValueChange={setMethod}>
                    <SelectTrigger><SelectValue placeholder="Selecione a forma" /></SelectTrigger>
                    <SelectContent>
                      {LIQUIDATION_METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="account">Conta ou carteira</Label>
                  <Select value={accountId} onValueChange={setAccountId}>
                    <SelectTrigger><SelectValue placeholder="Selecione uma conta" /></SelectTrigger>
                    <SelectContent>{renderAccountItems(method === "Dinheiro")}</SelectContent>
                  </Select>
                </div>
                {canSplit && (
                  <Button type="button" variant="outline" size="sm" onClick={startSplit} disabled={finalAmountNum <= 0}>
                    <Plus className="h-4 w-4 mr-1" /> Dividir pagamento (ex.: dinheiro + cartão)
                  </Button>
                )}
              </>
            )}

            {splitMode && canSplit && (
              <div className="rounded-lg border border-border p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Pagamento dividido</span>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setSplitMode(false)}>Cancelar divisão</Button>
                </div>
                {splits.map((sp, i) => (
                  <div key={i} className="space-y-2 rounded-md bg-muted/30 p-2">
                    <div className="flex gap-2">
                      <Select value={sp.method} onValueChange={(v) => updateSplit(i, { method: v })}>
                        <SelectTrigger className="flex-1"><SelectValue placeholder="Forma" /></SelectTrigger>
                        <SelectContent>
                          {LIQUIDATION_METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Input type="number" step="0.01" className="w-28" value={sp.amount}
                        onChange={(e) => updateSplit(i, { amount: Number(e.target.value) })} />
                      {splits.length > 1 && (
                        <Button type="button" variant="ghost" size="icon" aria-label="Remover parte"
                          onClick={() => setSplits((p) => p.filter((_, idx) => idx !== i))}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <Select value={sp.account} onValueChange={(v) => updateSplit(i, { account: v })}>
                      <SelectTrigger><SelectValue placeholder="Conta ou carteira" /></SelectTrigger>
                      <SelectContent>{renderAccountItems(sp.method === "Dinheiro")}</SelectContent>
                    </Select>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm"
                  onClick={() => setSplits((p) => [...p, { method: "", account: "", amount: Math.max(0, splitsRemaining(finalAmountNum, p)) }])}>
                  <Plus className="h-4 w-4 mr-1" /> Adicionar parte
                </Button>
                {splitError
                  ? <p className="text-xs text-destructive">{splitError}</p>
                  : <p className="text-xs text-muted-foreground">Soma confere com o valor final.</p>}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="notes">Observações (opcional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Anotações sobre a liquidação..."
                rows={2}
              />
            </div>

            {/* Credit card bill installment */}
            {transaction.credit_card_id && !isBulk && (
              <div className="rounded-lg border border-border p-3 space-y-3">
                <div className="flex items-center gap-3">
                  <Switch
                    id="parcelar-fatura"
                    checked={parcelarFatura}
                    onCheckedChange={setParcelarFatura}
                  />
                  <Label htmlFor="parcelar-fatura" className="text-sm font-medium">
                    Parcelar esta fatura
                  </Label>
                </div>

                {parcelarFatura && (
                  <div className="space-y-3 pl-2 border-l-2 border-primary/20 ml-2">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Nº de parcelas</Label>
                        <Input
                          type="number"
                          min="2"
                          max="48"
                          value={faturaInstallments}
                          onChange={(e) => setFaturaInstallments(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Taxa de juros (%)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={faturaInterest}
                          onChange={(e) => setFaturaInterest(e.target.value)}
                        />
                      </div>
                    </div>

                    {totalComJuros > 0 && (
                      <div className="rounded bg-muted/50 p-2 space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Valor original</span>
                          <span>{formatCurrency(finalAmountNum)}</span>
                        </div>
                        {Number(faturaInterest) > 0 && (
                          <div className="flex justify-between text-destructive">
                            <span>Juros ({faturaInterest}%)</span>
                            <span>+{formatCurrency(totalComJuros - finalAmountNum)}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-semibold border-t pt-1">
                          <span>Total ({faturaInstallments}x)</span>
                          <span>{formatCurrency(totalComJuros)}</span>
                        </div>
                        <div className="flex justify-between text-muted-foreground">
                          <span>Valor da parcela</span>
                          <span>{formatCurrency(valorParcela)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Difference handling */}
        {transaction && step === 2 && (
          <div className="space-y-4">
            {/* Summary */}
            <div className="rounded-lg border border-border bg-muted/30 p-3 space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Valor original</span>
                <span className="font-medium">{formatCurrency(originalAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Valor pago</span>
                <span className="font-medium">{formatCurrency(finalAmountNum)}</span>
              </div>
              <Separator />
              <div className={`flex justify-between text-sm font-semibold ${isUnderpayment ? "text-amber-600 dark:text-amber-400" : "text-blue-600 dark:text-blue-400"}`}>
                <span>{isUnderpayment ? "Saldo restante" : "Excedente"}</span>
                <span>{formatCurrency(absDifference)}</span>
              </div>
            </div>

            {isUnderpayment && (
              <RadioGroup value={differenceAction} onValueChange={(v) => setDifferenceAction(v as DifferenceAction)}>
                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <RadioGroupItem value="discard" id="diff-discard" className="mt-0.5" />
                    <div>
                      <Label htmlFor="diff-discard" className="text-sm font-medium">Descartar a diferença</Label>
                      <p className="text-xs text-muted-foreground">Registrar apenas {formatCurrency(finalAmountNum)}</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-2">
                    <RadioGroupItem value="create_pending" id="diff-pending" className="mt-0.5" />
                    <div>
                      <Label htmlFor="diff-pending" className="text-sm font-medium">Criar lançamento pendente</Label>
                      <p className="text-xs text-muted-foreground">Novo lançamento de {formatCurrency(absDifference)} pendente na mesma categoria</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-2">
                    <RadioGroupItem value="apply_interest" id="diff-interest" className="mt-0.5" />
                    <div className="flex-1">
                      <Label htmlFor="diff-interest" className="text-sm font-medium">Aplicar juros/multa sobre o saldo</Label>
                      <p className="text-xs text-muted-foreground mb-2">Criar lançamento pendente com juros</p>
                      {differenceAction === "apply_interest" && (
                        <div className="space-y-2 pl-2 border-l-2 border-primary/20">
                          <div className="flex items-center gap-2">
                            <Label className="text-xs whitespace-nowrap">Taxa (%)</Label>
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              value={interestRate}
                              onChange={(e) => setInterestRate(e.target.value)}
                              className="h-8 text-sm"
                            />
                          </div>
                          <div className="rounded bg-muted/50 p-2 text-xs space-y-1">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Saldo</span>
                              <span>{formatCurrency(absDifference)}</span>
                            </div>
                            {interestRateNum > 0 && (
                              <div className="flex justify-between text-destructive">
                                <span>Juros ({interestRate}%)</span>
                                <span>+{formatCurrency(interestAmount)}</span>
                              </div>
                            )}
                            <div className="flex justify-between font-semibold border-t pt-1">
                              <span>Total pendente</span>
                              <span>{formatCurrency(totalWithInterest)}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {hasSeries && (
                    <div className="flex items-start space-x-2">
                      <RadioGroupItem value="redistribute" id="diff-redistribute" className="mt-0.5" />
                      <div>
                        <Label htmlFor="diff-redistribute" className="text-sm font-medium">Redistribuir entre parcelas restantes</Label>
                        <p className="text-xs text-muted-foreground">
                          Dividir {formatCurrency(absDifference)} entre {pendingInstallmentsCount} parcela{pendingInstallmentsCount > 1 ? "s" : ""} pendente{pendingInstallmentsCount > 1 ? "s" : ""}
                        </p>
                        {differenceAction === "redistribute" && (
                          <div className="rounded bg-muted/50 p-2 mt-2 text-xs space-y-2">
                            <p className="text-muted-foreground">
                              Cada parcela receberá +{formatCurrency(Math.round((absDifference / pendingInstallmentsCount) * 100) / 100)} adicional
                            </p>
                            {pendingInstallments.length > 0 && (
                              <div className="border rounded border-border overflow-hidden">
                                <table className="w-full text-xs">
                                  <thead>
                                    <tr className="bg-muted/50">
                                      <th className="text-left px-2 py-1 font-medium text-muted-foreground">Parcela</th>
                                      <th className="text-right px-2 py-1 font-medium text-muted-foreground">Atual</th>
                                      <th className="text-right px-2 py-1 font-medium text-muted-foreground">Novo</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {pendingInstallments.map((inst) => {
                                      const currentTotal = pendingInstallments.reduce((s, p) => s + p.amount, 0);
                                      const newTotal = currentTotal + absDifference;
                                      const newAmount = Math.round((newTotal / pendingInstallments.length) * 100) / 100;
                                      return (
                                        <tr key={inst.id} className="border-t border-border">
                                          <td className="px-2 py-1">
                                            {inst.installment_number ? `#${inst.installment_number}` : format(new Date(inst.payment_date + "T00:00:00"), "dd/MM")}
                                          </td>
                                          <td className="text-right px-2 py-1 text-muted-foreground">{formatCurrency(inst.amount)}</td>
                                          <td className="text-right px-2 py-1 font-medium">{formatCurrency(newAmount)}</td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </RadioGroup>
            )}

            {isOverpayment && (
              <RadioGroup value={excessAction} onValueChange={(v) => setExcessAction(v as ExcessAction)}>
                <div className="space-y-3">
                  <div className="flex items-start space-x-2">
                    <RadioGroupItem value="register_as_is" id="excess-as-is" className="mt-0.5" />
                    <div>
                      <Label htmlFor="excess-as-is" className="text-sm font-medium">Registrar apenas o valor pago</Label>
                      <p className="text-xs text-muted-foreground">Salvar {formatCurrency(finalAmountNum)} sem ação extra</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-2">
                    <RadioGroupItem value="create_separate" id="excess-separate" className="mt-0.5" />
                    <div className="flex-1">
                      <Label htmlFor="excess-separate" className="text-sm font-medium">Criar lançamento separado para o excedente</Label>
                      <p className="text-xs text-muted-foreground mb-2">Ex: juros, multa, acréscimo</p>
                      {excessAction === "create_separate" && (
                        <div className="space-y-2 pl-2 border-l-2 border-primary/20">
                          <div className="space-y-1">
                            <Label className="text-xs">Descrição do excedente</Label>
                            <Input
                              value={excessDescription}
                              onChange={(e) => setExcessDescription(e.target.value)}
                              placeholder="Ex: Juros por atraso"
                              className="h-8 text-sm"
                            />
                          </div>
                          <div className="rounded bg-muted/50 p-2 text-xs">
                            <div className="flex justify-between font-semibold">
                              <span>Valor do lançamento separado</span>
                              <span>{formatCurrency(absDifference)}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </RadioGroup>
            )}
          </div>
        )}

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {closedCycle && (
            <div className="w-full rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive flex items-center gap-2 mb-1">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>
                Mês fechado em {new Date(closedCycle.closed_at).toLocaleDateString("pt-BR")}. Reabra o mês para dar baixa neste lançamento.
              </span>
            </div>
          )}
          {step === 2 && (
            <Button variant="outline" onClick={() => setStep(1)} disabled={saving} className="gap-1.5 mr-auto">
              <ArrowLeft className="h-3.5 w-3.5" /> Voltar
            </Button>
          )}
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          {step === 1 ? (
            <Button onClick={handleNext} disabled={saving || !!splitError || !!closedCycle} className="gap-1.5">
              {hasDifference ? (
                <>Próximo <ArrowRight className="h-3.5 w-3.5" /></>
              ) : (
                <>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Confirmar Liquidação
                </>
              )}
            </Button>
          ) : (
            <Button onClick={handleLiquidate} disabled={saving || !!closedCycle}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirmar Liquidação
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
