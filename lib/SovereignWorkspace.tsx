"use client";

/* ============================================================================
   SOVEREIGN OS — INVEST / OPERATE / AUTOMATE
   File: components/modules/SovereignWorkspace.tsx

   Premium property intelligence workspace.
   Uses local deterministic calculations. No fabricated live AI integrations.
   ============================================================================ */

import React, { useMemo, useState } from "react";

import {
  DEFAULT_DEAL_INPUTS,
  DEFAULT_DEVELOPMENT_INPUTS,
  DEFAULT_EVIDENCE,
  SOVEREIGN_AGENTS,
  approveWorkflowTask,
  buildExecutiveBrief,
  createWorkflowTask,
  formatNZD,
  formatPercent,
  formatRatio,
  getEvidenceCounts,
  reviewDeal,
  reviewDevelopment,
  type AgentStatus,
  type DealInputs,
  type DevelopmentInputs,
  type EvidenceRecord,
  type EvidenceState,
  type Finding,
  type WorkflowTask,
} from "../../lib/sovereign-workspace-engine";

type Division = "invest" | "operate" | "automate";

const emerald = "#059669";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50";

const labelClass =
  "block text-xs font-semibold uppercase tracking-wider text-slate-500";

function NumberField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 1,
  min = 0,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
  min?: number;
}) {
  return (
    <label className="block min-w-0">
      <span className={labelClass}>{label}</span>
      <div className="relative mt-1.5">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
            {prefix}
          </span>
        )}
        <input
          type="number"
          min={min}
          step={step}
          value={Number.isFinite(value) ? value : 0}
          onChange={(event) => {
            const next = Number(event.target.value);
            onChange(Number.isFinite(next) ? next : 0);
          }}
          className={`${inputClass} ${prefix ? "pl-8" : ""} ${suffix ? "pr-10" : ""}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
            {suffix}
          </span>
        )}
      </div>
    </label>
  );
}

function MetricCard({
  label,
  value,
  detail,
  tone = "default",
}: {
  label: string;
  value: string;
  detail?: string;
  tone?: "default" | "positive" | "negative" | "warning";
}) {
  const valueColour =
    tone === "positive"
      ? "text-emerald-700"
      : tone === "negative"
        ? "text-rose-600"
        : tone === "warning"
          ? "text-amber-700"
          : "text-slate-900";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className={`mt-2 text-2xl font-semibold tracking-tight ${valueColour}`}>
        {value}
      </p>
      {detail && (
        <p className="mt-1 text-xs leading-5 text-slate-500">{detail}</p>
      )}
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700">
        {eyebrow}
      </p>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
        {title}
      </h2>
      <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}

function Panel({
  title,
  description,
  children,
  action,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h3 className="font-semibold text-slate-900">{title}</h3>
          {description && (
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    low: "bg-emerald-50 text-emerald-700",
    positive: "bg-emerald-50 text-emerald-700",
    verified: "bg-emerald-50 text-emerald-700",
    complete: "bg-emerald-50 text-emerald-700",
    medium: "bg-amber-50 text-amber-700",
    assumed: "bg-amber-50 text-amber-700",
    tight: "bg-amber-50 text-amber-700",
    ready: "bg-emerald-50 text-emerald-700",
    high: "bg-orange-50 text-orange-700",
    missing: "bg-slate-100 text-slate-600",
    idle: "bg-slate-100 text-slate-600",
    running: "bg-blue-50 text-blue-700",
    "needs-review": "bg-amber-50 text-amber-700",
    flagged: "bg-rose-50 text-rose-700",
    blocked: "bg-rose-50 text-rose-700",
    negative: "bg-rose-50 text-rose-700",
    critical: "bg-rose-50 text-rose-700",
    caution: "bg-amber-50 text-amber-700",
    review: "bg-blue-50 text-blue-700",
    "insufficient-evidence": "bg-rose-50 text-rose-700",
    "insufficient-inputs": "bg-rose-50 text-rose-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
        styles[status] ?? "bg-slate-100 text-slate-600"
      }`}
    >
      {status.replaceAll("-", " ")}
    </span>
  );
}

