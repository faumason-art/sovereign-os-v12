
export type WorkspaceDivision = "invest" | "operate" | "automate";

export type AgentStatus =
  | "idle"
  | "ready"
  | "running"
  | "needs-review"
  | "blocked"
  | "complete";

export interface EvidenceRecord {
  id: string;
  title: string;
  category: string;
  state: EvidenceState;
  source: string;
  notes: string;
  updatedAt: string;
  required: boolean;
}

export interface DealInputs {
  purchasePrice: number;
  weeklyRent: number;
  annualOtherIncome: number;
  annualOperatingExpenses: number;
  annualInsurance: number;
  annualRates: number;
  annualMaintenance: number;
  vacancyRate: number;
  managementRate: number;
  depositPercent: number;
  interestRate: number;
  loanTermYears: number;
  targetYield: number;
  annualIncome: number;
  existingDebt: number;
  evidence: EvidenceRecord[];
}

export interface DealMetrics {
  annualGrossRent: number;
  effectiveGrossIncome: number;
  annualOperatingCosts: number;
  netOperatingIncome: number;
  grossYield: number;
  netYield: number;
  loanAmount: number;
  equityRequired: number;
  annualDebtService: number;
  monthlyDebtService: number;
  cashFlowBeforeTax: number;
  cashFlowMonthly: number;
  debtServiceCoverageRatio: number | null;
  loanToValueRatio: number;
  debtToIncomeRatio: number | null;
  targetYieldValue: number;
  yieldGap: number;
  breakEvenOccupancy: number | null;
}

export interface Finding {
  id: string;
  title: string;
  detail: string;
  severity: RiskLevel;
  category:
    | "financial"
    | "evidence"
    | "market"
    | "compliance"
    | "development"
    | "operational";
  action: string;
}

export interface StressScenario {
  interestRate: number;
  annualDebtService: number;
  annualCashFlow: number;
  monthlyCashFlow: number;
  dscr: number | null;
  status: "positive" | "tight" | "negative";
}

export interface DealReview {
  metrics: DealMetrics;
  findings: Finding[];
  stressScenarios: StressScenario[];
  evidenceCoverage: number;
  verifiedEvidence: number;
  totalEvidence: number;
  riskScore: number;
  riskLabel: RiskLevel;
  decisionStatus: "review" | "caution" | "insufficient-evidence";
  executiveSummary: string;
}

export interface DevelopmentInputs {
  landCost: number;
  constructionCost: number;
  professionalFees: number;
  councilContributions: number;
  infrastructureCost: number;
  contingencyPercent: number;
  financeAndHoldingCost: number;
  expectedEndValue: number;
  sellingCostPercent: number;
  projectDurationMonths: number;
}

export interface DevelopmentMetrics {
  baseDevelopmentCost: number;
  contingencyAmount: number;
  totalDevelopmentCost: number;
  sellingCosts: number;
  totalProjectCost: number;
  residualSurplus: number;
  profitMarginOnCost: number | null;
  profitMarginOnRevenue: number | null;
  breakEvenEndValue: number;
  monthlyHoldingCost: number;
  contingencyPercent: number;
}

export interface DevelopmentReview {
  metrics: DevelopmentMetrics;
  findings: Finding[];
  status: "review" | "caution" | "insufficient-inputs";
  summary: string;
}

export interface AgentDefinition {
  id: string;
  name: string;
  role: string;
  description: string;
  outputs: string[];
  requiresEvidence: boolean;
  approvalRequired: boolean;
}

export interface WorkflowTask {
  id: string;
  title: string;
  description: string;
  agentId: string;
  status: AgentStatus;
  approvalRequired: boolean;
  approved: boolean;
  createdAt: string;
  completedAt?: string;
  output?: string;
}

export interface ExecutiveBrief {
  title: string;
  generatedAt: string;
  overallStatus: string;
  keyMetrics: Array<{ label: string; value: string }>;
  strengths: string[];
  concerns: string[];
  missingEvidence: string[];
  nextActions: string[];
  disclaimer: string;
}

