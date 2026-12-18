/**
 * ACTUALLY INCREDIBLE AI — SOVEREIGN OS
 * NZ QUANT INTELLIGENCE ENGINE
 * File: lib/nz-quant-intelligence.ts
 *
 * Dependency-free financial and property-screening calculations for NZ use.
 * This module does not fetch external data or make lending/legal decisions.
 */

export type NZBorrowerType = "investor" | "owner-occupier";
export type NZLoanType = "principal-and-interest" | "interest-only";
export type NZTenure = "freehold" | "cross-lease" | "unit-title" | "leasehold" | "unknown";
export type NZRiskSeverity = "critical" | "high" | "moderate" | "low" | "info";
export type NZRiskBand = "critical" | "high" | "moderate" | "low";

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

export interface NZLoanValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface NZLoanResult {
  inputValid: boolean;
  inputErrors: string[];
  inputWarnings: string[];
  propertyValue: number;
  purchasePrice: number;
  loanAmount: number;
  /** LVR as a percentage, e.g. 70 means 70%. */
  lvr: number;
  /** DTI as a multiple, e.g. 6.2 means 6.2x. */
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
  /** Yields as percentages. */
  grossYield: number;
  netYield: number;
  interestRate: number;
  loanType: NZLoanType;
  borrowerType: NZBorrowerType;
}

export interface NZStressRow {
  /** Stress rate as a percentage, e.g. 7.2 means 7.2%. */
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
  propertyAddress?: string;
  tenure?: NZTenure;
  hasCurrentLIM?: boolean;
  hasCurrentRecordOfTitle?: boolean;
  hasDepositedPlan?: boolean;
  hasMatchingFlatPlan?: boolean;
  floodMappingReviewed?: boolean;
  liquefactionAssessmentReviewed?: boolean;
  consentHistoryReviewed?: boolean;
  cccDocumentationReviewed?: boolean;
  seismicAssessmentAvailable?: boolean;
  insuranceConfirmed?: boolean;
  drainageInformationReviewed?: boolean;
  healthyHomesCompliant?: boolean;
  healthyHomesAssessmentAvailable?: boolean;
  unconsentedWorksIdentified?: boolean;
  missingCodeComplianceCertificate?: boolean;
  floodOverlayConfirmed?: boolean;
  liquefactionOverlayConfirmed?: boolean;
  coastalHazardConfirmed?: boolean;
  slopeHazardConfirmed?: boolean;
  insuranceConcerns?: boolean;
  seismicNbsPercent?: number;
  missingDrainageInformation?: boolean;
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
  evidenceCompletenessPct: number;
  evidenceGapCount: number;
  evidenceStatus: "complete" | "partial" | "insufficient";
  findings: NZPropertyRiskFinding[];
}

/** Reference settings, not a live RBNZ feed or individual lending approval. */
export const NZ_UNDERWRITING = {
  currency: "NZD",
  country: "New Zealand",
  lvr: {
    ownerOccupier: { threshold: 0.8, speedLimit: 0.25 },
    investor: { threshold: 0.7, speedLimit: 0.1 },
  },
  dti: {
    ownerOccupier: { threshold: 6, speedLimit: 0.2 },
    investor: { threshold: 7, speedLimit: 0.2 },
  },
  defaultLoanTermYears: 30,
  defaultInterestRate: 0.072,
  stressRates: [4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5] as const,
  dscr: { minimum: 1, preferred: 1.2 },
  risk: { criticalScore: 75, highScore: 50, moderateScore: 25 },
} as const;

const EPSILON = 1e-9;
const NZD_FORMATTER = new Intl.NumberFormat("en-NZ", {
  style: "currency",
  currency: "NZD",
  maximumFractionDigits: 0,
});

