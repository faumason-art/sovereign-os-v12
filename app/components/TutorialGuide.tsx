'use client';

import { useState } from 'react';
import { ArrowRight, BookOpen, Sparkles } from 'lucide-react';

export type CapabilityModule = {
  id: string;
  title: string;
  badge?: 'NEW';
  summary: string;
  steps: string[];
  proTips: string[];
  tryLabel: string;
  tryHref: string;
};

export const CAPABILITY_MODULES: CapabilityModule[] = [
  {
    id: 'heartbeat-listing', title: '60-Second Listing & Buyer Hook Generator', badge: 'NEW',
    summary: 'Create a property listing story, short-form video script, campaign ads and open-home invite from verified property details.',
    steps: ['Open the Heartbeat Sale Engine workspace.', 'Enter the address, bedroom count, floor and land area, RV/CV and verified standout features.', 'Select Generate 60-second listing pack and review each channel draft.', 'Edit every claim against source documents before publishing.'],
    proTips: ['Add concrete, verifiable features rather than broad superlatives.', 'Confirm permitted advertising claims and image permissions before publishing.'],
    tryLabel: 'Try It Live', tryHref: '/?workspace=heartbeat-sale-engine&tool=listing',
  },
  {
    id: 'heartbeat-readiness', title: 'Pre-Sale Readiness & Friction Checklist', badge: 'NEW',
    summary: 'Track sale-readiness documents and surface missing buyer diligence early.',
    steps: ['Open the readiness checklist.', 'Mark LIM, builder inspection, Healthy Homes, title, photography and solicitor-prepared agreement items as completed only when evidence is available.', 'Use the readiness percentage as an internal workflow indicator, not a sale-time guarantee.', 'Assign follow-up actions for incomplete items.'],
    proTips: ['Keep certificate dates and source documents together.', 'Readiness is not a prediction; buyer demand, price and financing remain material.'],
    tryLabel: 'Try It Live', tryHref: '/?workspace=heartbeat-sale-engine&tool=readiness',
  },
  {
    id: 'heartbeat-pricing', title: 'Pricing & Sale-Method Simulator', badge: 'NEW',
    summary: 'Compare indicative deadline sale, auction, negotiation and set-price scenarios with transparent fee assumptions.',
    steps: ['Select a sale method.', 'Review the CV-anchored guide estimate, commission input and legal-fee estimate.', 'Compare net proceeds and modeled campaign duration.', 'Validate against current local comparable sales and licensed professional advice.'],
    proTips: ['CV is not market value; treat the output only as a scenario anchor.', 'Never imply false scarcity or fabricate competing interest.'],
    tryLabel: 'Try It Live', tryHref: '/?workspace=heartbeat-sale-engine&tool=pricing',
  },
  {
    id: 'heartbeat-objections', title: 'Buyer Objection & Negotiation Assistant', badge: 'NEW',
    summary: 'Draft a factual response, optional structural concessions and counter-offer wording for a buyer concern.',
    steps: ['Enter the buyer concern in plain language.', 'Review the suggested response and concession options.', 'Confirm all statements against property evidence and vendor instructions.', 'Have solicitors review transaction changes and preserve buyer due-diligence rights.'],
    proTips: ['Acknowledge concerns directly and offer evidence where available.', 'Do not promise an unconditional signature or encourage waiver of inspection, finance or legal review.'],
    tryLabel: 'Try It Live', tryHref: '/?workspace=heartbeat-sale-engine&tool=objections',
  },
];

export default function TutorialGuide() {
  const [openId, setOpenId] = useState<string | null>(CAPABILITY_MODULES[0]?.id ?? null);
  return <section className="rounded-2xl border border-emerald-400/25 bg-slate-900/50 p-4 backdrop-blur-2xl">
    <div className="mb-4 flex items-center gap-2"><BookOpen size={15} className="text-emerald-300"/><div><div className="text-[8px] uppercase tracking-[.2em] text-emerald-400">Capability modules</div><h2 className="text-sm font-semibold text-slate-100">Step-by-step guides</h2></div></div>
    <div className="space-y-2">{CAPABILITY_MODULES.map((module)=><article key={module.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"><button onClick={()=>setOpenId(openId===module.id?null:module.id)} className="flex w-full items-center gap-2 text-left"><Sparkles size={12} className="shrink-0 text-cyan-300"/><span className="flex-1 text-[9px] font-medium text-slate-200">{module.title}</span>{module.badge&&<span className="rounded bg-emerald-400/10 px-1.5 py-0.5 text-[7px] text-emerald-300">{module.badge}</span>}<ArrowRight size={11} className={`text-slate-500 transition-transform ${openId===module.id?'rotate-90':''}`}/></button>{openId===module.id&&<div className="mt-3 border-t border-slate-800 pt-3"><p className="text-[8px] leading-relaxed text-slate-400">{module.summary}</p><ol className="mt-2 list-decimal space-y-1 pl-4 text-[8px] leading-relaxed text-slate-300">{module.steps.map(step=><li key={step}>{step}</li>)}</ol><div className="mt-2"><div className="text-[7px] uppercase tracking-wider text-amber-300">Pro tips</div><ul className="mt-1 list-disc space-y-1 pl-4 text-[8px] text-slate-400">{module.proTips.map(tip=><li key={tip}>{tip}</li>)}</ul></div><a href={module.tryHref} className="mt-3 inline-flex items-center gap-1 rounded border border-emerald-400/20 px-2.5 py-1.5 text-[8px] text-emerald-300">{module.tryLabel}<ArrowRight size={10}/></a></div>}</article>)}</div>
  </section>;
}