export const SOVEREIGN_AGENTS: AgentDefinition[] = [
  {
    id: "quant",
    name: "Quant Brain",
    role: "Financial intelligence",
    description:
      "Calculates yields, debt service, cash flow, leverage, coverage and scenario sensitivities.",
    outputs: [
      "Investment calculations",
      "Debt and cash-flow analysis",
      "Interest-rate stress testing",
    ],
    requiresEvidence: false,
    approvalRequired: false,
  },
  {
    id: "property",
    name: "Property Brain",
    role: "Property due diligence",
    description:
      "Organises title, LIM, consent, CCC, insurance and property evidence.",
    outputs: [
      "Due-diligence checklist",
      "Evidence gaps",
      "Property risk register",
    ],
    requiresEvidence: true,
    approvalRequired: false,
  },
  {
    id: "development",
    name: "Development Brain",
    role: "Development feasibility",
    description:
      "Models development costs, contingency, finance, end value and residual surplus.",
    outputs: [
      "Development feasibility",
      "Cost sensitivity",
      "Break-even analysis",
    ],
    requiresEvidence: false,
    approvalRequired: false,
  },
  {
    id: "market",
    name: "Market Brain",
    role: "Market research",
    description:
      "Structures comparable sales, rental evidence, market assumptions and research gaps.",
    outputs: [
      "Comparable evidence register",
      "Rental assumptions",
      "Market research checklist",
    ],
    requiresEvidence: true,
    approvalRequired: false,
  },
  {
    id: "adversarial",
    name: "Adversarial Brain",
    role: "Independent challenge",
    description:
      "Looks for weak assumptions, missing evidence, downside exposure and deal-breakers.",
    outputs: [
      "Red-flag report",
      "Assumption challenge",
      "Downside scenarios",
    ],
    requiresEvidence: false,
    approvalRequired: false,
  },
  {
    id: "capital",
    name: "Capital Brain",
    role: "Funding analysis",
    description:
      "Structures funding assumptions and prepares lender discussion material without claiming approval.",
    outputs: [
      "Funding scenario",
      "Equity requirement",
      "Lender preparation checklist",
    ],
    requiresEvidence: true,
    approvalRequired: false,
  },
  {
    id: "executive",
    name: "Executive Brain",
    role: "Decision coordination",
    description:
      "Combines specialist outputs into an evidence-led executive decision brief.",
    outputs: [
      "Executive brief",
      "Prioritised actions",
      "Decision register",
    ],
    requiresEvidence: true,
    approvalRequired: true,
  },
];

export const DEFAULT_EVIDENCE: EvidenceRecord[] = [
  {
    id: "title",
    title: "Record of title",
    category: "Legal",
    state: "missing",
    source: "",
    notes: "Obtain and review the current title and interests.",
    updatedAt: "",
    required: true,
  },
  {
    id: "lim",
    title: "LIM report",
    category: "Council",
    state: "missing",
    source: "",
    notes: "Check council records, notices and property information.",
    updatedAt: "",
    required: true,
  },
  {
    id: "consents",
    title: "Building consents",
    category: "Council",
    state: "missing",
    source: "",
    notes: "Confirm relevant consent history.",
    updatedAt: "",
    required: true,
  },
  {
    id: "ccc",
    title: "Code Compliance Certificate",
    category: "Council",
    state: "missing",
    source: "",
    notes: "Check whether relevant completed building work has CCC documentation.",
    updatedAt: "",
    required: true,
  },
  {
    id: "insurance",
    title: "Insurance confirmation",
    category: "Insurance",
    state: "missing",
    source: "",
    notes: "Confirm insurability, terms, exclusions and premiums.",
    updatedAt: "",
    required: true,
  },
  {
    id: "rental",
    title: "Rental evidence",
    category: "Market",
    state: "assumed",
    source: "",
    notes: "Replace assumptions with reliable comparable rental evidence.",
    updatedAt: "",
    required: true,
  },
  {
    id: "sales",
    title: "Comparable sales",
    category: "Market",
    state: "missing",
    source: "",
    notes: "Record comparable sales and explain adjustments.",
    updatedAt: "",
    required: true,
  },
  {
    id: "building",
    title: "Building inspection",
    category: "Technical",
    state: "missing",
    source: "",
    notes: "Arrange an appropriate independent inspection.",
    updatedAt: "",
    required: true,
  },
  {
    id: "hazards",
    title: "Natural hazard review",
    category: "Risk",
    state: "missing",
    source: "",
    notes: "Verify relevant flood, earthquake, slope and other hazard information.",
    updatedAt: "",
    required: true,
  },
];