function FindingCard({ item }: { item: Finding }) {
  return (
    <div className="flex gap-3 rounded-xl border border-slate-200 p-3">
      <div
        className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
          item.severity === "critical" || item.severity === "high"
            ? "bg-rose-500"
            : item.severity === "medium"
              ? "bg-amber-500"
              : "bg-emerald-500"
        }`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-slate-800">{item.title}</p>
          <StatusPill status={item.severity} />
        </div>
        <p className="mt-1 text-xs leading-5 text-slate-600">{item.detail}</p>
        <p className="mt-2 text-xs font-medium leading-5 text-emerald-700">
          Next action: {item.action}
        </p>
      </div>
    </div>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500">
        {description}
      </p>
    </div>
  );
}

export default function SovereignWorkspace() {
  const [division, setDivision] = useState<Division>("invest");

  const [deal, setDeal] = useState<DealInputs>(() => ({
    ...DEFAULT_DEAL_INPUTS,
    evidence: DEFAULT_EVIDENCE.map((item) => ({ ...item })),
  }));

  const [development, setDevelopment] =
    useState<DevelopmentInputs>({ ...DEFAULT_DEVELOPMENT_INPUTS });

  const [evidence, setEvidence] = useState<EvidenceRecord[]>(
    DEFAULT_EVIDENCE.map((item) => ({ ...item })),
  );

  const [tasks, setTasks] = useState<WorkflowTask[]>([]);

  const [taskTitle, setTaskTitle] = useState(
    "Prepare an independent property risk review",
  );

  const [taskDescription, setTaskDescription] = useState(
    "Review the current assumptions, identify missing evidence and prepare a list of questions for human review.",
  );

  const [selectedAgent, setSelectedAgent] = useState("adversarial");

  const [briefCopied, setBriefCopied] = useState(false);

  const dealInputs = useMemo(
    () => ({ ...deal, evidence }),
    [deal, evidence],
  );

  const dealReview = useMemo(
    () => reviewDeal(dealInputs),
    [dealInputs],
  );

  const developmentReview = useMemo(
    () => reviewDevelopment(development),
    [development],
  );

  const evidenceCounts = useMemo(
    () => getEvidenceCounts(evidence),
    [evidence],
  );

  const brief = useMemo(
    () => buildExecutiveBrief(dealReview, developmentReview),
    [dealReview, developmentReview],
  );

  function updateDeal<K extends keyof DealInputs>(
    key: K,
    value: DealInputs[K],
  ) {
    setDeal((current) => ({ ...current, [key]: value }));
  }

  function updateDevelopment<K extends keyof DevelopmentInputs>(
    key: K,
    value: DevelopmentInputs[K],
  ) {
    setDevelopment((current) => ({ ...current, [key]: value }));
  }

  function updateEvidence(
    id: string,
    updates: Partial<EvidenceRecord>,
  ) {
    setEvidence((current) =>
      current.map((item) =>
        item.id === id ? { ...item, ...updates } : item,
      ),
    );
  }

  function addEvidence() {
    const id = `custom-${Date.now()}`;

    setEvidence((current) => [
      ...current,
      {
        id,
        title: "New evidence item",
        category: "Other",
        state: "missing",
        source: "",
        notes: "",
        updatedAt: "",
        required: true,
      },
    ]);
  }

  function createTask() {
    if (!taskTitle.trim()) return;

    const task = createWorkflowTask(
      selectedAgent,
      taskTitle.trim(),
      taskDescription.trim(),
    );

    setTasks((current) => [task, ...current]);
  }

  function approveTask(id: string) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? approveWorkflowTask(task) : task,
      ),
    );
  }

  async function copyBrief() {
    const text = [
      brief.title,
      `Generated: ${brief.generatedAt}`,
      `Status: ${brief.overallStatus}`,
      "",
      "KEY METRICS",
      ...brief.keyMetrics.map((item) => `${item.label}: ${item.value}`),
      "",
      "STRENGTHS",
      ...(brief.strengths.length ? brief.strengths : ["None established."]),
      "",
      "CONCERNS",
      ...(brief.concerns.length ? brief.concerns : ["None identified by this model."]),
      "",
      "MISSING EVIDENCE",
      ...(brief.missingEvidence.length
        ? brief.missingEvidence
        : ["No missing evidence items identified."]),
      "",
      "NEXT ACTIONS",
      ...brief.nextActions.map((item, index) => `${index + 1}. ${item}`),
      "",
      brief.disclaimer,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setBriefCopied(true);
      window.setTimeout(() => setBriefCopied(false), 2200);
    } catch {
      setBriefCopied(false);
    }
  }

  const navItems: Array<{
    id: Division;
    number: string;
    title: string;
    subtitle: string;
  }> = [
    {
      id: "invest",
      number: "01",
      title: "Invest",
      subtitle: "Analyse opportunities",
    },
    {
      id: "operate",
      number: "02",
      title: "Operate",
      subtitle: "Manage projects",
    },
    {
      id: "automate",
      number: "03",
      title: "Automate",
      subtitle: "Coordinate intelligence",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
        {/* TOP HEADER */}
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-lg font-bold text-white shadow-lg shadow-emerald-600/20">
              S
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight text-slate-900">
                SOVEREIGN <span className="text-emerald-600">OS</span>
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Property intelligence workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-3 py-2 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Local analysis engine
            </span>
          </div>
        </header>

        {/* HERO */}
        <section className="relative mb-7 overflow-hidden rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full bg-emerald-50 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 right-1/3 h-32 w-32 rounded-full bg-amber-50 blur-3xl" />

          <div className="relative z-10 max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-700">
              One intelligence platform
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
              Think clearly.
              <br />
              <span className="text-emerald-600">Build intelligently.</span>
              <br />
              Operate with control.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500">
              A connected operating environment for property investment,
              development and decision workflows. Bring the numbers, evidence,
              risks and actions into one place.
            </p>
          </div>

          <div className="relative z-10 mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setDivision(item.id)}
                className={`group rounded-2xl border p-4 text-left transition ${
                  division === item.id
                    ? "border-emerald-300 bg-emerald-50 shadow-sm"
                    : "border-slate-200 bg-white hover:border-emerald-200 hover:bg-emerald-50/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-widest text-emerald-700">
                    {item.number}
                  </span>
                  <span className="text-slate-400 transition group-hover:translate-x-1">
                    →
                  </span>
                </div>
                <p className="mt-3 text-lg font-semibold text-slate-900">
                  {item.title}
                </p>
                <p className="mt-1 text-xs text-slate-500">{item.subtitle}</p>
              </button>
            ))}
          </div>
        </section>

        {/* GLOBAL SNAPSHOT */}
        <section className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard
            label="Net operating income"
            value={formatNZD(dealReview.metrics.netOperatingIncome)}
            detail="Annual modelled NOI"
            tone={
              dealReview.metrics.netOperatingIncome >= 0
                ? "positive"
                : "negative"
            }
          />
          <MetricCard
            label="Net rental yield"
            value={formatPercent(dealReview.metrics.netYield)}
            detail="Based on current assumptions"
          />
          <MetricCard
            label="Evidence verified"
            value={`${evidenceCounts.verified}/${evidenceCounts.total}`}
            detail="Verified with a recorded source"
            tone={evidenceCounts.verified > 0 ? "positive" : "warning"}
          />
          <MetricCard
            label="Open findings"
            value={String(dealReview.findings.length + developmentReview.findings.length)}
            detail="Issues requiring investigation"
            tone={
              dealReview.findings.length + developmentReview.findings.length > 0
                ? "warning"
                : "positive"
            }
          />
        </section>

        {/* INVEST */}
        {division === "invest" && (
          <div className="space-y-6">
            <SectionHeading
              eyebrow="01 / Invest"
              title="Investment intelligence"
              description="Underwrite an acquisition, test its assumptions, examine leverage and identify issues before relying on a deal."
            />

            <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
              <Panel
                title="Acquisition assumptions"
                description="Change any input to update the analysis instantly."
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <NumberField
                    label="Purchase price"
                    prefix="$"
                    value={deal.purchasePrice}
                    onChange={(value) => updateDeal("purchasePrice", value)}
                  />
                  <NumberField
                    label="Weekly rent"
                    prefix="$"
                    value={deal.weeklyRent}
                    onChange={(value) => updateDeal("weeklyRent", value)}
                  />
                  <NumberField
                    label="Other annual income"
                    prefix="$"
                    value={deal.annualOtherIncome}
                    onChange={(value) => updateDeal("annualOtherIncome", value)}
                  />
                  <NumberField
                    label="Annual operating expenses"
                    prefix="$"
                    value={deal.annualOperatingExpenses}
                    onChange={(value) => updateDeal("annualOperatingExpenses", value)}
                  />
                  <NumberField
                    label="Annual insurance"
                    prefix="$"
                    value={deal.annualInsurance}
                    onChange={(value) => updateDeal("annualInsurance", value)}
                  />
                  <NumberField
                    label="Annual rates"
                    prefix="$"
                    value={deal.annualRates}
                    onChange={(value) => updateDeal("annualRates", value)}
                  />
                  <NumberField
                    label="Annual maintenance"
                    prefix="$"
                    value={deal.annualMaintenance}
                    onChange={(value) => updateDeal("annualMaintenance", value)}
                  />
                  <NumberField
                    label="Vacancy allowance"
                    value={deal.vacancyRate}
                    onChange={(value) => updateDeal("vacancyRate", value)}
                    suffix="%"
                    step={0.5}
                  />
                  <NumberField
                    label="Management fee"
                    value={deal.managementRate}
                    onChange={(value) => updateDeal("managementRate", value)}
                    suffix="%"
                    step={0.5}
                  />
                  <NumberField
                    label="Deposit"
                    value={deal.depositPercent}
                    onChange={(value) => updateDeal("depositPercent", value)}
                    suffix="%"
                    step={1}
                  />
                  <NumberField
                    label="Interest rate"
                    value={deal.interestRate}
                    onChange={(value) => updateDeal("interestRate", value)}
                    suffix="%"
                    step={0.25}
                  />
                  <NumberField
                    label="Loan term"
                    value={deal.loanTermYears}
                    onChange={(value) => updateDeal("loanTermYears", value)}
                    suffix="years"
                    step={1}
                    min={1}
                  />
                  <NumberField
                    label="Target net yield"
                    value={deal.targetYield}
                    onChange={(value) => updateDeal("targetYield", value)}
                    suffix="%"
                    step={0.25}
                  />
                  <NumberField
                    label="Annual income"
                    prefix="$"
                    value={deal.annualIncome}
                    onChange={(value) => updateDeal("annualIncome", value)}
                  />
                  <NumberField
                    label="Existing debt"
                    prefix="$"
                    value={deal.existingDebt}
                    onChange={(value) => updateDeal("existingDebt", value)}
                  />
                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-3">
                  <p className="text-xs leading-5 text-slate-500">
                    The debt calculation assumes a principal-and-interest loan.
                    Actual lending terms, expenses, tax and regulatory
                    treatment may differ.
                  </p>
                </div>
              </Panel>

              <div className="space-y-6">
                <Panel
                  title="Live underwriting"
                  description="Calculated directly from the assumptions on the left."
                  action={<StatusPill status={dealReview.decisionStatus} />}
                >
                  <div className="grid grid-cols-2 gap-3">
                    <MetricCard
                      label="Gross yield"
                      value={formatPercent(dealReview.metrics.grossYield)}
                    />
                    <MetricCard
                      label="Net yield"
                      value={formatPercent(dealReview.metrics.netYield)}
                      tone={
                        dealReview.metrics.netYield > 0
                          ? "positive"
                          : "negative"
                      }
                    />
                    <MetricCard
                      label="Net operating income"
                      value={formatNZD(dealReview.metrics.netOperatingIncome)}
                    />
                    <MetricCard
                      label="Annual debt service"
                      value={formatNZD(dealReview.metrics.annualDebtService)}
                    />
                    <MetricCard
                      label="Annual cash flow"
                      value={formatNZD(dealReview.metrics.cashFlowBeforeTax)}
                      tone={
                        dealReview.metrics.cashFlowBeforeTax >= 0
                          ? "positive"
                          : "negative"
                      }
                    />
                    <MetricCard
                      label="Monthly cash flow"
                      value={formatNZD(dealReview.metrics.cashFlowMonthly)}
                      tone={
                        dealReview.metrics.cashFlowMonthly >= 0
                          ? "positive"
                          : "negative"
                      }
                    />
                    <MetricCard
                      label="Loan amount"
                      value={formatNZD(dealReview.metrics.loanAmount)}
                    />
                    <MetricCard
                      label="Equity required"
                      value={formatNZD(dealReview.metrics.equityRequired)}
                    />
                    <MetricCard
                      label="Modelled LVR"
                      value={formatPercent(dealReview.metrics.loanToValueRatio)}
                    />
                    <MetricCard
                      label="DSCR"
                      value={formatRatio(dealReview.metrics.debtServiceCoverageRatio)}
                    />
                  </div>

                  <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                      Target-yield valuation
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-slate-900">
                      {formatNZD(dealReview.metrics.targetYieldValue)}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      Difference from purchase price:{" "}
                      <strong>
                        {formatNZD(dealReview.metrics.yieldGap)}
                      </strong>
                    </p>
                  </div>
                </Panel>

                <Panel
                  title="Interest-rate stress lab"
                  description="See how cash flow changes across different interest-rate scenarios."
                >
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[460px] text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-400">
                          <th className="pb-3 font-semibold">Rate</th>
                          <th className="pb-3 font-semibold">Debt / year</th>
                          <th className="pb-3 font-semibold">Cash flow / year</th>
                          <th className="pb-3 font-semibold">Coverage</th>
                          <th className="pb-3 font-semibold">Position</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dealReview.stressScenarios.map((scenario) => (
                          <tr
                            key={scenario.interestRate}
                            className="border-b border-slate-100 last:border-0"
                          >
                            <td className="py-3 font-semibold text-slate-800">
                              {scenario.interestRate.toFixed(2)}%
                            </td>
                            <td className="py-3 text-slate-600">
                              {formatNZD(scenario.annualDebtService)}
                            </td>
                            <td
                              className={`py-3 font-semibold ${
                                scenario.annualCashFlow >= 0
                                  ? "text-emerald-700"
                                  : "text-rose-600"
                              }`}
                            >
                              {formatNZD(scenario.annualCashFlow)}
                            </td>
                            <td className="py-3 text-slate-600">
                              {formatRatio(scenario.dscr)}
                            </td>
                            <td className="py-3">
                              <StatusPill status={scenario.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Panel>
              </div>
            </div>

            <Panel
              title="Adversarial review"
              description="The system challenges the current inputs rather than simply presenting favourable numbers."
              action={
                <StatusPill status={dealReview.riskLabel} />
              }
            >
              <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <MetricCard
                  label="Risk score"
                  value={`${dealReview.riskScore}/100`}
                  detail="Rule-based screening score, not a probability."
                  tone={dealReview.riskScore >= 45 ? "negative" : "warning"}
                />
                <MetricCard
                  label="Evidence coverage"
                  value={formatPercent(dealReview.evidenceCoverage)}
                  detail="Required items verified with sources."
                />
                <MetricCard
                  label="Verified records"
                  value={`${dealReview.verifiedEvidence}/${dealReview.totalEvidence}`}
                  detail="Required evidence register."
                />
              </div>

              <p className="mb-4 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                {dealReview.executiveSummary}
              </p>

              {dealReview.findings.length > 0 ? (
                <div className="space-y-3">
                  {dealReview.findings.map((item) => (
                    <FindingCard key={item.id} item={item} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No rule-based findings"
                  description="This does not mean the property is safe or suitable. Complete independent due diligence and verify the underlying assumptions."
                />
              )}
            </Panel>
          </div>
        )}

        {/* OPERATE */}
        {division === "operate" && (
          <div className="space-y-6">
            <SectionHeading
              eyebrow="02 / Operate"
              title="Development and asset operations"
              description="Model project feasibility, track cost exposure and build a structured operating view around each project."
            />

            <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
              <Panel
                title="Development feasibility inputs"
                description="Enter project costs and expected end value."
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <NumberField
                    label="Land cost"
                    prefix="$"
                    value={development.landCost}
                    onChange={(value) => updateDevelopment("landCost", value)}
                  />
                  <NumberField
                    label="Construction cost"
                    prefix="$"
                    value={development.constructionCost}
                    onChange={(value) => updateDevelopment("constructionCost", value)}
                  />
                  <NumberField
                    label="Professional fees"
                    prefix="$"
                    value={development.professionalFees}
                    onChange={(value) => updateDevelopment("professionalFees", value)}
                  />
                  <NumberField
                    label="Council contributions"
                    prefix="$"
                    value={development.councilContributions}
                    onChange={(value) => updateDevelopment("councilContributions", value)}
                  />
                  <NumberField
                    label="Infrastructure costs"
                    prefix="$"
                    value={development.infrastructureCost}
                    onChange={(value) => updateDevelopment("infrastructureCost", value)}
                  />
                  <NumberField
                    label="Contingency"
                    value={development.contingencyPercent}
                    onChange={(value) => updateDevelopment("contingencyPercent", value)}
                    suffix="%"
                    step={1}
                  />
                  <NumberField
                    label="Finance and holding"
                    prefix="$"
                    value={development.financeAndHoldingCost}
                    onChange={(value) => updateDevelopment("financeAndHoldingCost", value)}
                  />
                  <NumberField
                    label="Expected end value"
                    prefix="$"
                    value={development.expectedEndValue}
                    onChange={(value) => updateDevelopment("expectedEndValue", value)}
                  />
                  <NumberField
                    label="Selling costs"
                    value={development.sellingCostPercent}
                    onChange={(value) => updateDevelopment("sellingCostPercent", value)}
                    suffix="%"
                    step={0.25}
                  />
                  <NumberField
                    label="Project duration"
                    value={development.projectDurationMonths}
                    onChange={(value) => updateDevelopment("projectDurationMonths", value)}
                    suffix="months"
                    step={1}
                    min={1}
                  />
                </div>
              </Panel>

              <div className="space-y-6">
                <Panel
                  title="Feasibility results"
                  description="Live project economics based on the entered assumptions."
                  action={<StatusPill status={developmentReview.status} />}
                >
                  <div className="grid grid-cols-2 gap-3">
                    <MetricCard
                      label="Base development cost"
                      value={formatNZD(developmentReview.metrics.baseDevelopmentCost)}
                    />
                    <MetricCard
                      label="Contingency allowance"
                      value={formatNZD(developmentReview.metrics.contingencyAmount)}
                    />
                    <MetricCard
                      label="Total development cost"
                      value={formatNZD(developmentReview.metrics.totalDevelopmentCost)}
                    />
                    <MetricCard
                      label="Selling costs"
                      value={formatNZD(developmentReview.metrics.sellingCosts)}
                    />
                    <MetricCard
                      label="Total project cost"
                      value={formatNZD(developmentReview.metrics.totalProjectCost)}
                    />
                    <MetricCard
                      label="Residual surplus"
                      value={formatNZD(developmentReview.metrics.residualSurplus)}
                      tone={
                        developmentReview.metrics.residualSurplus >= 0
                          ? "positive"
                          : "negative"
                      }
                    />
                    <MetricCard
                      label="Margin on cost"
                      value={formatPercent(developmentReview.metrics.profitMarginOnCost)}
                    />
                    <MetricCard
                      label="Margin on revenue"
                      value={formatPercent(developmentReview.metrics.profitMarginOnRevenue)}
                    />
                  </div>

                  <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50/60 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                      Break-even end value
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-slate-900">
                      {formatNZD(developmentReview.metrics.breakEvenEndValue)}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      Modelled end value required to cover the entered project
                      costs and selling-cost percentage.
                    </p>
                  </div>
                </Panel>

                <Panel
                  title="Development risk review"
                  description="Automated checks against the current feasibility assumptions."
                >
                  {developmentReview.findings.length > 0 ? (
                    <div className="space-y-3">
                      {developmentReview.findings.map((item) => (
                        <FindingCard key={item.id} item={item} />
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      title="No rule-based feasibility flags"
                      description="This is not a substitute for a quantity surveyor, planning review, engineering advice or independent valuation."
                    />
                  )}
                </Panel>
              </div>
            </div>

            <Panel
              title="Operating control centre"
              description="The core controls that should be maintained across every project."
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    title: "Budget control",
                    detail:
                      "Track approved budget, committed costs, actual costs, variations and forecast completion cost.",
                    icon: "▤",
                  },
                  {
                    title: "Programme control",
                    detail:
                      "Maintain milestones, dependencies, delivery dates and programme changes.",
                    icon: "◷",
                  },
                  {
                    title: "Risk register",
                    detail:
                      "Record project risks, responsible owners, mitigation actions and review dates.",
                    icon: "◇",
                  },
                  {
                    title: "Compliance register",
                    detail:
                      "Track consents, inspections, CCC requirements and outstanding approvals.",
                    icon: "✓",
                  },
                  {
                    title: "Asset performance",
                    detail:
                      "Monitor occupancy, rent, operating expenses, maintenance and asset condition.",
                    icon: "⌂",
                  },
                  {
                    title: "Capital control",
                    detail:
                      "Track equity requirements, finance assumptions, cash needs and funding milestones.",
                    icon: "↗",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200 p-4"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-lg text-emerald-700">
                      {item.icon}
                    </div>
                    <h4 className="mt-3 text-sm font-semibold text-slate-900">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        )}

        {/* AUTOMATE */}
        {division === "automate" && (
          <div className="space-y-6">
            <SectionHeading
              eyebrow="03 / Automate"
              title="Intelligence and agent coordination"
              description="A structured environment for specialist engines, evidence management, workflow preparation and human approval."
            />

            <Panel
              title="Seven specialist intelligence engines"
              description="Each engine has a defined responsibility and output. These are currently workflow definitions, not connected external AI agents."
            >
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {SOVEREIGN_AGENTS.map((agent, index) => (
                  <div
                    key={agent.id}
                    className="rounded-2xl border border-slate-200 p-4 transition hover:border-emerald-200 hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold tracking-widest text-emerald-700">
                        ENGINE 0{index + 1}
                      </span>
                      <StatusPill status="ready" />
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-slate-900">
                      {agent.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-emerald-700">
                      {agent.role}
                    </p>
                    <p className="mt-3 text-xs leading-5 text-slate-500">
                      {agent.description}
                    </p>
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Defined outputs
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {agent.outputs.map((output) => (
                          <li
                            key={output}
                            className="flex gap-2 text-xs text-slate-600"
                          >
                            <span className="text-emerald-600">✓</span>
                            {output}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
              <Panel
                title="Shared evidence room"
                description="Record the source and status of each due-diligence item. Marking an item verified requires a source."
                action={
                  <button
                    onClick={addEvidence}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    + Add evidence
                  </button>
                }
              >
                <div className="mb-4 grid grid-cols-4 gap-2">
                  <div className="rounded-xl bg-emerald-50 p-2">
                    <p className="text-lg font-bold text-emerald-700">
                      {evidenceCounts.verified}
                    </p>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-emerald-700">
                      Verified
                    </p>
                  </div>
                  <div className="rounded-xl bg-amber-50 p-2">
                    <p className="text-lg font-bold text-amber-700">
                      {evidenceCounts.assumed}
                    </p>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-amber-700">
                      Assumed
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-100 p-2">
                    <p className="text-lg font-bold text-slate-700">
                      {evidenceCounts.missing}
                    </p>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-600">
                      Missing
                    </p>
                  </div>
                  <div className="rounded-xl bg-rose-50 p-2">
                    <p className="text-lg font-bold text-rose-700">
                      {evidenceCounts.flagged}
                    </p>
                    <p className="text-[9px] font-bold uppercase tracking-wider text-rose-700">
                      Flagged
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {evidence.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 p-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <input
                            value={item.title}
                            onChange={(event) =>
                              updateEvidence(item.id, {
                                title: event.target.value,
                              })
                            }
                            className="w-full border-0 bg-transparent p-0 text-sm font-semibold text-slate-800 outline-none focus:ring-0"
                            aria-label="Evidence title"
                          />
                          <p className="mt-1 text-[10px] uppercase tracking-wider text-slate-400">
                            {item.category}
                          </p>
                        </div>
                        <StatusPill status={item.state} />
                      </div>

                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <label>
                          <span className={labelClass}>Evidence status</span>
                          <select
                            value={item.state}
                            onChange={(event) => {
                              const state = event.target.value as EvidenceState;
                              updateEvidence(item.id, {
                                state,
                                updatedAt: new Date().toISOString(),
                              });
                            }}
                            className={inputClass}
                          >
                            <option value="missing">Missing</option>
                            <option value="assumed">Assumed</option>
                            <option value="verified">Verified</option>
                            <option value="flagged">Flagged</option>
                          </select>
                        </label>

                        <label>
                          <span className={labelClass}>Source / reference</span>
                          <input
                            value={item.source}
                            onChange={(event) =>
                              updateEvidence(item.id, {
                                source: event.target.value,
                              })
                            }
                            placeholder="Document name or reference"
                            className={inputClass}
                          />
                        </label>
                      </div>

                      <label className="mt-2 block">
                        <span className={labelClass}>Notes</span>
                        <textarea
                          value={item.notes}
                          onChange={(event) =>
                            updateEvidence(item.id, {
                              notes: event.target.value,
                            })
                          }
                          rows={2}
                          className={inputClass}
                        />
                      </label>

                      {item.state === "verified" && !item.source.trim() && (
                        <p className="mt-2 text-xs font-medium text-rose-600">
                          Add a source before this item counts as verified.
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </Panel>

              <div className="space-y-6">
                <Panel
                  title="Workflow builder"
                  description="Prepare a specialist task and put it into the approval queue."
                >
                  <div className="space-y-4">
                    <label className="block">
                      <span className={labelClass}>Assign intelligence engine</span>
                      <select
                        value={selectedAgent}
                        onChange={(event) => setSelectedAgent(event.target.value)}
                        className={inputClass}
                      >
                        {SOVEREIGN_AGENTS.map((agent) => (
                          <option key={agent.id} value={agent.id}>
                            {agent.name} — {agent.role}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className={labelClass}>Task title</span>
                      <input
                        value={taskTitle}
                        onChange={(event) => setTaskTitle(event.target.value)}
                        className={inputClass}
                        placeholder="Enter a task"
                      />
                    </label>

                    <label className="block">
                      <span className={labelClass}>Task instructions</span>
                      <textarea
                        value={taskDescription}
                        onChange={(event) =>
                          setTaskDescription(event.target.value)
                        }
                        rows={4}
                        className={inputClass}
                        placeholder="Describe the work to prepare..."
                      />
                    </label>

                    <button
                      onClick={createTask}
                      disabled={!taskTitle.trim()}
                      className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      + Create workflow task
                    </button>

                    <p className="text-xs leading-5 text-slate-500">
                      Creating a task does not execute an external action or
                      contact a third party. It adds a task to this local
                      workspace.
                    </p>
                  </div>
                </Panel>

                <Panel
                  title="Human approval queue"
                  description="Review and approve prepared tasks. Approval here changes only the local task status."
                >
                  {tasks.length === 0 ? (
                    <EmptyState
                      title="No workflow tasks yet"
                      description="Create a task above to begin building your workflow queue."
                    />
                  ) : (
                    <div className="space-y-3">
                      {tasks.map((task) => {
                        const agent = SOVEREIGN_AGENTS.find(
                          (item) => item.id === task.agentId,
                        );

                        return (
                          <div
                            key={task.id}
                            className="rounded-xl border border-slate-200 p-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-slate-800">
                                {task.title}
                              </p>
                              <StatusPill status={task.status} />
                            </div>

                            <p className="mt-1 text-xs text-emerald-700">
                              {agent?.name ?? "Unassigned"}
                            </p>

                            <p className="mt-2 text-xs leading-5 text-slate-500">
                              {task.description}
                            </p>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                              <span className="text-[10px] text-slate-400">
                                {new Date(task.createdAt).toLocaleString("en-NZ")}
                              </span>

                              {task.approved ? (
                                <span className="text-xs font-semibold text-emerald-700">
                                  ✓ Approved locally
                                </span>
                              ) : (
                                <button
                                  onClick={() => approveTask(task.id)}
                                  className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                >
                                  Approve task
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Panel>
              </div>
            </div>

            <Panel
              title="Executive decision brief"
              description="A consolidated summary of the current investment, evidence and development review."
              action={
                <button
                  onClick={copyBrief}
                  className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  {briefCopied ? "Copied" : "Copy decision brief"}
                </button>
              }
            >
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {brief.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Generated {brief.generatedAt}
                    </p>
                  </div>
                  <StatusPill
                    status={
                      dealReview.decisionStatus === "insufficient-evidence"
                        ? "insufficient-evidence"
                        : dealReview.decisionStatus === "caution"
                          ? "caution"
                          : "review"
                    }
                  />
                </div>

                <p className="mt-4 text-sm font-semibold text-slate-800">
                  {brief.overallStatus}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {brief.keyMetrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl border border-slate-200 bg-white p-3"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {metric.label}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                      Strengths
                    </p>
                    <ul className="mt-2 space-y-2">
                      {(brief.strengths.length
                        ? brief.strengths
                        : ["No strengths have been established yet."]
                      ).map((item) => (
                        <li
                          key={item}
                          className="text-xs leading-5 text-slate-600"
                        >
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                      Concerns
                    </p>
                    <ul className="mt-2 space-y-2">
                      {(brief.concerns.length
                        ? brief.concerns
                        : ["No concerns identified by current rule checks."]
                      ).map((item) => (
                        <li
                          key={item}
                          className="text-xs leading-5 text-slate-600"
                        >
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Priority actions
                  </p>
                  <ol className="mt-2 space-y-2">
                    {brief.nextActions.map((item, index) => (
                      <li
                        key={item}
                        className="flex gap-3 text-xs leading-5 text-slate-600"
                      >
                        <span className="font-bold text-emerald-700">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {item}
                      </li>
                    ))}
                  </ol>
                </div>

                <p className="mt-5 border-t border-slate-200 pt-4 text-[10px] leading-5 text-slate-500">
                  {brief.disclaimer}
                </p>
              </div>
            </Panel>
          </div>
        )}

        {/* FOOTER */}
        <footer className="mt-10 border-t border-slate-200 py-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-wider text-slate-700">
                SOVEREIGN OS
              </p>
              <p className="mt-1 text-[10px] text-slate-400">
                Invest. Operate. Automate.
              </p>
            </div>
            <p className="max-w-xl text-right text-[10px] leading-5 text-slate-400">
              Decision-support software only. Calculations depend on supplied
              assumptions. No live property, market, council, legal, lending
              or hazard records are connected in this version.
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}
