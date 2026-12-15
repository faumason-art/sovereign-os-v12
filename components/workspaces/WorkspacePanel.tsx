tsx
'use client';

import { useState } from 'react';
import { usePropertyWorkspace } from './PropertyWorkspaceContext';

const money = (n: number) =>
  new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);

type Props = { mode: string; onAsk: (prompt: string, mode?: string) => Promise<string> };

const CHECKS = ['Council Consent & CCC', 'Record of Title & Easements', 'Flood & Liquefaction Zone', '% NBS Seismic (>=67%)', 'Moisture Meter (<15%)', 'Healthy Homes Compliant'];

export default function WorkspacePanel({ mode, onAsk }: Props) {
  const { house, update, saveDeal, exportDossier } = usePropertyWorkspace();
  const [tab, setTab] = useState<'quant' | 'growth' | 'diligence' | 'vip'>('quant');
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState('');
  const [prompt, setPrompt] = useState('');
  const [rate, setRate] = useState(6.8);
  const [lvr, setLvr] = useState(65);
  const [checked, setChecked] = useState<Record<string, boolean>>({ 'Record of Title & Easements': true });
  const [vip, setVip] = useState(false);
  const [code, setCode] = useState('');

  const price = Number(house?.targetPriceNzd ?? 895000);
  const rent = Number(house?.weeklyRentNzd ?? 720);
  const suburb = house?.suburbName || 'Lower Hutt, Wellington';
  const noi = Math.max(0, rent * 52 - 14500);
  const netYield = price > 0 ? (noi / price) * 100 : 0;
  const dscr = price > 0 ? noi / (((price * lvr) / 100) * (rate / 100)) : 0;
  const verifiedCount = Object.values(checked).filter(Boolean).length;

  async function run(task: string) {
    if (busy) return;
    setBusy(true);
    try {
      const ctx = `Workspace: ${mode} | Suburb: ${suburb} | Price: ${money(price)} | Rent: ${money(rent)}/wk | Net Yield: ${netYield.toFixed(2)}% | DSCR: ${dscr.toFixed(2)}x @ ${rate}% | Diligence: ${verifiedCount}/${CHECKS.length}`;
      setOutput(await onAsk(`${ctx}\n\n${task}`, mode));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6 text-slate-900">
      <section className="rounded-[28px] border border-slate-200/90 bg-white/95 p-6 shadow-[0_20px_60px_-24px_rgba(15,23,42,0.08)]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
          <div>
            <span className="inline-block rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700">
              Sovereign Institutional Suite · {mode.replace(/_/g, ' ')}
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{suburb} · {money(price)}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => saveDeal?.({ address: suburb, suburbName: suburb, targetPriceNzd: price })} className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold hover:border-slate-900">Save Deal</button>
            <button type="button" onClick={() => exportDossier?.()} className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold hover:border-slate-900">Export Dossier</button>
            <button type="button" onClick={() => window.print()} className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700">Print White PDF</button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/80 bg-[#F9FBFD] p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Net Operating Income</div>
            <div className="mt-1 text-2xl font-bold tabular-nums text-slate-950">{money(noi)}</div>
            <div className="mt-0.5 text-xs font-semibold text-emerald-600">Net Yield: {netYield.toFixed(2)}%</div>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-[#F9FBFD] p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">DSCR @ {rate}% Interest</div>
            <div className={`mt-1 text-2xl font-bold tabular-nums ${dscr >= 1.25 ? 'text-emerald-700' : 'text-amber-600'}`}>{dscr.toFixed(2)}x</div>
            <div className="mt-0.5 text-xs text-slate-500">LVR: {lvr}% ({money((price * lvr) / 100)})</div>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-[#F9FBFD] p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Target Strike Price (7.2%)</div>
            <div className="mt-1 text-2xl font-bold tabular-nums text-slate-950">{money(noi / 0.072)}</div>
            <div className="mt-0.5 text-xs text-slate-500">Institutional entry benchmark</div>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">LIM &amp; Risk Readiness</div>
            <div className="mt-1 text-2xl font-bold tabular-nums text-emerald-950">{Math.round((verifiedCount / CHECKS.length) * 100)}%</div>
            <div className="mt-0.5 text-xs text-emerald-700">{verifiedCount} of {CHECKS.length} checks verified</div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {([['quant', '01 · Underwriter & Quant Lab'], ['growth', '02 · Campaign, Staging & CRM'], ['diligence', '03 · LIM & Contract Auditor'], ['vip', vip ? '04 · Sovereign VIP Vault (Open)' : '04 · Sovereign VIP Vault (Locked)']] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setTab(id)} className={`rounded-full px-4 py-2 text-xs font-semibold transition ${tab === id ? 'bg-slate-950 text-white shadow-sm' : id === 'vip' ? 'border border-amber-300 bg-amber-50 text-amber-900' : 'border border-slate-200 bg-[#F9FBFD] text-slate-700 hover:border-slate-400'}`}>{label}</button>
          ))}
        </div>
      </section>

      <section className="space-y-5 rounded-[28px] border border-slate-200/90 bg-white/95 p-6 shadow-[0_20px_60px_-24px_rgba(15,23,42,0.08)]">
        {tab === 'quant' && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-4">
              <input type="text" value={house?.suburbName || ''} onChange={(e) => update({ suburbName: e.target.value })} placeholder="Suburb" className="rounded-2xl border border-slate-200 bg-[#F9FBFD] px-3.5 py-2.5 text-sm" />
              <input type="number" value={price} onChange={(e) => update({ targetPriceNzd: Number(e.target.value) || 0 })} className="rounded-2xl border border-slate-200 bg-[#F9FBFD] px-3.5 py-2.5 text-sm" />
              <input type="number" value={rent} onChange={(e) => update({ weeklyRentNzd: Number(e.target.value) || 0 })} className="rounded-2xl border border-slate-200 bg-[#F9FBFD] px-3.5 py-2.5 text-sm" />
              <input type="range" min={4.5} max={9.5} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="accent-emerald-600" />
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={() => run('Run an institutional NZ underwriting verdict, sensitivity downside analysis, and exact negotiation script to buy below target strike price.')} className="rounded-full bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700">{busy ? 'Analysing…' : 'Run Institutional Deal Verdict'}</button>
              <button type="button" disabled={busy} onClick={() => setLvr((v) => (v === 65 ? 80 : 65))} className="rounded-full border border-slate-300 px-4 py-2.5 text-xs font-semibold">Toggle LVR ({lvr}%)</button>
            </div>
          </div>
        )}

        {tab === 'growth' && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <button type="button" disabled={busy} onClick={() => run('Create a complete NZ Trade Me & OneRoof listing campaign, social ads, open-home flyer, and 21-day launch plan.')} className="rounded-2xl border border-slate-200 bg-[#F9FBFD] p-4 text-left hover:border-emerald-400"><div className="text-xs font-bold text-emerald-700">ListingAI Engine</div><div className="mt-1 text-sm font-bold">Omnichannel Campaign →</div></button>
            <button type="button" disabled={busy} onClick={() => run('Provide room-by-room NZ virtual staging prompts, staging ROI uplift, and a 30-second vertical walkthrough video script.')} className="rounded-2xl border border-slate-200 bg-[#F9FBFD] p-4 text-left hover:border-emerald-400"><div className="text-xs font-bold text-sky-700">BetterSpace Studio</div><div className="mt-1 text-sm font-bold">Staging &amp; Video Script →</div></button>
            <button type="button" disabled={busy} onClick={() => run('Build a Facebook/Instagram lead ad + instant 2-minute SMS + 4-step email nurture funnel for hot NZ buyers.')} className="rounded-2xl border border-slate-200 bg-[#F9FBFD] p-4 text-left hover:border-emerald-400"><div className="text-xs font-bold text-violet-700">Lofty + HubSpot CRM</div><div className="mt-1 text-sm font-bold">Ads &amp; 4-Step Funnel →</div></button>
            <button type="button" disabled={busy} onClick={() => run('Generate a weekly NZ Vendor Campaign & Compliance Report covering buyer feedback, LIM status, and pricing alignment.')} className="rounded-2xl border border-slate-200 bg-[#F9FBFD] p-4 text-left hover:border-emerald-400"><div className="text-xs font-bold text-amber-700">Rechat Workflows</div><div className="mt-1 text-sm font-bold">Vendor Compliance Pack →</div></button>
          </div>
        )}

        {tab === 'diligence' && (
          <div className="space-y-4">
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
Use code with caution.
{CHECKS.map((item) => (
<button key={item} type="button" onClick={() => setChecked((p) => ({ ...p, [item]: !p[item] }))} className={flex items-center justify-between rounded-2xl border px-4 py-3 text-xs font-semibold ${checked[item] ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950' : 'border-slate-200 bg-[#F9FBFD] text-slate-700'}}>
{item}{checked[item] ? 'VERIFIED' : 'PENDING'}

))}

<button type="button" disabled={busy} onClick={() => run(Audit unverified NZ diligence items (${CHECKS.filter((c) => !checked[c]).join(', ')}) and draft protective ADLS solicitor special conditions.)} className="rounded-full bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700">{busy ? 'Auditing…' : 'Draft Protective ADLS Special Conditions'}

)}
{tab === 'vip' && (!vip ? (

Restricted · Sovereign Pro Members Only
Unlock Secret Equity & Subdivision X-Ray

<input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter SOVEREIGN-PRO-2026" className="w-full rounded-full border border-slate-300 bg-white px-4 py-2 text-sm" />
<button type="button" onClick={() => code.trim().toUpperCase() === 'SOVEREIGN-PRO-2026' && setVip(true)} className="rounded-full bg-slate-950 px-5 py-2 text-xs font-semibold text-white">Unlock


) : (
<button type="button" disabled={busy} onClick={() => run('Run a 4-way NZ highest-and-best-use feasibility comparison: Cosmetic Flip, 60sqm Minor Dwelling, Subdivision + New Build, and Long-Term Hold.')} className="rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white">{busy ? 'Analysing…' : 'Generate 4-Way Subdivision & Equity Lender Memo'}
))}
<input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Command Neural Core across this workspace..." className="w-full rounded-full border border-slate-200 bg-[#F9FBFD] px-4 py-2.5 text-sm" />
<button type="button" disabled={busy || !prompt.trim()} onClick={() => run(prompt)} className="rounded-full bg-slate-950 px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-40">{busy ? 'Executing…' : 'Execute'}

{output && {output}}

);
}
      
