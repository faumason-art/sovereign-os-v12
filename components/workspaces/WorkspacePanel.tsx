'use client';

import { useState } from 'react';
import { usePropertyWorkspace } from './PropertyWorkspaceContext';

const money = (n: number) =>
  new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);

type Props = { mode: string; onAsk: (prompt: string, mode?: string) => Promise<string> };

export default function WorkspacePanel({ mode, onAsk }: Props) {
  const { house, update, saveDeal, exportDossier } = usePropertyWorkspace();
  const [tab, setTab] = useState<'campaign' | 'staging' | 'crm' | 'brokerage' | 'vip'>('campaign');
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState('');
  const [prompt, setPrompt] = useState('');
  const [deals, setDeals] = useState([8, 5, 3, 2]);
  const [vip, setVip] = useState(false);
  const [code, setCode] = useState('');

  const price = Number(house?.targetPriceNzd ?? 895000);
  const suburb = house?.suburbName || 'Lower Hutt, Wellington';
  const gci = (deals[0] * 0.35 + deals[1] * 0.65 + deals[2] * 0.85 + deals[3] * 0.98) * price * 0.032;

  async function run(task: string) {
    if (busy) return;
    setBusy(true);
    try {
      setOutput(await onAsk(`Property: ${suburb} | Price: ${money(price)} | Mode: ${mode}\n\n${task}`, mode));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5 text-slate-900">
      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">All-in-One Real Estate OS · Beats Lofty, ListingAI, Rechat, BetterSpace &amp; HubSpot</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-950">{suburb} · {money(price)}</h2>
          </div>
          <div className="flex gap-2">
           <button type="button" onClick={() => saveDeal?.({ address: suburb, suburbName: suburb, targetPriceNzd: price })} className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold">Save</button>
            <button type="button" onClick={() => exportDossier?.()} className="rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold">Export</button>
            <button type="button" onClick={() => window.print()} className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white">White PDF</button>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input type="text" value={house?.suburbName || ''} onChange={(e) => update({ suburbName: e.target.value })} placeholder="Suburb (e.g. Woburn, Lower Hutt)" className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm" />
          <input type="number" value={price} onChange={(e) => update({ targetPriceNzd: Number(e.target.value) || 0 })} className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {([['campaign', '1 · ListingAI'], ['staging', '2 · BetterSpace'], ['crm', '3 · Lofty + HubSpot'], ['brokerage', '4 · Rechat'], ['vip', vip ? '5 · VIP Open' : '5 · VIP Locked']] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setTab(id)} className={`rounded-full px-4 py-2 text-xs font-semibold ${tab === id ? 'bg-slate-950 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700'}`}>{label}</button>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        {tab === 'campaign' && <button type="button" disabled={busy} onClick={() => run('Create a complete NZ listing campaign: Trade Me & OneRoof copy, social posts, open-home flyer, and 21-day launch plan.')} className="rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white">{busy ? 'Building…' : 'Launch Omnichannel Campaign (ListingAI)'}</button>}
        {tab === 'staging' && <button type="button" disabled={busy} onClick={() => run('Provide room-by-room NZ virtual staging prompts, staging ROI uplift, and a 30-second vertical walkthrough video script.')} className="rounded-full bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white">{busy ? 'Directing…' : 'Generate Staging & Video Script (BetterSpace)'}</button>}
        {tab === 'crm' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold">Weighted Pipeline GCI: {money(gci)}</span>
              <div className="flex gap-1">{['Appraisals', 'Listings', 'Conditional', 'Settling'].map((s, i) => <button key={s} type="button" onClick={() => setDeals((p) => p.map((v, x) => (x === i ? v + 1 : v)))} className="rounded-full border border-slate-300 px-3 py-1 text-xs">{s}: {deals[i]} (+1)</button>)}</div>
            </div>
            <button type="button" disabled={busy} onClick={() => run('Build a Facebook/Instagram lead ad + instant SMS + 4-step email nurture funnel for hot NZ buyers.')} className="rounded-full bg-emerald-600 px-5 py-2 text-xs font-semibold text-white">{busy ? 'Generating…' : 'Generate Ads & Nurture Funnel (Lofty + HubSpot)'}</button>
          </div>
        )}
        {tab === 'brokerage' && <button type="button" disabled={busy} onClick={() => run('Generate a weekly NZ Vendor Campaign Report covering buyer feedback, LIM/Title status, and pricing alignment.')} className="rounded-full bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white">{busy ? 'Drafting…' : 'Generate Vendor Compliance Report (Rechat)'}</button>}
        {tab === 'vip' && (!vip ? (
          <div className="flex gap-2">
            <input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter VIP Key (SOVEREIGN-PRO-2026)" className="rounded-full border border-slate-300 px-4 py-2 text-sm" />
            <button type="button" onClick={() => code.trim().toUpperCase() === 'SOVEREIGN-PRO-2026' && setVip(true)} className="rounded-full bg-slate-950 px-5 py-2 text-xs font-semibold text-white">Unlock VIP</button>
          </div>
        ) : (
          <button type="button" disabled={busy} onClick={() => run('Run a 4-way NZ highest-and-best-use feasibility comparison: Cosmetic Flip, 60sqm Minor Dwelling, Subdivision + New Build, and Long-Term Hold.')} className="rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white">{busy ? 'Analysing…' : 'Run 4-Way Subdivision & Equity X-Ray'}</button>
        ))}

        <div className="flex gap-2 pt-2">
          <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Command your all-in-one Real Estate OS..." className="w-full rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm" />
          <button type="button" disabled={busy || !prompt.trim()} onClick={() => run(prompt)} className="rounded-full bg-slate-950 px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-40">{busy ? 'Running…' : 'Execute'}</button>
        </div>
        {output && <div className="whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-800">{output}</div>}
      </section>
    </div>
  );
}
