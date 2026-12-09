import { useState } from "react";
import { Download, FileText, FileSpreadsheet, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useCompany } from "@/contexts/CompanyContext";
import { useEffectiveUserId } from "@/hooks/useEffectiveUserId";
import type { Transaction, TransactionFilters, Category, CreditCard, CardTerminalInfo } from "@/hooks/useTransactions";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { escapeCsvCell } from "@/lib/csvSecurity";

interface Props {
  filters: TransactionFilters;
  categories: Category[];
  allCategories: Category[];
  creditCards: CreditCard[];
  bankAccounts: { id: string; name: string }[];
  wallets: { id: string; name: string }[];
  suppliers: { id: string; name: string }[];
  clients: { id: string; name: string }[];
  cardTerminals?: CardTerminalInfo[];
}

const fmtBRL = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const fmtDate = (d: string | null) =>
  d ? new Date(d + "T00:00:00").toLocaleDateString("pt-BR") : "—";

export function ExportTransactionsButton({
  filters, allCategories, creditCards, bankAccounts, wallets, suppliers, clients, cardTerminals = [],
}: Props) {
  const { user } = useAuth();
  const effectiveUserId = useEffectiveUserId();
  const { selectedCompanyId, isPersonal } = useCompany();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const currentYear = new Date().getFullYear();
  const [periodMode, setPeriodMode] = useState<"current" | "year" | "custom" | "all">("current");
  const [selectedYear, setSelectedYear] = useState<string>(String(currentYear));
  const [customFrom, setCustomFrom] = useState<string>(filters.dateFrom || `${currentYear}-01-01`);
  const [customTo, setCustomTo] = useState<string>(filters.dateTo || `${currentYear}-12-31`);

  const resolveDateRange = (): { dateFrom?: string; dateTo?: string; label: string } => {
    if (periodMode === "year") {
      return {
        dateFrom: `${selectedYear}-01-01`,
        dateTo: `${selectedYear}-12-31`,
        label: `Ano ${selectedYear} (01/01/${selectedYear} a 31/12/${selectedYear})`,
      };
    }
    if (periodMode === "custom") {
      const label =
        customFrom && customTo
          ? `${fmtDate(customFrom)} a ${fmtDate(customTo)}`
          : customFrom
          ? `A partir de ${fmtDate(customFrom)}`
          : customTo
          ? `Até ${fmtDate(customTo)}`
          : "Personalizado";
      return { dateFrom: customFrom || undefined, dateTo: customTo || undefined, label };
    }
    if (periodMode === "all") {
      return { label: "Todos os lançamentos" };
    }
    return {
      dateFrom: filters.dateFrom,
      dateTo: filters.dateTo,
      label:
        filters.dateFrom && filters.dateTo
          ? `${fmtDate(filters.dateFrom)} a ${fmtDate(filters.dateTo)}`
          : "Filtro atual da tela",
    };
  };

  const accountName = (t: Transaction) => {
    if (t.bank_account_id) return bankAccounts.find((a) => a.id === t.bank_account_id)?.name || "—";
    if (t.wallet_id) return wallets.find((w) => w.id === t.wallet_id)?.name || "—";
    if (t.credit_card_id) return creditCards.find((c) => c.id === t.credit_card_id)?.name || "—";
    return "—";
  };

  const originName = (t: Transaction) => {
    if (t.credit_card_id) {
      const card = creditCards.find((c) => c.id === t.credit_card_id);
      if (!card) return "Cartão de Crédito";
      const digits = card.last_four_digits?.trim();
      if (digits && !card.name.includes(digits)) {
        return `Cartão: ${card.name} (final ${digits})`;
      }
      return `Cartão: ${card.name}`;
    }
    if (t.card_terminal_id) {
      const term = cardTerminals.find((ct) => ct.id === t.card_terminal_id);
      return term ? `Maquininha: ${term.name}` : "Maquininha";
    }
    if (t.wallet_id) {
      const w = wallets.find((wl) => wl.id === t.wallet_id);
      return w ? `Carteira: ${w.name}` : "Carteira";
    }
    if (t.bank_account_id) {
      const b = bankAccounts.find((ba) => ba.id === t.bank_account_id);
      return b ? `Banco: ${b.name}` : "Banco";
    }
    return "—";
  };

  const methodName = (t: Transaction) => {
    if (t.payment_method) return t.payment_method;
    if (t.credit_card_id) return "Cartão de Crédito";
    return "—";
  };

  const terminalFeeInfo = (t: Transaction) => {
    if (!t.card_terminal_id) return "—";
    const term = cardTerminals.find((ct) => ct.id === t.card_terminal_id);
    const termLabel = term?.name || "Maquininha";
    const orig = Number(t.original_amount);
    const net = Number(t.amount);
    if (t.original_amount != null && orig > net) {
      const fee = Math.round((orig - net) * 100) / 100;
      const pct = ((fee / orig) * 100).toFixed(2).replace(".", ",");
      return `${termLabel} (Taxa: ${fmtBRL(fee)} / ${pct}%)`;
    }
    return termLabel;
  };

  const categoryName = (t: Transaction) => {
    const cat = allCategories.find((c) => c.id === t.category || c.name === t.category);
    return cat?.name || t.category || "—";
  };

  const subcategoryName = (t: Transaction) => {
    if (!t.subcategory) return "—";
    const cat = allCategories.find((c) => c.id === t.subcategory || c.name === t.subcategory);
    return cat?.name || t.subcategory || "—";
  };

  const subcategory2Name = (t: Transaction) => {
    if (!t.subcategory2) return "—";
    const cat = allCategories.find((c) => c.id === t.subcategory2 || c.name === t.subcategory2);
    return cat?.name || t.subcategory2 || "—";
  };

  const contactName = (t: Transaction) => {
    if (t.supplier_id) return suppliers.find((s) => s.id === t.supplier_id)?.name || t.contact_name || "—";
    if (t.client_id) return clients.find((c) => c.id === t.client_id)?.name || t.contact_name || "—";
    return t.contact_name || "—";
  };

  const fetchAll = async (): Promise<Transaction[]> => {
    if (!user || !effectiveUserId) return [];

    let query = supabase.from("transactions").select("*").eq("user_id", effectiveUserId);
    if (isPersonal) query = query.is("company_id", null);
    else if (selectedCompanyId) query = query.eq("company_id", selectedCompanyId);

    if (filters.type !== "todos") query = query.eq("type", filters.type);
    if (filters.status !== "todos") query = query.eq("status", filters.status);
    if (filters.search.trim()) {
      const s = filters.search.trim();
      query = query.or(`description.ilike.%${s}%,contact_name.ilike.%${s}%`);
    }
    if (filters.categoryId === "__sem_categoria__") {
      query = query.or("category.is.null,category.eq.");
    } else if (filters.categoryId) {
      const selectedCat = allCategories.find((c) => c.id === filters.categoryId);
      const childCats = allCategories.filter((c) => c.parent_id === filters.categoryId);
      const allIds = [filters.categoryId, ...childCats.map((c) => c.id)];
      const allNames = [selectedCat?.name, ...childCats.map((c) => c.name)].filter(Boolean);
      const conditions = [
        ...allIds.map((id) => `category.eq.${id}`),
        ...allNames.map((name) => `category.eq.${name}`),
      ];
      query = query.or(conditions.join(","));
    }
    const { dateFrom, dateTo } = resolveDateRange();
    if (dateFrom) query = query.gte("payment_date", dateFrom);
    if (dateTo) query = query.lte("payment_date", dateTo);
    if (filters.accountId) {
      const [accType, ...idParts] = filters.accountId.split(":");
      const accId = idParts.join(":");
      if (accType === "bank") query = query.eq("bank_account_id", accId);
      else if (accType === "wallet") query = query.eq("wallet_id", accId);
      else if (accType === "card") {
        const children = creditCards.filter((c) => c.parent_card_id === accId);
        if (children.length > 0) query = query.in("credit_card_id", [accId, ...children.map((c) => c.id)]);
        else query = query.eq("credit_card_id", accId);
      }
    }
    if (filters.supplierId) query = query.eq("supplier_id", filters.supplierId);
    if (filters.clientId) query = query.eq("client_id", filters.clientId);

    const ascending = filters.sortOrder === "asc";
    query = query.order("payment_date", { ascending }).order("created_at", { ascending });

    // Paginate to bypass 1000-row Supabase limit
    const all: Transaction[] = [];
    const batch = 1000;
    let offset = 0;
    while (true) {
      const { data, error } = await query.range(offset, offset + batch - 1);
      if (error) throw error;
      if (!data || data.length === 0) break;
      all.push(...(data as Transaction[]));
      if (data.length < batch) break;
      offset += batch;
      if (offset > 50000) break; // safety
    }
    return all;
  };

  const buildRows = (txs: Transaction[]) =>
    txs.map((t) => ({
      data: fmtDate(t.payment_date),
      competencia: fmtDate(t.competence_date),
      descricao: t.description,
      contato: contactName(t),
      categoria: categoryName(t),
      subcategoria: subcategoryName(t),
      subcategoria2: subcategory2Name(t),
      conta: accountName(t),
      metodo: methodName(t),
      origem: originName(t),
      maquininhaTaxa: terminalFeeInfo(t),
      tipo: t.type === "receita" ? "Receita" : "Despesa",
      status: t.status,
      sign: t.type === "receita" ? 1 : -1,
      valor: t.type === "receita" ? Number(t.amount) : -Number(t.amount),
      valorFmt: t.type === "receita" ? fmtBRL(Number(t.amount)) : "-" + fmtBRL(Number(t.amount)),
    }));

  const exportCSV = async () => {
    setLoading(true);
    try {
      const txs = await fetchAll();
      if (txs.length === 0) {
        toast({ title: "Nenhum lançamento para exportar" });
        return;
      }
      const rows = buildRows(txs);
      const header = ["Data", "Competência", "Descrição", "Contato", "Categoria", "Subcategoria", "Subcategoria 2", "Conta", "Método", "Cartão / Origem", "Maquininha / Taxa", "Tipo", "Status", "Valor"];
      const csv = [
        header.join(";"),
        ...rows.map((r) =>
          [r.data, r.competencia, r.descricao, r.contato, r.categoria, r.subcategoria, r.subcategoria2, r.conta, r.metodo, r.origem, r.maquininhaTaxa, r.tipo, r.status, r.valor.toFixed(2).replace(".", ",")]
            .map(escapeCsvCell)
            .join(";")
        ),
      ].join("\n");
      // BOM for Excel compatibility
      const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `lancamentos_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: `${txs.length} lançamentos exportados` });
      setDialogOpen(false);
    } catch (e: any) {
      toast({ title: "Erro ao exportar", description: e?.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const exportPDF = async () => {
    setLoading(true);
    try {
      const txs = await fetchAll();
      if (txs.length === 0) {
        toast({ title: "Nenhum lançamento para exportar" });
        return;
      }
      const rows = buildRows(txs);
      const totalReceita = rows.filter((r) => r.sign > 0).reduce((s, r) => s + Math.abs(r.valor), 0);
      const totalDespesa = rows.filter((r) => r.sign < 0).reduce((s, r) => s + Math.abs(r.valor), 0);
      const saldo = totalReceita - totalDespesa;

      const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();

      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("Relatório de Lançamentos", 40, 40);

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      const { label: periodoLabel } = resolveDateRange();
      const periodo = `Período: ${periodoLabel}`;
      doc.text(periodo, 40, 58);
      doc.text(`Contexto: ${isPersonal ? "Pessoal" : "Empresa"}`, 40, 72);
      doc.text(`Gerado em: ${new Date().toLocaleString("pt-BR")}`, 40, 86);

      autoTable(doc, {
        startY: 100,
        head: [["Data", "Descrição", "Contato", "Categoria", "Conta", "Método", "Cartão / Origem", "Maquininha / Taxa", "Tipo", "Status", "Valor"]],
        body: rows.map((r) => {
          let catFull = r.categoria;
          if (r.subcategoria !== "—") catFull += ` > ${r.subcategoria}`;
          if (r.subcategoria2 !== "—") catFull += ` > ${r.subcategoria2}`;
          return [
            r.data, r.descricao, r.contato, catFull, r.conta, r.metodo, r.origem, r.maquininhaTaxa, r.tipo, r.status, r.valorFmt,
          ];
        }),
        styles: { fontSize: 7, cellPadding: 3 },
        headStyles: { fillColor: [11, 17, 32], textColor: 255 },
        columnStyles: {
          10: { halign: "right" },
          8: { halign: "center" },
          9: { halign: "center" },
        },
        didParseCell: (data) => {
          if (data.section === "body" && data.column.index === 10) {
            const r = rows[data.row.index];
            data.cell.styles.textColor = r.sign > 0 ? [0, 128, 0] : [200, 0, 0];
          }
        },
      });

      const finalY = (doc as any).lastAutoTable.finalY || 100;
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text(`Total Receitas: ${fmtBRL(totalReceita)}`, 40, finalY + 24);
      doc.text(`Total Despesas: ${fmtBRL(totalDespesa)}`, 40, finalY + 40);
      doc.text(`Saldo: ${fmtBRL(saldo)}`, 40, finalY + 56);

      // Page numbers
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(`Página ${i} de ${pageCount}`, pageWidth - 80, doc.internal.pageSize.getHeight() - 20);
      }

      doc.save(`lancamentos_${new Date().toISOString().slice(0, 10)}.pdf`);
      toast({ title: `${txs.length} lançamentos exportados` });
      setDialogOpen(false);
    } catch (e: any) {
      toast({ title: "Erro ao exportar", description: e?.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const exportXLSX = async () => {
    setLoading(true);
    try {
      const txs = await fetchAll();
      if (txs.length === 0) {
        toast({ title: "Nenhum lançamento para exportar" });
        return;
      }
      const rows = buildRows(txs).map(r => ({
        Data: r.data,
        "Competência": r.competencia,
        "Descrição": r.descricao,
        Contato: r.contato,
        Categoria: r.categoria,
        Subcategoria: r.subcategoria,
        "Subcategoria 2": r.subcategoria2,
        Conta: r.conta,
        "Método": r.metodo,
        "Cartão / Origem": r.origem,
        "Maquininha / Taxa": r.maquininhaTaxa,
        Tipo: r.tipo,
        Status: r.status,
        Valor: r.valor
      }));
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Lançamentos");
      XLSX.writeFile(wb, `lancamentos_${new Date().toISOString().slice(0, 10)}.xlsx`);
      toast({ title: `${txs.length} lançamentos exportados` });
      setDialogOpen(false);
    } catch (e: any) {
      toast({ title: "Erro ao exportar", description: e?.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const yearOptions = Array.from({ length: 6 }, (_, i) => String(currentYear - i));

  return (
    <>
      <Button variant="outline" className="gap-2" disabled={loading} onClick={() => setDialogOpen(true)}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        Exportar
      </Button>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Exportar Lançamentos</DialogTitle>
            <DialogDescription>
              Escolha o período desejado e o formato do arquivo. Os demais filtros da tela (conta, tipo, status, categoria) continuam aplicados.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Período da exportação</Label>
              <Select value={periodMode} onValueChange={(v) => setPeriodMode(v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="current">Filtro atual da tela</SelectItem>
                  <SelectItem value="year">Ano inteiro</SelectItem>
                  <SelectItem value="custom">Período personalizado</SelectItem>
                  <SelectItem value="all">Todos os lançamentos (sem limite de data)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {periodMode === "year" && (
              <div className="space-y-2">
                <Label>Ano</Label>
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {yearOptions.map((y) => (
                      <SelectItem key={y} value={y}>{y}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {periodMode === "custom" && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Data inicial</Label>
                  <Input
                    type="date"
                    value={customFrom}
                    onChange={(e) => setCustomFrom(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Data final</Label>
                  <Input
                    type="date"
                    value={customTo}
                    onChange={(e) => setCustomTo(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={exportCSV} disabled={loading} className="gap-1.5">
              <FileSpreadsheet className="h-4 w-4" /> CSV
            </Button>
            <Button variant="outline" onClick={exportPDF} disabled={loading} className="gap-1.5">
              <FileText className="h-4 w-4" /> PDF
            </Button>
            <Button onClick={exportXLSX} disabled={loading} className="gap-1.5">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
              Excel (XLSX)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
