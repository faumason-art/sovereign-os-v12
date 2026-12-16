'use client';

import { useState } from 'react';
import { usePropertyWorkspace } from './PropertyWorkspaceContext';

export default function WorkspacePanel({ mode, onAsk }: { mode: string; onAsk: (prompt: string, mode?: string) => Promise<string> }) {
  const { house, update, saveDeal, exportDossier } = usePropertyWorkspace();
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState('');
  const [prompt, setPrompt] = useState('');
  const [vip, setVip] = useState(false);
  const [code, setCode] = useState('');

  const price = Number(house?.targetPriceNzd ?? 895000);
  const suburb = house?.suburbName || 'Lower Hutt, Wellington';

  async function run(task?: string) {
    if (busy) return;
    setBusy(true);
    try {
      const q = task || prompt.trim() || `Give me an executive NZ property brief for ${suburb} at $${price.toLocaleString()} (${mode}).`;
      setOutput(await onAsk(q, mode));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <h2 className="text-xl font-bold">{suburb} · ${price.toLocaleString()}</h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => saveDeal?.({ address: suburb, suburbName: suburb, targetPriceNzd: price })} className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold">Save</button>
          <button type="button" onClick={() => exportDossier?.()} className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold">Export</button>
          <button type="button" onClick={() => window.print()} className="rounded-full bg-slate-950 px-4 py-1.5 text-xs font-semibold text-white">White PDF</button>
        </div>
      </div>

      {!vip ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center space-y-2">
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-emerald-800">Restricted · Sovereign Pro Only</span>
          <h3 className="text-lg font-bold">Unlock Live Auction Sparring &amp; Subdivision X-Ray</h3>
          <div className="mx-auto flex max-w-sm gap-2 pt-1">
            <input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="SOVEREIGN-PRO-2026" className="w-full rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm" />
            <button type="button" onClick={() => code.trim().toUpperCase() === 'SOVEREIGN-PRO-2026' && setVip(true)} className="rounded-full bg-slate-950 px-5 py-1.5 text-xs font-semibold text-white">Unlock</button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
          <button type="button" disabled={busy} onClick={() => run(`Act as a tough NZ auctioneer for ${suburb} at $${price.toLocaleString()}. Challenge my bidding strategy and score my discipline.`)} className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white">Spar AI Auctioneer</button>
          <button type="button" disabled={busy} onClick={() => run(`Run a 4-way NZ feasibility memo for ${suburb} at $${price.toLocaleString()}: Flip, 60m² Minor Dwelling, Subdivision, and Hold.`)} className="rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white">Run Subdivision Equity X-Ray</button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <input type="text" value={house?.suburbName || ''} onChange={(e) => update({ suburbName: e.target.value })} placeholder="Suburb" className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm" />
        <input type="number" value={price} onChange={(e) => update({ targetPriceNzd: Number(e.target.value) || 0 })} className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm" />
      </div>
      <div className="flex gap-2">
        <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Ask anything about this property..." className="w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-sm" />
        <button type="button" disabled={busy} onClick={() => run()} className="rounded-full bg-slate-950 px-6 py-2 text-xs font-semibold text-white">{busy ? 'Running…' : 'Ask AI'}</button>
      </div>
      {output && <div className="whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7">{output}</div>}
    </div>
  );
}
