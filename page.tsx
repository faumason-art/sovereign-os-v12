
"use client";

/**
 * SOVEREIGN PRO VAULT — ADVERSARIAL DEAL WORKSPACE
 * Route: /sovereign-vault
 * Uses the local deterministic engine in lib/sovereign-adversarial.ts.
 * No new packages, API keys or external services.
 */

import { useMemo, useState, type ChangeEvent } from "react";
import {
  analyseSovereignDeal,
  createSovereignMemo,
  SOVEREIGN_EVIDENCE_TEMPLATE,
  type EvidenceKey,
  type EvidenceStatus,
  type LoanStructure,
  type SovereignDealInput,
  type SovereignEvidenceItem,
  type SovereignFinding,
} from "../../lib/sovereign-adversarial";

const INITIAL_DEAL: SovereignDealInput = {
  address: "",
  purchasePrice: 0,
  currentValue: 0,
  loanAmount: 0,
  grossAnnualIncome: 0,
  existingDebt: 0,
  weeklyRent: 0,
  annualOperatingExpenses: 0,
  interestRatePct: 7.2,
  loanTermYears: 30,
  loanStructure: "principal-and-interest",
  capitalWorks: 0,
  holdingMonths: 12,
  estimatedExitValue: 0,
  sellingCostPct: 2.5,
  targetNetYieldPct: 7.2,
};

const NUMBER_FIELDS: Array<{
  key: keyof SovereignDealInput;
  label: string;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
}> = [
  { key: "purchasePrice", label: "Purchase price", prefix: "$", min: 0, step: 10000 },
  { key: "currentValue", label: "Current / assessed value", prefix: "$", min: 0, step: 10000 },
  { key: "loanAmount", label: "Loan amount", prefix: "$", min: 0, step: 10000 },
  { key: "grossAnnualIncome", label: "Gross annual borrower income", prefix: "$", min: 0, step: 5000 },
  { key: "existingDebt", label: "Other existing debt", prefix: "$", min: 0, step: 5000 },
  { key: "weeklyRent", label: "Weekly rent", prefix: "$", min: 0, step: 25 },
  { key: "annualOperatingExpenses", label: "Annual operating expenses", prefix: "$", min: 0, step: 500 },
  { key: "interestRatePct", label: "Interest rate", suffix: "% p.a.", min: 0, max: 30, step: 0.1 },
  { key: "loanTermYears", label: "Loan term", suffix: "years", min: 1, max: 40, step: 1 },
  { key: "capitalWorks", label: "Capital works / immediate repairs", prefix: "$", min: 0, step: 5000 },
  { key: "holdingMonths", label: "Holding period", suffix: "months", min: 0, max: 120, step: 1 },
  { key: "estimatedExitValue", label: "Estimated exit value", prefix: "$", min: 0, step: 10000 },
  { key: "sellingCostPct", label: "Selling costs", suffix: "% of exit", min: 0, max: 20, step: 0.1 },
  { key: "targetNetYieldPct", label: "Target net yield", suffix: "%", min: 0.1, max: 30, step: 0.1 },
];

interface SavedDeal {
  id: number;
  address: string;
  savedAt: string;
  verdict: string;
  riskScore: number;
  purchasePrice: number;
}

function money(value: number): string {
  if (!Number.isFinite(value)) return "—";

  return new Intl.NumberFormat("en-NZ", {
    style: "currency",
    currency: "NZD",
    maximumFractionDigits: 0,
  }).format(value);
}

