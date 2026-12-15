'use client';

import { useState } from 'react';
import { usePropertyWorkspace } from './PropertyWorkspaceContext';

const currency = (n: number) =>
  new Intl.NumberFormat('en-NZ', {
    style: 'currency',
    currency: 'NZD',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);

type Props = {
  mode: string;
  onAsk: (prompt: string, mode?: string) => Promise<string>;
};

export default function WorkspacePanel({ mode, onAsk }: Props) {
  const { house, update, saveDeal, exportDossier } = usePropertyWorkspace();
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState('');
  const [prompt, setPrompt] = useState('');

  const targetPrice = Number(house?.targetPriceNzd ?? 880000);
  const weeklyRent = Number(house?.weeklyRentNzd ?? 680);
  const grossYield = targetPrice > 0 ? ((weeklyRent * 52) / targetPrice) * 100 : 0;

  async function runAnalysis() {
    if (busy) return;
    setBusy(true);
    try {
      const query =
        prompt.trim() ||
        `Run an institutional New Zealand property brief for ${house?.suburbName || 'Lower Hutt'} (${mode} workspace) at ${currency(targetPrice)} target price and ${currency(weeklyRent)}/week rent.`;
      const reply = await onAsk(query, mode);
      setOutput(reply);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-6 rounded-[28px] border border-slate-200/85 bg-white/95 p-6 text-slate-900 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">
            NZ Property Intelligence · {mode}
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-950">
            {house?.suburbName || 'Active New Zealand Property'} · {currency(targetPrice)}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => saveDeal?.()}
            className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-slate-500"
          >
            Save Deal
          </button>
          <button
            type="button"
            onClick={() => exportDossier?.()}
            className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-slate-500"
          >
            Export Dossier
          </button>
          <button
            type="button"
            onClick={runAnalysis}
            disabled={busy}
            className="rounded-full bg-slate-950 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {busy ? 'Analysing…' : 'Generate AI Principal Brief'}
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs font-semibold text-slate-600">
          Suburb / Location
          <input
            type="text"
            value={house?.suburbName || ''}
            onChange={(e) => update({ suburbName: e.target.value })}
            placeholder="e.g. Lower Hutt"
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900"
          />
        </label>

        <label className="block rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs font-semibold text-slate-600">
          Target Price (NZD)
          <input
            type="number"
            value={targetPrice}
            onChange={(e) => update({ targetPriceNzd: Number(e.target.value) || 0 })}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900"
          />
        </label>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
          <div className="text-xs font-semibold text-emerald-800">Gross Rental Yield</div>
          <div className="mt-1.5 text-2xl font-bold tabular-nums text-emerald-950">
            {grossYield.toFixed(2)}%
          </div>
          <div className="mt-0.5 text-xs text-emerald-700">{currency(weeklyRent * 52)} / year</div>
        </div>
      </div>

      <div className="space-y-3">
        <textarea
          rows={2}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask Neural Core about LIM checks, comparable sales, yield, or negotiation strategy for this property..."
          className="w-full rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
        />
        {output && (
          <div className="whitespace-pre-wrap rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-800">
            {output}
          </div>
        )}
      </div>
    </section>
  );
}
