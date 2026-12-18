"use client";

/**
 * ACTUALLY INCREDIBLE AI — SOVEREIGN OS
 * INSTITUTIONAL UNDERWRITER
 * File: components/modules/InstitutionalUnderwriter.tsx
 *
 * Requires: lib/nz-quant-intelligence.ts
 * Dependencies: existing React, Next.js and Tailwind CSS only.
 * No additional packages, API keys or paid data services.
 *
 * All outputs are indicative decision-support calculations.
 * This component does not retrieve LIMs, verify titles, access council GIS,
 * determine legal compliance, or approve lending.
 */

import { useMemo, useState, type ReactNode } from "react";
import {
  assessNZPropertyRisks,
  calculateNZLoan,
  formatNZD,
  runNZMortgageStressTest,
  NZ_UNDERWRITING,
  type NZBorrowerType,
  type NZLoanInput,
  type NZLoanType,
  type NZPropertyRiskInput,
  type NZTenure,
} from "../../lib/nz-quant-intelligence";

const TARGET_NET_YIELD = 7.2;
const STRESS_RATES = [4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5] as const;

type DiligenceKey =
  | "lim" | "title" | "depositedPlan" | "floodMapping"
  | "liquefaction" | "consentHistory" | "ccc" | "flatPlan"
  | "seismic" | "insurance" | "drainage" | "healthyHomes";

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
  help?: string;
}

const DILIGENCE_ITEMS: DiligenceItem[] = [
  { key: "lim", title: "Current Council LIM", description: "Obtain and review the current LIM and its supporting records.", group: "COUNCIL RECORDS", critical: true },
  { key: "title", title: "Current Record of Title", description: "Review ownership, easements, covenants, mortgages and registered interests.", group: "TITLE & SURVEY", critical: true },
  { key: "depositedPlan", title: "Deposited Plan", description: "Check the registered survey plan and property boundaries.", group: "TITLE & SURVEY", critical: true },
  { key: "floodMapping", title: "Flood Mapping", description: "Review the relevant council and regional flood information.", group: "NATURAL HAZARDS", critical: true },
  { key: "liquefaction", title: "Liquefaction Assessment", description: "Review available mapping and geotechnical information.", group: "NATURAL HAZARDS", critical: true },
  { key: "consentHistory", title: "Building Consent History", description: "Compare council records and approved plans with known building work.", group: "BUILDING COMPLIANCE", critical: true },
  { key: "ccc", title: "CCC Documentation", description: "Check relevant Code Compliance Certificates or applicable alternative records.", group: "BUILDING COMPLIANCE", critical: true },
  { key: "flatPlan", title: "Cross-Lease Flat Plan", description: "Where applicable, compare the registered flat plan with improvements.", group: "TITLE & SURVEY", critical: false },
  { key: "seismic", title: "Seismic Assessment", description: "Review a suitable engineering assessment and NBS information.", group: "BUILDING COMPLIANCE", critical: true },
  { key: "insurance", title: "Insurance Confirmation", description: "Obtain written insurance availability, terms and exclusions.", group: "PROPERTY PROTECTION", critical: true },
  { key: "drainage", title: "Drainage & Services", description: "Review available stormwater, wastewater and service records.", group: "COUNCIL RECORDS", critical: false },
  { key: "healthyHomes", title: "Healthy Homes Evidence", description: "Where relevant, review applicable assessment and compliance evidence.", group: "PROPERTY PROTECTION", critical: false },
];

const INITIAL_DILIGENCE: DiligenceState = {
  lim: false, title: false, depositedPlan: false, floodMapping: false,
  liquefaction: false, consentHistory: false, ccc: false, flatPlan: false,
  seismic: false, insurance: false, drainage: false, healthyHomes: false,
};

function MetricCard({ label, value, detail, tone = "neutral" }: MetricCardProps) {
  const toneClasses = {
    emerald: "border-emerald-100 bg-emerald-50/60 text-emerald-700",
    gold: "border-amber-100 bg-amber-50/60 text-amber-800",
    neutral: "border-slate-200 bg-white text-slate-800",
    danger: "border-rose-100 bg-rose-50/60 text-rose-700",
  };
  return (
    <div className={`min-w-0 rounded-2xl border p-4 ${toneClasses[tone]}`}>
      <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">{label}</div>
      <div className="mt-2 break-words text-xl font-bold tabular-nums sm:text-2xl">{value}</div>
      <div className="mt-1 text-xs leading-5 text-slate-500">{detail}</div>
    </div>
  );
}

