'use client';

import { useState } from 'react';
import ButterflyFlower from './ButterflyFlower';
import { usePropertyWorkspace } from './PropertyWorkspaceContext';

const ROOMS = [
  ['01', 'Command Center'], ['02', 'Multi-Agent War Room'], ['03', 'Quant & Monte Carlo'],
  ['04', '200-in-1 Omni-Suite'], ['05', 'Campaign & Acquisition'], ['06', 'Deal & Contract Auditor'],
  ['07', 'SaaS Revenue Engine'], ['08', 'Autonomous Deal Closer'], ['09', 'Tax & Debt Architect'],
  ['10', 'Voice AI Concierge'], ['11', 'Heartbeat Sale Engine'], ['12', 'AI Staging & Dev Studio'],
  ['13', 'Masterclass Tutorial'],
] as const;

export default function WorkspacePanel({ mode, onAsk }: { mode: string; onAsk: (prompt: string, mode?: string) => Promise<string> }) {
  const { house, update, saveDeal, exportDossier } = usePropertyWorkspace();
  const [room, setRoom] = useState('01 · Command Center');
  const [full, setFull] = useState(false);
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
    <div className={full ? 'fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-white p-6 text-slate-900 sm:p-10' : 'space-y-6 rounded-[32px] border border-slate-200 bg-white p-7 text-slate-900 shadow-sm'}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold tracking-tight text-slate-950">Actually Incredible AI</span>
          <span className="rounded-full bg-emerald-50 px-3 py-0.5 text-[11px] font-semibold text-emerald-700">{room}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setFull((f) => !f)} className="rounded-full border border-emerald-300 bg-emerald-50/70 px-4 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100">{full ? 'Exit Fullscreen' : 'Fullscreen Era View'}</button>
          <button type="button" onClick={() => saveDeal?.({ address: suburb, suburbName: suburb, targetPriceNzd: price })} className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold">Save</button>
          <button type="button" onClick={() => exportDossier?.()} className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold">Export</button>
          <button type="button" onClick={() => window.print()} className="rounded-full bg-slate-950 px-4 py-1.5 text-xs font-semibold text-white">White PDF</button>
        </div>
      </div>

      <div className="relative mx-auto flex w-full max-w-4xl flex-col items-center py-4 text-center">
        <div className="pointer-events-none absolute top-6 h-44 w-96 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.22),rgba(56,189,248,0.16)_50%,transparent_75%)] blur-2xl" />
        <ButterflyFlower flying={busy} />
        <h1 className="relative mt-5 text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
          Welcome to <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-sky-500 bg-clip-text text-transparent">Actually Incredible</span> AI
        </h1>
        <p className="mt-2 text-sm text-slate-500">Welcome back, Mason · {suburb} · ${price.toLocaleString()} ({grossYield}% Yield)</p>

        <div className="relative mt-6 w-full max-w-2xl">
          <div className="pointer-events-none absolute -bottom-2.5 left-6 right-6 h-7 rounded-full bg-emerald-400/45 blur-xl" />
          <div className="relative flex flex-col gap-2 rounded-full border border-emerald-300/80 bg-white p-2 shadow-[0_14px_34px_-10px_rgba(16,185,129,0.32)] sm:flex-row">
            <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && run()} placeholder={`Ask anything inside ${room}...`} className="w-full rounded-full bg-white px-5 py-2.5 text-base text-slate-950 placeholder:text-slate-400 focus:outline-none" />
            <button type="button" disabled={busy} onClick={() => run()} className="shrink-0 rounded-full bg-emerald-600 px-7 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">{busy ? 'Thinking…' : 'Execute'}</button>
          </div>
        </div>
      </div>

      {output && <div className="mx-auto w-full max-w-4xl whitespace-pre-wrap rounded-3xl border border-slate-200 bg-white p-6 text-left text-sm leading-7 text-slate-900 shadow-xs">{output}</div>}

      {!full && (
        <div className="grid gap-3 sm:grid-cols-3">
          <input type="text" value={house?.suburbName || ''} onChange={(e) => update({ suburbName: e.target.value })} placeholder="Suburb (e.g. Woburn, Lower Hutt)" className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm" />
          <input type="number" value={price} onChange={(e) => update({ targetPriceNzd: Number(e.target.value) || 0 })} className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm" />
          <input type="number" value={rent} onChange={(e) => update({ weeklyRentNzd: Number(e.target.value) || 0 })} className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm" />
        </div>
      )}

      {!full && (!vip ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center space-y-2">
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-emerald-800">Restricted · Sovereign Pro Only</span>
          <div className="mx-auto flex max-w-sm gap-2"><input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="SOVEREIGN-PRO-2026" className="w-full rounded-full border border-slate-200 bg-white px-4 py-1 text-sm" /><button type="button" onClick={() => code.trim().toUpperCase() === 'SOVEREIGN-PRO-2026' && setVip(true)} className="rounded-full bg-slate-950 px-4 py-1 text-xs font-semibold text-white">Unlock</button></div>
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-3">
          <button type="button" disabled={busy} onClick={() => run(`Act as a tough NZ auctioneer for ${suburb} at $${price.toLocaleString()}. Challenge my bidding strategy.`)} className="rounded-full bg-slate-950 px-4 py-1.5 text-xs font-semibold text-white">Spar AI Auctioneer</button>
          <button type="button" disabled={busy} onClick={() => run(`Run a 4-way NZ feasibility memo for ${suburb} at $${price.toLocaleString()}: Flip, 60m² Minor Dwelling, Subdivision, and Hold.`)} className="rounded-full bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white">Subdivision Equity X-Ray</button>
        </div>
      ))}

      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white/95 p-2 shadow-sm">
        {ROOMS.map(([num, title]) => {
          const label = `${num} · ${title}`;
          const active = room === label;
          return (
            <button key={num} type="button" onClick={() => setRoom(label)} className={active ? 'rounded-full bg-slate-950 px-3.5 py-1.5 text-xs font-bold text-white' : 'rounded-full px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100'}>
              {num} {title}
            </button>
          );
        })}
      </div>
    </div>
  );
}
