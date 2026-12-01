'use client';

import { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';

export type CapabilityModule = {
  id: string;
  title: string;
  badge?: 'NEW';
  summary: string;
  steps: string[];
  proTips: string[];
  tryLabel: string;
  tryHref: string;
  action?: 'tax-debt-architect';
};

// Tutorial anchors intentionally match their corresponding workspace sections.
export const CAPABILITY_MODULES: CapabilityModule[] = [
  {
    id: 'deal-intake', title: 'Build a reliable deal record', badge: 'NEW',
    summary: 'Start with traceable inputs for the property, income, costs and proposed financing.',
    steps: ['Enter the deal name, location and property type.', 'Use current source documents for price, rent, occupancy and expenses.', 'Set debt, interest and a market-yield assumption; keep the source and date with your working papers.'],
    proTips: ['Keep asking prices separate from executed transactions.', 'Check whether rent and outgoings are gross or net, and record lease incentives and expiries.'],
    tryLabel: 'Open deal intake', tryHref: '#deal-intake',
  },
  {
    id: 'underwriting', title: 'Read the underwriting snapshot', badge: 'NEW',
    summary: 'Understand the transparent NOI, yield, leverage and interest-only coverage calculations.',
    steps: ['Review effective rent after the occupancy assumption.', 'Compare NOI and net yield with the deal evidence.', 'Treat LVR and DSCR thresholds as prompts for investigation—not lender approval.'],
    proTips: ['The DSCR shown is a simplified interest-only calculation, not a full amortising debt schedule.', 'Model transaction costs, tax, capex, lease incentives and downside cases separately.'],
    tryLabel: 'Review underwriting', tryHref: '#underwriting',
  },
  {
    id: 'market-intelligence', title: 'Use NZ market intelligence responsibly', badge: 'NEW',
    summary: 'Apply local evidence and professional checks instead of treating an illustrative yield scenario as live market data.',
    steps: ['Set a yield assumption supported by relevant, dated comparable evidence.', 'Review the indicative capitalisation range as a sensitivity only.', 'Verify zoning, overlays, permitted use and consent history with the relevant council and advisers.'],
    proTips: ['The dashboard has no live listings, valuation database or council feed.', 'Record evidence source, date, location and property differences before relying on a comparable.'],
    tryLabel: 'Review market assumptions', tryHref: '#market-intelligence',
  },
  {
    id: 'closing-plan', title: 'Turn analysis into a close-readiness plan', badge: 'NEW',
    summary: 'Track key diligence workstreams and agree human-approved next steps before proceeding.',
    steps: ['Expand each checklist item to see a suggested follow-up.', 'Mark workstreams for tracking; a check mark does not certify completion.', 'Export the JSON brief and have your legal, finance, tax, valuation and technical teams review it.'],
    proTips: ['Adapt diligence to the asset, transaction, lender and contractual conditions.', 'This tool does not negotiate, contact counterparties, make offers or execute transactions.'],
    tryLabel: 'Open close-readiness plan', tryHref: '#closing-plan',
  },
  {
    id: 'tax-debt-architect', title: 'Tax & Debt Architect: maximise after-tax yield', badge: 'NEW',
    summary: 'In plain English, compare how an estimated chattels depreciation deduction may reduce taxable income and how a diversified mix of floating, fixed and mezzanine finance may shape cashflow. Outputs are scenarios—not guaranteed tax savings, financing offers or investment advice.',
    steps: [
      'Set the purchase-price and commercial fit-out / chattels sliders, select the marginal tax rate and choose an ownership entity. Review the non-cash depreciation shield, indicative tax saved and after-tax net yield; have a New Zealand chartered accountant verify asset allocation, tax rate and treatment.',
      'Set senior bank debt and use the floating OCR-linked, 2-year fixed swap and 5-year fixed swap mix sliders to compare tranche allocations. Add a mezzanine / wholesale investor debt-note amount and interest assumption if relevant.',
      'Review the blended cost of debt, monthly cashflow surplus and the simplified break-even interest-rate ceiling at which interest-only DSCR approaches 1.25x. Stress-test alternative assumptions and confirm lender terms, amortisation and hedging costs.',
      'Select “Generate NZ Tax & Structuring Brief” to create a preliminary adviser checklist covering Compulsory Zero-Rating (CZR) on land transactions, interest deductibility, investor RWT / AIL and SPV governance. Take it to an NZ tax lawyer and chartered accountant for review.',
    ],
    proTips: [
      'Keep a defensible chattels valuation and asset schedule; a percentage of purchase price is only a starting assumption, not a tax depreciation determination.',
      'CZR eligibility depends on the transaction parties and intended use: confirm GST registration, taxable activity, purchaser representations and agreement/settlement evidence with an NZ GST specialist.',
      'Check current interest limitation/deductibility rules, tracing and evidence, and whether RWT or approved issuer levy (AIL) applies to each investor or debt instrument.',
      'Document SPV authority, investor rights, conflicts, approvals, records and director / trustee / partner duties. Each entity type can have distinct tax consequences.',
      'All calculators are illustrative models requiring NZ chartered accountant verification. The AI output is preliminary structuring guidance, not formal tax or legal advice.',
    ],
    tryLabel: 'Try Tax & Debt Architect Live', tryHref: '#tax-debt-architect', action: 'tax-debt-architect',
  },
];

export default function TutorialGuide({ onLaunchTaxDebt }: { onLaunchTaxDebt?: () => void }) {
  const [openId, setOpenId] = useState<string | null>(CAPABILITY_MODULES[0]?.id ?? null);
  return <section id="masterclass" className="scroll-mt-6 rounded-2xl border border-emerald-400/20 bg-slate-900/70 p-5 sm:p-6">
    <div className="mb-5 flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300"><BookOpen size={19} /></div><div><div className="flex items-center gap-2 text-[10px] uppercase tracking-[.18em] text-emerald-300"><Sparkles size={13} /> Masterclass · synced workspaces</div><h2 className="mt-1 text-xl font-semibold text-white">A practical guide to the NZ deal workflow</h2><p className="mt-1 max-w-3xl text-sm leading-6 text-slate-400">Follow each section in order. Tutorials correspond to the live workspace controls; all outputs still require independent source checks and professional review.</p></div></div>
    <div className="space-y-2">{CAPABILITY_MODULES.map((module, index) => {
      const open = openId === module.id;
      return <article key={module.id} className="overflow-hidden rounded-xl border border-white/10 bg-slate-950/50">
        <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : module.id)} className="flex w-full items-center gap-3 p-4 text-left hover:bg-white/[.025]"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-emerald-400/25 text-xs text-emerald-300">{index + 1}</span><span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2 font-medium text-white">{module.title}{module.badge && <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[9px] uppercase tracking-wider text-emerald-300">{module.badge}</span>}</span><span className="mt-1 block text-xs leading-5 text-slate-400">{module.summary}</span></span>{open ? <ChevronUp size={17} className="shrink-0 text-slate-400" /> : <ChevronDown size={17} className="shrink-0 text-slate-400" />}</button>
        {open && <div className="border-t border-white/5 px-4 pb-4 pl-14"><div className="grid gap-4 pt-4 md:grid-cols-2"><div><h3 className="mb-2 text-[10px] uppercase tracking-[.15em] text-slate-500">Walkthrough</h3><ol className="space-y-2">{module.steps.map((step, stepIndex) => <li key={step} className="flex gap-2 text-xs leading-5 text-slate-300"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-400/10 text-[10px] font-semibold text-emerald-300">{stepIndex + 1}</span>{step}</li>)}</ol></div><div><h3 className="mb-2 text-[10px] uppercase tracking-[.15em] text-slate-500">Masterclass notes</h3><ul className="space-y-2">{module.proTips.map((tip) => <li key={tip} className="flex gap-2 text-xs leading-5 text-slate-400"><Sparkles size={13} className="mt-0.5 shrink-0 text-amber-300" />{tip}</li>)}</ul></div></div>{module.action === 'tax-debt-architect' ? <button type="button" onClick={onLaunchTaxDebt} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-emerald-300/20 bg-emerald-400/5 px-3 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-400/10">{module.tryLabel}<ArrowRight size={14} /></button> : <a href={module.tryHref} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-emerald-300/20 bg-emerald-400/5 px-3 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-400/10">{module.tryLabel}<ArrowRight size={14} /></a>}</div>}
      </article>;
    })}</div>
  </section>;
}
