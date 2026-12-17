/**
 * NZ QUANT INTELLIGENCE
 * Sovereign OS — New Zealand property underwriting foundation
 *
 * File: lib/nz-quant-intelligence.ts
 *
 * Scope:
 * - NZ residential and commercial lending metrics
 * - LVR and DTI regulatory screening
 * - Mortgage repayment and interest-rate stress testing
 * - Rental income, operating expenses, DSCR and cash flow
 * - Preliminary property-risk screening for due diligence
 *
 * Important:
 * This is a decision-support model, not a credit approval,
 * legal opinion, valuation, LIM, engineering report, or
 * substitute for advice from a qualified NZ professional.
 */

// ============================================================
// 01. PUBLIC TYPES
// ============================================================

export type NZBorrowerType = "investor" | "owner-occupier";

export type NZLoanType =
  | "principal-and-interest"
  | "interest-only";

export type NZTenure =
  | "freehold"
  | "cross-lease"
  | "unit-title"
  | "leasehold"
  | "unknown";

export type NZRiskSeverity =
  | "critical"
  | "high"
  | "moderate"
  | "low"
  | "info";

export type NZRiskBand =
  | "critical"
  | "high"
  | "moderate"
  | "low";

export interface NZLoanInput {
  propertyValue: number;
  purchasePrice: number;
  loanAmount: number;
  grossAnnualIncome: number;
  existingDebt: number;
  annualGrossRentalIncome: number;
  annualOperatingExpenses: number;
  interestRate: number;
  loanTermYears: number;
  loanType: NZLoanType;
  borrowerType: NZBorrowerType;
}

export interface NZLoanResult {
  propertyValue: number;
  purchasePrice: number;
  loanAmount: number;
  lvr: number;
  dti: number;
  grossAnnualIncome: number;
  totalDebt: number;
  monthlyDebtService: number;
  annualDebtService: number;
  annualGrossRentalIncome: number;
  annualOperatingExpenses: number;
  netOperatingIncome: number;
  dscr: number;
  annualCashFlow: number;
  monthlyCashFlow: number;
  grossYield: number;
  netYield: number;
  interestRate: number;
  loanType: NZLoanType;
  borrowerType: NZBorrowerType;
}

export interface NZStressRow {
  interestRate: number;
  monthlyPayment: number;
  annualDebtService: number;
  annualCashFlow: number;
  monthlyCashFlow: number;
  dscr: number;
  stressStatus: "pass" | "warning" | "critical";
}

export interface NZMortgageStressResult {
  rows: NZStressRow[];
  baseRate: number;
  worstCaseRate: number;
  lowestAnnualCashFlow: number;
  lowestDSCR: number;
  passed: boolean;
}

export interface NZPropertyRiskInput {
  tenure?: NZTenure;

  // Hazard indicators. These accept booleans or descriptive
  // values such as "high", "medium", "yes", "unknown".
  floodRisk?: boolean | string;
  floodZone?: boolean | string;
  floodHazard?: boolean | string;

  erosionRisk?: boolean | string;
  erosion?: boolean | string;

  landslideRisk?: boolean | string;
  landslide?: boolean | string;

  coastalInundationRisk?: boolean | string;
  coastalInundation?: boolean | string;
  seaLevelRiseRisk?: boolean | string;

  liquefactionRisk?: boolean | string;
  liquefaction?: boolean | string;

  earthquakeRisk?: boolean | string;
  earthquakeProne?: boolean | string;

  // Building and documentation indicators.
  unconsentedWork?: boolean | string;
  missingCCC?: boolean | string;
  cccStatus?: boolean | string;

  healthyHomesCompliant?: boolean;
  healthyHomesAssessmentAvailable?: boolean;

  // NBS percentage, when available from a suitable assessment.
  seismicNbsPercent?: number;

  // Allows the underwriting component to pass additional
  // screening fields without weakening strict TypeScript.
  [key: string]: string | number | boolean | undefined;
}

