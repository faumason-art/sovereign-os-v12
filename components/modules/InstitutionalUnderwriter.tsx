"use client";

/**
 * ACTUALLY INCREDIBLE AI — SOVEREIGN OS
 * INSTITUTIONAL UNDERWRITER
 *
 * File:
 * components/modules/InstitutionalUnderwriter.tsx
 *
 * Requires:
 * lib/nz-quant-intelligence.ts
 *
 * Dependencies:
 * React, Next.js, TypeScript, Tailwind CSS.
 *
 * No additional npm packages.
 *
 * Features:
 * - RBNZ August 2026 LVR and DTI settings
 * - Interactive 4.5%–9.5% mortgage stress testing
 * - Owner-occupier and investor underwriting
 * - Live DTI, LVR, DSCR and net yield
 * - 7.2% acquisition strike-price calculator
 * - Hutt City LIM diligence checklist
 * - Flood and liquefaction document tracking
 * - CCC and building-consent verification
 * - Cross-lease and title checks
 * - Seismic, insurance and Healthy Homes tracking
 * - Live diligence readiness scoring
 * - ADLS solicitor condition draft generator
 *
 * Important:
 * This is a screening and decision-support interface.
 * It does not connect to council GIS, retrieve a LIM,
 * verify a title, or issue legal or lending approvals.
 */

import { useMemo, useState } from "react";

import {
  assessNZPropertyRisks,
  calculateNZLoan,
  formatNZD,
  runNZMortgageStressTest,
  NZ_UNDERWRITING,
  type NZBorrowerType,
  type NZLoanType,
  type NZPropertyRiskInput,
  type NZTenure,
} from "../../lib/nz-quant-intelligence";

// ============================================================
// 01. DESIGN TOKENS
// ============================================================

const COLORS = {
  white: "#FFFFFF",
  alabaster: "#F9FBFD",
  emerald: "#059669",
  emeraldLight: "#10b981",
  champagne: "#d97706",
  champagneLight: "#fbbf24",
  border: "#E2E8F0",
  text: "#334155",
  muted: "#64748b",
} as const;

const STRESS_RATES = [
  4.5,
  5.0,
  5.5,
  6.0,
  6.5,
  7.0,
  7.5,
  8.0,
  8.5,
  9.0,
  9.5,
] as const;

const TARGET_NET_YIELD = 7.2;

// ============================================================
// 02. TYPES
// ============================================================

type DiligenceKey =
  | "lim"
  | "title"
  | "depositedPlan"
  | "floodMapping"
  | "liquefaction"
  | "consentHistory"
  | "ccc"
  | "flatPlan"
  | "seismic"
  | "insurance"
  | "drainage"
  | "healthyHomes";

type DiligenceState = Record<DiligenceKey, boolean>;

interface DiligenceItem {
  key: DiligenceKey;
  title: string;
  description: string;
  group: string;
  critical: boolean;
}

interface MetricCardProps {
  label: string;
  value: string;
  detail: string;
  tone?: "emerald" | "gold" | "neutral" | "danger";
}

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
  accent?: "emerald" | "gold";
  help?: string;
}

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description: string;
}

// ============================================================
// 03. DILIGENCE DATA
// ============================================================

const DILIGENCE_ITEMS: DiligenceItem[] = [
  {
    key: "lim",
    title: "Current Council LIM",
    description:
      "Obtain the current Hutt City Council LIM and review its complete contents.",
    group: "COUNCIL RECORDS",
    critical: true,
  },
  {
    key: "title",
    title: "Current Record of Title",
    description:
      "Verify ownership, easements, covenants, mortgages and registered interests.",
    group: "COUNCIL RECORDS",
    critical: true,
  },
  {
    key: "depositedPlan",
    title: "Deposited Survey Plan",
    description:
      "Obtain the registered plan and verify property boundaries.",
    group: "TITLE & SURVEY",
    critical: true,
  },
  {
    key: "floodMapping",
    title: "Flood Hazard Mapping",
    description:
      "Review council and regional flood maps, flood records and relevant technical reports.",
    group: "NATURAL HAZARDS",
    critical: true,
  },
  {
    key: "liquefaction",
    title: "Liquefaction Assessment",
    description:
      "Review available liquefaction mapping and geotechnical information.",
    group: "NATURAL HAZARDS",
    critical: true,
  },
  {
    key: "consentHistory",
    title: "Building Consent History",
    description:
      "Compare council-approved plans against known additions and alterations.",
    group: "BUILDING COMPLIANCE",
    critical: true,
  },
  {
    key: "ccc",
    title: "CCC Documentation",
    description:
      "Verify relevant Code Compliance Certificates or applicable alternative documentation.",
    group: "BUILDING COMPLIANCE",
    critical: true,
  },
  {
    key: "flatPlan",
    title: "Cross-Lease Flat Plan",
    description:
      "Where applicable, verify the registered flat plan against the actual improvements.",
    group: "TITLE & SURVEY",
    critical: false,
  },
  {
    key: "seismic",
    title: "Seismic Assessment",
    description:
      "Review available structural engineering reports and NBS information.",
    group: "BUILDING COMPLIANCE",
    critical: true,
  },
  {
    key: "insurance",
    title: "Insurance Confirmation",
    description:
      "Obtain appropriate written insurance availability and terms.",
    group: "PROPERTY PROTECTION",
    critical: true,
  },
  {
    key: "drainage",
    title: "Drainage & Services Plans",
    description:
      "Review stormwater, wastewater and other available service records.",
    group: "COUNCIL RECORDS",
    critical: false,
  },
  {
    key: "healthyHomes",
    title: "Healthy Homes Evidence",
    description:
      "Review applicable tenancy compliance documentation and supporting evidence.",
    group: "PROPERTY PROTECTION",
    critical: false,
  },
];

const INITIAL_DILIGENCE: DiligenceState = {
  lim: false,
  title: false,
  depositedPlan: false,
  floodMapping: false,
  liquefaction: false,
  consentHistory: false,
  ccc: false,
  flatPlan: false,
  seismic: false,
  insurance: false,
  drainage: false,
  healthyHomes: false,
};

