'use client';

import { useState } from 'react';
import ButterflyFlower from './ButterflyFlower';
import { usePropertyWorkspace } from './PropertyWorkspaceContext';

const ROOMS: Record<string, [string, string, string, string]> = {
  '01': ['01 · Command Center', 'Executive NZ valuation, yield snapshot & immediate deal verdict.', 'Executive Deal Brief →', 'Run an executive NZ valuation, yield & risk verdict.'],
  '02': ['02 · Multi-Agent War Room', '4-agent boardroom debate: Underwriter, NZ Lawyer, Planner & Negotiator.', 'Launch 4-Agent Debate →', 'Simulate a 4-expert NZ boardroom debate on this deal.'],
  '03': ['03 · Quant & Monte Carlo', 'Interest rate stress-testing (4.5%–9.5%), DSCR & 5-year equity paths.', '7.5% Rate Stress Test →', 'Stress-test cashflow & DSCR at 7.5% interest over 5 years.'],
  '04': ['04 · 200-in-1 Omni-Suite', 'Institutional calculators, feasibility matrices & investor memos.', 'Institutional Memo →', 'Generate a boardroom-ready NZ acquisition memo.'],
  '05': ['05 · Campaign & Acquisition', 'Just Listed postcard, Trade Me / OneRoof copy & 21-day launch plan.', 'Just Listed Postcard →', 'Create a luxury Just Listed postcard & Trade Me hero copy.'],
  '06': ['06 · Deal & Contract Auditor', 'LIM report, Record of Title, flood/liquefaction, % NBS & ADLS clauses.', 'LIM & ADLS Audit →', 'Audit LIM, cross-lease, flood & % NBS risks + draft ADLS clauses.'],
  '07': ['07 · SaaS Revenue Engine', 'Weighted GCI commission pipeline, Meta lead ads & 4-step nurture.', 'Ads & 4-Step Funnel →', 'Build a Meta lead ad + instant SMS + 4-step email nurture sequence.'],
  '08': ['08 · Autonomous Deal Closer', 'Multi-offer certainty scoring & word-for-word lowball counter scripts.', 'Lowball Counter Script →', 'Write a firm, persuasive NZ counter-offer negotiation script.'],
  '09': ['09 · Tax & Debt Architect', 'NZ Bright-Line test, interest deductibility, GST & P&I vs IO debt.', 'Bright-Line & Tax Plan →', 'Analyze NZ Bright-Line rules, deductibility & debt structure.'],
  '10': ['10 · Voice AI Concierge', 'Instant open-home buyer qualification & vendor appraisal call scripts.', 'Open-Home Call Script →', 'Write a high-converting Sunday open-home follow-up script.'],
  '11': ['11 · Heartbeat Sale Engine', 'Standardized brokerage compliance & vendor price-alignment playbooks.', 'Vendor Price Alignment →', 'Draft an evidence-backed vendor price alignment script.'],
  '12': ['12 · AI Staging & Dev Studio', 'Virtual staging prompts, 30s walkthrough video & subdivision X-ray.', 'Staging & Video Script →', 'Provide room-by-room virtual staging prompts & 30s Reels script.'],
  '13': ['13 · Masterclass Tutorial', '5-step NZ Real Estate Principal Academy from appraisal to close.', 'Principal Playbook →', 'Teach the 5-step NZ appraisal, LIM & negotiation playbook.'],
};

export default function WorkspacePanel({ mode, onAsk }: { mode: string; onAsk: (prompt: string, mode?: string) => Promise<string> }) {
  const { house, saveDeal, exportDossier } = usePropertyWorkspace();
  const [roomId, setRoomId] = useState('01');
  const [full, setFull] = useState(false);
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState('');
  const [prompt, setPrompt] = useState('');
  const [vip, setVip] = useState(false);
  const [code, setCode] = useState('');

  const [title, subtitle, btnText, btnPrompt] = ROOMS[roomId] ?? ROOMS['01'];
  const price = Number(house?.targetPriceNzd ?? 895000);
  const suburb = house?.suburbName || 'Lower Hutt, Wellington';

  async function run(task?: string) {
    if (busy) return;
    setBusy(true);
    try {
      const q = task || prompt.trim() || `${subtitle} Property: ${suburb} at $${price.toLocaleString()}.`;
      setOutput(await onAsk(`[${title} | ${suburb} | $${price.toLocaleString()}]\n\n${q}`, mode));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={full ? 'fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-white p-6 text-slate-900 sm:p-10' : 'space-y-6 rounded-[32px] border border-slate-200 bg-white p-7 text-slate-900 shadow-sm'}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2"><span className="text-sm font-bold text-slate-950">Actually Incredible AI</span><span className="rounded-full bg-emerald-50 px-3 py-0.5 text-[11px] font-bold text-emerald-700">{title}</span></div>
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
            <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && run()} placeholder={`Ask anything inside ${title}...`} className="w-full rounded-full bg-white px-4 py-2 text-sm focus:outline-none" />
            <button type="button" disabled={busy} onClick={() => run()} className="rounded-full bg-emerald-600 px-6 py-2 text-xs font-bold text-white">{busy ? 'Thinking…' : 'Execute'}</button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-emerald-200/80 bg-white p-6 shadow-2xs">
        <div><span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">Active Operation Room</span><h2 className="mt-0.5 text-xl font-bold text-slate-950">{title}</h2><p className="mt-1 text-xs text-slate-600">{subtitle}</p></div>
        <button type="button" disabled={busy} onClick={() => run(btnPrompt)} className="rounded-full bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700">{btnText}</button>
      </div>

      {!vip ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center space-y-2"><span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-emerald-800">Restricted · Sovereign Pro Only</span><div className="mx-auto flex max-w-sm gap-2"><input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="SOVEREIGN-PRO-2026" className="w-full rounded-full border border-slate-200 bg-white px-4 py-1 text-sm" /><button type="button" onClick={() => code.trim().toUpperCase() === 'SOVEREIGN-PRO-2026' && setVip(true)} className="rounded-full bg-slate-950 px-4 py-1 text-xs font-semibold text-white">Unlock</button></div></div>
      ) : (
        <div className="flex flex-wrap justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-3"><button type="button" disabled={busy} onClick={() => run(`Act as a tough NZ auctioneer for ${suburb} at $${price.toLocaleString()}. Challenge my bidding strategy.`)} className="rounded-full bg-slate-950 px-4 py-1.5 text-xs font-semibold text-white">Spar AI Auctioneer</button><button type="button" disabled={busy} onClick={() => run(`Run a 4-way NZ feasibility memo for ${suburb} at $${price.toLocaleString()}: Flip, 60m² Minor Dwelling, Subdivision, and Hold.`)} className="rounded-full bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white">Subdivision Equity X-Ray</button></div>
      )}

      {output && <div className="whitespace-pre-wrap rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-7 text-slate-900 shadow-xs">{output}</div>}

      <div className="flex flex-wrap justify-center gap-1.5 rounded-full border border-slate-200 bg-white p-2 shadow-xs">
        {Object.entries(ROOMS).map(([id, [label]]) => <button key={id} type="button" onClick={() => setRoomId(id)} className={roomId === id ? 'rounded-full bg-slate-950 px-3.5 py-1.5 text-xs font-bold text-white' : 'rounded-full px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100'}>{label}</button>)}
      </div>
    </div>
  );
}
