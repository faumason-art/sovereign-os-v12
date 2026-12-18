/**
 * SOVEREIGN OS — ADVERSARIAL DEAL INTELLIGENCE
 * File: lib/sovereign-adversarial.ts
 * Dependency-free deterministic screening and scenario calculations.
 * No live market, council, title, valuation or AI claims are made here.
 */

export type EvidenceStatus = "verified" | "assumed" | "missing";
export type FindingSeverity = "critical" | "high" | "moderate" | "info";
export type LoanStructure = "principal-and-interest" | "interest-only";

export type EvidenceKey =
  | "title"
  | "lim"
  | "valuation"
  | "rent"
  | "insurance"
  | "building"
  | "consents"
  | "hazards";

export interface SovereignEvidenceItem {
  key: EvidenceKey;
  label: string;
  status: EvidenceStatus;
  source: string;
  note: string;
}

export interface SovereignDealInput {
  address: string;
  purchasePrice: number;
  currentValue: number;
  loanAmount: number;
  grossAnnualIncome: number;
  existingDebt: number;
  weeklyRent: number;
  annualOperatingExpenses: number;
  interestRatePct: number;
  loanTermYears: number;
  loanStructure: LoanStructure;
  capitalWorks: number;
  holdingMonths: number;
  estimatedExitValue: number;
  sellingCostPct: number;
  targetNetYieldPct: number;
}

export interface SovereignFinding {
  id: string;
  title: string;
  severity: FindingSeverity;
  detail: string;
  challenge: string;
  recommendedAction: string;
}

export interface SovereignStressRow {
  ratePct: number;
  monthlyDebtService: number;
  annualCashFlow: number;
  dscr: number;
  status: "pass" | "warning" | "critical";
}

export interface SovereignDealAnalysis {
  readyForScreening: boolean;
  missingCoreInputs: string[];
  evidenceCoveragePct: number;
  verifiedEvidenceCount: number;
  evidenceCount: number;
  confidenceLabel: string;
  verdict: string;
  riskScore: number;
  criticalCount: number;
  highCount: number;
  metrics: {
    annualRent: number;
    netOperatingIncome: number;
    grossYieldPct: number;
    netYieldPct: number;
    monthlyDebtService: number;
    annualDebtService: number;
    dscr: number;
    annualCashFlow: number;
    lvrPct: number;
    dti: number;
    targetStrikePrice: number | null;
    projectedProfit: number | null;
    holdingInterest: number;
  };
  downside: {
    netOperatingIncome: number;
    annualCashFlow: number;
    projectedProfit: number | null;
    stressedRatePct: number;
    stressedExitValue: number;
  };
  stressRows: SovereignStressRow[];
  findings: SovereignFinding[];
  assumptions: string[];
}

export const SOVEREIGN_EVIDENCE_TEMPLATE: readonly SovereignEvidenceItem[] = [
  { key: "title", label: "Current record of title", status: "missing", source: "", note: "Ownership, interests, easements, covenants and restrictions." },
  { key: "lim", label: "Current council LIM", status: "missing", source: "", note: "Council records and natural-hazard disclosures." },
  { key: "valuation", label: "Independent valuation", status: "missing", source: "", note: "A current valuation or clearly identified valuation basis." },
  { key: "rent", label: "Rental evidence", status: "missing", source: "", note: "Lease, rent appraisal or comparable rental evidence." },
  { key: "insurance", label: "Written insurance terms", status: "missing", source: "", note: "Availability, exclusions, excesses and conditions." },
  { key: "building", label: "Building inspection", status: "missing", source: "", note: "Condition, defects, maintenance and material risks." },
  { key: "consents", label: "Consent and CCC records", status: "missing", source: "", note: "Building consents, approved plans and CCC status." },
  { key: "hazards", label: "Hazard and engineering evidence", status: "missing", source: "", note: "Flood, liquefaction, seismic, slope and other technical records." },
] as const;

const DEFAULT_STRESS_RATES = [4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5] as const;

function finite(value: number): boolean {
  return Number.isFinite(value);
}

function safe(value: number): number {
  return finite(value) ? value : 0;
}