function finiteOrZero(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

function nonNegative(value: number): number {
  return Math.max(0, finiteOrZero(value));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Accepts either 7.2 or 0.072 and returns decimal 0.072. */
function normaliseRate(rate: number): number {
  const safeRate = finiteOrZero(rate);
  return safeRate > 1 ? safeRate / 100 : safeRate;
}

function safeDivide(numerator: number, denominator: number): number {
  if (Math.abs(denominator) < EPSILON) {
    if (numerator > 0) return Number.POSITIVE_INFINITY;
    if (numerator < 0) return Number.NEGATIVE_INFINITY;
    return 0;
  }
  return numerator / denominator;
}

export function formatNZD(amount: number, precise = false): string {
  if (!Number.isFinite(amount)) {
    return amount > 0 ? "∞" : amount < 0 ? "−∞" : "$0";
  }
  if (precise) {
    return new Intl.NumberFormat("en-NZ", {
      style: "currency",
      currency: "NZD",
      maximumFractionDigits: 2,
    }).format(amount);
  }
  return NZD_FORMATTER.format(amount);
}

export function validateNZLoanInput(input: NZLoanInput): NZLoanValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  type NumericField =
    | "propertyValue"
    | "purchasePrice"
    | "loanAmount"
    | "grossAnnualIncome"
    | "existingDebt"
    | "annualGrossRentalIncome"
    | "annualOperatingExpenses"
    | "interestRate"
    | "loanTermYears";
  const numericFields: Array<[NumericField, string]> = [
    ["propertyValue", "Property value"],
    ["purchasePrice", "Purchase price"],
    ["loanAmount", "Loan amount"],
    ["grossAnnualIncome", "Gross annual income"],
    ["existingDebt", "Existing debt"],
    ["annualGrossRentalIncome", "Annual gross rental income"],
    ["annualOperatingExpenses", "Annual operating expenses"],
    ["interestRate", "Interest rate"],
    ["loanTermYears", "Loan term"],
  ];

  for (const [field, label] of numericFields) {
    const value = input[field];
    if (!Number.isFinite(value)) errors.push(`${label} must be a finite number.`);
    else if (value < 0) errors.push(`${label} cannot be negative.`);
  }

  if (input.loanTermYears <= 0) errors.push("Loan term must be greater than zero years.");
  if (input.propertyValue <= 0 && input.purchasePrice <= 0) {
    warnings.push("A positive property value or purchase price is needed for LVR and yield calculations.");
  }
  if (input.grossAnnualIncome <= 0 && input.loanAmount + input.existingDebt > 0) {
    warnings.push("Income is zero or unavailable; DTI is shown as infinity where debt exists.");
  }
  if (normaliseRate(input.interestRate) > 0.3) {
    warnings.push("Interest rate exceeds 30%; confirm that the value was entered correctly.");
  }
  if (input.loanType !== "principal-and-interest" && input.loanType !== "interest-only") {
    errors.push("Unsupported repayment structure.");
  }
  if (input.borrowerType !== "investor" && input.borrowerType !== "owner-occupier") {
    errors.push("Unsupported borrower type.");
  }
  return { isValid: errors.length === 0, errors, warnings };
}

export function calculateMonthlyRepayment(
  principal: number,
  annualInterestRate: number,
  termYears: number,
  loanType: NZLoanType = "principal-and-interest",
): number {
  const amount = nonNegative(principal);
  const monthlyRate = normaliseRate(annualInterestRate) / 12;
  const payments = Math.round(nonNegative(termYears) * 12);
  if (amount === 0) return 0;
  if (loanType === "interest-only") return amount * monthlyRate;
  if (payments <= 0) return 0;
  if (monthlyRate <= 0) return amount / payments;

  const growth = Math.pow(1 + monthlyRate, payments);
  if (!Number.isFinite(growth) || growth <= 1) return 0;
  return amount * ((monthlyRate * growth) / (growth - 1));
}

export function calculateNZLoan(input: NZLoanInput): NZLoanResult {
  const validation = validateNZLoanInput(input);
  const propertyValue = nonNegative(input.propertyValue);
  const purchasePrice = nonNegative(input.purchasePrice);
  const loanAmount = nonNegative(input.loanAmount);
  const grossAnnualIncome = nonNegative(input.grossAnnualIncome);
  const existingDebt = nonNegative(input.existingDebt);
  const grossRent = nonNegative(input.annualGrossRentalIncome);
  const expenses = nonNegative(input.annualOperatingExpenses);
  const interestRate = normaliseRate(input.interestRate);
  const loanTermYears = nonNegative(input.loanTermYears);
  const valueBasis = propertyValue > 0 ? propertyValue : purchasePrice;
  const totalDebt = loanAmount + existingDebt;
  const lvr = valueBasis > 0 ? safeDivide(loanAmount, valueBasis) * 100 : 0;
  const dti = grossAnnualIncome > 0
    ? safeDivide(totalDebt, grossAnnualIncome)
    : totalDebt > 0 ? Number.POSITIVE_INFINITY : 0;
  const monthlyDebtService = calculateMonthlyRepayment(
    loanAmount, interestRate, loanTermYears, input.loanType,
  );
  const annualDebtService = monthlyDebtService * 12;
  const netOperatingIncome = grossRent - expenses;
  const dscr = annualDebtService > 0
    ? safeDivide(netOperatingIncome, annualDebtService)
    : netOperatingIncome > 0 ? Number.POSITIVE_INFINITY : 0;
  const annualCashFlow = netOperatingIncome - annualDebtService;
  const grossYield = valueBasis > 0 ? safeDivide(grossRent, valueBasis) * 100 : 0;
  const netYield = valueBasis > 0 ? safeDivide(netOperatingIncome, valueBasis) * 100 : 0;

  return {
    inputValid: validation.isValid,
    inputErrors: validation.errors,
    inputWarnings: validation.warnings,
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
    annualOperatingExpenses: expenses,
    netOperatingIncome,
    dscr,
    annualCashFlow,
    monthlyCashFlow: annualCashFlow / 12,
    grossYield,
    netYield,
    interestRate,
    loanType: input.loanType,
    borrowerType: input.borrowerType,
  };
}

export const NZ_STRESS_RATES = NZ_UNDERWRITING.stressRates;

export function runNZMortgageStressTest(
  input: NZLoanInput,
  stressRates: readonly number[] = NZ_STRESS_RATES,
): NZMortgageStressResult {
  const rates = [...new Set(stressRates
    .map(normaliseRate)
    .filter((rate) => Number.isFinite(rate) && rate >= 0))]
    .sort((a, b) => a - b);
  const noi = nonNegative(input.annualGrossRentalIncome) - nonNegative(input.annualOperatingExpenses);
  const rows: NZStressRow[] = rates.map((rate) => {
    const monthlyPayment = calculateMonthlyRepayment(
      input.loanAmount, rate, input.loanTermYears, input.loanType,
    );
    const annualDebtService = monthlyPayment * 12;
    const annualCashFlow = noi - annualDebtService;
    const dscr = annualDebtService > 0
      ? safeDivide(noi, annualDebtService)
      : noi > 0 ? Number.POSITIVE_INFINITY : 0;
    const stressStatus: NZStressRow["stressStatus"] =
      dscr < NZ_UNDERWRITING.dscr.minimum || annualCashFlow < 0
        ? "critical"
        : dscr < NZ_UNDERWRITING.dscr.preferred
          ? "warning"
          : "pass";
    return {
      interestRate: rate * 100,
      monthlyPayment,
      annualDebtService,
      annualCashFlow,
      monthlyCashFlow: annualCashFlow / 12,
      dscr,
      stressStatus,
    };
  });
  const worst = rows[rows.length - 1];
  return {
    rows,
    baseRate: normaliseRate(input.interestRate) * 100,
    worstCaseRate: worst?.interestRate ?? normaliseRate(input.interestRate) * 100,
    lowestAnnualCashFlow: rows.length ? Math.min(...rows.map((row) => row.annualCashFlow)) : 0,
    lowestDSCR: rows.length ? Math.min(...rows.map((row) => row.dscr)) : 0,
    passed: rows.length > 0 && rows.every((row) => row.stressStatus === "pass"),
  };
}

function addFinding(
  findings: NZPropertyRiskFinding[],
  id: string,
  title: string,
  severity: NZRiskSeverity,
  description: string,
  recommendedAction: string,
): void {
  findings.push({ id, title, severity, description, recommendedAction });
}

export function assessNZPropertyRisks(input: NZPropertyRiskInput): NZPropertyRiskResult {
  const findings: NZPropertyRiskFinding[] = [];
  const evidenceChecks: Array<{ id: string; complete: boolean; title: string }> = [
    { id: "lim", complete: input.hasCurrentLIM === true, title: "Current LIM" },
    { id: "title", complete: input.hasCurrentRecordOfTitle === true, title: "Current record of title" },
    { id: "plan", complete: input.hasDepositedPlan === true, title: "Deposited plan" },
    { id: "flood", complete: input.floodMappingReviewed === true, title: "Flood mapping" },
    { id: "liquefaction", complete: input.liquefactionAssessmentReviewed === true, title: "Liquefaction assessment" },
    { id: "consents", complete: input.consentHistoryReviewed === true, title: "Consent history" },
    { id: "ccc", complete: input.cccDocumentationReviewed === true, title: "CCC documentation" },
    { id: "seismic", complete: input.seismicAssessmentAvailable === true, title: "Seismic assessment" },
    { id: "insurance", complete: input.insuranceConfirmed === true, title: "Insurance confirmation" },
    { id: "drainage", complete: input.drainageInformationReviewed === true, title: "Drainage information" },
    { id: "healthy-homes", complete: input.healthyHomesAssessmentAvailable === true, title: "Healthy Homes evidence" },
    { id: "flat-plan", complete: input.tenure !== "cross-lease" || input.hasMatchingFlatPlan === true, title: "Cross-lease flat plan" },
  ];

  for (const check of evidenceChecks) {
    if (!check.complete) {
      addFinding(
        findings,
        `evidence-${check.id}`,
        `${check.title} not verified`,
        "info",
        `No completed evidence check has been recorded for ${check.title.toLowerCase()}. This is an information gap, not proof of a defect.`,
        `Obtain and review the relevant ${check.title.toLowerCase()} evidence before relying on the assessment.`,
      );
    }
  }

  const hazardChecks: Array<{
    id: string;
    title: string;
    flagged: boolean;
    severity: NZRiskSeverity;
    description: string;
    action: string;
  }> = [
    { id: "flood", title: "Flood hazard identified", flagged: input.floodOverlayConfirmed === true, severity: "high", description: "The supplied information marks a flood hazard for further review.", action: "Review the current council LIM, flood modelling, floor levels, insurance terms and relevant technical advice." },
    { id: "liquefaction", title: "Liquefaction hazard identified", flagged: input.liquefactionOverlayConfirmed === true, severity: "high", description: "The supplied information marks potential liquefaction exposure.", action: "Review council and geotechnical information and obtain suitable engineering advice." },
    { id: "coastal", title: "Coastal hazard identified", flagged: input.coastalHazardConfirmed === true, severity: "high", description: "The supplied information marks potential coastal inundation exposure.", action: "Review council coastal mapping, planning information and current insurance terms." },
    { id: "slope", title: "Slope hazard identified", flagged: input.slopeHazardConfirmed === true, severity: "high", description: "The supplied information marks a potential slope instability issue.", action: "Review council records and obtain geotechnical advice where appropriate." },
  ];

  for (const hazard of hazardChecks) {
    if (hazard.flagged) {
      addFinding(findings, hazard.id, hazard.title, hazard.severity, hazard.description, hazard.action);
    }
  }

  if (input.unconsentedWorksIdentified === true) {
    addFinding(findings, "unconsented-works", "Potential unconsented building work", "critical",
      "The supplied information indicates possible building work without the required consent or approval records.",
      "Obtain the complete council property file and have a qualified NZ building professional and solicitor assess the issue.");
  }
  if (input.missingCodeComplianceCertificate === true) {
    addFinding(findings, "ccc-gap", "Missing or unverified CCC", "high",
      "The supplied information indicates that a relevant Code Compliance Certificate may be missing or unresolved.",
      "Check the building consent authority records and obtain legal advice about the implications before proceeding.");
  }
  if (input.insuranceConcerns === true) {
    addFinding(findings, "insurance-concern", "Insurance concern identified", "high",
      "Insurance availability, terms, exclusions or excesses require further investigation.",
      "Obtain written insurance terms for the property and review exclusions, excesses and special conditions.");
  }
  if (input.missingDrainageInformation === true) {
    addFinding(findings, "drainage-gap", "Drainage information incomplete", "info",
      "Drainage and service information has not been marked as reviewed.",
      "Review available council drainage and service records and arrange specialist checks if needed.");
  }
  if (input.healthyHomesAssessmentAvailable === true && input.healthyHomesCompliant === false) {
    addFinding(findings, "healthy-homes-noncompliance", "Healthy Homes issue recorded", "high",
      "The supplied assessment records a Healthy Homes compliance concern.",
      "Review the assessment and supporting evidence and obtain appropriate property-management or legal advice.");
  }

  if (typeof input.seismicNbsPercent === "number" && Number.isFinite(input.seismicNbsPercent)) {
    const nbs = clamp(input.seismicNbsPercent, 0, 200);
    if (nbs < 34) {
      addFinding(findings, "seismic-under-34", "Seismic rating below 34% NBS", "critical",
        `The supplied engineering input records ${nbs}% of new building standard.`,
        "Obtain and review the full engineering report, council records, insurance terms and specialist legal advice.");
    } else if (nbs < 67) {
      addFinding(findings, "seismic-under-67", "Seismic rating below 67% NBS", "high",
        `The supplied engineering input records ${nbs}% of new building standard.`,
        "Review the full engineering report and confirm relevant legal, insurance and building implications.");
    }
  }

  if (input.tenure === "cross-lease" && input.hasMatchingFlatPlan === false) {
    addFinding(findings, "flat-plan-mismatch", "Cross-lease flat plan requires review", "high",
      "The flat plan has not been confirmed as matching the property improvements.",
      "Have a NZ property solicitor and survey professional review the registered flat plan and any alterations.");
  } else if (input.tenure === "leasehold" || input.tenure === "unit-title") {
    addFinding(findings, "special-title", `${input.tenure} title review required`, "moderate",
      `${input.tenure} ownership has additional legal and documentation considerations.`,
      "Have a NZ property solicitor review the title, lease or body-corporate documents and associated obligations.");
  }

  const weights: Record<NZRiskSeverity, number> = {
    critical: 30, high: 18, moderate: 9, low: 4, info: 0,
  };
  const riskScore = clamp(Math.round(findings.reduce((total, finding) => total + weights[finding.severity], 0)), 0, 100);
  const criticalCount = findings.filter((finding) => finding.severity === "critical").length;
  const highCount = findings.filter((finding) => finding.severity === "high").length;
  const riskBand: NZRiskBand = criticalCount > 0 || riskScore >= NZ_UNDERWRITING.risk.criticalScore
    ? "critical"
    : highCount > 0 || riskScore >= NZ_UNDERWRITING.risk.highScore
      ? "high"
      : riskScore >= NZ_UNDERWRITING.risk.moderateScore
        ? "moderate"
        : "low";
  const evidenceGapCount = evidenceChecks.filter((check) => !check.complete).length;
  const evidenceCompletenessPct = Math.round(((evidenceChecks.length - evidenceGapCount) / evidenceChecks.length) * 100);
  const evidenceStatus: NZPropertyRiskResult["evidenceStatus"] = evidenceGapCount === 0
    ? "complete"
    : evidenceCompletenessPct >= 60 ? "partial" : "insufficient";

  return {
    riskBand,
    riskScore,
    criticalCount,
    highCount,
    evidenceCompletenessPct,
    evidenceGapCount,
    evidenceStatus,
    findings,
  };
}