function compact(value: number): string {
  if (!Number.isFinite(value)) return "∞";

  return new Intl.NumberFormat("en-NZ", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function severityClass(severity: SovereignFinding["severity"]): string {
  if (severity === "critical") return "border-rose-200 bg-rose-50 text-rose-700";
  if (severity === "high") return "border-amber-200 bg-amber-50 text-amber-800";
  if (severity === "moderate") return "border-orange-200 bg-orange-50 text-orange-800";
  return "border-slate-200 bg-slate-50 text-slate-600";
}

function verdictClass(verdict: string): string {
  if (verdict.startsWith("STOP")) return "border-rose-200 bg-rose-50 text-rose-800";
  if (verdict.startsWith("HIGH")) return "border-amber-200 bg-amber-50 text-amber-900";
  if (verdict.startsWith("INSUFFICIENT")) return "border-slate-200 bg-slate-50 text-slate-700";
  return "border-emerald-200 bg-emerald-50 text-emerald-800";
}

function PanelTitle({
  kicker,
  title,
  detail,
}: {
  kicker: string;
  title: string;
  detail: string;
}) {
  return (
    <div className="mb-5">
      <div className="text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-700">
        {kicker}
      </div>
      <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
        {title}
      </h2>
      <p className="mt-1 text-xs leading-5 text-slate-500">
        {detail}
      </p>
    </div>
  );
}

function Metric({
  label,
  value,
  note,
  accent = "plain",
}: {
  label: string;
  value: string;
  note: string;
  accent?: "plain" | "emerald" | "gold" | "rose";
}) {
  const accentClass = accent === "emerald"
    ? "text-emerald-700"
    : accent === "gold"
      ? "text-amber-800"
      : accent === "rose"
        ? "text-rose-700"
        : "text-slate-900";

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </div>
      <div className={`mt-2 break-words text-2xl font-bold tracking-tight tabular-nums ${accentClass}`}>
        {value}
      </div>
      <div className="mt-1 text-[10px] leading-4 text-slate-500">
        {note}
      </div>
    </div>
  );
}

function NumberField({
  label,
  value,
  prefix,
  suffix,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-[10px] font-semibold text-slate-600">
        {label}
      </span>

      <span className="flex items-center rounded-xl border border-slate-200 bg-white px-3 transition focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100">
        {prefix ? (
          <span className="mr-2 text-xs text-slate-400">{prefix}</span>
        ) : null}

        <input
          type="number"
          value={Number.isFinite(value) ? value : 0}
          min={min}
          max={max}
          step={step ?? 1}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            const next = Number(event.target.value);
            onChange(Number.isFinite(next) ? Math.max(0, next) : 0);
          }}
          className="w-full min-w-0 bg-transparent py-3 text-sm font-semibold tabular-nums text-slate-800 outline-none"
        />

        {suffix ? (
          <span className="ml-2 whitespace-nowrap text-[10px] text-slate-400">
            {suffix}
          </span>
        ) : null}
      </span>
    </label>
  );
}

