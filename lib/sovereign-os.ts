/**
 * SOVEREIGN OS
 * Unified property intelligence platform
 *
 * File: lib/sovereign-os.ts
 * Dependencies: none
 *
 * This file defines the shared platform structure.
 * It does not claim external data or AI services are connected.
 */

export type SovereignPillarId =
  | "invest"
  | "operate"
  | "automate";

export interface SovereignPillar {
  id: SovereignPillarId;
  name: string;
  tagline: string;
  description: string;
  purpose: string;
  capabilities: readonly string[];
  nextStep: string;
}

export type SovereignEngineStatus =
  | "foundation"
  | "planned"
  | "data-required";

export interface SovereignEngine {
  id: string;
  name: string;
  pillar: SovereignPillarId;
  purpose: string;
  status: SovereignEngineStatus;
  statusLabel: string;
}

export interface SovereignWorkflowTask {
  id: string;
  title: string;
  pillar: SovereignPillarId;
  requiresHumanApproval: boolean;
  approvalRecorded: boolean;
  completed: boolean;
  createdAt: number;
}

export const SOVEREIGN_OS_VERSION = "1.0.0";

export const SOVEREIGN_PILLARS: readonly SovereignPillar[] = [
  {
    id: "invest",
    name: "Invest",
    tagline: "Find and evaluate opportunities.",
    description:
      "Discover potential acquisitions, evaluate their financial performance, compare opportunities and identify risks before committing capital.",
    purpose:
      "Turn property opportunities into evidence-backed investment decisions.",
    capabilities: [
      "Opportunity discovery and deal screening",
      "Rental yield and cash-flow analysis",
      "Mortgage and interest-rate stress testing",
      "Multi-property and portfolio comparison",
      "Risk-adjusted acquisition analysis",
      "Market and comparable-sales research",
    ],
    nextStep:
      "Connect verified property and market information to the quantitative underwriting engine.",
  },
  {
    id: "operate",
    name: "Operate",
    tagline: "Underwrite, develop and manage.",
    description:
      "Coordinate property due diligence, development feasibility, project budgets, funding scenarios and asset management.",
    purpose:
      "Manage the complete property lifecycle using consistent financial and evidence records.",
    capabilities: [
      "Institutional property underwriting",
      "LIM, title and council-document tracking",
      "Development feasibility and residual land value",
      "Construction and contingency modelling",
      "Capital planning and lender preparation",
      "Property and project performance tracking",
    ],
    nextStep:
      "Connect underwriting, development and capital modules through shared property records.",
  },
  {
    id: "automate",
    name: "Automate",
    tagline: "Research, verify and coordinate.",
    description:
      "Coordinate specialist intelligence engines, prepare research tasks, identify missing evidence and route consequential decisions to a human.",
    purpose:
      "Reduce repetitive work while preserving a clear approval trail and human control.",
    capabilities: [
      "Research and document-intake workflows",
      "Evidence completeness checks",
      "Adversarial review of investment assumptions",
      "Cross-engine findings and contradictions",
      "Task assignment and workflow coordination",
      "Human approval before consequential actions",
    ],
    nextStep:
      "Build controlled agent workflows with evidence requirements, audit records and approval gates.",
  },
] as const;

export const SOVEREIGN_ENGINES: readonly SovereignEngine[] = [
  {
    id: "quant",
    name: "Quant Brain",
    pillar: "invest",
    purpose:
      "Financial calculations, lending scenarios, investment modelling and sensitivity analysis.",
    status: "foundation",
    statusLabel: "Calculation foundation",
  },
  {
    id: "property",
    name: "Property Brain",
    pillar: "operate",
    purpose:
      "Property evidence, LIM records, titles, hazards, consents and building-document review.",
    status: "foundation",
    statusLabel: "Diligence foundation",
  },
  {
    id: "development",
    name: "Development Brain",
    pillar: "operate",
    purpose:
      "Development feasibility, construction budgets, residual land value and project scenarios.",
    status: "planned",
    statusLabel: "Next engine",
  },
  {
    id: "market",
    name: "Market Brain",
    pillar: "invest",
    purpose:
      "Comparable sales, rental evidence, supply, demand and market analysis.",
    status: "data-required",
    statusLabel: "Verified data required",
  },
  {
    id: "adversarial",
    name: "Adversarial Brain",
    pillar: "automate",
    purpose:
      "Challenge assumptions, identify deal-breaking risks and test alternative outcomes.",
    status: "planned",
    statusLabel: "Next engine",
  },
  {
    id: "capital",
    name: "Capital Brain",
    pillar: "operate",
    purpose:
      "Funding scenarios, lender requirements, capital structures and financing materials.",
    status: "planned",
    statusLabel: "Planned engine",
  },
  {
    id: "executive",
    name: "Executive Brain",
    pillar: "automate",
    purpose:
      "Coordinate specialist engines, combine evidence and prepare decision reports.",
    status: "planned",
    statusLabel: "Planned orchestrator",
  },
] as const;

export function getSovereignPillar(
  pillarId: SovereignPillarId,
): SovereignPillar | undefined {
  return SOVEREIGN_PILLARS.find(
    (pillar) => pillar.id === pillarId,
  );
}

export function getSovereignEnginesByPillar(
  pillarId: SovereignPillarId,
): SovereignEngine[] {
  return SOVEREIGN_ENGINES.filter(
    (engine) => engine.pillar === pillarId,
  );
}

export function getWorkflowSummary(
  tasks: readonly SovereignWorkflowTask[],
): {
  total: number;
  completed: number;
  awaitingApproval: number;
  ready: number;
} {
  return {
    total: tasks.length,
    completed: tasks.filter((task) => task.completed).length,
    awaitingApproval: tasks.filter(
      (task) =>
        !task.completed &&
        task.requiresHumanApproval &&
        !task.approvalRecorded,
    ).length,
    ready: tasks.filter(
      (task) =>
        !task.completed &&
        (!task.requiresHumanApproval || task.approvalRecorded),
    ).length,
  };
}

export function canCompleteWorkflowTask(
  task: SovereignWorkflowTask,
): boolean {
  if (task.completed) return false;

  if (
    task.requiresHumanApproval &&
    !task.approvalRecorded
  ) {
    return false;
  }

  return true;
}
