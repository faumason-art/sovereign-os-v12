'use client';

import { useState } from 'react';
import ButterflyFlower from './ButterflyFlower';
import { usePropertyWorkspace } from './PropertyWorkspaceContext';

const ROOM_DATA: Record<string, { title: string; subtitle: string; actions: [string, string][] }> = {
  '01': { title: '01 · Command Center', subtitle: 'Executive NZ valuation, yield snapshot & immediate deal verdict.', actions: [['Executive Deal Brief →', 'Run a full NZ executive valuation, yield & risk verdict.'], ['Suburb Comps →', 'Compare recent settled sales & days-on-market benchmarks.']] },
  '02': { title: '02 · Multi-Agent War Room', subtitle: '4-agent debate: Underwriter, NZ Property Lawyer, Council Planner & Negotiator.', actions: [['Launch 4-Agent Debate →', 'Simulate a 4-expert NZ boardroom debate on this deal.'], ['Red-Team Attack →', 'Find every hidden flaw or downside risk in this property.']] },
  '03': { title: '03 · Quant & Monte Carlo', subtitle: 'Interest rate stress-testing (4.5%–9.5%), DSCR coverage & 5-year equity paths.', actions: [['7.5% Rate Stress Test →', 'Stress-test cashflow & DSCR at 7.5% interest over 5 years.'], ['Monte Carlo Exit →', 'Model bear, base & bull 5-year NZ equity outcomes.']] },
  '04': { title: '04 · 200-in-1 Omni-Suite', subtitle: 'All-in-one institutional calculators, feasibility matrices & investor memos.', actions: [['Institutional Memo →', 'Generate a boardroom-ready NZ acquisition memo.'], ['Yield & Cap Rate Matrix →', 'Build a sensitivity table across prices and weekly rents.']] },
  '05': { title: '05 · Campaign & Acquisition', subtitle: 'Just Listed postcard, Trade Me / OneRoof copy & 21-day launch plan.', actions: [['Just Listed Postcard →', 'Create a luxury Just Listed postcard & Trade Me hero copy.'], ['Weekly Traffic Report →', 'Draft a weekly vendor portal traffic & feedback report.']] },
  '06': { title: '06 · Deal & Contract Auditor', subtitle: 'LIM report, Record of Title, flood/liquefaction, % NBS & ADLS special clauses.', actions: [['LIM & Title Audit →', 'Audit LIM, cross-lease, flood & % NBS seismic risks.'], ['Draft ADLS Clauses →', 'Write protective NZ solicitor special conditions.']] },
  '07': { title: '07 · SaaS Revenue Engine', subtitle: 'Weighted GCI commission pipeline, Meta lead ads & 4-step email nurture.', actions: [['Ads & 4-Step Funnel →', 'Build a Meta lead ad + instant SMS + 4-step email nurture sequence.'], ['Pipeline GCI Forecast →', 'Model weighted commission across appraisals & listings.']] },
  '08': { title: '08 · Autonomous Deal Closer', subtitle: 'Multi-offer certainty scoring & word-for-word lowball counter scripts.', actions: [['Lowball Counter Script →', 'Write a firm, persuasive NZ counter-offer script.'], ['Multi-Offer Matrix →', 'Compare cash unconditional vs conditional offers.']] },
  '09': { title: '09 · Tax & Debt Architect', subtitle: 'NZ Bright-Line test, interest deductibility, GST zero-rating & P&I vs IO.', actions: [['Bright-Line & Tax Plan →', 'Analyze NZ Bright-Line rules, deductibility & entity structure.'], ['Debt Structure →', 'Compare Interest-Only vs P&I bank facility options.']] },
  '10': { title: '10 · Voice AI Concierge', subtitle: 'Instant open-home buyer qualification & vendor phone call scripts.', actions: [['Open-Home Call Script →', 'Write a high-converting Sunday open-home follow-up script.'], ['Vendor Appraisal Pitch →', 'Create a winning living-room appraisal script.']] },
  '11': { title: '11 · Heartbeat Sale Engine', subtitle: 'Standardized brokerage compliance & vendor price-alignment playbooks.', actions: [['Vendor Price Alignment →', 'Draft an evidence-backed vendor price reduction conversation.'], ['REA Compliance Pack →', 'Generate an REA-compliant disclosure & marketing checklist.']] },
  '12': { title: '12 · AI Staging & Dev Studio', subtitle: 'Virtual staging prompts, 30s walkthrough video script & subdivision X-ray.', actions: [['Staging & Video Script →', 'Provide room-by-room virtual staging prompts & 30s Reels script.'], ['Subdivision X-Ray →', 'Compare Cosmetic Flip vs 60m² Minor Dwelling vs Subdivision.']] },
  '13': { title: '13 · Masterclass Tutorial', subtitle: '5-step NZ Real Estate Principal Academy from appraisal to unconditional close.', actions: [['Step 1–3: Appraisal & LIM →', 'Teach the exact NZ appraisal, pricing & LIM due-diligence playbook.'], ['Step 4–5: Negotiate & Close →', 'Master multi-offer negotiation & unconditional settlement.']] },
};

