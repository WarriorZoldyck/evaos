import { describe, it, expect } from "vitest";
import { buildImportFingerprint, buildStatementFingerprints, normalizeDescriptionForFingerprint } from "./fingerprint";

describe("normalizeDescriptionForFingerprint", () => {
  it("remove acentos, pontuação e espaços duplicados", () => {
    expect(normalizeDescriptionForFingerprint("  Pix   enviado - JOÃO da Silva!! ")).toBe(
      "PIX ENVIADO JOAO DA SILVA",
    );
  });

  it("é estável para variações de caixa/espaço", () => {
    expect(normalizeDescriptionForFingerprint("tarifa  MENSAL")).toBe(
      normalizeDescriptionForFingerprint("Tarifa Mensal"),
    );
  });
});

describe("buildImportFingerprint", () => {
  const base = {
    accountKey: "bank:abc",
    date: "2026-01-05",
    amount: 1613.37,
    type: "despesa",
    description: "PIX ENVIADO",
  };

  it("gera a mesma chave para a mesma linha", () => {
    expect(buildImportFingerprint(base)).toBe(
      buildImportFingerprint({ ...base, amount: -1613.37, description: "pix  enviado" }),
    );
  });

  it("muda quando valor, data, tipo ou conta mudam", () => {
    const fp = buildImportFingerprint(base);
    expect(buildImportFingerprint({ ...base, amount: 1613.38 })).not.toBe(fp);
    expect(buildImportFingerprint({ ...base, date: "2026-01-06" })).not.toBe(fp);
    expect(buildImportFingerprint({ ...base, type: "receita" })).not.toBe(fp);
    expect(buildImportFingerprint({ ...base, accountKey: "wallet:abc" })).not.toBe(fp);
  });

  it("formata o valor com duas casas", () => {
    expect(buildImportFingerprint({ ...base, amount: 84 })).toContain("|84.00|");
  });
});

describe("identical occurrences in the May statement", () => {
  const debit = {
    accountKey: "bank:sicoob",
    date: "2026-05-05",
    amount: 1242.33,
    type: "despesa",
    description: "DÉB.CONV.DEM.EMPRES DOC.: CONSÓRCIOS",
  };
  const credit = { ...debit, type: "receita" };

  it("keeps both R$ 1.242,33 debits and the reversal without a unique-key collision", () => {
    const keys = buildStatementFingerprints([credit, debit, debit]);
    expect(new Set(keys).size).toBe(3);
    expect(keys[1]).toBe(buildImportFingerprint(debit));
    expect(keys[2]).toBe(`${buildImportFingerprint(debit)}|occurrence:2`);
  });

  it("recognizes every occurrence when the same statement is imported again", () => {
    const first = buildStatementFingerprints([credit, debit, debit]);
    const persisted = new Set(first);
    const second = buildStatementFingerprints([credit, debit, debit]);
    expect(second.map((key) => persisted.has(key))).toEqual([true, true, true]);
  });

  it("keeps source identities when earlier rows are ignored or linked", () => {
    const keys = buildStatementFingerprints([debit, debit, debit]);
    expect(keys.slice(1)).toEqual([
      `${buildImportFingerprint(debit)}|occurrence:2`,
      `${buildImportFingerprint(debit)}|occurrence:3`,
    ]);
  });

  it("preserves legacy single-row keys and recognizes a newly added second occurrence", () => {
    const legacy = new Set([buildImportFingerprint(debit)]);
    expect(buildStatementFingerprints([debit, debit]).map((key) => legacy.has(key)))
      .toEqual([true, false]);
  });
});
