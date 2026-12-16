'use client';

import { useState } from 'react';
import { usePropertyWorkspace } from './PropertyWorkspaceContext';

const money = (n: number) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);

export default function WorkspacePanel({ mode, onAsk }: { mode: string; onAsk: (prompt: string, mode?: string) => Promise<string> }) {
  const { house, update, saveDeal, exportDossier } = usePropertyWorkspace();
  const [tab, setTab] = useState<'quant' | 'growth' | 'vip'>('vip');
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState('');
  const [prompt, setPrompt] = useState('');
  const [vip, setVip] = useState(false);
  const [code, setCode] = useState('');
  const [bid, setBid] = useState(820000);
  const [land, setLand] = useState(720);

  const price = Number(house?.targetPriceNzd ?? 895000);
  const rent = Number(house?.weeklyRentNzd ?? 720);
  const suburb = house?.suburbName || 'Lower Hutt, Wellington';
  const noi = Math.max(0, rent * 52 - 14500);

  async function run(task: string) {
    if (busy) return;
    setBusy(true);
    try {
      setOutput(await onAsk(`Mode: ${mode} | Suburb: ${suburb} | Price: ${money(price)} | Yield: ${((noi / Math.max(1, price)) * 100).toFixed(2)}%\n\n${task}`, mode));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5 text-slate-900">
      <section className="rounded-[28px] border border-emerald-200 bg-gradient-to-br from-white via-[#F6FBF9] to-sky-50/70 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div><p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">Botanical Sovereign OS · {mode.replace(/_/g, ' ')}</p><h2 className="mt-1 text-2xl font-bold text-slate-950">{suburb} · {money(price)}</h2></div>
          <div className="flex gap-2"><button type="button" onClick={() => saveDeal?.({ address: suburb, suburbName: suburb, targetPriceNzd: price })} className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold">Save</button><button type="button" onClick={() => exportDossier?.()} className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold">Export</button><button type="button" onClick={() => window.print()} className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white">White PDF</button></div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => setTab('vip')} className={tab === 'vip' ? 'rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white' : 'rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-950'}>{vip ? '01 · AI Pro War Room (Open)' : '01 · AI Pro War Room (Locked)'}</button>
          <button type="button" onClick={() => setTab('quant')} className={tab === 'quant' ? 'rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white' : 'rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold'}>02 · Underwriter &amp; Yield</button>
          <button type="button" onClick={() => setTab('growth')} className={tab === 'growth' ? 'rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white' : 'rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold'}>03 · Campaign, Staging &amp; CRM</button>
        </div>
      </section>

      <section className="space-y-4 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        {tab === 'vip' && (!vip ? (
          <div className="mx-auto max-w-md space-y-3 rounded-3xl border border-amber-200 bg-amber-50/60 p-6 text-center">
            <span className="rounded-full bg-slate-950 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-300">Restricted · Sovereign Pro Only</span>
            <h3 className="text-xl font-bold text-slate-950">Unlock Live Auction Sparring &amp; Subdivision X-Ray</h3>
            <div className="flex gap-2"><input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="SOVEREIGN-PRO-2026" className="w-full rounded-full border border-slate-300 bg-white px-4 py-2 text-sm" /><button type="button" onClick={() => code.trim().toUpperCase() === 'SOVEREIGN-PRO-2026' && setVip(true)} className="rounded-full bg-slate-950 px-5 py-2 text-xs font-semibold text-white">Unlock</button></div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2"><div className="text-xs font-bold uppercase text-slate-500">Live Auction Sparring</div><div className="text-sm font-bold">Bid: {money(bid)} (Limit: {money(Math.round(price * 0.94))})</div><div className="flex gap-2"><button type="button" onClick={() => setBid((b) => b + 15000)} className="rounded-full bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-white">+$15k</button><button type="button" disabled={busy} onClick={() => run(`Act as a tough NZ auctioneer for ${suburb}. My bid is ${money(bid)} vs ceiling ${money(Math.round(price * 0.94))}. Challenge me and score my discipline.`)} className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold">Spar AI Auctioneer</button></div></div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2"><div className="text-xs font-bold uppercase text-emerald-800">Subdivision Equity X-Ray</div><div className="text-sm font-bold text-emerald-950">{land}m² Site · Uplift: {money(land >= 650 ? 245000 : 95000)}</div><div className="flex gap-2"><button type="button" onClick={() => setLand((l) => (l === 720 ? 520 : 720))} className="rounded-full border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold">Toggle {land}m²</button><button type="button" disabled={busy} onClick={() => run(`Run a 4-way NZ feasibility memo for a ${land}m² site in ${suburb} at ${money(price)}: Flip, 60m² Minor Dwelling, Subdivision, and Hold.`)} className="rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white">Lender Memo</button></div></div>
          </div>
        ))}
        {tab === 'quant' && <div className="grid gap-3 sm:grid-cols-3"><input type="text" value={house?.suburbName || ''} onChange={(e) => update({ suburbName: e.target.value })} placeholder="Suburb" className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm" /><input type="number" value={price} onChange={(e) => update({ targetPriceNzd: Number(e.target.value) || 0 })} className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm" /><button type="button" disabled={busy} onClick={() => run('Run an institutional NZ underwriting verdict, net yield, and buyer negotiation script.')} className="rounded-full bg-slate-950 px-5 py-2 text-xs font-semibold text-white">{busy ? 'Analysing…' : 'Run Deal Verdict'}</button></div>}
        {tab === 'growth' && <div className="grid gap-2 sm:grid-cols-3"><button type="button" disabled={busy} onClick={() => run('Create a complete NZ Trade Me & OneRoof campaign, social ads, and 21-day launch plan.')} className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-left text-xs font-bold">ListingAI Campaign →</button><button type="button" disabled={busy} onClick={() => run('Provide NZ virtual staging prompts and a 30s walkthrough video script.')} className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-left text-xs font-bold">BetterSpace Staging →</button><button type="button" disabled={busy} onClick={() => run('Build a Meta lead ad + instant SMS + 4-step email nurture funnel for hot NZ buyers.')} className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-left text-xs font-bold">Lofty + HubSpot CRM →</button></div>}
        <div className="flex gap-2 pt-2"><input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Command Neural Core across this workspace..." className="w-full rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm" /><button type="button" disabled={busy || !prompt.trim()} onClick={() => run(prompt)} className="rounded-full bg-slate-950 px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-40">{busy ? 'Running…' : 'Execute'}</button></div>
        {output && <div className="whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-800">{output}</div>}
      </section>
    </div>
  );
}
            