export default function WorkspacePanel({ mode, onAsk }: { mode: string; onAsk: (prompt: string, mode?: string) => Promise<string> }) {
  const { house, update, saveDeal, exportDossier } = usePropertyWorkspace();
  const [roomId, setRoomId] = useState('01');
  const [full, setFull] = useState(false);
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState('');
  const [prompt, setPrompt] = useState('');
  const [vip, setVip] = useState(false);
  const [code, setCode] = useState('');

  const active = ROOM_DATA[roomId] ?? ROOM_DATA['01'];
  const price = Number(house?.targetPriceNzd ?? 895000);
  const rent = Number(house?.weeklyRentNzd ?? 720);
  const suburb = house?.suburbName || 'Lower Hutt, Wellington';

  async function run(task?: string) {
    if (busy) return;
    setBusy(true);
    try {
      const q = task || prompt.trim() || `${active.subtitle} Property: ${suburb} at $${price.toLocaleString()}.`;
      setOutput(await onAsk(`[${active.title} | ${suburb} | $${price.toLocaleString()}]\n\n${q}`, mode));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={full ? 'fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-white p-6 text-slate-900 sm:p-10' : 'space-y-6 rounded-[32px] border border-slate-200 bg-white p-7 text-slate-900 shadow-sm'}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2"><span className="text-sm font-bold text-slate-950">Actually Incredible AI</span><span className="rounded-full bg-emerald-50 px-3 py-0.5 text-[11px] font-bold text-emerald-700">{active.title}</span></div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setFull((f) => !f)} className="rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1.5 text-xs font-bold text-emerald-900">{full ? 'Exit Fullscreen' : 'Fullscreen Era View'}</button>
          <button type="button" onClick={() => saveDeal?.({ address: suburb, suburbName: suburb, targetPriceNzd: price })} className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold">Save</button>
          <button type="button" onClick={() => exportDossier?.()} className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold">Export</button>
          <button type="button" onClick={() => window.print()} className="rounded-full bg-slate-950 px-4 py-1.5 text-xs font-semibold text-white">White PDF</button>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        <ButterflyFlower flying={busy} />
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">Welcome to <span className="bg-gradient-to-r from-emerald-600 to-sky-500 bg-clip-text text-transparent">Actually Incredible</span> AI</h1>
        <p className="mt-1 text-xs text-slate-500">Welcome back, Mason · {suburb} · ${price.toLocaleString()}</p>
        <div className="relative mt-5 w-full max-w-2xl">
          <div className="pointer-events-none absolute -bottom-2 left-6 right-6 h-6 rounded-full bg-emerald-400/45 blur-xl" />
          <div className="relative flex gap-2 rounded-full border border-emerald-300 bg-white p-2 shadow-sm">
            <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && run()} placeholder={`Ask anything inside ${active.title}...`} className="w-full rounded-full bg-white px-4 py-2 text-sm focus:outline-none" />
            <button type="button" disabled={busy} onClick={() => run()} className="rounded-full bg-emerald-600 px-6 py-2 text-xs font-bold text-white">{busy ? 'Thinking…' : 'Execute'}</button>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-emerald-200/80 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">Active Operation Room</span><h2 className="mt-0.5 text-xl font-bold text-slate-950">{active.title}</h2><p className="mt-1 text-xs text-slate-600">{active.subtitle}</p></div>
          <div className="flex flex-wrap gap-2">
            {active.actions.map(([btnLabel, btnPrompt]) => (
              <button key={btnLabel} type="button" disabled={busy} onClick={() => run(btnPrompt)} className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700">{btnLabel}</button>
            ))}
          </div>
        </div>
      </div>

      {!vip ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center space-y-2"><span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-emerald-800">Restricted · Sovereign Pro Only</span><div className="mx-auto flex max-w-sm gap-2"><input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="SOVEREIGN-PRO-2026" className="w-full rounded-full border border-slate-200 bg-white px-4 py-1 text-sm" /><button type="button" onClick={() => code.trim().toUpperCase() === 'SOVEREIGN-PRO-2026' && setVip(true)} className="rounded-full bg-slate-950 px-4 py-1 text-xs font-semibold text-white">Unlock</button></div></div>
      ) : (
Use code with caution.
<button type="button" disabled={busy} onClick={() => run(Act as a tough NZ auctioneer for ${suburb} at $${price.toLocaleString()}. Challenge my bidding strategy.)} className="rounded-full bg-slate-950 px-4 py-1.5 text-xs font-semibold text-white">Spar AI Auctioneer<button type="button" disabled={busy} onClick={() => run(Run a 4-way NZ feasibility memo for ${suburb} at $${price.toLocaleString()}: Flip, 60m² Minor Dwelling, Subdivision, and Hold.)} className="rounded-full bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white">Subdivision Equity X-Ray
)}
{output && {output}}
{Object.entries(ROOM_DATA).map(([id, item]) => (
<button key={id} type="button" onClick={() => setRoomId(id)} className={roomId === id ? 'rounded-full bg-slate-950 px-3.5 py-1.5 text-xs font-bold text-white' : 'rounded-full px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100'}>{item.title}
))}


);
}
  