function nonNegative(value: number): number {
  return Math.max(0, safe(value));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function mortgagePayment(
  principal: number,
  annualRatePct: number,
  termYears: number,
  structure: LoanStructure,
): number {
  const loan = nonNegative(principal);
  const monthlyRate = nonNegative(annualRatePct) / 100 / 12;
  const months = Math.round(nonNegative(termYears) * 12);

  if (loan === 0 || months <= 0) return 0;
  if (structure === "interest-only") return loan * monthlyRate;
  if (monthlyRate === 0) return loan / months;

  const factor = Math.pow(1 + monthlyRate, months);

  if (!finite(factor) || factor <= 1) return 0;

  return loan * ((monthlyRate * factor) / (factor - 1));
}

function addFinding(
  findings: SovereignFinding[],
  finding: SovereignFinding,
): void {
  findings.push(finding);
}

function formatCompactNZD(value: number): string {
  if (!finite(value)) return "not calculable";

  return new Intl.NumberFormat("en-NZ", {
    style: "currency",
    currency: "NZD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function createSovereignMemo(
  input: SovereignDealInput,
  analysis: SovereignDealAnalysis,
  evidence: readonly SovereignEvidenceItem[],
): string {
  const address = input.address.trim() || "Address not supplied";

  const evidenceLines = evidence.map((item) => {
    const source = item.source.trim() ? ` — ${item.source.trim()}` : "";
    return `- ${item.label}: ${item.status.toUpperCase()}${source}`;
  });

  const findings = analysis.findings.length
    ? analysis.findings.map((item) => `- [${item.severity.toUpperCase()}] ${item.title}\n  Challenge: ${item.challenge}\n  Next step: ${item.recommendedAction}`)
    : ["- No rule-based findings were raised from the supplied inputs. This is not evidence of a risk-free property."];

  return [
    "SOVEREIGN OS — PRELIMINARY INVESTMENT REVIEW",
    "DRAFT FOR HUMAN REVIEW — NOT A VALUATION, CREDIT DECISION OR LEGAL OPINION",
    "",
    `Property: ${address}`,
    `Prepared: ${new Date().toLocaleDateString("en-NZ")}`,
    "",
    "1. SCREENING SNAPSHOT",
    `Preliminary status: ${analysis.verdict}`,
    `Rule-based risk score: ${analysis.riskScore}/100`,
    `Evidence coverage: ${analysis.evidenceCoveragePct}% (${analysis.verifiedEvidenceCount}/${analysis.evidenceCount} marked verified)`,
    `Purchase price assumption: ${formatCompactNZD(input.purchasePrice)}`,
    `Net operating income: ${formatCompactNZD(analysis.metrics.netOperatingIncome)}`,
    `Net yield: ${analysis.metrics.netYieldPct.toFixed(2)}%`,
    `DSCR: ${finite(analysis.metrics.dscr) ? `${analysis.metrics.dscr.toFixed(2)}x` : "Not calculable"}`,
    `Indicative annual cash flow: ${formatCompactNZD(analysis.metrics.annualCashFlow)}`,
    `Indicative 7.2%-style target strike price: ${analysis.metrics.targetStrikePrice === null ? "Not calculable" : formatCompactNZD(analysis.metrics.targetStrikePrice)}`,
    "",
    "2. ADVERSARIAL FINDINGS",
    ...findings,
    "",
    "3. DOWNSIDE SCENARIO",
    `Stressed interest rate: ${analysis.downside.stressedRatePct.toFixed(2)}%`,
    `Stressed NOI: ${formatCompactNZD(analysis.downside.netOperatingIncome)}`,
    `Stressed annual cash flow: ${formatCompactNZD(analysis.downside.annualCashFlow)}`,
    `Stressed exit value: ${formatCompactNZD(analysis.downside.stressedExitValue)}`,
    `Stressed project profit: ${analysis.downside.projectedProfit === null ? "Not calculable" : formatCompactNZD(analysis.downside.projectedProfit)}`,
    "",
    "4. EVIDENCE REGISTER",
    ...evidenceLines,
    "",
    "5. MODEL ASSUMPTIONS AND LIMITATIONS",
    ...analysis.assumptions.map((item) => `- ${item}`),
    "",
    "This report is generated from user-supplied assumptions and checklist statuses. It does not retrieve or verify council records, titles, market comparables, insurance terms, building reports or lender criteria. Obtain appropriate professional advice and verify source documents before making decisions.",
  ].join("\n");
}

export function analyseSovereignDeal(
  input: SovereignDealInput,
  evidence: readonly SovereignEvidenceItem[],
): SovereignDealAnalysis {
  const findings: SovereignFinding[] = [];

  const requiredInputs: Array<[number, string]> = [
    [input.purchasePrice, "Purchase price"],
    [input.weeklyRent, "Weekly rent"],
    [input.annualOperatingExpenses, "Annual operating expenses"],
  ];

  const missingCoreInputs = requiredInputs
    .filter(([value]) => !finite(value) || value <= 0)
    .map(([, label]) => label);

  if (input.address.trim().length === 0) {
    missingCoreInputs.push("Property address or identifier");
  }

  if (input.loanAmount > 0 && input.loanTermYears <= 0) {
    missingCoreInputs.push("A valid loan term");
  }

  const purchasePrice = nonNegative(input.purchasePrice);

  const valueBasis = nonNegative(input.currentValue) > 0
    ? nonNegative(input.currentValue)
    : purchasePrice;

  const loanAmount = nonNegative(input.loanAmount);
  const weeklyRent = nonNegative(input.weeklyRent);
  const annualRent = weeklyRent * 52;
  const expenses = nonNegative(input.annualOperatingExpenses);
  const noi = annualRent - expenses;
  const rate = nonNegative(input.interestRatePct);
  const term = nonNegative(input.loanTermYears);

  const monthlyDebtService = mortgagePayment(
    loanAmount,
    rate,
    term,
    input.loanStructure,
  );

  const annualDebtService = monthlyDebtService * 12;

  const dscr = annualDebtService > 0
    ? noi / annualDebtService
    : noi > 0 ? Number.POSITIVE_INFINITY : 0;

  const annualCashFlow = noi - annualDebtService;

  const grossYieldPct = purchasePrice > 0
    ? annualRent / purchasePrice * 100
    : 0;

  const netYieldPct = purchasePrice > 0
    ? noi / purchasePrice * 100
    : 0;

  const lvrPct = valueBasis > 0
    ? loanAmount / valueBasis * 100
    : 0;

  const totalDebt = loanAmount + nonNegative(input.existingDebt);

  const dti = input.grossAnnualIncome > 0
    ? totalDebt / input.grossAnnualIncome
    : totalDebt > 0 ? Number.POSITIVE_INFINITY : 0;

  const targetYield = nonNegative(input.targetNetYieldPct || 7.2);

  const targetStrikePrice = noi > 0 && targetYield > 0
    ? noi / (targetYield / 100)
    : null;

  const holdingInterest =
    loanAmount *
    (rate / 100) *
    (nonNegative(input.holdingMonths) / 12);

  const sellingCosts =
    nonNegative(input.estimatedExitValue) *
    (nonNegative(input.sellingCostPct) / 100);

  const projectedProfit = input.estimatedExitValue > 0
    ? input.estimatedExitValue -
      purchasePrice -
      nonNegative(input.capitalWorks) -
      sellingCosts -
      holdingInterest -
      (expenses * nonNegative(input.holdingMonths) / 12)
    : null;

  if (missingCoreInputs.length > 0) {
    addFinding(findings, {
      id: "core-inputs",
      title: "Deal inputs are incomplete",
      severity: "info",
      detail: `The model is missing: ${missingCoreInputs.join(", ")}.`,
      challenge: "Which key figures are supported by actual documents, and which are simply estimates?",
      recommendedAction: "Complete the missing fields and identify the source of every material assumption.",
    });
  }

  if (noi <= 0 && purchasePrice > 0 && weeklyRent > 0) {
    addFinding(findings, {
      id: "negative-noi",
      title: "Net operating income is zero or negative",
      severity: "high",
      detail: `Supplied rent less operating expenses gives ${formatCompactNZD(noi)} per year.`,
      challenge: "Can the asset carry its operating costs before financing, tax and unexpected repairs?",
      recommendedAction: "Reconcile rent and every operating cost against supporting records; test whether the purchase price needs to change.",
    });
  }

  if (annualDebtService > 0 && dscr < 1) {
    addFinding(findings, {
      id: "dscr-below-one",
      title: "Rental income does not cover modelled debt service",
      severity: "critical",
      detail: `The modelled DSCR is ${finite(dscr) ? `${dscr.toFixed(2)}x` : "not calculable"}.`,
      challenge: "What dependable source covers the funding shortfall, and is it sustainable under a higher rate?",
      recommendedAction: "Rework leverage, price, rent or funding assumptions and obtain lender-specific servicing requirements.",
    });
  } else if (annualDebtService > 0 && dscr < 1.2) {
    addFinding(findings, {
      id: "dscr-thin-buffer",
      title: "Debt-service coverage has a thin buffer",
      severity: "moderate",
      detail: `The modelled DSCR is ${dscr.toFixed(2)}x, below the model's 1.20x review marker.`,
      challenge: "How sensitive is this coverage to vacancy, repairs, rates and insurance increases?",
      recommendedAction: "Run downside scenarios and confirm the lender's actual DSCR and serviceability methodology.",
    });
  }

  if (annualCashFlow < 0 && annualDebtService > 0) {
    addFinding(findings, {
      id: "negative-cashflow",
      title: "Modelled annual cash flow is negative",
      severity: "high",
      detail: `The current assumptions produce ${formatCompactNZD(annualCashFlow)} per year before tax and unmodelled costs.`,
      challenge: "What is the cash reserve and reliable funding source for the shortfall?",
      recommendedAction: "Model vacancy, maintenance, insurance, rates and financing costs; verify the available cash buffer.",
    });
  }

  if (targetStrikePrice !== null && purchasePrice > targetStrikePrice) {
    addFinding(findings, {
      id: "above-target-strike",
      title: "Purchase price exceeds the target-yield strike price",
      severity: "moderate",
      detail: `The supplied NOI supports an indicative ${targetYield.toFixed(2)}% yield price of ${formatCompactNZD(targetStrikePrice)}.`,
      challenge: "What verified value-add, growth or income evidence justifies paying above this yield-based reference?",
      recommendedAction: "Document the investment thesis and compare it with independent valuation and market evidence.",
    });
  }

  if (lvrPct > 80 && loanAmount > 0) {
    addFinding(findings, {
      id: "high-leverage",
      title: "Leverage is above 80% of the supplied value basis",
      severity: "high",
      detail: `Modelled LVR is ${lvrPct.toFixed(1)}%. This is a screening flag, not a determination of current bank policy.`,
      challenge: "What happens to equity and refinancing options if value falls or credit conditions tighten?",
      recommendedAction: "Confirm current lender criteria, valuation basis, available equity and any applicable RBNZ restrictions.",
    });
  }

  if (
    input.estimatedExitValue > 0 &&
    projectedProfit !== null &&
    projectedProfit < 0
  ) {
    addFinding(findings, {
      id: "negative-exit-profit",
      title: "Indicative exit scenario produces a loss",
      severity: "critical",
      detail: `The simplified project calculation gives ${formatCompactNZD(projectedProfit)} before tax and excluded costs.`,
      challenge: "Which cost, timing or exit-value assumption could be materially understated?",
      recommendedAction: "Recheck acquisition, capital works, holding period, financing costs, selling costs and achievable exit value.",
    });
  }

  const verifiedEvidenceCount = evidence.filter(
    (item) => item.status === "verified",
  ).length;

  const evidenceCount = evidence.length;

  const evidenceCoveragePct = evidenceCount > 0
    ? Math.round((verifiedEvidenceCount / evidenceCount) * 100)
    : 0;

  for (const item of evidence) {
    if (item.status !== "verified") {
      addFinding(findings, {
        id: `evidence-${item.key}`,
        title: `${item.label} ${item.status === "assumed" ? "is assumed, not verified" : "is missing"}`,
        severity: "info",
        detail: item.status === "assumed"
          ? "This item is currently an assumption and must not be represented as verified evidence."
          : "No supporting evidence has been recorded for this item.",
        challenge: `What original document or reliable source would confirm ${item.label.toLowerCase()}?`,
        recommendedAction: "Obtain the source document, record its origin and review date, then update the evidence register.",
      });
    }
  }

  if (evidenceCoveragePct < 50) {
    addFinding(findings, {
      id: "evidence-coverage-low",
      title: "Evidence coverage is insufficient for a confident decision",
      severity: "high",
      detail: `Only ${verifiedEvidenceCount} of ${evidenceCount} evidence categories are marked verified.`,
      challenge: "Are we evaluating a property, or mostly evaluating a collection of assumptions?",
      recommendedAction: "Prioritise title, LIM, valuation, rental, insurance and building evidence before advancing the deal.",
    });
  }

  const stressRows: SovereignStressRow[] = DEFAULT_STRESS_RATES.map(
    (ratePct) => {
      const payment = mortgagePayment(
        loanAmount,
        ratePct,
        term,
        input.loanStructure,
      );

      const annualService = payment * 12;

      const stressedDSCR = annualService > 0
        ? noi / annualService
        : noi > 0 ? Number.POSITIVE_INFINITY : 0;

      const cashFlow = noi - annualService;

      return {
        ratePct,
        monthlyDebtService: payment,
        annualCashFlow: cashFlow,
        dscr: stressedDSCR,
        status: stressedDSCR < 1 || cashFlow < 0
          ? "critical"
          : stressedDSCR < 1.2
            ? "warning"
            : "pass",
      };
    },
  );

  const stressedRatePct = rate + 2;
  const downsideNOI = annualRent * 0.9 - expenses * 1.15;

  const downsidePayment = mortgagePayment(
    loanAmount,
    stressedRatePct,
    term,
    input.loanStructure,
  );

  const downsideCashFlow = downsideNOI - downsidePayment * 12;

  const stressedExitValue = input.estimatedExitValue > 0
    ? input.estimatedExitValue * 0.95
    : 0;

  const downsideSellingCosts =
    stressedExitValue * (nonNegative(input.sellingCostPct) / 100);

  const downsideProfit = input.estimatedExitValue > 0
    ? stressedExitValue -
      purchasePrice -
      nonNegative(input.capitalWorks) * 1.15 -
      downsideSellingCosts -
      (loanAmount * (stressedRatePct / 100) * (nonNegative(input.holdingMonths) / 12)) -
      (expenses * 1.15 * nonNegative(input.holdingMonths) / 12)
    : null;

  const weights: Record<FindingSeverity, number> = {
    critical: 30,
    high: 16,
    moderate: 8,
    info: 0,
  };

  const riskScore = clamp(
    findings.reduce(
      (total, item) => total + weights[item.severity],
      0,
    ),
    0,
    100,
  );

  const criticalCount = findings.filter(
    (item) => item.severity === "critical",
  ).length;

  const highCount = findings.filter(
    (item) => item.severity === "high",
  ).length;

  const confidenceLabel = evidenceCoveragePct >= 80
    ? "High evidence coverage"
    : evidenceCoveragePct >= 50
      ? "Partial evidence coverage"
      : "Low evidence coverage";

  const verdict = criticalCount > 0
    ? "STOP & INVESTIGATE"
    : missingCoreInputs.length > 0 || evidenceCoveragePct < 50
      ? "INSUFFICIENT EVIDENCE"
      : highCount > 0
        ? "HIGH DILIGENCE REQUIRED"
        : evidenceCoveragePct < 80
          ? "EVIDENCE REVIEW REQUIRED"
          : "CONTINUE PROFESSIONAL DUE DILIGENCE";

  return {
    readyForScreening: missingCoreInputs.length === 0,
    missingCoreInputs,
    evidenceCoveragePct,
    verifiedEvidenceCount,
    evidenceCount,
    confidenceLabel,
    verdict,
    riskScore,
    criticalCount,
    highCount,
    metrics: {
      annualRent,
      netOperatingIncome: noi,
      grossYieldPct,
      netYieldPct,
      monthlyDebtService,
      annualDebtService,
      dscr,
      annualCashFlow,
      lvrPct,
      dti,
      targetStrikePrice,
      projectedProfit,
      holdingInterest,
    },
    downside: {
      netOperatingIncome: downsideNOI,
      annualCashFlow: downsideCashFlow,
      projectedProfit: downsideProfit,
      stressedRatePct,
      stressedExitValue,
    },
    stressRows,
    findings,
    assumptions: [
      "Weekly rent is annualised using 52 weeks; vacancy is not separately modelled unless reflected in the rent assumption.",
      "Operating expenses are treated as the user's annual estimate and may omit rates, insurance, body-corporate costs, repairs, management, tax or vacancy.",
      "The downside case applies a 2 percentage-point interest-rate increase, 10% rent reduction, 15% operating-cost and capital-works increase, and 5% exit-value reduction.",
      "Holding interest is a simplified simple-interest estimate; the mortgage repayment schedule is separately shown for debt-service analysis.",
      "Yield strike price is NOI divided by the target yield. It is not a registered valuation or investment recommendation.",
      "All values, evidence statuses and regulatory settings require independent verification. No external data source is connected by this module.",
    ],
  };
}
