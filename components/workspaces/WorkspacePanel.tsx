'use client';

import { useMemo, useState } from 'react';
import { usePropertyWorkspace } from './PropertyWorkspaceContext';

const money = (n: number) =>
  new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 }).format(
    Number.isFinite(n) ? n : 0
  );

type Props = { mode: string; onAsk: (prompt: string, mode?: string) => Promise<string> };
type Tab = 'campaign' | 'staging' | 'crm' | 'brokerage' | 'vip';

export default function WorkspacePanel({ mode, onAsk }: Props) {
  const { house, update, saveDeal, exportDossier } = usePropertyWorkspace();
  const [tab, setTab] = useState<Tab>('campaign');
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState('');
  const [prompt, setPrompt] = useState('');
  const [stagingStyle, setStagingStyle] = useState('Modern NZ Architectural Warmth');
  const [leadType, setLeadType] = useState('Hot Open-Home Buyer (Pre-Approved)');
  const [deals, setDeals] = useState([8, 5, 3, 2]);
  const [done, setDone] = useState<Record<string, boolean>>({ 'CMA & Evidence Pricing Pack': true });
  const [vip, setVip] = useState(false);
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');

  const price = Number(house?.targetPriceNzd ?? 895000);
  const suburb = house?.suburbName || 'Lower Hutt, Wellington';
  const gci = useMemo(
    () => (deals[0] * 0.35 + deals[1] * 0.65 + deals[2] * 0.85 + deals[3] * 0.98) * price * 0.032,
    [deals, price]
  );

  async function run(task: string) {
    if (busy) return;
    setBusy(true);
    try {
      const reply = await onAsk(`Active NZ Property: ${suburb} | Price: ${money(price)} | Mode: ${mode}\n\n${task}`, mode);
      setOutput(reply);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6 text-slate-900">
      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700">
              All-in-One Real Estate OS · Beats Lofty, ListingAI, Rechat, BetterSpace &amp; HubSpot
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-950">{suburb} · {money(price)}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => saveDeal?.()} className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold">Save Deal</button>
            <button type="button" onClick={() => exportDossier?.()} className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold">Export Dossier</button>
            <button type="button" onClick={() => window.print()} className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white">Print White PDF</button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input type="text" value={house?.suburbName || ''} onChange={(e) => update({ suburbName: e.target.value })} placeholder="Suburb (e.g. Woburn, Lower Hutt)" className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm" />
          <input type="number" value={price} onChange={(e) => update({ targetPriceNzd: Number(e.target.value) || 0 })} className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm" />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {([['campaign', '1 · ListingAI Campaign'], ['staging', '2 · BetterSpace Staging'], ['crm', '3 · Lofty + HubSpot CRM'], ['brokerage', '4 · Rechat Workflows'], ['vip', vip ? '5 · VIP Vault (Unlocked)' : '5 · VIP Vault (Locked)']] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setTab(id)} className={`rounded-full px-4 py-2 text-xs font-semibold ${tab === id ? 'bg-slate-950 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700'}`}>
              {label}
            </button>
          ))}
        </div>
      </section>

      {tab === 'campaign' && (
        <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold">Single-Property Omnichannel Campaign Pack (ListingAI)</h3>
          <p className="mt-1 text-xs text-slate-500">Generates Trade Me / OneRoof listing copy, social ads, open-home flyer, and 21-day launch plan.</p>
          <button type="button" disabled={busy} onClick={() => run('Create a complete NZ listing campaign: Trade Me & OneRoof headline + copy, Instagram/Facebook posts, open-home highlights, and 21-day launch schedule.')} className="mt-4 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white">
            {busy ? 'Building Campaign…' : 'Launch Full Listing Campaign'}
          </button>
        </section>
      )}

      {tab === 'staging' && (
        <section className="space-y-4 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold">AI Virtual Staging &amp; Video Director (BetterSpace)</h3>
          <input type="text" value={stagingStyle} onChange={(e) => setStagingStyle(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm" />
          <button type="button" disabled={busy} onClick={() => run(`Act as a luxury NZ virtual staging director (${stagingStyle}). Provide room-by-room staging prompts, staging ROI uplift, and a 30-second vertical walkthrough video script.`)} className="rounded-full bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white">
            {busy ? 'Directing…' : 'Generate Staging Prompts & Video Script'}
          </button>
        </section>
      )}

      {tab === 'crm' && (
        <section className="space-y-4 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold">CRM Pipeline, Ads &amp; Lead Nurture (Lofty + HubSpot)</h3>
            <span className="rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-800">Weighted GCI: {money(gci)}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {['Appraisals', 'Listings', 'Conditional', 'Settling'].map((stage, idx) => (
              <div key={stage} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-xs text-slate-500">{stage}</div>
                <div className="mt-1 flex items-center justify-between font-bold">
                  <span>{deals[idx]} deals</span>
                  <button type="button" onClick={() => setDeals((prev) => prev.map((v, i) => (i === idx ? v + 1 : v)))} className="rounded bg-white px-2 py-0.5 text-xs ring-1 ring-slate-300">+1</button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <select value={leadType} onChange={(e) => setLeadType(e.target.value)} className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm">
              <option>Hot Open-Home Buyer (Pre-Approved)</option>
              <option>Appraisal Lead (Selling in 3 Months)</option>
              <option>Commercial / Yield Investor Lead</option>
            </select>
            <button type="button" disabled={busy} onClick={() => run(`Build a complete ad + SMS + 4-step email nurture funnel for: ${leadType}.`)} className="rounded-full bg-emerald-600 px-5 py-2 text-xs font-semibold text-white">
              {busy ? 'Generating…' : 'Generate Ads & 4-Step Funnel'}
            </button>
          </div>
        </section>
      )}

      {tab === 'brokerage' && (
        <section className="space-y-4 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold">Standardized NZ Brokerage Workflows (Rechat)</h3>
            <button type="button" disabled={busy} onClick={() => run('Generate a weekly NZ Vendor Campaign & Marketing Report template for this property.')} className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white">
              {busy ? 'Drafting…' : 'Draft Weekly Vendor Report'}
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {['CMA & Evidence Pricing Pack', 'Council LIM & Record of Title Audit', 'REA Disclosures & Agency Agreement', 'Trade Me / OneRoof / Social Launch'].map((step) => (
              <button key={step} type="button" onClick={() => setDone((p) => ({ ...p, [step]: !p[step] }))} className={`flex justify-between rounded-2xl border px-4 py-3 text-xs font-semibold ${done[step] ? 'border-emerald-300 bg-emerald-50 text-emerald-950' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                <span>{step}</span>
                <span>{done[step] ? 'DONE' : 'PENDING'}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {tab === 'vip' && (
        <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          {!vip ? (
            <div className="mx-auto max-w-md space-y-3 text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700">Restricted · Sovereign Pro Members Only</p>
              <h3 className="text-xl font-bold">Secret Equity &amp; Subdivision X-Ray Vault</h3>
              <div className="flex gap-2">
                <input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter SOVEREIGN-PRO-2026" className="w-full rounded-full border border-slate-300 px-4 py-2 text-sm" />
Use code with caution.
<button type="button" onClick={() => (code.trim().toUpperCase() === 'SOVEREIGN-PRO-2026' ? (setVip(true), setErr('')) : setErr('Enter SOVEREIGN-PRO-2026'))} className="rounded-full bg-slate-950 px-5 py-2 text-xs font-semibold text-white">Unlock

{err && {err}}

) : (

Sovereign Pro Unlocked
4-Way NZ Subdivision & Highest-Best-Use Arbitrage

<button type="button" disabled={busy} onClick={() => run('Run a 4-way NZ highest-and-best-use feasibility comparison: Cosmetic Flip, 60sqm Minor Dwelling, Subdivision + New Build, and Long-Term Hold.')} className="rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white">
{busy ? 'Running…' : 'Generate Subdivision & Equity Memo'}


)}
)}
<input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Command your all-in-one Real Estate OS..." className="w-full rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm" />
<button type="button" disabled={busy || !prompt.trim()} onClick={() => run(prompt)} className="rounded-full bg-slate-950 px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-40">
{busy ? 'Running…' : 'Execute'}


{output && {output}}

);
}