export default function SovereignProVaultPage() {
  const [deal, setDeal] = useState<SovereignDealInput>(INITIAL_DEAL);

  const [evidence, setEvidence] = useState<SovereignEvidenceItem[]>(
    SOVEREIGN_EVIDENCE_TEMPLATE.map((item) => ({ ...item })),
  );

  const [activeView, setActiveView] = useState<
    "underwrite" | "red-team" | "evidence" | "memo"
  >("underwrite");

  const [savedDeals, setSavedDeals] = useState<SavedDeal[]>([]);
  const [memoCopied, setMemoCopied] = useState(false);
  const [saveNotice, setSaveNotice] = useState("");

  const analysis = useMemo(
    () => analyseSovereignDeal(deal, evidence),
    [deal, evidence],
  );

  const memo = useMemo(
    () => createSovereignMemo(deal, analysis, evidence),
    [deal, analysis, evidence],
  );

  function updateDeal<K extends keyof SovereignDealInput>(
    key: K,
    value: SovereignDealInput[K],
  ): void {
    setDeal((previous) => ({ ...previous, [key]: value }));
  }

  function updateEvidence(
    key: EvidenceKey,
    field: "status" | "source" | "note",
    value: EvidenceStatus | string,
  ): void {
    setEvidence((previous) => previous.map((item) => {
      if (item.key !== key) return item;

      if (field === "status") {
        return { ...item, status: value as EvidenceStatus };
      }

      if (field === "source") {
        return { ...item, source: value };
      }

      return { ...item, note: value };
    }));
  }

  function saveDeal(): void {
    if (!deal.address.trim()) {
      setSaveNotice("Add a property address or deal reference before saving.");
      return;
    }

    const record: SavedDeal = {
      id: Date.now(),
      address: deal.address.trim(),
      savedAt: new Date().toLocaleString("en-NZ"),
      verdict: analysis.verdict,
      riskScore: analysis.riskScore,
      purchasePrice: deal.purchasePrice,
    };

    setSavedDeals((previous) => [record, ...previous]);
    setSaveNotice("Deal saved to this browser session's vault list.");
  }

  async function copyMemo(): Promise<void> {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }

      await navigator.clipboard.writeText(memo);
      setMemoCopied(true);
    } catch {
      setMemoCopied(false);
    }
  }

  const views = [
    { id: "underwrite", label: "Underwrite", marker: "01" },
    { id: "red-team", label: "Red team", marker: "02" },
    { id: "evidence", label: "Evidence room", marker: "03" },
    { id: "memo", label: "Decision memo", marker: "04" },
  ] as const;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F7FAF9] text-slate-800">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-44 -top-40 h-[34rem] w-[34rem] rounded-full bg-emerald-100/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-[34rem] h-[28rem] w-[28rem] rounded-full bg-amber-100/50 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1600px] px-3 py-4 sm:px-6 sm:py-7">
        <header className="overflow-hidden rounded-[30px] border border-white/90 bg-white shadow-[0_24px_70px_-28px_rgba(5,150,105,0.25)]">
          <div className="flex flex-col justify-between gap-5 px-5 py-5 sm:px-8 lg:flex-row lg:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-700">
                  Sovereign OS
                </span>
                <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-amber-800">
                  Pro Vault
                </span>
                <span className="text-[10px] text-slate-400">
                  Deal intelligence / NZD
                </span>
              </div>

              <h1 className="mt-3 text-3xl font-bold tracking-[-0.04em] text-slate-950 sm:text-4xl">
                Sovereign <span className="text-emerald-600">Pro Vault.</span>
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                An institutional deal room built to challenge the numbers,
                expose missing evidence and pressure-test the investment thesis.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="rounded-2xl border border-slate-200 bg-[#F9FBFD] px-4 py-3">
                <div className="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400">
                  Analysis mode
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs font-bold text-slate-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Live local calculations
                </div>
              </div>

              <button
                type="button"
                onClick={saveDeal}
                className="rounded-xl bg-emerald-700 px-5 py-3 text-xs font-bold text-white shadow-[0_12px_25px_-12px_rgba(5,150,105,0.65)] transition hover:bg-emerald-800"
              >
                Save to vault
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 border-t border-slate-100 lg:grid-cols-4">
            <div className="border-r border-slate-100 px-5 py-3 sm:px-8">
              <div className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Adversarial risk score
              </div>
              <div className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                {analysis.riskScore}
                <span className="ml-1 text-xs font-medium text-slate-400">/ 100</span>
              </div>
            </div>

            <div className="border-b border-slate-100 px-5 py-3 sm:px-8 lg:border-b-0 lg:border-r">
              <div className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Verified evidence
              </div>
              <div className="mt-1 text-xl font-bold tabular-nums text-emerald-700">
                {analysis.evidenceCoveragePct}
                <span className="ml-1 text-xs font-medium text-slate-400">%</span>
              </div>
            </div>

            <div className="border-r border-slate-100 px-5 py-3 sm:px-8">
              <div className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Priority findings
              </div>
              <div className="mt-1 text-xl font-bold tabular-nums text-amber-700">
                {analysis.criticalCount + analysis.highCount}
              </div>
            </div>

            <div className="px-5 py-3 sm:px-8">
              <div className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Vault records
              </div>
              <div className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                {savedDeals.length}
              </div>
            </div>
          </div>
        </header>

        <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
          <div className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white bg-white/90 p-2 shadow-sm">
              <nav className="flex flex-wrap gap-1" aria-label="Vault sections">
                {views.map((view) => (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => setActiveView(view.id)}
                    aria-pressed={activeView === view.id}
                    className={`rounded-xl px-3 py-2 text-xs font-bold transition sm:px-4 ${
                      activeView === view.id
                        ? "bg-emerald-700 text-white shadow-sm"
                        : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    }`}
                  >
                    <span className="mr-2 text-[9px] opacity-65">{view.marker}</span>
                    {view.label}
                  </button>
                ))}
              </nav>
              <span className="pr-2 text-[9px] font-semibold uppercase tracking-[0.13em] text-slate-400">
                Decision support · Human reviewed
              </span>
            </div>

            {activeView === "underwrite" ? (
              <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[1.05fr_0.95fr]">
                <section className="rounded-[28px] border border-white bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.24)] sm:p-7">
                  <PanelTitle
                    kicker="01 / Deal intake"
                    title="Investment assumptions"
                    detail="Enter the deal's working figures. Values are not treated as verified evidence until sources are recorded."
                  />

                  <label className="mb-5 block">
                    <span className="mb-2 block text-[10px] font-semibold text-slate-600">
                      Property address or deal reference
                    </span>
                    <input
                      value={deal.address}
                      onChange={(event) => updateDeal("address", event.target.value)}
                      maxLength={180}
                      placeholder="Enter property address or internal reference"
                      className="w-full rounded-xl border border-slate-200 bg-[#F9FBFD] px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    />
                  </label>

                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                      Acquisition & funding
                    </h3>
                    <span className="text-[9px] text-slate-400">NZD unless stated</span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {NUMBER_FIELDS.slice(0, 5).map((field) => (
                      <NumberField
                        key={String(field.key)}
                        label={field.label}
                        prefix={field.prefix}
                        suffix={field.suffix}
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        value={deal[field.key] as number}
                        onChange={(value) => updateDeal(field.key, value as never)}
                      />
                    ))}
                  </div>

                  <div className="my-6 h-px bg-slate-100" />

                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                      Income & debt service
                    </h3>
                    <span className="text-[9px] text-slate-400">Live calculation</span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {NUMBER_FIELDS.slice(5, 9).map((field) => (
                      <NumberField
                        key={String(field.key)}
                        label={field.label}
                        prefix={field.prefix}
                        suffix={field.suffix}
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        value={deal[field.key] as number}
                        onChange={(value) => updateDeal(field.key, value as never)}
                      />
                    ))}

                    <label className="block min-w-0 sm:col-span-2">
                      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Repayment structure
                      </span>
                      <select
                        value={deal.loanStructure}
                        onChange={(event) => updateDeal("loanStructure", event.target.value as LoanStructure)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-700 outline-none focus:border-emerald-500"
                      >
                        <option value="principal-and-interest">Principal and interest</option>
                        <option value="interest-only">Interest only</option>
                      </select>
                    </label>
                  </div>

                  <div className="my-6 h-px bg-slate-100" />

                  <div className="mb-3">
                    <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                      Project & exit assumptions
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {NUMBER_FIELDS.slice(9).map((field) => (
                      <NumberField
                        key={String(field.key)}
                        label={field.label}
                        prefix={field.prefix}
                        suffix={field.suffix}
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        value={deal[field.key] as number}
                        onChange={(value) => updateDeal(field.key, value as never)}
                      />
                    ))}
                  </div>

                  <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50/50 p-3 text-[10px] leading-5 text-amber-900">
                    These are user-entered assumptions. The model does not fetch market data, confirm planning rights or validate a valuation.
                  </div>
                </section>

                <section className="space-y-5">
                  <div className="relative overflow-hidden rounded-[28px] border border-emerald-100 bg-gradient-to-br from-white via-emerald-50/70 to-white p-5 shadow-[0_22px_55px_-34px_rgba(5,150,105,0.38)] sm:p-7">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-200/30 blur-3xl"
                    />

                    <div className="relative">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-800">
                          Executive deal signal
                        </span>
                        <span className="rounded-full border border-white bg-white/80 px-3 py-1 text-[9px] font-bold text-slate-500">
                          Rules-based screening
                        </span>
                      </div>

                      <div className="mt-5 text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl">
                        {analysis.verdict}
                      </div>

                      <p className="mt-3 max-w-lg text-xs leading-6 text-slate-600">
                        The system challenges the supplied thesis. This is not a buy / sell recommendation or a substitute for professional diligence.
                      </p>

                      <div className="mt-6 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl border border-white bg-white/85 p-4">
                          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                            Risk score
                          </div>
                          <div className="mt-1 text-3xl font-bold tabular-nums text-slate-900">
                            {analysis.riskScore}
                            <span className="ml-1 text-xs text-slate-400">/100</span>
                          </div>
                        </div>

                        <div className="rounded-2xl border border-white bg-white/85 p-4">
                          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                            Evidence verified
                          </div>
                          <div className="mt-1 text-3xl font-bold tabular-nums text-emerald-700">
                            {analysis.evidenceCoveragePct}%
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all"
                          style={{ width: `${analysis.evidenceCoveragePct}%` }}
                        />
                      </div>

                      <div className="mt-2 flex justify-between text-[9px] text-slate-500">
                        <span>{analysis.confidenceLabel}</span>
                        <span>{analysis.verifiedEvidenceCount} / {analysis.evidenceCount} verified</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Metric
                      label="Net operating income"
                      value={money(analysis.metrics.netOperatingIncome)}
                      note="Rent less operating costs"
                      accent={analysis.metrics.netOperatingIncome < 0 ? "rose" : "plain"}
                    />
                    <Metric
                      label="Net yield"
                      value={`${analysis.metrics.netYieldPct.toFixed(2)}%`}
                      note="NOI / purchase price"
                      accent={analysis.metrics.netYieldPct >= deal.targetNetYieldPct ? "emerald" : "gold"}
                    />
                    <Metric
                      label="DSCR"
                      value={Number.isFinite(analysis.metrics.dscr) ? `${analysis.metrics.dscr.toFixed(2)}x` : "—"}
                      note="NOI / annual debt service"
                      accent={analysis.metrics.dscr < 1 ? "rose" : analysis.metrics.dscr >= 1.2 ? "emerald" : "gold"}
                    />
                    <Metric
                      label="Annual cash flow"
                      value={money(analysis.metrics.annualCashFlow)}
                      note="Before tax and excluded costs"
                      accent={analysis.metrics.annualCashFlow < 0 ? "rose" : "emerald"}
                    />
                  </div>

                  <div className="rounded-[24px] border border-slate-200 bg-white p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-slate-600">
                        Adverse-rate stress curve
                      </h3>
                      <span className="text-[9px] text-slate-400">Annual cash flow</span>
                    </div>

                    <div className="mt-5 space-y-3">
                      {analysis.stressRows.map((row) => {
                        const maxMagnitude = Math.max(
                          1,
                          ...analysis.stressRows.map((item) => Math.abs(item.annualCashFlow)),
                        );
                        const width = Math.max(2, Math.abs(row.annualCashFlow) / maxMagnitude * 100);

                        return (
                          <div
                            key={row.ratePct}
                            className="grid grid-cols-[42px_1fr_92px] items-center gap-2"
                          >
                            <span className="text-[10px] font-semibold tabular-nums text-slate-500">
                              {row.ratePct.toFixed(1)}%
                            </span>
                            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full ${
                                  row.status === "critical"
                                    ? "bg-rose-400"
                                    : row.status === "warning"
                                      ? "bg-amber-400"
                                      : "bg-emerald-500"
                                }`}
                                style={{ width: `${width}%` }}
                              />
                            </div>
                            <span className={`text-right text-[10px] font-semibold tabular-nums ${row.annualCashFlow < 0 ? "text-rose-600" : "text-emerald-700"}`}>
                              {compact(row.annualCashFlow)}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <p className="mt-4 text-[9px] leading-5 text-slate-400">
                      Stress matrix uses the loan and income assumptions above. It is not a bank servicing calculator.
                    </p>
                  </div>

                  <div className="rounded-[24px] border border-amber-200 bg-white p-5 sm:p-6">
                    <div className="text-[9px] font-bold uppercase tracking-[0.17em] text-amber-800">
                      Adversarial downside scenario
                    </div>
                    <div className="mt-2 text-lg font-bold text-slate-900">
                      What if the deal goes against us?
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div>
                        <div className="text-[9px] uppercase tracking-wider text-slate-400">Interest rate</div>
                        <div className="mt-1 text-lg font-bold tabular-nums text-slate-800">
                          {analysis.downside.stressedRatePct.toFixed(2)}%
                        </div>
                      </div>

                      <div>
                        <div className="text-[9px] uppercase tracking-wider text-slate-400">Stressed NOI</div>
                        <div className="mt-1 text-lg font-bold tabular-nums text-slate-800">
                          {money(analysis.downside.netOperatingIncome)}
                        </div>
                      </div>

                      <div>
                        <div className="text-[9px] uppercase tracking-wider text-slate-400">Annual cash flow</div>
                        <div className={`mt-1 text-lg font-bold tabular-nums ${analysis.downside.annualCashFlow < 0 ? "text-rose-700" : "text-emerald-700"}`}>
                          {money(analysis.downside.annualCashFlow)}
                        </div>
                      </div>

                      <div>
                        <div className="text-[9px] uppercase tracking-wider text-slate-400">Stressed exit value</div>
                        <div className="mt-1 text-lg font-bold tabular-nums text-slate-800">
                          {analysis.downside.stressedExitValue > 0 ? money(analysis.downside.stressedExitValue) : "Not entered"}
                        </div>
                      </div>
                    </div>

                    <p className="mt-4 text-[9px] leading-5 text-slate-400">
                      Illustrative downside assumptions: +2 percentage points on interest, −10% rent, +15% operating costs and capital works, and −5% exit value.
                    </p>
                  </div>
                </section>
              </div>
            ) : null}

            {activeView === "red-team" ? (
              <section className="rounded-[28px] border border-white bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.24)] sm:p-7">
                <PanelTitle
                  kicker="02 / Adversarial intelligence"
                  title="The deal has to survive attack."
                  detail="A red-team review tries to disprove the investment thesis before you commit. Findings are rule-based and grounded in the assumptions entered above."
                />

                <div className={`mb-5 rounded-2xl border p-4 ${verdictClass(analysis.verdict)}`}>
                  <div className="text-[9px] font-bold uppercase tracking-[0.15em]">
                    Current preliminary verdict
                  </div>
                  <div className="mt-1 text-xl font-bold">{analysis.verdict}</div>
                  <div className="mt-1 text-xs">
                    {analysis.criticalCount} critical · {analysis.highCount} high · {analysis.findings.length} total findings
                  </div>
                </div>

                {analysis.findings.length ? (
                  <div className="space-y-3">
                    {analysis.findings.map((finding) => (
                      <article
                        key={finding.id}
                        className="rounded-2xl border border-slate-200 bg-[#F9FBFD] p-4 sm:p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-slate-900">
                            {finding.title}
                          </h3>
                          <span className={`rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase ${severityClass(finding.severity)}`}>
                            {finding.severity}
                          </span>
                        </div>

                        <p className="mt-2 text-xs leading-6 text-slate-600">
                          {finding.detail}
                        </p>

                        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                          <div className="rounded-xl border border-white bg-white p-3">
                            <div className="text-[9px] font-bold uppercase tracking-wider text-amber-700">
                              The challenge
                            </div>
                            <p className="mt-1 text-xs leading-5 text-slate-600">
                              {finding.challenge}
                            </p>
                          </div>

                          <div className="rounded-xl border border-white bg-white p-3">
                            <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                              Next action
                            </div>
                            <p className="mt-1 text-xs leading-5 text-slate-600">
                              {finding.recommendedAction}
                            </p>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5 text-sm text-emerald-800">
                    No rule-based findings at this stage. That does not mean the property is risk-free; complete independent evidence checks.
                  </div>
                )}
              </section>
            ) : null}

            {activeView === "evidence" ? (
              <section className="rounded-[28px] border border-white bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.24)] sm:p-7">
                <PanelTitle
                  kicker="03 / Evidence room"
                  title="Facts. Assumptions. Gaps."
                  detail="Record where each important claim came from. Only items explicitly marked verified count toward evidence coverage."
                />

                <div className="mb-5 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-900">Evidence coverage</span>
                    <span className="text-xl font-bold tabular-nums text-emerald-800">
                      {analysis.evidenceCoveragePct}%
                    </span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${analysis.evidenceCoveragePct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[10px] text-emerald-800">
                    {analysis.verifiedEvidenceCount} of {analysis.evidenceCount} categories marked verified. Assumptions are not counted as evidence.
                  </p>
                </div>

                <div className="space-y-3">
                  {evidence.map((item) => (
                    <article
                      key={item.key}
                      className="rounded-2xl border border-slate-200 bg-[#F9FBFD] p-4"
                    >
                      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_170px] lg:items-center">
                        <div>
                          <h3 className="text-sm font-bold text-slate-800">
                            {item.label}
                          </h3>
                          <p className="mt-1 text-[10px] leading-5 text-slate-500">
                            {item.note}
                          </p>
                        </div>

                        <select
                          value={item.status}
                          onChange={(event) => updateEvidence(item.key, "status", event.target.value as EvidenceStatus)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500"
                        >
                          <option value="missing">Missing</option>
                          <option value="assumed">Assumed / unverified</option>
                          <option value="verified">Verified evidence</option>
                        </select>
                      </div>

                      <label className="mt-3 block">
                        <span className="mb-1 block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                          Source / document reference
                        </span>
                        <input
                          value={item.source}
                          onChange={(event) => updateEvidence(item.key, "source", event.target.value)}
                          placeholder="e.g. LIM dated 12 May 2026, page 14"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none placeholder:text-slate-300 focus:border-emerald-500"
                        />
                      </label>
                    </article>
                  ))}
                </div>

                <p className="mt-4 text-[10px] leading-5 text-slate-400">
                  This register records what you say has been reviewed. It does not independently inspect the document or authenticate its source.
                </p>
              </section>
            ) : null}

            {activeView === "memo" ? (
              <section className="rounded-[28px] border border-white bg-white p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.24)] sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <PanelTitle
                    kicker="04 / Decision intelligence"
                    title="Investment review memo"
                    detail="A structured working document prepared from the current assumptions, evidence register and adversarial findings."
                  />

                  <button
                    type="button"
                    onClick={copyMemo}
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
                  >
                    {memoCopied ? "Copied" : "Copy full memo"}
                  </button>
                </div>

                <textarea
                  aria-label="Generated investment review memo"
                  readOnly
                  value={memo}
                  rows={28}
                  className="w-full resize-y rounded-2xl border border-slate-200 bg-[#F9FBFD] p-4 font-mono text-[11px] leading-6 text-slate-700 outline-none focus:border-emerald-500"
                />

                <p className="mt-3 text-[10px] leading-5 text-slate-400">
                  The memo is a draft for professional review. It is not investment, legal, valuation, tax or lending advice.
                </p>
              </section>
            ) : null}
          </div>

          <aside className="space-y-5">
            <section className="rounded-[26px] border border-white bg-white p-5 shadow-[0_18px_50px_-34px_rgba(15,23,42,0.22)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold uppercase tracking-[0.15em] text-slate-700">
                  Vault intelligence
                </h2>
                <span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-700">
                  Local engine
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Indicative LVR</span>
                    <span className="font-bold tabular-nums text-slate-800">
                      {analysis.metrics.lvrPct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-slate-100">
                    <div
                      className="h-1.5 rounded-full bg-emerald-500"
                      style={{ width: `${Math.min(100, analysis.metrics.lvrPct)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Indicative DTI</span>
                    <span className="font-bold tabular-nums text-slate-800">
                      {Number.isFinite(analysis.metrics.dti) ? `${analysis.metrics.dti.toFixed(2)}x` : "—"}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-slate-100">
                    <div
                      className="h-1.5 rounded-full bg-amber-400"
                      style={{ width: `${Number.isFinite(analysis.metrics.dti) ? Math.min(100, analysis.metrics.dti / 10 * 100) : 0}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-3">
                  <div className="text-[9px] font-bold uppercase tracking-wider text-amber-800">
                    Target-yield strike price
                  </div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                    {analysis.metrics.targetStrikePrice === null ? "Not calculable" : money(analysis.metrics.targetStrikePrice)}
                  </div>
                  <p className="mt-1 text-[9px] leading-4 text-slate-500">
                    NOI divided by your target yield. Not a valuation.
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-[26px] border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-[0.15em] text-slate-700">
                  Saved deal register
                </h2>
                <span className="text-[9px] text-slate-400">This session</span>
              </div>

              {savedDeals.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-[#F9FBFD] p-4 text-center">
                  <p className="text-xs font-semibold text-slate-600">Your vault is ready.</p>
                  <p className="mt-1 text-[10px] leading-5 text-slate-400">
                    Save the current deal to add a review snapshot to this session.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-2">
                  {savedDeals.map((saved) => (
                    <div key={saved.id} className="rounded-xl border border-slate-200 bg-[#F9FBFD] p-3">
                      <div className="text-xs font-bold text-slate-800">{saved.address}</div>
                      <div className="mt-1 flex flex-wrap justify-between gap-2 text-[9px] text-slate-500">
                        <span>{money(saved.purchasePrice)}</span>
                        <span>Risk {saved.riskScore}/100</span>
                      </div>
                      <div className="mt-1 text-[9px] font-semibold text-emerald-700">{saved.verdict}</div>
                      <div className="mt-1 text-[9px] text-slate-400">{saved.savedAt}</div>
                    </div>
                  ))}
                </div>
              )}

              {saveNotice ? (
                <p role="status" className="mt-3 text-[10px] font-medium text-emerald-700">
                  {saveNotice}
                </p>
              ) : null}
            </section>

            <section className="rounded-[26px] border border-amber-200 bg-gradient-to-br from-white to-amber-50/60 p-5">
              <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-amber-800">
                Institutional standard
              </div>
              <h2 className="mt-2 text-lg font-bold tracking-tight text-slate-900">
                Trust the evidence. Challenge the story.
              </h2>
              <p className="mt-2 text-[10px] leading-5 text-slate-600">
                The vault separates verified evidence, assumptions and unknowns. A strong-looking return cannot cancel out a missing title, unresolved consent issue or uninsurable risk.
              </p>
            </section>
          </aside>
        </section>

        <footer className="mt-6 flex flex-col justify-between gap-2 border-t border-slate-200/80 px-1 py-4 text-[9px] text-slate-400 sm:flex-row">
          <span>SOVEREIGN OS · PRO VAULT · ADVERSARIAL DEAL INTELLIGENCE</span>
          <span>Calculations are local · No external AI or property data connected</span>
        </footer>
      </div>
    </main>
  );
}
