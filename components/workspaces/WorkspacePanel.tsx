'use client';

import { useState } from 'react';
import BotanicalHero from './BotanicalHero';
import { usePropertyWorkspace } from './PropertyWorkspaceContext';

const money = (n: number) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const CHECKS = ['Council Consent & CCC', 'Record of Title', 'Flood & Liquefaction', '% NBS Seismic (>=67%)', 'Moisture (<15%)', 'Healthy Homes'];

export default function WorkspacePanel({ mode, onAsk }: { mode: string; onAsk: (prompt: string, mode?: string) => Promise<string> }) {
  const { house, update, saveDeal, exportDossier } = usePropertyWorkspace();
  const [tab, setTab] = useState<'quant' | 'growth' | 'diligence' | 'vip'>('quant');
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState('');
  const [prompt, setPrompt] = useState('');
  const [rate, setRate] = useState(6.8);
  const [checked, setChecked] = useState<Record<string, boolean>>({ 'Record of Title': true });
  const [vip, setVip] = useState(false);
  const [code, setCode] = useState('');

  const price = Number(house?.targetPriceNzd ?? 895000);
  const rent = Number(house?.weeklyRentNzd ?? 720);
  const suburb = house?.suburbName || 'Lower Hutt, Wellington';
  const noi = Math.max(0, rent * 52 - 14500);
  const dscr = price > 0 ? noi / (price * 0.65 * (rate / 100)) : 0;

  async function run(task: string) {
    if (busy) return;
    setBusy(true);
    try {
      setOutput(await onAsk('Mode: ' + mode + ' | Suburb: ' + suburb + ' | Price: ' + money(price) + ' | Yield: ' + ((noi / Math.max(1, price)) * 100).toFixed(2) + '% | DSCR: ' + dscr.toFixed(2) + 'x\n\n' + task, mode));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5 text-slate-900">
      <BotanicalHero suburb={suburb} priceFormatted={money(price)} modeLabel={mode.replace(/_/g, ' ')} onQuickAction={run} />
      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setTab('quant')} className={tab === 'quant' ? 'rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white' : 'rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold'}>01 · Underwriter</button>
            <button type="button" onClick={() => setTab('growth')} className={tab === 'growth' ? 'rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white' : 'rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold'}>02 · Campaign &amp; CRM</button>
            <button type="button" onClick={() => setTab('diligence')} className={tab === 'diligence' ? 'rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white' : 'rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold'}>03 · LIM Auditor</button>
            <button type="button" onClick={() => setTab('vip')} className={tab === 'vip' ? 'rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white' : 'rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900'}>{vip ? '04 · VIP Open' : '04 · VIP Vault'}</button>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => saveDeal?.({ address: suburb, suburbName: suburb, targetPriceNzd: price })} className="rounded-full border border-slate-300 px-3.5 py-1.5 text-xs font-semibold">Save</button>
            <button type="button" onClick={() => exportDossier?.()} className="rounded-full border border-slate-300 px-3.5 py-1.5 text-xs font-semibold">Export</button>
            <button type="button" onClick={() => window.print()} className="rounded-full bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-white">White PDF</button>
          </div>
        </div>
        {tab === 'quant' && <div className="grid gap-3 sm:grid-cols-4"><input type="text" value={house?.suburbName || ''} onChange={(e) => update({ suburbName: e.target.value })} placeholder="Suburb" className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm" /><input type="number" value={price} onChange={(e) => update({ targetPriceNzd: Number(e.target.value) || 0 })} className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm" /><input type="number" value={rent} onChange={(e) => update({ weeklyRentNzd: Number(e.target.value) || 0 })} className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm" /><div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-950">DSCR {dscr.toFixed(2)}x @ {rate}%<input type="range" min={4.5} max={9.5} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="mt-1 w-full accent-emerald-600" /></div></div>}
        {tab === 'growth' && <div className="grid gap-2.5 sm:grid-cols-4"><button type="button" disabled={busy} onClick={() => run('Create a Trade Me & OneRoof listing campaign and 21-day launch plan.')} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs font-bold hover:border-emerald-400">ListingAI Campaign →</button><button type="button" disabled={busy} onClick={() => run('Provide NZ virtual staging prompts and a 30s walkthrough video script.')} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs font-bold hover:border-emerald-400">BetterSpace Staging →</button><button type="button" disabled={busy} onClick={() => run('Build a Meta lead ad + instant SMS + 4-step email nurture funnel.')} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs font-bold hover:border-emerald-400">Lofty + HubSpot CRM →</button><button type="button" disabled={busy} onClick={() => run('Generate a weekly NZ Vendor Campaign & Compliance Report.')} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs font-bold hover:border-emerald-400">Rechat Compliance →</button></div>}
        {tab === 'diligence' && <div className="space-y-3"><div className="grid gap-2 sm:grid-cols-3">{CHECKS.map((item) => <button key={item} type="button" onClick={() => setChecked((p) => ({ ...p, [item]: !p[item] }))} className={checked[item] ? 'flex justify-between rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-950' : 'flex justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold'}><span>{item}</span><span>{checked[item] ? 'OK' : 'CHECK'}</span></button>)}</div><button type="button" disabled={busy} onClick={() => run('Audit unverified NZ diligence items (' + CHECKS.filter((c) => !checked[c]).join(', ') + ') and draft ADLS special conditions.')} className="rounded-full bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white">Draft ADLS Special Conditions</button></div>}
        {tab === 'vip' && (!vip ? <div className="flex flex-wrap gap-2"><input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter VIP Key (SOVEREIGN-PRO-2026)" className="rounded-full border border-slate-300 px-4 py-2 text-sm" /><button type="button" onClick={() => code.trim().toUpperCase() === 'SOVEREIGN-PRO-2026' && setVip(true)} className="rounded-full bg-slate-950 px-5 py-2 text-xs font-semibold text-white">Unlock VIP Vault</button></div> : <button type="button" disabled={busy} onClick={() => run('Run a 4-way NZ highest-and-best-use feasibility comparison: Cosmetic Flip, 60sqm Minor Dwelling, Subdivision, and Long-Term Hold.')} className="rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white">Run 4-Way Subdivision &amp; Equity X-Ray</button>)}
        <div className="mt-4 flex gap-2"><input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Command Neural Core across this workspace..." className="w-full rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm" /><button type="button" disabled={busy || !prompt.trim()} onClick={() => run(prompt)} className="rounded-full bg-slate-950 px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-40">{busy ? 'Running…' : 'Execute'}</button></div>
        {output && <div className="mt-4 whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-800">{output}</div>}
      </section>
    </div>
  );
}