export interface NZPropertyRiskFinding {
  id: string;
  title: string;
  severity: NZRiskSeverity;
  description: string;
  recommendedAction: string;
}

export interface NZPropertyRiskResult {
  riskBand: NZRiskBand;
  riskScore: number;
  criticalCount: number;
  highCount: number;
  findings: NZPropertyRiskFinding[];
}

// ============================================================
// 02. REGULATORY CONFIGURATION
// ============================================================

/**
 * Regulatory screening values.
 *
 * LVR and DTI speed limits apply to banks' new lending
 * portfolios. They are not individual borrower entitlements
 * or guarantees of loan approval.
 *
 * Confirm current RBNZ settings before relying on these
 * values for a live lending decision.
 */
export const NZ_UNDERWRITING = {
  currency: "NZD",
  country: "New Zealand",

  lvr: {
    ownerOccupier: {
      threshold: 0.8,
      speedLimit: 0.25,
    },
    investor: {
      threshold: 0.7,
      speedLimit: 0.1,
    },
  },

  dti: {
    ownerOccupier: {
      threshold: 6,
      speedLimit: 0.2,
    },
    investor: {
      threshold: 7,
      speedLimit: 0.2,
    },
  },

  defaultLoanTermYears: 30,
  defaultInterestRate: 0.072,
  stressRates: [
    0.045,
    0.05,
    0.055,
    0.06,
    0.065,
    0.07,
    0.072,
    0.075,
    0.08,
    0.085,
    0.09,
    0.095,
  ] as const,

  dscr: {
    minimum: 1,
    preferred: 1.2,
  },

  risk: {
    criticalScore: 75,
    highScore: 50,
    moderateScore: 25,
  },
} as const;

// ============================================================
// 03. SHARED NUMERIC UTILITIES
// ============================================================

const EPSILON = 0.0000001;

