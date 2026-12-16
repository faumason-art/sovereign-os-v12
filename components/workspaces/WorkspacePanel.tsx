'use client';

import { useState } from 'react';
import ButterflyFlower from './ButterflyFlower';
import { usePropertyWorkspace } from './PropertyWorkspaceContext';

const ROOMS = ['01 Command Center', '02 Multi-Agent War Room', '03 Quant & Monte Carlo Lab', '04 200-in-1 Omni-Suite', '05 Campaign & Acquisition', '06 Deal Room & Contract Auditor', '07 SaaS Revenue Engine', '08 Autonomous Deal Closer', '09 Tax & Debt Architect', '10 Voice AI Concierge', '11 Heartbeat Sale Engine', '12 AI Staging & Dev Studio', '13 Masterclass Tutorial'];

export default function WorkspacePanel({ mode, onAsk }: { mode: string; onAsk: (prompt: string, mode?: string) => Promise<string> }) {
  const { house, update, saveDeal, exportDossier } = usePropertyWorkspace();
  const [room, setRoom] = useState(ROOMS[0]);
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState('');
  const [prompt, setPrompt] = useState('');
  const [vip, setVip] = useState(false);
  const [code, setCode] = useState('');

  const price = Number(house?.targetPriceNzd ?? 895000);
  const rent = Number(house?.weeklyRentNzd ?? 720);
  const suburb = house?.suburbName || 'Lower Hutt, Wellington';
  const grossYield = price > 0 ? (((rent * 52) / price) * 100).toFixed(2) : '0.00';

  async function run(task?: string) {
    if (busy) return;
    setBusy(true);
    try {
      const q = task || prompt.trim() || `Give me an executive NZ property brief for ${suburb} at $${price.toLocaleString()} inside ${room}.`;
      setOutput(await onAsk(`[Room: ${room} | Suburb: ${suburb} | Price: $${price.toLocaleString()} | Gross Yield: ${grossYield}%]\n\n${q}`, mode));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6 rounded-[32px] border border-slate-200 bg-white p-7 text-slate-900 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700">Actually Incredible AI · Private Executive Suite</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Welcome back, Mason</h1>
          <p className="mt-1 text-xs text-slate-500">Active Room: <strong className="text-slate-900">{room}</strong> · {suburb} · ${price.toLocaleString()}</p>
        </div>
        <div className="flex items-center gap-3">
          <ButterflyFlower flying={busy} />
          <div className="flex flex-col gap-1.5">
            <button type="button" onClick={() => saveDeal?.({ address: suburb, suburbName: suburb, targetPriceNzd: price })} className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold hover:border-slate-900">Save Deal</button>
            <button type="button" onClick={() => exportDossier?.()} className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold hover:border-slate-900">Export Dossier</button>
            <button type="button" onClick={() => window.print()} className="rounded-full bg-slate-950 px-4 py-1.5 text-xs font-semibold text-white">Print White PDF</button>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-emerald-200/80 bg-[#F9FBFD] p-4 shadow-2xs">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && run()} placeholder={`Ask Actually Incredible AI anything inside ${room}...`} className="w-full rounded-full border border-slate-200 bg-white px-5 py-3.5 text-base text-slate-950 shadow-2xs focus:border-emerald-500 focus:outline-none" />
          <button type="button" disabled={busy} onClick={() => run()} className="shrink-0 rounded-full bg-slate-950 px-8 py-3.5 text-sm font-semibold text-white hover:bg-emerald-700">{busy ? 'Thinking…' : 'Execute'}</button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="text-[10px] font-bold uppercase text-slate-400">Weekly Rent</div><div className="mt-1 text-xl font-bold tabular-nums">${rent.toLocaleString()} / wk</div></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="text-[10px] font-bold uppercase text-slate-400">Gross Yield</div><div className="mt-1 text-xl font-bold tabular-nums text-emerald-700">{grossYield}%</div></div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4"><div className="text-[10px] font-bold uppercase text-emerald-700">Strike Price (7.2%)</div><div className="mt-1 text-xl font-bold tabular-nums">${Math.round((rent * 52) / 0.072).toLocaleString()}</div></div>
      </div>

      <div className="space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Operation Rooms (Select Room)</div>
        <div className="flex flex-wrap gap-1.5">
          {ROOMS.map((r) => (
            <button key={r} type="button" onClick={() => setRoom(r)} className={room === r ? 'rounded-full bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-white' : 'rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-400'}>{r}</button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <input type="text" value={house?.suburbName || ''} onChange={(e) => update({ suburbName: e.target.value })} placeholder="Suburb (e.g. Woburn, Lower Hutt)" className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm" />
        <input type="number" value={price} onChange={(e) => update({ targetPriceNzd: Number(e.target.value) || 0 })} className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm" />
        <input type="number" value={rent} onChange={(e) => update({ weeklyRentNzd: Number(e.target.value) || 0 })} className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm" />
      </div>

      {!vip ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center space-y-2">
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-emerald-800">Restricted · Sovereign Pro Only</span>
          <h3 className="text-lg font-bold">Unlock Live Auction Sparring &amp; Subdivision X-Ray</h3>
          <div className="mx-auto flex max-w-sm gap-2 pt-1"><input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="SOVEREIGN-PRO-2026" className="w-full rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm" /><button type="button" onClick={() => code.trim().toUpperCase() === 'SOVEREIGN-PRO-2026' && setVip(true)} className="rounded-full bg-slate-950 px-5 py-1.5 text-xs font-semibold text-white">Unlock</button></div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
          <button type="button" disabled={busy} onClick={() => run(`Act as a tough NZ auctioneer for ${suburb} at $${price.toLocaleString()}. Challenge my bidding strategy and score my discipline.`)} className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white">Spar AI Auctioneer</button>
          <button type="button" disabled={busy} onClick={() => run(`Run a 4-way NZ feasibility memo for ${suburb} at $${price.toLocaleString()}: Flip, 60m² Minor Dwelling, Subdivision, and Hold.`)} className="rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white">Run Subdivision Equity X-Ray</button>
        </div>
      )}

      {output && <div className="whitespace-pre-wrap rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-7 text-slate-900 shadow-2xs">{output}</div>}
    </div>
  );
}