// ============================================================
// 04. SHARED UI COMPONENTS
// ============================================================

function SectionHeading({
  eyebrow,
  title,
  description,
}: SectionHeadingProps) {
  return (
    <div className="mb-6">
      <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700">
        {eyebrow}
      </div>

      <h2 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
        {title}
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}

function MetricCard({
  label,
  value,
  detail,
  tone = "neutral",
}: MetricCardProps) {
  const toneClasses = {
    emerald: "border-emerald-100 bg-emerald-50/60",
    gold: "border-amber-100 bg-amber-50/60",
    neutral: "border-slate-200 bg-white",
    danger: "border-rose-100 bg-rose-50/60",
  };

  const valueClasses = {
    emerald: "text-emerald-700",
    gold: "text-amber-700",
    neutral: "text-slate-800",
    danger: "text-rose-700",
  };

  return (
    <div
      className={`min-w-0 rounded-2xl border p-4 ${toneClasses[tone]}`}
    >
      <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </div>

      <div
        className={`mt-2 break-words text-xl font-bold tabular-nums sm:text-2xl ${valueClasses[tone]}`}
      >
        {value}
      </div>

      <div className="mt-1 text-xs leading-5 text-slate-500">
        {detail}
      </div>
    </div>
  );
}

function SliderField({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
  accent = "emerald",
  help,
}: SliderFieldProps) {
  const accentClass =
    accent === "gold"
      ? "accent-amber-600"
      : "accent-emerald-600";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <label className="text-sm font-semibold text-slate-700">
          {label}
        </label>

        <span className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-bold tabular-nums text-slate-800">
          {display}
        </span>
      </div>

      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) =>
          onChange(Number(event.target.value))
        }
        className={`h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 ${accentClass}`}
      />

      <div className="flex justify-between text-[10px] tabular-nums text-slate-400">
        <span>{min.toLocaleString("en-NZ")}</span>
        <span>{max.toLocaleString("en-NZ")}</span>
      </div>

      {help && (
        <p className="text-xs leading-5 text-slate-500">
          {help}
        </p>
      )}
    </div>
  );
}