function SliderField({ label, value, min, max, step, display, onChange, help }: SliderFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label className="text-sm font-semibold text-slate-700">{label}</label>
        <span className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-bold tabular-nums text-slate-800">{display}</span>
      </div>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer accent-emerald-600"
      />
      <div className="flex justify-between text-[10px] tabular-nums text-slate-400">
        <span>{min.toLocaleString("en-NZ")}</span>
        <span>{max.toLocaleString("en-NZ")}</span>
      </div>
      {help ? <p className="text-xs leading-5 text-slate-500">{help}</p> : null}
    </div>
  );
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mb-6">
      <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700">{eyebrow}</div>
      <h2 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}

function StatusPill({ children, tone = "neutral" }: { children: ReactNode; tone?: "success" | "warning" | "danger" | "neutral" }) {
  const styles = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-700",
    warning: "border-amber-200 bg-amber-50 text-amber-800",
    danger: "border-rose-200 bg-rose-50 text-rose-700",
    neutral: "border-slate-200 bg-slate-50 text-slate-600",
  };
  return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${styles[tone]}`}>{children}</span>;
}

function SelectField({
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
      <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
      >
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function finiteMetric(value: number, digits = 2): string {
  return Number.isFinite(value) ? value.toFixed(digits) : value > 0 ? "∞" : "—";
}

export default function InstitutionalUnderwriter() {
  const [interestRate, setInterestRate] = useState(7.2);
  const [lvr, setLvr] = useState(70);
  const [grossIncome, setGrossIncome] = useState(160000);
  const [propertyValue, setPropertyValue] = useState(850000);
  const [existingDebt, setExistingDebt] = useState(50000);
  const [weeklyRent, setWeeklyRent] = useState(850);
  const [annualExpenses, setAnnualExpenses] = useState(9000);
  const [borrowerType, setBorrowerType] = useState<NZBorrowerType>("investor");
  const [loanType, setLoanType] = useState<NZLoanType>("principal-and-interest");
  const [loanTerm, setLoanTerm] = useState(30);
  const [tenure, setTenure] = useState<NZTenure>("freehold");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [diligence, setDiligence] = useState<DiligenceState>(INITIAL_DILIGENCE);
  const [hazardIdentified, setHazardIdentified] = useState({ flood: false, liquefaction: false, coastal: false, slope: false });
  const [unconsentedWorks, setUnconsentedWorks] = useState(false);
  const [cccGap, setCccGap] = useState(false);
  const [seismicNbs, setSeismicNbs] = useState("unknown");
  const [insuranceConcern, setInsuranceConcern] = useState(false);
  const [generatedCondition, setGeneratedCondition] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  const annualRentalIncome = weeklyRent * 52;
  const loanAmount = propertyValue * (lvr / 100);
  const netOperatingIncome = annualRentalIncome - annualExpenses;

  const loanInput = useMemo<NZLoanInput>(() => ({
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
  }), [propertyValue, loanAmount, grossIncome, existingDebt, annualRentalIncome, annualExpenses, interestRate, loanTerm, loanType, borrowerType]);

  const underwriting = useMemo(() => calculateNZLoan(loanInput), [loanInput]);
  const stressTest = useMemo(() => runNZMortgageStressTest(loanInput, [...STRESS_RATES, interestRate]), [loanInput, interestRate]);

  const borrowerRules = borrowerType === "owner-occupier"
    ? { dti: NZ_UNDERWRITING.dti.ownerOccupier, lvr: NZ_UNDERWRITING.lvr.ownerOccupier }
    : { dti: NZ_UNDERWRITING.dti.investor, lvr: NZ_UNDERWRITING.lvr.investor };
  const dtiThreshold = borrowerRules.dti.threshold;
  const lvrThreshold = borrowerRules.lvr.threshold * 100;
  const lvrSpeedLimit = borrowerRules.lvr.speedLimit * 100;
  const highDti = underwriting.dti > dtiThreshold;
  const highLvr = underwriting.lvr > lvrThreshold;

  const targetStrikePrice = netOperatingIncome > 0 ? netOperatingIncome / (TARGET_NET_YIELD / 100) : 0;
  const currentNetYield = propertyValue > 0 ? (netOperatingIncome / propertyValue) * 100 : 0;
  const targetDiscount = propertyValue > 0 && targetStrikePrice > 0
    ? ((propertyValue - targetStrikePrice) / propertyValue) * 100
    : 0;

  const visibleDiligenceItems = DILIGENCE_ITEMS.filter((item) => tenure === "cross-lease" || item.key !== "flatPlan");
  const completedItems = visibleDiligenceItems.filter((item) => diligence[item.key]).length;
  const totalItems = visibleDiligenceItems.length;
  const readinessScore = Math.round((completedItems / totalItems) * 100);
  const remainingItems = visibleDiligenceItems.filter((item) => !diligence[item.key]);

  const riskInput = useMemo<NZPropertyRiskInput>(() => ({
    propertyAddress,
    tenure,
    hasCurrentLIM: diligence.lim,
    hasCurrentRecordOfTitle: diligence.title,
    hasDepositedPlan: diligence.depositedPlan,
    hasMatchingFlatPlan: tenure !== "cross-lease" || diligence.flatPlan,
    floodMappingReviewed: diligence.floodMapping,
    liquefactionAssessmentReviewed: diligence.liquefaction,
    consentHistoryReviewed: diligence.consentHistory,
    cccDocumentationReviewed: diligence.ccc,
    seismicAssessmentAvailable: diligence.seismic,
    insuranceConfirmed: diligence.insurance,
    drainageInformationReviewed: diligence.drainage,
    healthyHomesCompliant: undefined,
    healthyHomesAssessmentAvailable: diligence.healthyHomes,
    unconsentedWorksIdentified: unconsentedWorks,
    missingCodeComplianceCertificate: cccGap,
    floodOverlayConfirmed: hazardIdentified.flood,
    liquefactionOverlayConfirmed: hazardIdentified.liquefaction,
    coastalHazardConfirmed: hazardIdentified.coastal,
    slopeHazardConfirmed: hazardIdentified.slope,
    insuranceConcerns: insuranceConcern,
    seismicNbsPercent: seismicNbs === "unknown" ? undefined : Number(seismicNbs),
    missingDrainageInformation: !diligence.drainage,
  }), [propertyAddress, tenure, diligence, unconsentedWorks, cccGap, hazardIdentified, insuranceConcern, seismicNbs]);

  const propertyRisk = useMemo(() => assessNZPropertyRisks(riskInput), [riskInput]);

  function updateDiligence(key: DiligenceKey, checked: boolean): void {
    setDiligence((previous) => ({ ...previous, [key]: checked }));
  }

  function generateSolicitorCondition(): void {
    const address = propertyAddress.trim() || "[Insert property address]";
    const outstanding = remainingItems.map((item) => `- ${item.title}: ${item.description}`);
    const hazards = [
      hazardIdentified.flood ? "Flood hazard marked for investigation." : "",
      hazardIdentified.liquefaction ? "Liquefaction hazard marked for investigation." : "",
      hazardIdentified.coastal ? "Coastal hazard marked for investigation." : "",
      hazardIdentified.slope ? "Slope instability marked for investigation." : "",
      unconsentedWorks ? "Potential unconsented building work has been marked." : "",
      cccGap ? "A relevant CCC is recorded as missing or unverified." : "",
      insuranceConcern ? "Insurance availability or terms require further investigation." : "",
    ].filter(Boolean);

    const draft = [
      "DRAFT — FOR NEW ZEALAND SOLICITOR REVIEW",
      "PROPOSED DUE-DILIGENCE / LIM CONDITION",
      "",
      `Property: ${address}`,
      "",
      "1. PURCHASER DUE DILIGENCE",
      "The agreement is intended to be conditional upon the purchaser completing legal, title, planning, building, environmental, engineering, insurance and other due diligence enquiries to the purchaser's satisfaction, on terms and by a date expressly agreed in the signed agreement.",
      "",
      "2. DOCUMENTS AND ENQUIRIES TO CONSIDER",
      "- Current Land Information Memorandum and council property file.",
      "- Current Record of Title, easements, covenants and deposited plans.",
      "- Building consents, approved plans, inspection records and relevant CCC documentation.",
      "- Flood, liquefaction, coastal, slope and other natural-hazard information.",
      "- Drainage, infrastructure and servicing records.",
      "- Cross-lease flat plan or unit-title/body-corporate records, where applicable.",
      "- Appropriate structural, geotechnical, weathertightness and building reports.",
      "- Written insurance availability, terms, exclusions and excesses.",
      "",
      "3. ITEMS MARKED FOR FURTHER REVIEW",
      ...(hazards.length ? hazards.map((item) => `- ${item}`) : ["- No specific hazard indicator has been marked in this preliminary screen."]),
      "",
      "4. OUTSTANDING CHECKLIST DOCUMENTATION",
      ...(outstanding.length ? outstanding : ["- No outstanding checklist items are recorded. Independent professional review is still required."]),
      "",
      "5. CONDITION DATE AND NOTICE MECHANICS",
      "The purchaser's solicitor must insert and approve the condition deadline, satisfaction/waiver mechanics, notice requirements, vendor document obligations and access arrangements in the actual agreement.",
      "",
      "6. IMPORTANT",
      "This is an unapproved working draft, not an ADLS/REINZ form, legal opinion or approved contractual clause. A qualified New Zealand property solicitor must prepare or approve the final wording before it is used.",
      "",
      "END OF DRAFT",
    ].join("\n");

    setGeneratedCondition(draft);
    setCopyStatus("");
  }

  async function copyCondition(): Promise<void> {
    if (!generatedCondition) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(generatedCondition);
      setCopyStatus("Copied to clipboard.");
    } catch {
      setCopyStatus("Clipboard unavailable here. Select the draft text and press Ctrl+C.");
    }
  }

  function resetDiligence(): void {
    setDiligence(INITIAL_DILIGENCE);
    setGeneratedCondition("");
    setCopyStatus("");
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-white text-slate-800">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-emerald-100/40 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-[700px] h-96 w-96 rounded-full bg-amber-100/30 blur-3xl" />

      <div className="relative mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-8 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_18px_45px_-12px_rgba(16,185,129,0.12)]">
          <div className="flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="min-w-0">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700">Sovereign OS</span>
                <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-800">Institutional Intelligence</span>
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">Institutional <span className="text-emerald-600">Underwriter</span></h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">New Zealand mortgage screening, interest-rate stress testing and property due-diligence intelligence.</p>
            </div>
            <div className="shrink-0 rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700">Regulatory reference</div>
              <div className="mt-2 text-lg font-bold text-slate-800">AUG 2026</div>
              <div className="mt-1 max-w-44 text-xs text-slate-500">Static screening assumptions. Verify current RBNZ settings before relying on them.</div>
            </div>
          </div>
          <div className="grid grid-cols-2 border-t border-slate-200 sm:grid-cols-4">
            {[
              { label: "OWNER-OCCUPIER DTI", value: `${NZ_UNDERWRITING.dti.ownerOccupier.threshold}x` },
              { label: "INVESTOR DTI", value: `${NZ_UNDERWRITING.dti.investor.threshold}x` },
              { label: "OWNER-OCCUPIER LVR", value: `${NZ_UNDERWRITING.lvr.ownerOccupier.threshold * 100}%` },
              { label: "INVESTOR LVR", value: `${NZ_UNDERWRITING.lvr.investor.threshold * 100}%` },
            ].map((item) => (
              <div key={item.label} className="border-b border-r border-slate-100 p-4 last:border-r-0 sm:border-b-0">
                <div className="text-[9px] font-bold tracking-[0.15em] text-slate-400">{item.label}</div>
                <div className="mt-1 text-xl font-bold tabular-nums text-emerald-700">{item.value}</div>
              </div>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
          <section className="min-w-0 rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_18px_45px_-12px_rgba(16,185,129,0.12)] sm:p-7">
            <SectionHeading eyebrow="01 / Quantitative intelligence" title="Mortgage Stress Engine" description="Live indicative DTI, LVR, debt service, rental yield and interest-rate scenarios." />

            <div className="mb-6 grid grid-cols-2 gap-3">
              <SelectField label="Borrower profile" value={borrowerType} onChange={(value) => setBorrowerType(value as NZBorrowerType)} options={[{ label: "Investor", value: "investor" }, { label: "Owner-occupier", value: "owner-occupier" }]} />
              <SelectField label="Repayment structure" value={loanType} onChange={(value) => setLoanType(value as NZLoanType)} options={[{ label: "Principal + Interest", value: "principal-and-interest" }, { label: "Interest Only", value: "interest-only" }]} />
            </div>

            <div className="space-y-6 rounded-2xl border border-slate-200 bg-[#F9FBFD] p-5">
              <SliderField label="Interest rate" value={interestRate} min={4.5} max={9.5} step={0.1} display={`${interestRate.toFixed(1)}%`} onChange={setInterestRate} help="The stress matrix also tests rates from 4.5% to 9.5%." />
              <SliderField label="Loan-to-value ratio" value={lvr} min={40} max={95} step={1} display={`${lvr}%`} onChange={setLvr} help={`Reference threshold ${lvrThreshold}%; bank portfolio speed limit ${lvrSpeedLimit}%.`} />
              <SliderField label="Gross annual borrower income" value={grossIncome} min={40000} max={500000} step={5000} display={formatNZD(grossIncome)} onChange={setGrossIncome} help="Before-tax income used for this simplified DTI calculation." />
            </div>

            <div className="mt-6">
              <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Acquisition & cash-flow assumptions</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Property value", value: propertyValue, update: setPropertyValue, min: 100000, max: 10000000, step: 10000 },
                  { label: "Existing debt", value: existingDebt, update: setExistingDebt, min: 0, max: 3000000, step: 5000 },
                  { label: "Weekly gross rent", value: weeklyRent, update: setWeeklyRent, min: 0, max: 5000, step: 25 },
                  { label: "Annual operating expenses", value: annualExpenses, update: setAnnualExpenses, min: 0, max: 250000, step: 500 },
                ].map((field) => (
                  <label key={field.label} className="min-w-0">
                    <span className="mb-2 block text-xs font-semibold text-slate-600">{field.label}</span>
                    <input type="number" min={field.min} max={field.max} step={field.step} value={field.value} onChange={(event) => field.update(Math.max(0, Number(event.target.value) || 0))} className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-bold tabular-nums text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                  </label>
                ))}
              </div>
              <div className="mt-4 max-w-xs">
                <SelectField label="Loan term" value={String(loanTerm)} onChange={(value) => setLoanTerm(Number(value))} options={[15, 20, 25, 30, 35].map((years) => ({ label: `${years} years`, value: String(years) }))} />
              </div>
            </div>

            {!underwriting.inputValid ? (
              <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{underwriting.inputErrors.join(" ")}</div>
            ) : null}
            {underwriting.inputWarnings.length ? (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">{underwriting.inputWarnings.join(" ")}</div>
            ) : null}

            <div className="mt-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Live underwriting output</h3>
                <StatusPill tone={highDti || highLvr ? "warning" : "success"}>{highDti || highLvr ? "Above reference threshold" : "Within reference thresholds"}</StatusPill>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <MetricCard label="Live DTI" value={`${finiteMetric(underwriting.dti)}x`} detail={`Reference threshold ${dtiThreshold}x`} tone={highDti ? "gold" : "emerald"} />
                <MetricCard label="Live LVR" value={`${finiteMetric(underwriting.lvr, 1)}%`} detail={`Reference threshold ${lvrThreshold}%`} tone={highLvr ? "gold" : "emerald"} />
                <MetricCard label="DSCR" value={finiteMetric(underwriting.dscr)} detail="NOI / annual debt service" tone={underwriting.dscr >= 1.2 ? "emerald" : underwriting.dscr < 1 ? "danger" : "gold"} />
                <MetricCard label="Net rental yield" value={`${finiteMetric(currentNetYield)}%`} detail="After supplied operating expenses" tone={currentNetYield >= TARGET_NET_YIELD ? "emerald" : "gold"} />
              </div>
            </div>

            <div className="relative mt-5 overflow-hidden rounded-[24px] border border-amber-200 bg-gradient-to-br from-white via-amber-50/70 to-white p-5">
              <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-amber-200/30 blur-3xl" />
              <div className="relative">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-800">Acquisition intelligence</div>
                  <StatusPill tone="warning">{TARGET_NET_YIELD.toFixed(1)}% target yield</StatusPill>
                </div>
                <div className="mt-4 text-sm font-semibold text-slate-600">Indicative net-yield strike price</div>
                <div className="mt-2 break-words text-3xl font-bold tabular-nums tracking-tight text-amber-800 sm:text-4xl">{targetStrikePrice > 0 ? formatNZD(targetStrikePrice) : "Not available"}</div>
                <p className="mt-3 text-xs leading-5 text-slate-500">Annual net operating income divided by the 7.2% target yield. Excludes acquisition costs, tax, financing structure and purchaser-specific adjustments.</p>
                {targetStrikePrice > 0 ? (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-amber-100 bg-white/80 p-3"><div className="text-[10px] uppercase tracking-wider text-slate-400">Price variance</div><div className="mt-1 font-bold tabular-nums text-slate-800">{targetDiscount.toFixed(1)}%</div></div>
                    <div className="rounded-xl border border-amber-100 bg-white/80 p-3"><div className="text-[10px] uppercase tracking-wider text-slate-400">Annual NOI</div><div className="mt-1 font-bold tabular-nums text-slate-800">{formatNZD(netOperatingIncome)}</div></div>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="mt-7">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div><h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Interest-rate stress matrix</h3><p className="mt-1 text-xs text-slate-400">Reference scenarios, 4.5%–9.5%, plus the selected rate</p></div>
                <StatusPill tone="neutral">{loanType === "interest-only" ? "Interest Only" : "P&I"}</StatusPill>
              </div>
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[430px] text-left text-xs">
                    <thead className="bg-[#F9FBFD] text-[10px] uppercase tracking-wider text-slate-500"><tr><th className="px-3 py-3">Rate</th><th className="px-3 py-3 text-right">Monthly</th><th className="px-3 py-3 text-right">Annual CF</th><th className="px-3 py-3 text-right">DSCR</th><th className="px-3 py-3 text-right">Status</th></tr></thead>
                    <tbody>
                      {stressTest.rows.map((row) => (
                        <tr key={row.interestRate} className={`border-t border-slate-100 ${Math.abs(row.interestRate - interestRate) < 0.051 ? "bg-emerald-50/70" : "bg-white"}`}>
                          <td className="px-3 py-3 font-bold tabular-nums text-slate-700">{row.interestRate.toFixed(1)}%</td>
                          <td className="px-3 py-3 text-right tabular-nums text-slate-700">{formatNZD(row.monthlyPayment)}</td>
                          <td className={`px-3 py-3 text-right font-semibold tabular-nums ${row.annualCashFlow < 0 ? "text-rose-600" : "text-emerald-700"}`}>{formatNZD(row.annualCashFlow)}</td>
                          <td className="px-3 py-3 text-right tabular-nums text-slate-700">{finiteMetric(row.dscr)}x</td>
                          <td className="px-3 py-3 text-right"><span className={`inline-block rounded-full px-2 py-1 text-[9px] font-bold uppercase ${row.stressStatus === "pass" ? "bg-emerald-100 text-emerald-700" : row.stressStatus === "warning" ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-700"}`}>{row.stressStatus}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="mt-3 text-[11px] leading-5 text-slate-400">Cash flow is before tax and excludes any expenses not included in the assumptions above. Existing debt is included in the simplified DTI calculation, not the mortgage repayment schedule.</p>
            </div>

            <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
              <div className="text-xs font-bold text-emerald-800">RBNZ macroprudential reference</div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div><div className="text-[10px] text-slate-500">High-DTI bank speed limit</div><div className="mt-1 font-bold tabular-nums text-slate-800">{borrowerRules.dti.speedLimit * 100}%</div></div>
                <div><div className="text-[10px] text-slate-500">High-LVR bank speed limit</div><div className="mt-1 font-bold tabular-nums text-slate-800">{lvrSpeedLimit}%</div></div>
              </div>
              <p className="mt-3 text-[10px] leading-5 text-slate-500">These are bank portfolio speed limits, not individual borrowing entitlements or approval guarantees. Banks apply their own affordability tests and other criteria.</p>
            </div>
          </section>

          <section className="min-w-0 rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_18px_45px_-12px_rgba(217,119,6,0.10)] sm:p-7">
            <SectionHeading eyebrow="02 / Property intelligence" title="LIM & Risk Radar" description="Track council documents, natural-hazard evidence and building-compliance checks." />

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-[#F9FBFD] p-5">
              <label className="block"><span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Property address</span><input type="text" value={propertyAddress} onChange={(event) => setPropertyAddress(event.target.value)} placeholder="Enter property address" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></label>
              <SelectField label="Property tenure" value={tenure} onChange={(value) => setTenure(value as NZTenure)} options={[{ label: "Freehold", value: "freehold" }, { label: "Cross-lease", value: "cross-lease" }, { label: "Unit title", value: "unit-title" }, { label: "Leasehold", value: "leasehold" }, { label: "Unknown", value: "unknown" }]} />
            </div>

            <div className="mt-6 rounded-[24px] border border-amber-200 bg-gradient-to-br from-white via-amber-50/40 to-white p-5">
              <div className="flex items-start justify-between gap-4"><div><div className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-800">Due-diligence checklist progress</div><div className="mt-2 text-4xl font-bold tabular-nums tracking-tight text-slate-800">{readinessScore}%</div><div className="mt-1 text-xs text-slate-500">{completedItems} of {totalItems} evidence checks marked complete</div></div><div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-[5px] border-emerald-100 bg-white text-lg font-bold tabular-nums text-emerald-700">{readinessScore}</div></div>
              <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-300" style={{ width: `${readinessScore}%` }} /></div>
              <div className="mt-4 flex flex-wrap justify-between gap-2 text-[10px] text-slate-500"><span>{remainingItems.length} outstanding checks</span><span>Evidence tracking only</span></div>
            </div>

            <div className="mt-7">
              <div className="mb-4 flex items-center justify-between gap-3"><h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Institutional diligence checklist</h3><button type="button" onClick={resetDiligence} className="text-xs font-semibold text-emerald-700 underline-offset-4 hover:underline">Reset checks</button></div>
              {Array.from(new Set(DILIGENCE_ITEMS.map((item) => item.group))).map((group) => (
                <div key={group} className="mb-5">
                  <div className="mb-2 text-[9px] font-bold uppercase tracking-[0.18em] text-amber-700">{group}</div>
                  <div className="space-y-2">
                    {DILIGENCE_ITEMS.filter((item) => item.group === group).filter((item) => tenure === "cross-lease" || item.key !== "flatPlan").map((item) => (
                      <label key={item.key} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${diligence[item.key] ? "border-emerald-200 bg-emerald-50/60" : "border-slate-200 bg-white hover:border-emerald-200"}`}>
                        <input type="checkbox" checked={diligence[item.key]} onChange={(event) => updateDiligence(item.key, event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-emerald-600" />
                        <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2"><span className="text-xs font-bold text-slate-700">{item.title}</span>{item.critical ? <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-amber-700">Key check</span> : null}</span><span className="mt-1 block text-[11px] leading-5 text-slate-500">{item.description}</span></span>
                        {diligence[item.key] ? <span className="shrink-0 text-sm font-bold text-emerald-600">✓</span> : null}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <p className="rounded-xl border border-amber-100 bg-amber-50/50 p-3 text-[10px] leading-5 text-amber-900">A checked item means supporting evidence has been reviewed and recorded. It does not prove that the property is hazard-free or legally compliant.</p>
            </div>

            <div className="mt-7 rounded-2xl border border-slate-200 bg-[#F9FBFD] p-5">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600">Reported hazard indicators</h3>
              <p className="mt-2 text-xs leading-5 text-slate-500">Mark a hazard only when it is identified in actual council documentation or a suitable technical assessment.</p>
              <div className="mt-4 space-y-3">
                {[
                  { key: "flood", label: "Flood hazard identified" },
                  { key: "liquefaction", label: "Liquefaction identified" },
                  { key: "coastal", label: "Coastal hazard identified" },
                  { key: "slope", label: "Slope instability identified" },
                ].map((hazard) => (
                  <label key={hazard.key} className="flex cursor-pointer items-center justify-between gap-3"><span className="text-xs font-medium text-slate-700">{hazard.label}</span><input type="checkbox" checked={hazardIdentified[hazard.key as keyof typeof hazardIdentified]} onChange={(event) => setHazardIdentified((previous) => ({ ...previous, [hazard.key]: event.target.checked }))} className="h-4 w-4 accent-amber-600" /></label>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600">Building-compliance indicators</h3>
              <div className="mt-4 space-y-4">
                <label className="flex cursor-pointer items-start gap-3"><input type="checkbox" checked={unconsentedWorks} onChange={(event) => setUnconsentedWorks(event.target.checked)} className="mt-1 h-4 w-4 accent-rose-600" /><span><span className="block text-xs font-bold text-slate-700">Potential unconsented building works</span><span className="mt-1 block text-[11px] text-slate-500">A discrepancy has been identified or reported.</span></span></label>
                <label className="flex cursor-pointer items-start gap-3"><input type="checkbox" checked={cccGap} onChange={(event) => setCccGap(event.target.checked)} className="mt-1 h-4 w-4 accent-rose-600" /><span><span className="block text-xs font-bold text-slate-700">Missing or unverified CCC</span><span className="mt-1 block text-[11px] text-slate-500">A relevant certificate has not been located or verified.</span></span></label>
                <label className="flex cursor-pointer items-start gap-3"><input type="checkbox" checked={insuranceConcern} onChange={(event) => setInsuranceConcern(event.target.checked)} className="mt-1 h-4 w-4 accent-rose-600" /><span><span className="block text-xs font-bold text-slate-700">Insurance concern reported</span><span className="mt-1 block text-[11px] text-slate-500">Availability, terms or exclusions require review.</span></span></label>
                <SelectField label="Seismic NBS assessment band" value={seismicNbs} onChange={setSeismicNbs} options={[{ label: "Not yet verified", value: "unknown" }, { label: "Below 34% NBS", value: "20" }, { label: "34%–66% NBS", value: "50" }, { label: "67%–99% NBS", value: "80" }, { label: "100%+ NBS", value: "100" }]} />
                <p className="text-[10px] leading-5 text-slate-400">Bands are preliminary screening inputs only. Use the actual engineering report for property decisions. The 34% and 67% bands have different legal and diligence meanings.</p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F9FBFD] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-xs font-bold uppercase tracking-[0.15em] text-slate-600">Automated risk screening</div><p className="mt-1 text-[10px] text-slate-400">Calculated from the evidence and indicators entered above</p></div><StatusPill tone={propertyRisk.riskBand === "critical" ? "danger" : propertyRisk.riskBand === "high" || propertyRisk.riskBand === "moderate" ? "warning" : "success"}>{propertyRisk.riskBand}</StatusPill></div>
              <div className="mt-4 grid grid-cols-2 gap-3"><MetricCard label="Risk score" value={`${propertyRisk.riskScore}/100`} detail="Screening indicator, not a valuation" tone={propertyRisk.riskScore >= 60 ? "danger" : propertyRisk.riskScore >= 30 ? "gold" : "emerald"} /><MetricCard label="Critical findings" value={String(propertyRisk.criticalCount)} detail={`${propertyRisk.highCount} additional high findings`} tone={propertyRisk.criticalCount > 0 ? "danger" : "emerald"} /></div>
              <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3"><div className="flex items-center justify-between gap-3 text-xs"><span className="font-semibold text-slate-700">Evidence completeness</span><span className="font-bold tabular-nums text-slate-800">{propertyRisk.evidenceCompletenessPct}%</span></div><p className="mt-1 text-[10px] text-slate-500">{propertyRisk.evidenceGapCount} evidence gaps recorded · status: {propertyRisk.evidenceStatus}</p></div>
              {propertyRisk.findings.length ? (
                <div className="mt-4 space-y-2">
                  {propertyRisk.findings.slice(0, 8).map((finding) => (
                    <div key={finding.id} className="rounded-xl border border-slate-200 bg-white p-3"><div className="flex items-start justify-between gap-3"><span className="text-xs font-bold text-slate-700">{finding.title}</span><StatusPill tone={finding.severity === "critical" ? "danger" : finding.severity === "high" || finding.severity === "moderate" ? "warning" : "neutral"}>{finding.severity}</StatusPill></div><p className="mt-2 text-[11px] leading-5 text-slate-500">{finding.description}</p><p className="mt-2 text-[11px] leading-5 text-emerald-700">Action: {finding.recommendedAction}</p></div>
                  ))}
                  {propertyRisk.findings.length > 8 ? <p className="text-center text-[10px] text-slate-400">Showing 8 of {propertyRisk.findings.length} findings.</p> : null}
                </div>
              ) : <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">No flagged findings in the supplied screening inputs. This is not a certificate of compliance.</p>}
            </div>

            <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-5">
              <div className="text-xs font-bold text-emerald-800">Hutt City Council research</div>
              <p className="mt-2 text-xs leading-5 text-slate-500">Use the official council sources to obtain address-specific records. This module does not retrieve a LIM or read council GIS automatically.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href="https://www.huttcity.govt.nz/property-and-building/property/lims" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50">Council LIM information ↗</a>
                <a href="https://www.huttcity.govt.nz/property-and-building/rates-and-valuations/property-search" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">Property search ↗</a>
              </div>
            </div>

            <div className="mt-7 overflow-hidden rounded-[24px] border border-amber-200 bg-gradient-to-br from-white via-amber-50/40 to-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-800">Legal workflow</div><h3 className="mt-2 text-lg font-bold text-slate-800">ADLS Condition Draft Generator</h3></div><span className="rounded-full border border-amber-200 bg-white px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-amber-800">Solicitor review required</span></div>
              <p className="mt-3 text-xs leading-6 text-slate-500">Create an editable due-diligence draft using the property address, outstanding checklist items and marked hazards. It is not approved legal wording.</p>
              <button type="button" onClick={generateSolicitorCondition} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-4 text-sm font-bold text-white shadow-[0_12px_25px_-10px_rgba(5,150,105,0.45)] transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-100">Generate Solicitor Condition <span aria-hidden="true">→</span></button>
              {generatedCondition ? (
                <div className="mt-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-bold uppercase tracking-wider text-slate-600">Generated working draft</span><button type="button" onClick={copyCondition} className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50">Copy draft</button></div>
                  <textarea aria-label="Generated solicitor condition draft" value={generatedCondition} onChange={(event) => setGeneratedCondition(event.target.value)} rows={18} className="w-full resize-y rounded-xl border border-slate-200 bg-white p-4 font-mono text-[11px] leading-6 text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                  {copyStatus ? <p role="status" className="mt-3 text-xs font-semibold text-emerald-700">{copyStatus}</p> : null}
                  <p className="mt-3 text-[10px] leading-5 text-amber-800">Not an approved ADLS/REINZ form or legal opinion. Have a qualified New Zealand property solicitor prepare or approve the final contract wording.</p>
                </div>
              ) : null}
            </div>
          </section>
        </div>

        <footer className="mt-8 rounded-[24px] border border-slate-200 bg-[#F9FBFD] p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div><div className="text-xs font-bold uppercase tracking-[0.16em] text-slate-600">Institutional reference framework</div><p className="mt-2 max-w-3xl text-[11px] leading-5 text-slate-500">Calculations use the assumptions entered above. RBNZ thresholds are static screening references, not live settings. Council, title, planning, engineering, legal and insurance information must be independently verified.</p></div>
            <div className="flex flex-wrap gap-3 text-[11px] font-semibold">
              <a href="https://www.rbnz.govt.nz/regulation-and-supervision/oversight-of-banks/standards-and-requirements-for-banks/macroprudential-policy/loan-to-value-ratio-restrictions" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline-offset-4 hover:underline">RBNZ LVR ↗</a>
              <a href="https://www.rbnz.govt.nz/education/explainers/dti" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline-offset-4 hover:underline">RBNZ DTI ↗</a>
              <a href="https://www.building.govt.nz/building-officials/guides-for-building-officials/code-compliance-certificates-cccs" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline-offset-4 hover:underline">MBIE CCC ↗</a>
            </div>
          </div>
          <div className="mt-4 border-t border-slate-200 pt-4 text-[10px] text-slate-400">ACTUALLY INCREDIBLE AI · SOVEREIGN OS · INSTITUTIONAL UNDERWRITER · NZD</div>
        </footer>
      </div>
    </main>
  );
}