function finiteOrZero(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

function nonNegative(value: number): number {
  return Math.max(0, finiteOrZero(value));
}

function clamp(
  value: number,
  minimum: number,
  maximum: number,
): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function safeDivide(
  numerator: number,
  denominator: number,
): number {
  if (Math.abs(denominator) < EPSILON) {
    if (numerator > 0) return Number.POSITIVE_INFINITY;
    if (numerator < 0) return Number.NEGATIVE_INFINITY;
    return 0;
  }

  return numerator / denominator;
}

function normaliseRate(rate: number): number {
  const value = finiteOrZero(rate);

  // Accept either 7.2 or 0.072 as 7.2%.
  return value > 1 ? value / 100 : value;
}

// ============================================================
// 04. NZD FORMATTING
// ============================================================

const NZD_FORMATTER = new Intl.NumberFormat("en-NZ", {
  style: "currency",
  currency: "NZD",
  maximumFractionDigits: 0,
});

const NZD_PRECISE_FORMATTER = new Intl.NumberFormat("en-NZ", {
  style: "currency",
  currency: "NZD",
  maximumFractionDigits: 2,
});

export function formatNZD(
  amount: number,
  precise = false,
): string {
  if (!Number.isFinite(amount)) {
    return amount > 0 ? "∞" : amount < 0 ? "−∞" : "$0";
  }

  return precise
    ? NZD_PRECISE_FORMATTER.format(amount)
    : NZD_FORMATTER.format(amount);
}

// ============================================================
// 05. MORTGAGE REPAYMENT ENGINE
// ============================================================

/**
 * Calculates the regular monthly repayment.
 *
 * Principal-and-interest uses the standard amortisation
 * formula. Interest-only calculates interest without
 * principal amortisation.
 */
export function calculateMonthlyRepayment(
  principal: number,
  annualInterestRate: number,
  termYears: number,
  loanType: NZLoanType = "principal-and-interest",
): number {
  const amount = nonNegative(principal);
  const annualRate = normaliseRate(annualInterestRate);
  const years = nonNegative(termYears);

  if (amount === 0) return 0;

  const monthlyRate = annualRate / 12;

  if (loanType === "interest-only") {
    return amount * monthlyRate;
  }

  const numberOfPayments = Math.round(years * 12);

  if (numberOfPayments <= 0) return 0;

  if (monthlyRate <= 0) {
    return amount / numberOfPayments;
  }

  const growth = Math.pow(
    1 + monthlyRate,
    numberOfPayments,
  );

  const denominator = growth - 1;

  if (!Number.isFinite(growth) || denominator <= 0) {
    return 0;
  }

  return amount *
    ((monthlyRate * growth) / denominator);
}

// ============================================================
// 06. CORE NZ PROPERTY UNDERWRITING
// ============================================================

/**
 * Calculates a consistent set of underwriting metrics.
 *
 * Negative net operating income is valid financial data.
 * It is retained in cash flow and DSCR calculations rather
 * than causing the calculation to throw.
 */
export function calculateNZLoan(
  input: NZLoanInput,
): NZLoanResult {
  const propertyValue = nonNegative(input.propertyValue);
  const purchasePrice = nonNegative(input.purchasePrice);
  const loanAmount = nonNegative(input.loanAmount);

  const grossAnnualIncome =
    nonNegative(input.grossAnnualIncome);

  const existingDebt = nonNegative(input.existingDebt);

  const grossRent =
    nonNegative(input.annualGrossRentalIncome);

  const operatingExpenses =
    nonNegative(input.annualOperatingExpenses);

  const interestRate = normaliseRate(input.interestRate);

  const loanTermYears =
    nonNegative(input.loanTermYears);

  const valuationBasis = propertyValue > 0
    ? propertyValue
    : purchasePrice;

  const lvr = valuationBasis > 0
    ? loanAmount / valuationBasis
    : 0;

  const totalDebt = loanAmount + existingDebt;

  const dti = grossAnnualIncome > 0
    ? totalDebt / grossAnnualIncome
    : totalDebt > 0
      ? Number.POSITIVE_INFINITY
      : 0;

  const monthlyDebtService = calculateMonthlyRepayment(
    loanAmount,
    interestRate,
    loanTermYears,
    input.loanType,
  );

  const annualDebtService = monthlyDebtService * 12;

  const netOperatingIncome = grossRent - operatingExpenses;

  const dscr = annualDebtService > 0
    ? netOperatingIncome / annualDebtService
    : netOperatingIncome > 0
      ? Number.POSITIVE_INFINITY
      : 0;

  const annualCashFlow =
    netOperatingIncome - annualDebtService;

  const monthlyCashFlow = annualCashFlow / 12;

  const grossYield = valuationBasis > 0
    ? grossRent / valuationBasis
    : 0;

  const netYield = valuationBasis > 0
    ? netOperatingIncome / valuationBasis
    : 0;

  return {
    propertyValue,
    purchasePrice,
    loanAmount,
    lvr,
    dti,
    grossAnnualIncome,
    totalDebt,
    monthlyDebtService,
    annualDebtService,
    annualGrossRentalIncome: grossRent,
    annualOperatingExpenses: operatingExpenses,
    netOperatingIncome,
    dscr,
    annualCashFlow,
    monthlyCashFlow,
    grossYield,
    netYield,
    interestRate,
    loanType: input.loanType,
    borrowerType: input.borrowerType,
  };
}

// ============================================================
// 07. MORTGAGE INTEREST-RATE STRESS ENGINE
// ============================================================

export const NZ_STRESS_RATES =
  NZ_UNDERWRITING.stressRates;

/**
 * Recalculates repayments and rental coverage at each
 * supplied interest rate.
 *
 * Stress rates can be passed as either decimals
 * (0.072) or percentage values (7.2).
 */
export function runNZMortgageStressTest(
  input: NZLoanInput,
  stressRates: readonly number[] = NZ_STRESS_RATES,
): NZMortgageStressResult {
  const rates = [...stressRates]
    .map(normaliseRate)
    .filter((rate) => Number.isFinite(rate) && rate >= 0)
    .sort((a, b) => a - b);

  const uniqueRates = [...new Set(rates)];

  const grossRent =
    nonNegative(input.annualGrossRentalIncome);

  const expenses =
    nonNegative(input.annualOperatingExpenses);

  const netOperatingIncome = grossRent - expenses;

  const rows: NZStressRow[] = uniqueRates.map(
    (interestRate) => {
      const monthlyPayment = calculateMonthlyRepayment(
        input.loanAmount,
        interestRate,
        input.loanTermYears,
        input.loanType,
      );

      const annualDebtService = monthlyPayment * 12;

      const annualCashFlow =
        netOperatingIncome - annualDebtService;

      const monthlyCashFlow = annualCashFlow / 12;

      const dscr = annualDebtService > 0
        ? netOperatingIncome / annualDebtService
        : netOperatingIncome > 0
          ? Number.POSITIVE_INFINITY
          : 0;

      let stressStatus: NZStressRow["stressStatus"];

      if (dscr < 1 || annualCashFlow < 0) {
        stressStatus = "critical";
      } else if (
        dscr < NZ_UNDERWRITING.dscr.preferred
      ) {
        stressStatus = "warning";
      } else {
        stressStatus = "pass";
      }

      return {
        interestRate,
        monthlyPayment,
        annualDebtService,
        annualCashFlow,
        monthlyCashFlow,
        dscr,
        stressStatus,
      };
    },
  );

  const baseRate = normaliseRate(input.interestRate);

  const worstRow = rows.length > 0
    ? rows[rows.length - 1]
    : undefined;

  const lowestAnnualCashFlow = rows.length > 0
    ? Math.min(...rows.map((row) => row.annualCashFlow))
    : 0;

  const lowestDSCR = rows.length > 0
    ? Math.min(...rows.map((row) => row.dscr))
    : 0;

  return {
    rows,
    baseRate,
    worstCaseRate: worstRow?.interestRate ?? baseRate,
    lowestAnnualCashFlow,
    lowestDSCR,
    passed: rows.length > 0 &&
      rows.every((row) => row.stressStatus === "pass"),
  };
}

// ============================================================
// 08. PROPERTY RISK SCREENING UTILITIES
// ============================================================

function getInputValue(
  input: NZPropertyRiskInput,
  keys: readonly string[],
): string | number | boolean | undefined {
  for (const key of keys) {
    const value = input[key];

    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }

  return undefined;
}

function isRiskFlagged(
  value: string | number | boolean | undefined,
): boolean {
  if (value === true) return true;
  if (value === false || value === undefined) return false;

  if (typeof value === "number") {
    return value > 0;
  }

  const normalised = value.trim().toLowerCase();

  return [
    "yes",
    "true",
    "high",
    "medium",
    "moderate",
    "elevated",
    "present",
    "identified",
    "affected",
    "at risk",
    "risk",
    "fail",
    "failed",
    "missing",
    "non-compliant",
    "noncompliant",
  ].includes(normalised);
}

function isUnknown(
  value: string | number | boolean | undefined,
): boolean {
  if (value === undefined) return true;
  if (typeof value !== "string") return false;

  return [
    "unknown",
    "not known",
    "not checked",
    "not assessed",
    "unconfirmed",
    "pending",
    "not available",
  ].includes(value.trim().toLowerCase());
}

function makeFinding(
  id: string,
  title: string,
  severity: NZRiskSeverity,
  description: string,
  recommendedAction: string,
): NZPropertyRiskFinding {
  return {
    id,
    title,
    severity,
    description,
    recommendedAction,
  };
}

// ============================================================
// 09. PROPERTY RISK ASSESSMENT
// ============================================================

/**
 * Preliminary screening only.
 *
 * A positive flag means a potential issue has been identified.
 * An absent or unknown value is not treated as proof that a
 * property is hazard-free or compliant.
 */
export function assessNZPropertyRisks(
  input: NZPropertyRiskInput,
): NZPropertyRiskResult {
  const findings: NZPropertyRiskFinding[] = [];

  const hazardChecks: Array<{
    id: string;
    title: string;
    keys: readonly string[];
    description: string;
    action: string;
    severity: NZRiskSeverity;
  }> = [
    {
      id: "flood",
      title: "Flood hazard",
      keys: ["floodRisk", "floodZone", "floodHazard"],
      description:
        "Flood exposure may affect insurability, property value, access, and future resilience.",
      action:
        "Review the council LIM, flood modelling, floor levels, insurance terms, and any relevant engineering advice.",
      severity: "high",
    },
    {
      id: "erosion",
      title: "Erosion hazard",
      keys: ["erosionRisk", "erosion"],
      description:
        "Potential erosion exposure may affect land stability, site use, and future development.",
      action:
        "Obtain relevant council hazard information and specialist geotechnical advice where appropriate.",
      severity: "high",
    },
    {
      id: "landslide",
      title: "Landslide hazard",
      keys: ["landslideRisk", "landslide"],
      description:
        "Potential slope instability may affect the site, structures, access, or neighbouring land.",
      action:
        "Review available hazard records and seek a suitably qualified geotechnical assessment.",
      severity: "high",
    },
    {
      id: "coastal",
      title: "Coastal inundation and sea-level rise",
      keys: [
        "coastalInundationRisk",
        "coastalInundation",
        "seaLevelRiseRisk",
      ],
      description:
        "Coastal exposure may affect long-term property resilience, insurance, and land use.",
      action:
        "Review council coastal hazard mapping and obtain current insurance and planning information.",
      severity: "high",
    },
    {
      id: "liquefaction",
      title: "Liquefaction hazard",
      keys: ["liquefactionRisk", "liquefaction"],
      description:
        "Potential liquefaction susceptibility may affect ground performance during an earthquake.",
      action:
        "Review available geotechnical information and obtain engineering advice where warranted.",
      severity: "high",
    },
    {
      id: "earthquake",
      title: "Earthquake-related exposure",
      keys: ["earthquakeRisk", "earthquakeProne"],
      description:
        "Earthquake-related exposure requires review of the building, site, and available council records.",
      action:
        "Review the LIM, building file, relevant engineering reports, and insurance conditions.",
      severity: "moderate",
    },
  ];

  for (const check of hazardChecks) {
    const value = getInputValue(input, check.keys);

    if (isRiskFlagged(value)) {
      findings.push(
        makeFinding(
          check.id,
          check.title,
          check.severity,
          check.description,
          check.action,
        ),
      );
    } else if (isUnknown(value)) {
      findings.push(
        makeFinding(
          `${check.id}-unverified`,
          `${check.title} not verified`,
          "info",
          `No confirmed result has been supplied for ${check.title.toLowerCase()}. This is an evidence gap, not a finding that the hazard is absent.`,
          "Check the council LIM and relevant hazard mapping before relying on the property assessment.",
        ),
      );
    }
  }

  // Unconsented work and CCC evidence.
  const unconsentedWork = getInputValue(
    input,
    ["unconsentedWork"],
  );

  const missingCCC = getInputValue(
    input,
    ["missingCCC", "cccStatus"],
  );

  if (isRiskFlagged(unconsentedWork)) {
    findings.push(
      makeFinding(
        "unconsented-work",
        "Potential unconsented building work",
        "critical",
        "The supplied information indicates that building work may not have the required consent or approval documentation.",
        "Obtain the council property file and have a New Zealand building professional or solicitor review the position before proceeding.",
      ),
    );
  }

  if (isRiskFlagged(missingCCC)) {
    findings.push(
      makeFinding(
        "ccc-evidence",
        "Code Compliance Certificate requires review",
        "high",
        "The supplied information indicates that CCC documentation may be missing, incomplete, or unresolved.",
        "Check the building consent records with the relevant building consent authority and obtain legal advice on any outstanding issue.",
      ),
    );
  }

  // Healthy Homes: evidence availability is not the same as
  // proof of compliance.
  if (input.healthyHomesAssessmentAvailable === false) {
    findings.push(
      makeFinding(
        "healthy-homes-evidence",
        "Healthy Homes evidence unavailable",
        "moderate",
        "A Healthy Homes assessment has not been recorded as available.",
        "Obtain the relevant assessment and supporting evidence. Do not assume compliance from the absence of a recorded issue.",
      ),
    );
  } else if (input.healthyHomesCompliant === false) {
    findings.push(
      makeFinding(
        "healthy-homes-compliance",
        "Healthy Homes compliance not confirmed",
        "high",
        "The supplied information does not confirm Healthy Homes compliance.",
        "Review the applicable requirements and obtain suitable evidence from the landlord or property manager.",
      ),
    );
  }

  // Seismic NBS screening.
  if (
    typeof input.seismicNbsPercent === "number" &&
    Number.isFinite(input.seismicNbsPercent)
  ) {
    const nbs = clamp(input.seismicNbsPercent, 0, 200);

    if (nbs < 34) {
      findings.push(
        makeFinding(
          "seismic-nbs-low",
          "Low seismic rating recorded",
          "critical",
          `The supplied seismic assessment records ${nbs}% of new building standard.`,
          "Obtain and review the full engineering assessment, council records, insurance terms, and specialist legal advice.",
        ),
      );
    } else if (nbs < 67) {
      findings.push(
        makeFinding(
          "seismic-nbs-moderate",
          "Seismic rating requires review",
          "high",
          `The supplied seismic assessment records ${nbs}% of new building standard.`,
          "Review the full engineering report and confirm any applicable legal, insurance, and building implications.",
        ),
      );
    }
  }

  // Tenure is a legal and title due-diligence item.
  if (
    input.tenure === "leasehold" ||
    input.tenure === "cross-lease" ||
    input.tenure === "unit-title"
  ) {
    const tenureDescription: Record<
      "leasehold" | "cross-lease" | "unit-title",
      string
    > = {
      leasehold:
        "Leasehold ownership may involve ground rent, lease terms, review dates, and other obligations.",
      "cross-lease":
        "Cross-lease ownership requires review of the lease, flats plan, and any alterations affecting the title arrangement.",
      "unit-title":
        "Unit-title ownership involves body corporate rules, levies, meeting records, and unit plan considerations.",
    };

    findings.push(
      makeFinding(
        "title-tenure",
        `${input.tenure} title review`,
        "moderate",
        tenureDescription[input.tenure],
        "Have a New Zealand property solicitor review the record of title and all relevant title, lease, or body corporate documents.",
      ),
    );
  } else if (
    input.tenure === undefined ||
    input.tenure === "unknown"
  ) {
    findings.push(
      makeFinding(
        "title-tenure-unverified",
        "Title tenure not confirmed",
        "info",
        "The title tenure has not been confirmed in the supplied assessment.",
        "Obtain and review the current record of title before proceeding.",
      ),
    );
  }

  // Score only substantive risks. Information gaps are shown
  // in the findings but are not automatically scored as hazards.
  const scoreWeights: Record<NZRiskSeverity, number> = {
    critical: 30,
    high: 18,
    moderate: 9,
    low: 4,
    info: 0,
  };

  const rawScore = findings.reduce(
    (total, finding) => total + scoreWeights[finding.severity],
    0,
  );

  const riskScore = clamp(Math.round(rawScore), 0, 100);

  const criticalCount = findings.filter(
    (finding) => finding.severity === "critical",
  ).length;

  const highCount = findings.filter(
    (finding) => finding.severity === "high",
  ).length;

  let riskBand: NZRiskBand;

  if (
    criticalCount > 0 ||
    riskScore >= NZ_UNDERWRITING.risk.criticalScore
  ) {
    riskBand = "critical";
  } else if (
    highCount > 0 ||
    riskScore >= NZ_UNDERWRITING.risk.highScore
  ) {
    riskBand = "high";
  } else if (
    riskScore >= NZ_UNDERWRITING.risk.moderateScore
  ) {
    riskBand = "moderate";
  } else {
    riskBand = "low";
  }

  return {
    riskBand,
    riskScore,
    criticalCount,
    highCount,
    findings,
  };
}