function StatusPill({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "success" | "warning" | "danger" | "neutral";
}) {
  const classes = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-700",
    warning: "border-amber-200 bg-amber-50 text-amber-800",
    danger: "border-rose-200 bg-rose-50 text-rose-700",
    neutral: "border-slate-200 bg-slate-50 text-slate-600",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${classes[tone]}`}
    >
      {children}
    </span>
  );
}

function ToggleSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </span>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

// ============================================================
// 05. MAIN COMPONENT
// ============================================================

export default function InstitutionalUnderwriter() {
  // ----------------------------------------------------------
  // FINANCIAL STATE
  // ----------------------------------------------------------

  const [interestRate, setInterestRate] = useState(7.2);
  const [lvr, setLvr] = useState(70);
  const [grossIncome, setGrossIncome] = useState(160000);

  const [propertyValue, setPropertyValue] = useState(850000);
  const [existingDebt, setExistingDebt] = useState(50000);
  const [weeklyRent, setWeeklyRent] = useState(850);
  const [annualExpenses, setAnnualExpenses] = useState(9000);

  const [borrowerType, setBorrowerType] =
    useState<NZBorrowerType>("investor");

  const [loanType, setLoanType] =
    useState<NZLoanType>("principal-and-interest");

  const [loanTerm, setLoanTerm] = useState(30);

  // ----------------------------------------------------------
  // PROPERTY DILIGENCE STATE
  // ----------------------------------------------------------

  const [diligence, setDiligence] =
    useState<DiligenceState>(INITIAL_DILIGENCE);

  const [tenure, setTenure] =
    useState<NZTenure>("freehold");

  const [propertyAddress, setPropertyAddress] =
    useState("");

  const [hazardIdentified, setHazardIdentified] =
    useState({
      flood: false,
      liquefaction: false,
      coastal: false,
      slope: false,
    });

  const [unconsentedWorks, setUnconsentedWorks] =
    useState(false);

  const [cccGap, setCccGap] = useState(false);

  const [seismicNbs, setSeismicNbs] = useState("unknown");

  const [insuranceConcern, setInsuranceConcern] =
    useState(false);

  // ----------------------------------------------------------
  // GENERATED DOCUMENT STATE
  // ----------------------------------------------------------

  const [generatedCondition, setGeneratedCondition] =
    useState("");

  const [copyStatus, setCopyStatus] = useState("");

  // ----------------------------------------------------------
  // UNDERWRITING CALCULATIONS
  // ----------------------------------------------------------

  const annualRentalIncome = weeklyRent * 52;

  const loanAmount = propertyValue * (lvr / 100);

  const netOperatingIncome =
    annualRentalIncome - annualExpenses;

  const loanInput = useMemo(
    () => ({
      propertyValue,
      purchasePrice: propertyValue,
      loanAmount,
      grossAnnualIncome: grossIncome,
      existingDebt,
      annualGrossRentalIncome: annualRentalIncome,
      annualOperatingExpenses: annualExpenses,
      interestRate,
      loanTermYears: loanTerm,
      loanType,
      borrowerType,
    }),
    [
      propertyValue,
      loanAmount,
      grossIncome,
      existingDebt,
      annualRentalIncome,
      annualExpenses,
      interestRate,
      loanTerm,
      loanType,
      borrowerType,
    ],
  );

  const underwriting = useMemo(
    () => calculateNZLoan(loanInput),
    [loanInput],
  );

  const stressTest = useMemo(
    () => runNZMortgageStressTest(
      loanInput,
      STRESS_RATES,
    ),
    [loanInput],
  );

  const targetStrikePrice =
    netOperatingIncome > 0
      ? netOperatingIncome / (TARGET_NET_YIELD / 100)
      : 0;

  const currentNetYield =
    propertyValue > 0
      ? (netOperatingIncome / propertyValue) * 100
      : 0;

  const targetDiscount =
    propertyValue > 0 && targetStrikePrice > 0
      ? (propertyValue - targetStrikePrice) /
        propertyValue *
        100
      : 0;

  const dtiThreshold =
    borrowerType === "owner-occupier" ? 6 : 7;

  const lvrThreshold =
    borrowerType === "owner-occupier" ? 80 : 70;

  const lvrSpeedLimit =
    borrowerType === "owner-occupier" ? 25 : 10;

  const highDti =
    underwriting.dti > dtiThreshold;

  const highLvr =
    underwriting.lvr > lvrThreshold;

  // ----------------------------------------------------------
  // DILIGENCE CALCULATIONS
  // ----------------------------------------------------------

  const completedItems = Object.values(diligence).filter(
    Boolean,
  ).length;

  const totalItems = DILIGENCE_ITEMS.length;

  const readinessScore = Math.round(
    completedItems / totalItems * 100,
  );

  const remainingItems = DILIGENCE_ITEMS.filter(
    (item) => !diligence[item.key],
  );

  const riskInput: NZPropertyRiskInput = {
    propertyAddress,
    tenure,
    hasCurrentLIM: diligence.lim,
    hasCurrentRecordOfTitle: diligence.title,
    hasDepositedPlan: diligence.depositedPlan,
    hasMatchingFlatPlan:
      tenure !== "cross-lease" || diligence.flatPlan,
    unconsentedWorksIdentified: unconsentedWorks,
    missingCodeComplianceCertificate: cccGap,
    floodOverlayConfirmed: hazardIdentified.flood,
    liquefactionOverlayConfirmed:
      hazardIdentified.liquefaction,
    coastalHazardConfirmed: hazardIdentified.coastal,
    slopeHazardConfirmed: hazardIdentified.slope,
    insuranceConcerns: insuranceConcern,
    seismicNbs:
      seismicNbs === "unknown"
        ? null
        : Number(seismicNbs),
    healthyHomesCompliant:
      diligence.healthyHomes ? true : undefined,
    healthyHomesAssessmentAvailable:
      diligence.healthyHomes,
    missingDrainageInformation: !diligence.drainage,
  };

  const propertyRisk = useMemo(
    () => assessNZPropertyRisks(riskInput),
    [riskInput],
  );

  // ----------------------------------------------------------
  // EVENT HANDLERS
  // ----------------------------------------------------------

  function updateDiligence(
    key: DiligenceKey,
    checked: boolean,
  ) {
    setDiligence((previous) => ({
      ...previous,
      [key]: checked,
    }));
  }

  function generateSolicitorCondition() {
    const address =
      propertyAddress.trim() || "[Property address]";

    const outstanding = remainingItems.map(
      (item) => `- ${item.title}: ${item.description}`,
    );

    const hazards = [
      hazardIdentified.flood
        ? "A reported flood hazard requiring investigation."
        : "",
      hazardIdentified.liquefaction
        ? "A reported liquefaction hazard requiring investigation."
        : "",
      hazardIdentified.coastal
        ? "A reported coastal hazard requiring investigation."
        : "",
      hazardIdentified.slope
        ? "A reported slope hazard requiring investigation."
        : "",
      unconsentedWorks
        ? "Potential unconsented building work requiring investigation."
        : "",
      cccGap
        ? "A missing or unverified Code Compliance Certificate."
        : "",
      insuranceConcern
        ? "An insurance availability or terms concern."
        : "",
    ].filter(Boolean);

    const diligenceText =
      outstanding.length > 0
        ? outstanding.join("\n")
        : "- No outstanding checklist items recorded. Independent legal review remains necessary.";

    const hazardText =
      hazards.length > 0
        ? hazards.map((item) => `- ${item}`).join("\n")
        : "- No specific hazard has been marked as identified in this preliminary screen.";

    const draft = `
DRAFT — FOR NEW ZEALAND SOLICITOR REVIEW

PROPOSED DUE DILIGENCE / LIM CONDITION

Property:
${address}

1. PURCHASER'S DUE DILIGENCE

This offer is intended to be conditional upon the Purchaser, at the Purchaser's sole discretion acting reasonably and after obtaining appropriate professional advice, being satisfied with the legal, title, planning, building, environmental, engineering, insurance and other due diligence investigations relating to the Property.

2. COUNCIL AND PROPERTY DOCUMENTATION

The Purchaser may obtain, inspect and review, as applicable:

(a) A current Land Information Memorandum from the relevant territorial authority;

(b) The current Record of Title, interests, easements, covenants and deposited plans;

(c) Council property files, building consents, approved plans, inspection records and relevant Code Compliance Certificates;

(d) Available flood, liquefaction, coastal, slope and other natural hazard information;

(e) Relevant drainage, infrastructure and servicing records;

(f) Any applicable cross-lease flat plans and survey information;

(g) Relevant structural, weathertightness, plumbing and building inspection reports; and

(h) Insurance availability and terms.

3. IDENTIFIED ITEMS REQUIRING FURTHER REVIEW

${hazardText}

4. OUTSTANDING DOCUMENTATION

${diligenceText}

5. INFORMATION AND COOPERATION

The Purchaser's solicitor is to confirm the precise obligations of the parties concerning provision of documents, access to the Property, enquiries and any further information reasonably required for the agreed due diligence process.

6. CONDITION DATE

The condition is to be satisfied or waived in accordance with the timeframe expressly agreed in the executed Sale and Purchase Agreement.

Proposed condition date:
[Insert agreed date]

7. LEGAL REVIEW

This is an unapproved working draft generated for discussion. The Purchaser's solicitor must review, amend and approve the final wording, including the condition deadline, satisfaction standard, notice requirements, access arrangements and any vendor obligations, before execution.

END OF DRAFT
`.trim();

    setGeneratedCondition(draft);
    setCopyStatus("");
  }

  async function copyCondition() {
    if (!generatedCondition) return;

    try {
      await navigator.clipboard.writeText(
        generatedCondition,
      );

      setCopyStatus("Copied to clipboard");
    } catch {
      setCopyStatus(
        "Clipboard unavailable. Select and copy the draft manually.",
      );
    }
  }

  function resetDiligence() {
    setDiligence(INITIAL_DILIGENCE);
    setGeneratedCondition("");
    setCopyStatus("");
  }

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <main className="relative min-h-screen overflow-hidden bg-white text-slate-800">

      {/* Decorative glow — never captures pointer events */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-emerald-100/40 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-[700px] h-96 w-96 rounded-full bg-amber-100/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">

        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <header className="mb-8 overflow-hidden rounded-[28px] border border-slate-200/90 bg-white shadow-[0_18px_45px_-12px_rgba(16,185,129,0.12)]">

          <div className="flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">

            <div className="min-w-0">

              <div className="mb-3 flex flex-wrap items-center gap-2">

                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700">
                  Sovereign OS
                </span>

                <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-800">
                  Institutional Intelligence
                </span>

              </div>

              <h1 className="text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">
                Institutional{" "}
                <span className="text-emerald-600">
                  Underwriter
                </span>
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
                New Zealand residential underwriting,
                macroprudential stress testing and property
                due-diligence intelligence.
              </p>

            </div>

            <div className="shrink-0 rounded-2xl border border-amber-200 bg-amber-50/60 p-4">

              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700">
                Regulatory reference
              </div>

              <div className="mt-2 text-lg font-bold text-slate-800">
                AUG 2026
              </div>

              <div className="mt-1 text-xs text-slate-500">
                RBNZ LVR settings maintained
              </div>

            </div>

          </div>

          <div className="grid grid-cols-2 border-t border-slate-200 sm:grid-cols-4">

            {[
              {
                label: "DTI OWNER",
                value: "6.0x",
              },
              {
                label: "DTI INVESTOR",
                value: "7.0x",
              },
              {
                label: "LVR OWNER",
                value: "80%",
              },
              {
                label: "LVR INVESTOR",
                value: "70%",
              },
            ].map((item) => (

              <div
                key={item.label}
                className="border-b border-r border-slate-100 p-4 last:border-r-0 sm:border-b-0"
              >

                <div className="text-[9px] font-bold tracking-[0.15em] text-slate-400">
                  {item.label}
                </div>

                <div className="mt-1 text-xl font-bold tabular-nums text-emerald-700">
                  {item.value}
                </div>

              </div>

            ))}

          </div>

        </header>

        {/* ================================================== */}
        {/* BALANCED TWO-COLUMN OPENING SCREEN */}
        {/* ================================================== */}

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">

          {/* ================================================ */}
          {/* LEFT COLUMN — FINANCIAL UNDERWRITER */}
          {/* ================================================ */}

          <section className="min-w-0 rounded-[28px] border border-slate-200/90 bg-[#FFFFFF] p-5 shadow-[0_18px_45px_-12px_rgba(16,185,129,0.16)] sm:p-7">

            <SectionHeading
              eyebrow="01 / Quantitative intelligence"
              title="Mortgage Stress Engine"
              description="Live RBNZ DTI, LVR, affordability and investment underwriting."
            />

            {/* Borrower and loan selectors */}

            <div className="mb-6 grid grid-cols-2 gap-3">

              <ToggleSelect
                label="Borrower profile"
                value={borrowerType}
                onChange={(value) =>
                  setBorrowerType(value as NZBorrowerType)
                }
                options={[
                  {
                    label: "Investor",
                    value: "investor",
                  },
                  {
                    label: "Owner-occupier",
                    value: "owner-occupier",
                  },
                ]}
              />

              <ToggleSelect
                label="Repayment structure"
                value={loanType}
                onChange={(value) =>
                  setLoanType(value as NZLoanType)
                }
                options={[
                  {
                    label: "Principal + Interest",
                    value: "principal-and-interest",
                  },
                  {
                    label: "Interest Only",
                    value: "interest-only",
                  },
                ]}
              />

            </div>

            {/* Live slider controls */}

            <div className="space-y-7 rounded-2xl border border-slate-200 bg-[#F9FBFD] p-5">

              <SliderField
                label="Interest rate"
                value={interestRate}
                min={4.5}
                max={9.5}
                step={0.1}
                display={`${interestRate.toFixed(1)}%`}
                onChange={setInterestRate}
                accent="gold"
                help="Interactive mortgage pricing assumption. The stress engine also tests the full 4.5%–9.5% range."
              />

              <div className="h-px bg-slate-200" />

              <SliderField
                label="Loan-to-value ratio"
                value={lvr}
                min={40}
                max={95}
                step={1}
                display={`${lvr}%`}
                onChange={setLvr}
                help={`RBNZ high-LVR threshold: ${lvrThreshold}%. Bank portfolio speed limit: ${lvrSpeedLimit}%.`}
              />

              <div className="h-px bg-slate-200" />

              <SliderField
                label="Gross annual borrower income"
                value={grossIncome}
                min={40000}
                max={500000}
                step={5000}
                display={formatNZD(grossIncome)}
                onChange={setGrossIncome}
                help="Before-tax annual income used for indicative DTI calculations."
              />

            </div>

            {/* Supporting inputs */}

            <div className="mt-6">

              <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                Acquisition & cash-flow assumptions
              </h3>

              <div className="grid grid-cols-2 gap-3">

                {[
                  {
                    label: "Property value",
                    value: propertyValue,
                    update: setPropertyValue,
                    min: 100000,
                    max: 10000000,
                    step: 10000,
                  },
                  {
                    label: "Existing debt",
                    value: existingDebt,
                    update: setExistingDebt,
                    min: 0,
                    max: 3000000,
                    step: 5000,
                  },
                  {
                    label: "Weekly gross rent",
                    value: weeklyRent,
                    update: setWeeklyRent,
                    min: 0,
                    max: 5000,
                    step: 25,
                  },
                  {
                    label: "Annual operating expenses",
                    value: annualExpenses,
                    update: setAnnualExpenses,
                    min: 0,
                    max: 250000,
                    step: 500,
                  },
                ].map((field) => (

                  <label
                    key={field.label}
                    className="min-w-0"
                  >

                    <span className="mb-2 block text-xs font-semibold text-slate-600">
                      {field.label}
                    </span>

                    <input
                      type="number"
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      value={field.value}
                      onChange={(event) =>
                        field.update(
                          Math.max(
                            0,
                            Number(event.target.value) || 0,
                          ),
                        )
                      }
                      className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-bold tabular-nums text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    />

                  </label>

                ))}

              </div>

              <div className="mt-4">

                <ToggleSelect
                  label="Loan term"
                  value={String(loanTerm)}
                  onChange={(value) =>
                    setLoanTerm(Number(value))
                  }
                  options={[
                    { label: "15 years", value: "15" },
                    { label: "20 years", value: "20" },
                    { label: "25 years", value: "25" },
                    { label: "30 years", value: "30" },
                    { label: "35 years", value: "35" },
                  ]}
                />

              </div>

            </div>

            {/* Live DTI / LVR / DSCR */}

            <div className="mt-7">

              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">

                <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                  Live underwriting output
                </h3>

                <StatusPill
                  tone={
                    highDti || highLvr
                      ? "warning"
                      : "success"
                  }
                >
                  {highDti || highLvr
                    ? "High-threshold indicator"
                    : "Within thresholds"}
                </StatusPill>

              </div>

              <div className="grid grid-cols-2 gap-3">

                <MetricCard
                  label="Live DTI"
                  value={`${underwriting.dti.toFixed(2)}x`}
                  detail={`Reference threshold ${dtiThreshold}x`}
                  tone={highDti ? "gold" : "emerald"}
                />

                <MetricCard
                  label="Live LVR"
                  value={`${underwriting.lvr.toFixed(1)}%`}
                  detail={`Reference threshold ${lvrThreshold}%`}
                  tone={highLvr ? "gold" : "emerald"}
                />

                <MetricCard
                  label="DSCR"
                  value={
                    underwriting.dscr === null
                      ? "N/A"
                      : `${underwriting.dscr.toFixed(2)}x`
                  }
                  detail="Net operating income / annual debt service"
                  tone={
                    underwriting.dscr !== null &&
                    underwriting.dscr >= 1.25
                      ? "emerald"
                      : "gold"
                  }
                />

                <MetricCard
                  label="Net rental yield"
                  value={`${currentNetYield.toFixed(2)}%`}
                  detail="After supplied operating expenses"
                  tone={
                    currentNetYield >= TARGET_NET_YIELD
                      ? "emerald"
                      : "gold"
                  }
                />

              </div>

            </div>

            {/* Strike price */}

            <div className="relative mt-5 overflow-hidden rounded-[24px] border border-amber-200 bg-gradient-to-br from-white via-amber-50/70 to-white p-5">

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-amber-200/30 blur-3xl"
              />

              <div className="relative">

                <div className="flex flex-wrap items-center justify-between gap-2">

                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-800">
                    Acquisition intelligence
                  </div>

                  <StatusPill tone="warning">
                    {TARGET_NET_YIELD.toFixed(1)}% target yield
                  </StatusPill>

                </div>

                <div className="mt-4 text-sm font-semibold text-slate-600">
                  Indicative 7.2% Net Yield Strike Price
                </div>

                <div className="mt-2 break-words text-3xl font-bold tabular-nums tracking-tight text-amber-800 sm:text-4xl">
                  {targetStrikePrice > 0
                    ? formatNZD(targetStrikePrice)
                    : "Not available"}
                </div>

                <p className="mt-3 text-xs leading-5 text-slate-500">
                  Maximum indicative acquisition price based on
                  current annual net operating income divided by
                  the 7.2% target net yield. This excludes
                  transaction costs, tax, financing and
                  purchaser-specific adjustments.
                </p>

                {targetStrikePrice > 0 && (

                  <div className="mt-4 grid grid-cols-2 gap-3">

                    <div className="rounded-xl border border-amber-100 bg-white/80 p-3">

                      <div className="text-[10px] uppercase tracking-wider text-slate-400">
                        Target price variance
                      </div>

                      <div className="mt-1 font-bold tabular-nums text-slate-800">
                        {targetDiscount.toFixed(1)}%
                      </div>

                    </div>

                    <div className="rounded-xl border border-amber-100 bg-white/80 p-3">

                      <div className="text-[10px] uppercase tracking-wider text-slate-400">
                        Annual NOI
                      </div>

                      <div className="mt-1 font-bold tabular-nums text-slate-800">
                        {formatNZD(netOperatingIncome)}
                      </div>

                    </div>

                  </div>

                )}

              </div>

            </div>

            {/* Stress table */}

            <div className="mt-7">

              <div className="mb-4 flex items-center justify-between gap-2">

                <div>

                  <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                    Interest rate stress matrix
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    All eleven underwriting scenarios
                  </p>

                </div>

                <StatusPill tone="neutral">
                  {loanType === "interest-only"
                    ? "Interest Only"
                    : "P&I"}
                </StatusPill>

              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200">

                <div className="overflow-x-auto">

                  <table className="w-full min-w-[430px] text-left text-xs">

                    <thead className="bg-[#F9FBFD] text-[10px] uppercase tracking-wider text-slate-500">

                      <tr>

                        <th className="px-3 py-3">
                          Rate
                        </th>

                        <th className="px-3 py-3 text-right">
                          Monthly
                        </th>

                        <th className="px-3 py-3 text-right">
                          Annual CF
                        </th>

                        <th className="px-3 py-3 text-right">
                          DSCR
                        </th>

                        <th className="px-3 py-3 text-right">
                          Status
                        </th>

                      </tr>

                    </thead>

                    <tbody>

                      {stressTest.rows.map((row) => (

                        <tr
                          key={row.interestRate}
                          className={`border-t border-slate-100 ${
                            row.interestRate === interestRate
                              ? "bg-emerald-50/70"
                              : "bg-white"
                          }`}
                        >

                          <td className="px-3 py-3 font-bold tabular-nums text-slate-700">
                            {row.interestRate.toFixed(1)}%
                          </td>

                          <td className="px-3 py-3 text-right tabular-nums text-slate-700">
                            {formatNZD(row.monthlyPayment)}
                          </td>

                          <td
                            className={`px-3 py-3 text-right font-semibold tabular-nums ${
                              row.annualCashFlow < 0
                                ? "text-rose-600"
                                : "text-emerald-700"
                            }`}
                          >
                            {formatNZD(row.annualCashFlow)}
                          </td>

                          <td className="px-3 py-3 text-right tabular-nums text-slate-700">
                            {row.dscr === null
                              ? "N/A"
                              : `${row.dscr.toFixed(2)}x`}
                          </td>

                          <td className="px-3 py-3 text-right">

                            <span
                              className={`inline-block rounded-full px-2 py-1 text-[9px] font-bold uppercase ${
                                row.stressStatus === "pass"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : row.stressStatus === "watch"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-rose-100 text-rose-700"
                              }`}
                            >
                              {row.stressStatus}
                            </span>

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              </div>

              <p className="mt-3 text-[11px] leading-5 text-slate-400">
                Stress calculations use the supplied loan amount,
                term and repayment structure. Cash flow is before
                tax and does not include every household or
                ownership expense.
              </p>

            </div>

            {/* Regulatory explanatory panel */}

            <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">

              <div className="text-xs font-bold text-emerald-800">
                RBNZ macroprudential reference
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">

                <div>

                  <div className="text-[10px] text-slate-500">
                    High-DTI bank speed limit
                  </div>

                  <div className="mt-1 font-bold tabular-nums text-slate-800">
                    20%
                  </div>

                </div>

                <div>

                  <div className="text-[10px] text-slate-500">
                    High-LVR bank speed limit
                  </div>

                  <div className="mt-1 font-bold tabular-nums text-slate-800">
                    {lvrSpeedLimit}%
                  </div>

                </div>

              </div>

              <p className="mt-3 text-[10px] leading-5 text-slate-500">
                Speed limits apply to the relevant share of
                banks' new lending portfolios. They are not
                individual customer lending entitlements.
                Banks apply additional serviceability criteria
                and exemptions may apply.
              </p>

            </div>

          </section>

          {/* ================================================ */}
          {/* RIGHT COLUMN — PROPERTY DILIGENCE */}
          {/* ================================================ */}

          <section className="min-w-0 rounded-[28px] border border-slate-200/90 bg-white p-5 shadow-[0_18px_45px_-12px_rgba(217,119,6,0.12)] sm:p-7">

            <SectionHeading
              eyebrow="02 / Property intelligence"
              title="LIM & Risk Radar"
              description="Hutt City Council documentation, natural hazard diligence and building compliance readiness."
            />

            {/* Property identity */}

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-[#F9FBFD] p-5">

              <label className="block">

                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Property address
                </span>

                <input
                  type="text"
                  value={propertyAddress}
                  onChange={(event) =>
                    setPropertyAddress(event.target.value)
                  }
                  placeholder="Enter property address"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />

              </label>

              <ToggleSelect
                label="Property tenure"
                value={tenure}
                onChange={(value) =>
                  setTenure(value as NZTenure)
                }
                options={[
                  {
                    label: "Freehold",
                    value: "freehold",
                  },
                  {
                    label: "Cross-lease",
                    value: "cross-lease",
                  },
                  {
                    label: "Unit title",
                    value: "unit-title",
                  },
                  {
                    label: "Leasehold",
                    value: "leasehold",
                  },
                  {
                    label: "Unknown",
                    value: "unknown",
                  },
                ]}
              />

            </div>

            {/* Readiness score */}

            <div className="mt-6 rounded-[24px] border border-amber-200 bg-gradient-to-br from-white via-amber-50/40 to-white p-5">

              <div className="flex items-start justify-between gap-4">

                <div>

                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-800">
                    Due diligence readiness
                  </div>

                  <div className="mt-2 text-4xl font-bold tabular-nums tracking-tight text-slate-800">
                    {readinessScore}%
                  </div>

                  <div className="mt-1 text-xs text-slate-500">
                    {completedItems} of {totalItems} evidence
                    checks marked complete
                  </div>

                </div>

                <div
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[5px] border-emerald-100 bg-white text-lg font-bold tabular-nums text-emerald-700"
                  aria-label={`${readinessScore}% readiness`}
                >
                  {readinessScore}
                </div>

              </div>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-200">

                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-300"
                  style={{
                    width: `${readinessScore}%`,
                  }}
                />

              </div>

              <div className="mt-4 flex flex-wrap justify-between gap-2 text-[10px] text-slate-500">

                <span>
                  {remainingItems.length} outstanding checks
                </span>

                <span>
                  Evidence tracking only
                </span>

              </div>

            </div>

            {/* Checklist groups */}

            <div className="mt-7">

              <div className="mb-4 flex items-center justify-between gap-3">

                <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                  Institutional diligence checklist
                </h3>

                <button
                  type="button"
                  onClick={resetDiligence}
                  className="text-xs font-semibold text-emerald-700 underline-offset-4 hover:underline"
                >
                  Reset checks
                </button>

              </div>

              {Array.from(
                new Set(
                  DILIGENCE_ITEMS.map((item) => item.group),
                ),
              ).map((group) => (

                <div
                  key={group}
                  className="mb-5"
                >

                  <div className="mb-2 text-[9px] font-bold uppercase tracking-[0.18em] text-amber-700">
                    {group}
                  </div>

                  <div className="space-y-2">

                    {DILIGENCE_ITEMS.filter(
                      (item) => item.group === group,
                    )
                      .filter(
                        (item) =>
                          tenure === "cross-lease" ||
                          item.key !== "flatPlan",
                      )
                      .map((item) => (

                        <label
                          key={item.key}
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                            diligence[item.key]
                              ? "border-emerald-200 bg-emerald-50/60"
                              : "border-slate-200 bg-white hover:border-emerald-200"
                          }`}
                        >

                          <input
                            type="checkbox"
                            checked={diligence[item.key]}
                            onChange={(event) =>
                              updateDiligence(
                                item.key,
                                event.target.checked,
                              )
                            }
                            className="mt-1 h-4 w-4 shrink-0 accent-emerald-600"
                          />

                          <span className="min-w-0 flex-1">

                            <span className="flex flex-wrap items-center gap-2">

                              <span className="text-xs font-bold text-slate-700">
                                {item.title}
                              </span>

                              {item.critical && (

                                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-amber-700">
                                  Key check
                                </span>

                              )}

                            </span>

                            <span className="mt-1 block text-[11px] leading-5 text-slate-500">
                              {item.description}
                            </span>

                          </span>

                          {diligence[item.key] && (

                            <span className="shrink-0 text-sm font-bold text-emerald-600">
                              ✓
                            </span>

                          )}

                        </label>

                      ))}

                  </div>

                </div>

              ))}

              <p className="rounded-xl border border-amber-100 bg-amber-50/50 p-3 text-[10px] leading-5 text-amber-900">
                A checked item means its supporting evidence
                has been reviewed and recorded. It does not
                mean that the underlying property is hazard-free
                or legally compliant.
              </p>

            </div>

            {/* Hazard identification */}

            <div className="mt-7 rounded-2xl border border-slate-200 bg-[#F9FBFD] p-5">

              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600">
                Reported hazard indicators
              </h3>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                Mark only hazards identified in actual council
                documents or technical assessments.
              </p>

              <div className="mt-4 space-y-3">

                {[
                  {
                    key: "flood",
                    label: "Flood hazard identified",
                  },
                  {
                    key: "liquefaction",
                    label: "Liquefaction identified",
                  },
                  {
                    key: "coastal",
                    label: "Coastal hazard identified",
                  },
                  {
                    key: "slope",
                    label: "Slope instability identified",
                  },
                ].map((hazard) => (

                  <label
                    key={hazard.key}
                    className="flex cursor-pointer items-center justify-between gap-3"
                  >

                    <span className="text-xs font-medium text-slate-700">
                      {hazard.label}
                    </span>

                    <input
                      type="checkbox"
                      checked={
                        hazardIdentified[
                          hazard.key as keyof typeof hazardIdentified
                        ]
                      }
                      onChange={(event) =>
                        setHazardIdentified((previous) => ({
                          ...previous,
                          [hazard.key]: event.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-amber-600"
                    />

                  </label>

                ))}

              </div>

            </div>

            {/* Building compliance indicators */}

            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">

              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600">
                Building compliance indicators
              </h3>

              <div className="mt-4 space-y-4">

                <label className="flex cursor-pointer items-start gap-3">

                  <input
                    type="checkbox"
                    checked={unconsentedWorks}
                    onChange={(event) =>
                      setUnconsentedWorks(event.target.checked)
                    }
                    className="mt-1 h-4 w-4 accent-rose-600"
                  />

                  <span>

                    <span className="block text-xs font-bold text-slate-700">
                      Potential unconsented building works
                    </span>

                    <span className="mt-1 block text-[11px] text-slate-500">
                      A discrepancy has been identified or reported.
                    </span>

                  </span>

                </label>

                <label className="flex cursor-pointer items-start gap-3">

                  <input
                    type="checkbox"
                    checked={cccGap}
                    onChange={(event) =>
                      setCccGap(event.target.checked)
                    }
                    className="mt-1 h-4 w-4 accent-rose-600"
                  />

                  <span>

                    <span className="block text-xs font-bold text-slate-700">
                      Missing or unverified CCC
                    </span>

                    <span className="mt-1 block text-[11px] text-slate-500">
                      A relevant certificate has not been located or verified.
                    </span>

                  </span>

                </label>

                <label className="flex cursor-pointer items-start gap-3">

                  <input
                    type="checkbox"
                    checked={insuranceConcern}
                    onChange={(event) =>
                      setInsuranceConcern(event.target.checked)
                    }
                    className="mt-1 h-4 w-4 accent-rose-600"
                  />

                  <span>

                    <span className="block text-xs font-bold text-slate-700">
                      Insurance concern reported
                    </span>

                    <span className="mt-1 block text-[11px] text-slate-500">
                      Availability, terms or exclusions require further review.
                    </span>

                  </span>

                </label>

                <ToggleSelect
                  label="Seismic NBS assessment"
                  value={seismicNbs}
                  onChange={setSeismicNbs}
                  options={[
                    {
                      label: "Not yet verified",
                      value: "unknown",
                    },
                    {
                      label: "Below 34% NBS",
                      value: "20",
                    },
                    {
                      label: "34%–66% NBS",
                      value: "50",
                    },
                    {
                      label: "67%–99% NBS",
                      value: "80",
                    },
                    {
                      label: "100%+ NBS",
                      value: "100",
                    },
                  ]}
                />

                <p className="text-[10px] leading-5 text-slate-400">
                  The numerical options are screening bands.
                  Entered values are not a substitute for an
                  actual engineer's report. The 67% threshold
                  is an enhanced diligence trigger, while
                  34% NBS is the general statutory
                  earthquake-prone building threshold.
                </p>

              </div>

            </div>

            {/* Risk assessment results */}

            <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F9FBFD] p-5">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div>

                  <div className="text-xs font-bold uppercase tracking-[0.15em] text-slate-600">
                    Automated risk screening
                  </div>

                  <p className="mt-1 text-[10px] text-slate-400">
                    Based on supplied evidence and indicators
                  </p>

                </div>

                <StatusPill
                  tone={
                    propertyRisk.riskBand === "critical"
                      ? "danger"
                      : propertyRisk.riskBand === "high"
                        ? "warning"
                        : propertyRisk.riskBand === "moderate"
                          ? "warning"
                          : "success"
                  }
                >
                  {propertyRisk.riskBand}
                </StatusPill>

              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">

                <MetricCard
                  label="Risk score"
                  value={`${propertyRisk.riskScore}/100`}
                  detail="Automated screening indicator"
                  tone={
                    propertyRisk.riskScore >= 60
                      ? "danger"
                      : propertyRisk.riskScore >= 30
                        ? "gold"
                        : "emerald"
                  }
                />

                <MetricCard
                  label="Critical findings"
                  value={String(propertyRisk.criticalCount)}
                  detail={`${propertyRisk.highCount} additional high findings`}
                  tone={
                    propertyRisk.criticalCount > 0
                      ? "danger"
                      : "emerald"
                  }
                />

              </div>

              {propertyRisk.findings.length > 0 ? (

                <div className="mt-4 space-y-2">

                  {propertyRisk.findings
                    .slice(0, 6)
                    .map((finding) => (

                      <div
                        key={finding.id}
                        className="rounded-xl border border-slate-200 bg-white p-3"
                      >

                        <div className="flex items-start justify-between gap-3">

                          <span className="text-xs font-bold text-slate-700">
                            {finding.title}
                          </span>

                          <StatusPill
                            tone={
                              finding.severity === "critical"
                                ? "danger"
                                : finding.severity === "high"
                                  ? "warning"
                                  : "neutral"
                            }
                          >
                            {finding.severity}
                          </StatusPill>

                        </div>

                        <p className="mt-2 text-[11px] leading-5 text-slate-500">
                          {finding.description}
                        </p>

                        <p className="mt-2 text-[11px] leading-5 text-emerald-700">
                          Action: {finding.recommendedAction}
                        </p>

                      </div>

                    ))}

                  {propertyRisk.findings.length > 6 && (

                    <p className="text-center text-[10px] text-slate-400">
                      Showing 6 of {propertyRisk.findings.length} findings.
                    </p>

                  )}

                </div>

              ) : (

                <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">
                  No flagged findings in the supplied screening inputs.
                  This is not a certificate of property compliance.
                </p>

              )}

            </div>

            {/* External council reference */}

            <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-5">

              <div className="text-xs font-bold text-emerald-800">
                Hutt City Council research
              </div>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                Use the official council property system to
                access address-specific property information
                and obtain the appropriate LIM.
              </p>

              <div className="mt-4 flex flex-wrap gap-3">

                <a
                  href="https://www.huttcity.govt.nz/property-and-building/property/lims"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
                >
                  Council LIM information ↗
                </a>

                <a
                  href="https://www.huttcity.govt.nz/property-and-building/rates-and-valuations/property-search"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Property search ↗
                </a>

              </div>

            </div>

            {/* ADLS CONDITION GENERATOR */}

            <div className="mt-7 overflow-hidden rounded-[24px] border border-amber-200 bg-gradient-to-br from-white via-amber-50/40 to-white p-5">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div>

                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-800">
                    Legal workflow
                  </div>

                  <h3 className="mt-2 text-lg font-bold text-slate-800">
                    ADLS Condition Generator
                  </h3>

                </div>

                <span className="rounded-full border border-amber-200 bg-white px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-amber-800">
                  Solicitor review required
                </span>

              </div>

              <p className="mt-3 text-xs leading-6 text-slate-500">
                Generate an editable due-diligence and LIM
                condition draft incorporating the property
                address, outstanding evidence and flagged
                hazards. The wording must be reviewed and
                approved by the purchaser's solicitor.
              </p>

              <button
                type="button"
                onClick={generateSolicitorCondition}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-4 text-sm font-bold text-white shadow-[0_12px_25px_-10px_rgba(5,150,105,0.45)] transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-100"
              >
                <span>Generate Solicitor Condition</span>
                <span aria-hidden="true">→</span>
              </button>

              {generatedCondition && (

                <div className="mt-5">

                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">

                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Generated working draft
                    </span>

                    <button
                      type="button"
                      onClick={copyCondition}
                      className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
                    >
                      Copy draft
                    </button>

                  </div>

                  <textarea
                    aria-label="Generated solicitor condition draft"
                    value={generatedCondition}
                    onChange={(event) =>
                      setGeneratedCondition(event.target.value)
                    }
                    rows={18}
                    className="w-full resize-y rounded-xl border border-slate-200 bg-white p-4 font-mono text-[11px] leading-6 text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />

                  {copyStatus && (

                    <p
                      role="status"
                      className="mt-3 text-xs font-semibold text-emerald-700"
                    >
                      {copyStatus}
                    </p>

                  )}

                  <p className="mt-3 text-[10px] leading-5 text-amber-800">
                    Not an approved ADLS/REINZ form or legal
                    opinion. Have a qualified New Zealand
                    property solicitor prepare or approve
                    the final contractual wording.
                  </p>

                </div>

              )}

            </div>

          </section>

        </div>

        {/* ================================================== */}
        {/* FOOTER — REGULATORY SOURCES */}
        {/* ================================================== */}

        <footer className="mt-8 rounded-[24px] border border-slate-200 bg-[#F9FBFD] p-5">

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>

              <div className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600">
                Institutional reference framework
              </div>

              <p className="mt-2 max-w-3xl text-[11px] leading-5 text-slate-500">
                Calculations are indicative and based on user-supplied
                inputs. Regulatory parameters should be checked against
                current official publications. Council, title, planning,
                engineering, legal and insurance information must be
                independently verified.
              </p>

            </div>

            <div className="flex flex-wrap gap-3 text-[11px] font-semibold">

              <a
                href="https://www.rbnz.govt.nz/regulation-and-supervision/oversight-of-banks/standards-and-requirements-for-banks/macroprudential-policy/loan-to-value-ratio-restrictions"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 underline-offset-4 hover:underline"
              >
                RBNZ LVR ↗
              </a>

              <a
                href="https://www.rbnz.govt.nz/education/explainers/dti"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 underline-offset-4 hover:underline"
              >
                RBNZ DTI ↗
              </a>

              <a
                href="https://www.building.govt.nz/building-officials/guides-for-building-officials/code-compliance-certificates-cccs"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 underline-offset-4 hover:underline"
              >
                MBIE CCC ↗
              </a>

            </div>

          </div>

          <div className="mt-4 border-t border-slate-200 pt-4 text-[10px] text-slate-400">
            ACTUALLY INCREDIBLE AI · SOVEREIGN OS · INSTITUTIONAL UNDERWRITER · NZD
          </div>

        </footer>

      </div>

    </main>
  );
}