export const DEFAULT_DEAL_INPUTS: DealInputs = {
  purchasePrice: 750000,
  weeklyRent: 650,
  annualOtherIncome: 0,
  annualOperatingExpenses: 2500,
  annualInsurance: 2200,
  annualRates: 3200,
  annualMaintenance: 2500,
  vacancyRate: 3,
  managementRate: 8,
  depositPercent: 30,
  interestRate: 6.5,
  loanTermYears: 30,
  targetYield: 5,
  annualIncome: 120000,
  existingDebt: 0,
  evidence: DEFAULT_EVIDENCE,
};

export const DEFAULT_DEVELOPMENT_INPUTS: DevelopmentInputs = {
  landCost: 600000,
  constructionCost: 900000,
  professionalFees: 90000,
  councilContributions: 25000,
  infrastructureCost: 30000,
  contingencyPercent: 10,
  financeAndHoldingCost: 85000,
  expectedEndValue: 1900000,
  sellingCostPercent: 2.5,
  projectDurationMonths: 18,
};

function safeNumber(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback;
}

function nonNegative(value: number): number {
  return Math.max(0, safeNumber(value));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function formatNZD(value: number): string {
  if (!Number.isFinite(value)) return "—";

  return new Intl.NumberFormat("en-NZ", {
    style: "currency",
    currency: "NZD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number | null, digits = 1): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return `${value.toFixed(digits)}%`;
}

export function formatRatio(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return `${value.toFixed(2)}x`;
}

/**
 * Standard principal-and-interest repayment calculation.
 * Returns annual debt service in NZD.
 */
export function calculateAnnualDebtService(
  principal: number,
  annualInterestRate: number,
  termYears: number,
): number {
  const loan = nonNegative(principal);
  const years = Math.max(1, Math.round(nonNegative(termYears)));
  const monthlyRate = nonNegative(annualInterestRate) / 100 / 12;
  const periods = years * 12;

  if (loan === 0) return 0;
  if (monthlyRate === 0) return (loan / periods) * 12;

  const monthlyPayment =
    (loan * monthlyRate) /
    (1 - Math.pow(1 + monthlyRate, -periods));

  return monthlyPayment * 12;
}

function calculateInterestOnlyDebtService(
  principal: number,
  annualInterestRate: number,
): number {
  return nonNegative(principal) * nonNegative(annualInterestRate) / 100;
}

function calculateMetrics(inputs: DealInputs): DealMetrics {
  const price = nonNegative(inputs.purchasePrice);
  const weeklyRent = nonNegative(inputs.weeklyRent);
  const vacancy = clamp(inputs.vacancyRate, 0, 100);
  const management = clamp(inputs.managementRate, 0, 100);
  const deposit = clamp(inputs.depositPercent, 0, 100);

  const annualGrossRent = weeklyRent * 52;
  const effectiveRent = annualGrossRent * (1 - vacancy / 100);
  const otherIncome = nonNegative(inputs.annualOtherIncome);
  const effectiveGrossIncome = effectiveRent + otherIncome;

  const managementCost = effectiveGrossIncome * (management / 100);
  const annualOperatingCosts =
    nonNegative(inputs.annualOperatingExpenses) +
    nonNegative(inputs.annualInsurance) +
    nonNegative(inputs.annualRates) +
    nonNegative(inputs.annualMaintenance) +
    managementCost;

  const netOperatingIncome =
    effectiveGrossIncome - annualOperatingCosts;

  const grossYield =
    price > 0 ? (annualGrossRent / price) * 100 : 0;

  const netYield =
    price > 0 ? (netOperatingIncome / price) * 100 : 0;

  const loanAmount = price * (1 - deposit / 100);
  const equityRequired = price - loanAmount;

  const annualDebtService = calculateAnnualDebtService(
    loanAmount,
    inputs.interestRate,
    inputs.loanTermYears,
  );

  const cashFlowBeforeTax = netOperatingIncome - annualDebtService;

  const debtServiceCoverageRatio =
    annualDebtService > 0
      ? netOperatingIncome / annualDebtService
      : null;

  const loanToValueRatio =
    price > 0 ? (loanAmount / price) * 100 : 0;

  const householdIncome = nonNegative(inputs.annualIncome);
  const existingDebt = nonNegative(inputs.existingDebt);

  const debtToIncomeRatio =
    householdIncome > 0
      ? (existingDebt + loanAmount) / householdIncome
      : null;

  const targetYield = Math.max(0.01, inputs.targetYield);
  const targetYieldValue =
    targetYield > 0
      ? (netOperatingIncome / (targetYield / 100))
      : 0;

  const breakEvenOccupancy =
    annualGrossRent > 0
      ? ((annualOperatingCosts + annualDebtService - otherIncome) /
          annualGrossRent) *
        100
      : null;

  return {
    annualGrossRent,
    effectiveGrossIncome,
    annualOperatingCosts,
    netOperatingIncome,
    grossYield,
    netYield,
    loanAmount,
    equityRequired,
    annualDebtService,
    monthlyDebtService: annualDebtService / 12,
    cashFlowBeforeTax,
    cashFlowMonthly: cashFlowBeforeTax / 12,
    debtServiceCoverageRatio,
    loanToValueRatio,
    debtToIncomeRatio,
    targetYieldValue,
    yieldGap: targetYieldValue - price,
    breakEvenOccupancy:
      breakEvenOccupancy === null
        ? null
        : Math.max(0, breakEvenOccupancy),
  };
}

function finding(
  id: string,
  title: string,
  detail: string,
  severity: RiskLevel,
  category: Finding["category"],
  action: string,
): Finding {
  return { id, title, detail, severity, category, action };
}

function buildStressScenarios(
  inputs: DealInputs,
  metrics: DealMetrics,
): StressScenario[] {
  const scenarios: StressScenario[] = [];
  const startingRate = Math.max(0, inputs.interestRate);

  for (let offset = -2; offset <= 6; offset += 1) {
    const rate = Math.max(0, startingRate + offset * 0.5);

    const annualDebtService = calculateAnnualDebtService(
      metrics.loanAmount,
      rate,
      inputs.loanTermYears,
    );

    const annualCashFlow =
      metrics.netOperatingIncome - annualDebtService;

    const dscr =
      annualDebtService > 0
        ? metrics.netOperatingIncome / annualDebtService
        : null;

    scenarios.push({
      interestRate: rate,
      annualDebtService,
      annualCashFlow,
      monthlyCashFlow: annualCashFlow / 12,
      dscr,
      status:
        annualCashFlow < 0
          ? "negative"
          : annualCashFlow < 3000
            ? "tight"
            : "positive",
    });
  }

  return scenarios;
}

function evidenceFindings(evidence: EvidenceRecord[]): Finding[] {
  const findings: Finding[] = [];

  for (const item of evidence) {
    if (!item.required) continue;

    if (item.state === "missing") {
      findings.push(
        finding(
          `evidence-${item.id}`,
          `Missing: ${item.title}`,
          `No verified evidence has been recorded for ${item.title.toLowerCase()}.`,
          "high",
          "evidence",
          `Obtain and review ${item.title.toLowerCase()} before relying on this assessment.`,
        ),
      );
    }

    if (item.state === "assumed") {
      findings.push(
        finding(
          `assumption-${item.id}`,
          `Assumption: ${item.title}`,
          `${item.title} is currently treated as an assumption, not a verified fact.`,
          "medium",
          "evidence",
          `Replace the assumption with a reliable source and record the source.`,
        ),
      );
    }

    if (item.state === "flagged") {
      findings.push(
        finding(
          `flagged-${item.id}`,
          `Review required: ${item.title}`,
          `This evidence has been flagged and should not be treated as cleared.`,
          "critical",
          "evidence",
          `Resolve the flagged issue and record the outcome.`,
        ),
      );
    }

    if (item.state === "verified" && !item.source.trim()) {
      findings.push(
        finding(
          `source-${item.id}`,
          `Source missing: ${item.title}`,
          `The evidence is marked verified but has no recorded source.`,
          "medium",
          "evidence",
          `Record the document, provider or source supporting this verification.`,
        ),
      );
    }
  }

  return findings;
}

function scoreRisk(findings: Finding[]): number {
  const weights: Record<RiskLevel, number> = {
    low: 2,
    medium: 8,
    high: 16,
    critical: 25,
  };

  const raw = findings.reduce(
    (total, item) => total + weights[item.severity],
    0,
  );

  return Math.min(100, raw);
}

function riskLabel(score: number): RiskLevel {
  if (score >= 70) return "critical";
  if (score >= 45) return "high";
  if (score >= 20) return "medium";
  return "low";
}

export function reviewDeal(inputs: DealInputs): DealReview {
  const metrics = calculateMetrics(inputs);
  const findings: Finding[] = [];

  if (inputs.purchasePrice <= 0) {
    findings.push(
      finding(
        "price-missing",
        "Purchase price required",
        "A valid purchase price is needed before the deal can be assessed.",
        "critical",
        "financial",
        "Enter a purchase price supported by the transaction documents.",
      ),
    );
  }

  if (inputs.weeklyRent <= 0) {
    findings.push(
      finding(
        "rent-missing",
        "Rental income not established",
        "The model has no positive weekly rental assumption.",
        "high",
        "market",
        "Add a rental estimate and verify it against comparable evidence.",
      ),
    );
  }

  if (metrics.netOperatingIncome < 0) {
    findings.push(
      finding(
        "negative-noi",
        "Negative operating income",
        "Operating costs exceed effective income before debt servicing.",
        "critical",
        "financial",
        "Check rent, vacancy, operating expenses and property condition assumptions.",
      ),
    );
  }

  if (
    metrics.debtServiceCoverageRatio !== null &&
    metrics.debtServiceCoverageRatio < 1
  ) {
    findings.push(
      finding(
        "dscr-below-one",
        "Debt service shortfall",
        "The modelled net operating income does not cover scheduled principal and interest payments.",
        "critical",
        "financial",
        "Reassess price, debt, income and finance assumptions.",
      ),
    );
  } else if (
    metrics.debtServiceCoverageRatio !== null &&
    metrics.debtServiceCoverageRatio < 1.2
  ) {
    findings.push(
      finding(
        "dscr-tight",
        "Limited debt-service buffer",
        "The modelled coverage ratio is below 1.20x.",
        "high",
        "financial",
        "Test lower income, higher costs and higher interest rates.",
      ),
    );
  }

  if (metrics.cashFlowBeforeTax < 0) {
    findings.push(
      finding(
        "negative-cashflow",
        "Negative pre-tax cash flow",
        "The model indicates an annual cash-flow shortfall after scheduled debt service.",
        "high",
        "financial",
        "Review the acquisition price, leverage, rental assumptions and costs.",
      ),
    );
  }

  if (metrics.loanToValueRatio > 80) {
    findings.push(
      finding(
        "high-lvr",
        "High modelled leverage",
        "The modelled loan-to-value ratio exceeds 80%. Actual lender requirements may differ.",
        "high",
        "financial",
        "Confirm applicable lender criteria and current regulatory settings.",
      ),
    );
  }

  if (
    metrics.debtToIncomeRatio !== null &&
    metrics.debtToIncomeRatio > 6
  ) {
    findings.push(
      finding(
        "high-dti",
        "DTI screening flag",
        "The modelled debt-to-income ratio exceeds 6. This is a screening indicator, not a lender decision.",
        "high",
        "financial",
        "Check current RBNZ rules, exemptions and the lender's own assessment.",
      ),
    );
  }

  if (
    metrics.targetYieldValue > 0 &&
    inputs.purchasePrice > metrics.targetYieldValue
  ) {
    findings.push(
      finding(
        "above-target-price",
        "Price exceeds target-yield value",
        `At the entered target yield, the modelled value is ${formatNZD(metrics.targetYieldValue)}.`,
        "medium",
        "financial",
        "Review the target yield and the income and cost assumptions behind it.",
      ),
    );
  }

  const evidence = inputs.evidence ?? [];
  findings.push(...evidenceFindings(evidence));

  const verifiedEvidence = evidence.filter(
    (item) => item.required && item.state === "verified" && item.source.trim(),
  ).length;

  const totalEvidence = evidence.filter((item) => item.required).length;

  const evidenceCoverage =
    totalEvidence > 0
      ? (verifiedEvidence / totalEvidence) * 100
      : 0;

  if (totalEvidence === 0) {
    findings.push(
      finding(
        "no-evidence-register",
        "No due-diligence register",
        "There are no required evidence items in the assessment.",
        "high",
        "evidence",
        "Add the relevant due-diligence evidence before relying on the assessment.",
      ),
    );
  }

  const score = scoreRisk(findings);
  const label = riskLabel(score);
  const stressScenarios = buildStressScenarios(inputs, metrics);

  const decisionStatus =
    evidenceCoverage < 25
      ? "insufficient-evidence"
      : score >= 45
        ? "caution"
        : "review";

  const executiveSummary =
    decisionStatus === "insufficient-evidence"
      ? "Insufficient verified evidence. This assessment is preliminary and should not be used as a basis for a transaction decision."
      : decisionStatus === "caution"
        ? "Material financial, evidence or operational issues require investigation before a decision can be considered."
        : "The model has produced an initial assessment. Validate assumptions, evidence and external requirements before making a decision.";

  return {
    metrics,
    findings,
    stressScenarios,
    evidenceCoverage,
    verifiedEvidence,
    totalEvidence,
    riskScore: score,
    riskLabel: label,
    decisionStatus,
    executiveSummary,
  };
}

export function reviewDevelopment(
  inputs: DevelopmentInputs,
): DevelopmentReview {
  const land = nonNegative(inputs.landCost);
  const construction = nonNegative(inputs.constructionCost);
  const fees = nonNegative(inputs.professionalFees);
  const contributions = nonNegative(inputs.councilContributions);
  const infrastructure = nonNegative(inputs.infrastructureCost);
  const finance = nonNegative(inputs.financeAndHoldingCost);
  const endValue = nonNegative(inputs.expectedEndValue);
  const contingencyPercent = clamp(inputs.contingencyPercent, 0, 100);
  const sellingPercent = clamp(inputs.sellingCostPercent, 0, 100);

  const baseDevelopmentCost =
    land + construction + fees + contributions + infrastructure;

  const contingencyAmount =
    (construction + fees + infrastructure) *
    (contingencyPercent / 100);

  const totalDevelopmentCost =
    baseDevelopmentCost + contingencyAmount + finance;

  const sellingCosts = endValue * (sellingPercent / 100);
  const totalProjectCost = totalDevelopmentCost + sellingCosts;

  const residualSurplus = endValue - totalProjectCost;

  const profitMarginOnCost =
    totalDevelopmentCost > 0
      ? (residualSurplus / totalDevelopmentCost) * 100
      : null;

  const profitMarginOnRevenue =
    endValue > 0
      ? (residualSurplus / endValue) * 100
      : null;

  const breakEvenEndValue =
    sellingPercent < 100
      ? totalDevelopmentCost / (1 - sellingPercent / 100)
      : 0;

  const duration = Math.max(1, inputs.projectDurationMonths);

  const metrics: DevelopmentMetrics = {
    baseDevelopmentCost,
    contingencyAmount,
    totalDevelopmentCost,
    sellingCosts,
    totalProjectCost,
    residualSurplus,
    profitMarginOnCost,
    profitMarginOnRevenue,
    breakEvenEndValue,
    monthlyHoldingCost: finance / duration,
    contingencyPercent,
  };

  const findings: Finding[] = [];

  if (land <= 0 || construction <= 0 || endValue <= 0) {
    findings.push(
      finding(
        "development-incomplete",
        "Core feasibility inputs incomplete",
        "Land cost, construction cost and expected end value must all be entered as positive amounts.",
        "critical",
        "development",
        "Complete the core project inputs before relying on this feasibility.",
      ),
    );
  }

  if (residualSurplus < 0) {
    findings.push(
      finding(
        "development-negative",
        "Negative development surplus",
        "The modelled end value does not cover the estimated project cost and selling costs.",
        "critical",
        "development",
        "Review land price, scope, costs, end value and project structure.",
      ),
    );
  } else if (profitMarginOnCost !== null && profitMarginOnCost < 15) {
    findings.push(
      finding(
        "development-thin-margin",
        "Thin development margin",
        "The modelled profit margin on cost is below 15%.",
        "high",
        "development",
        "Test downside scenarios and confirm that all costs and risks are included.",
      ),
    );
  }

  if (contingencyPercent < 10) {
    findings.push(
      finding(
        "low-contingency",
        "Contingency may be insufficient",
        "The entered contingency is below 10%. Suitability depends on project scope and stage.",
        "medium",
        "development",
        "Obtain an appropriate cost plan and review contingency with qualified project advisers.",
      ),
    );
  }

  if (finance <= 0) {
    findings.push(
      finding(
        "finance-cost-missing",
        "Finance and holding costs not established",
        "No finance and holding allowance has been entered.",
        "high",
        "development",
        "Estimate interest, fees, rates, insurance and holding costs over the project duration.",
      ),
    );
  }

  const status =
    findings.some((item) => item.severity === "critical")
      ? "insufficient-inputs"
      : findings.length > 0
        ? "caution"
        : "review";

  const summary =
    status === "insufficient-inputs"
      ? "The feasibility is incomplete or currently shows a material shortfall."
      : status === "caution"
        ? "The feasibility contains assumptions or margin risks that require further validation."
        : "The feasibility has been calculated from the supplied inputs. Independent cost and value verification is still required.";

  return { metrics, findings, status, summary };
}

export function buildExecutiveBrief(
  deal: DealReview,
  development?: DevelopmentReview,
): ExecutiveBrief {
  const critical = deal.findings.filter(
    (item) => item.severity === "critical",
  );

  const high = deal.findings.filter(
    (item) => item.severity === "high",
  );

  const missingEvidence = deal.findings
    .filter((item) => item.category === "evidence")
    .map((item) => item.title);

  const strengths: string[] = [];

  if (deal.metrics.netOperatingIncome > 0) {
    strengths.push("The current assumptions produce positive net operating income.");
  }

  if (
    deal.metrics.debtServiceCoverageRatio !== null &&
    deal.metrics.debtServiceCoverageRatio >= 1.2
  ) {
    strengths.push("Modelled debt-service coverage is at least 1.20x.");
  }

  if (deal.evidenceCoverage >= 75) {
    strengths.push("At least 75% of required evidence items have a recorded verified source.");
  }

  const concerns = [
    ...critical.map((item) => item.title),
    ...high.map((item) => item.title),
  ];

  if (development) {
    concerns.push(
      ...development.findings.map((item) => item.title),
    );
  }

  const nextActions = [
    "Verify the purchase price and rental assumptions against source documents.",
    "Obtain and review title, LIM, consent, CCC and insurance evidence.",
    "Validate operating expenses, maintenance and vacancy assumptions.",
    "Review the interest-rate stress scenarios and funding requirements.",
    "Have relevant legal, accounting, lending and property professionals review material matters.",
  ];

  if (development) {
    nextActions.push(
      "Obtain a project cost plan and validate development contributions, construction and end value.",
    );
  }

  const overallStatus =
    deal.decisionStatus === "insufficient-evidence"
      ? "INSUFFICIENT VERIFIED EVIDENCE"
      : deal.decisionStatus === "caution" || critical.length > 0
