'use client';

import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, BadgeCheck, Building2, Calculator, Check, ChevronRight, CircleAlert, ClipboardCheck, Download, MapPin, RotateCcw, Shield, Sparkles } from 'lucide-react';

type DealInputs = {
  name: string;
  suburb: string;
  propertyType: string;
  price: number;
  rent: number;
  occupancy: number;
  operatingCosts: number;
  debt: number;
  interestRate: number;
  marketYield: number;
};

type DueDiligenceItem = { id: string; label: string; detail: string };

const initialDeal: DealInputs = {
  name: 'Sample Auckland Investment',
  suburb: 'Auckland CBD',
  propertyType: 'Commercial office',
  price: 4_000_000,
  rent: 320_000,
  occupancy: 95,
  operatingCosts: 28,
  debt: 2_200_000,
  interestRate: 7,
  marketYield: 7,
};

const diligenceItems: DueDiligenceItem[] = [
  { id: 'title', label: 'Title, easements & interests', detail: 'Obtain a current Record of Title and have a New Zealand property lawyer review interests, easements and covenants.' },
  { id: 'lease', label: 'Lease, rent roll & arrears', detail: 'Reconcile executed leases, incentives, outgoings, rent reviews, expiries and arrears against source documents.' },
  { id: 'building', label: 'Building condition & compliance', detail: 'Arrange appropriately scoped building, services, seismic and compliance reviews with qualified local professionals.' },
  { id: 'planning', label: 'Planning & council checks', detail: 'Confirm zoning, overlays, consents and permitted use with the relevant council and a qualified planner.' },
  { id: 'finance', label: 'Finance, valuation & insurance', detail: 'Confirm lender terms, independent valuation scope, insurance availability and any conditions precedent.' },
  { id: 'tax', label: 'Tax, GST & ownership structure', detail: 'Ask a New Zealand tax adviser and lawyer to review GST treatment, ownership structure and transaction costs.' },
];

const currency = new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 });
const money = (amount: number) => currency.format(Number.isFinite(amount) ? amount : 0);
const pct = (amount: number) => `${(Number.isFinite(amount) ? amount : 0).toFixed(2)}%`;

function NumberField({ label, value, onChange, min = 0, max, step = 1, suffix }: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-slate-300">{label}</span>
      <span className="flex items-center rounded-lg border border-slate-700 bg-slate-950/70 focus-within:border-emerald-400/70">
        <input className="w-full min-w-0 bg-transparent px-3 py-2.5 text-sm text-white outline-none" type="number" min={min} max={max} step={step} value={value}
          onChange={(event) => onChange(Math.max(min, Number(event.target.value) || 0))} />
        {suffix && <span className="pr-3 text-xs text-slate-500">{suffix}</span>}
      </span>
    </label>
  );
}

function Metric({ label, value, note, positive }: { label: string; value: string; note: string; positive?: boolean }) {
  return <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
    <div className="text-[11px] uppercase tracking-[.14em] text-slate-500">{label}</div>
    <div className="mt-2 text-xl font-semibold text-white">{value}</div>
    <div className={`mt-1 flex items-center gap-1 text-xs ${positive === undefined ? 'text-slate-400' : positive ? 'text-emerald-300' : 'text-amber-300'}`}>
      {positive === undefined ? <Sparkles size={13} /> : positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{note}
    </div>
  </div>;
}

export default function SovereignDealCloser() {
  const [deal, setDeal] = useState<DealInputs>(initialDeal);
  const [checked, setChecked] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const results = useMemo(() => {
    const effectiveRent = deal.rent * Math.min(100, deal.occupancy) / 100;
    const expenses = effectiveRent * Math.min(100, deal.operatingCosts) / 100;
    const noi = effectiveRent - expenses;
    const grossYield = deal.price > 0 ? deal.rent / deal.price * 100 : 0;
    const netYield = deal.price > 0 ? noi / deal.price * 100 : 0;
    const lvr = deal.price > 0 ? deal.debt / deal.price * 100 : 0;
    const annualDebtCost = deal.debt * deal.interestRate / 100;
    const dscr = annualDebtCost > 0 ? noi / annualDebtCost : 0;
    const equity = Math.max(0, deal.price - deal.debt);
    const yieldBasedValue = deal.marketYield > 0 ? noi / (deal.marketYield / 100) : 0;
    const indicativeRange = [yieldBasedValue * 0.95, yieldBasedValue * 1.05];
    const flags: string[] = [];
    if (deal.occupancy < 90) flags.push('Occupancy below 90%: stress-test vacancy, incentives and lease-up assumptions.');
    if (lvr > 65) flags.push('Indicative LVR above 65%: verify lender appetite, covenants and refinance risk.');
    if (dscr > 0 && dscr < 1.25) flags.push('Indicative DSCR below 1.25x: test debt service under higher rates and lower income.');
    if (deal.marketYield <= 0) flags.push('Enter a positive market yield assumption to calculate the yield-based value range.');
    if (!flags.length) flags.push('No threshold flags from the inputs entered. This is not a due-diligence finding or investment recommendation.');
    return { effectiveRent, expenses, noi, grossYield, netYield, lvr, annualDebtCost, dscr, equity, indicativeRange, flags };
  }, [deal]);

  const completed = checked.length;
  const update = (key: keyof DealInputs, value: string | number) => setDeal((current) => ({ ...current, [key]: value }));

  function exportBrief() {
    const brief = {
      generatedAt: new Date().toISOString(),
      notice: 'Illustrative decision-support only. Inputs and market assumptions require independent verification; not financial, legal, tax, planning or investment advice.',
      deal,
      analysis: results,
      dueDiligence: diligenceItems.map((item) => ({ ...item, complete: checked.includes(item.id) })),
    };
    const blob = new Blob([JSON.stringify(brief, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${deal.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'deal'}-brief.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function copySummary() {
    const text = `${deal.name} — ${deal.suburb}\nPrice: ${money(deal.price)} | NOI: ${money(results.noi)} | Net yield: ${pct(results.netYield)} | LVR: ${pct(results.lvr)} | DSCR: ${results.dscr.toFixed(2)}x\nIndicative yield-based value range: ${money(results.indicativeRange[0])}–${money(results.indicativeRange[1])}\nIllustrative only; independently verify all inputs and assumptions.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return <div className="space-y-5">
    <section className="relative overflow-hidden rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-emerald-950/60 via-slate-900 to-slate-950 p-5 sm:p-7">
      <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div><div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[.18em] text-emerald-300"><Building2 size={15} /> Autonomous Deal Closer · Aotearoa NZ</div>
          <h1 className="max-w-3xl text-2xl font-semibold tracking-tight text-white sm:text-3xl">From first look to a decision-ready deal brief.</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">Model the deal, surface follow-up questions and organise your close plan. Market inputs are editable assumptions—not live listings, council determinations or verified market data.</p>
        </div>
        <button type="button" onClick={exportBrief} className="inline-flex items-center gap-2 rounded-lg border border-emerald-300/30 bg-emerald-400/10 px-3 py-2 text-sm text-emerald-100 hover:bg-emerald-400/20"><Download size={15} /> Export brief</button>
      </div>
      <div className="relative mt-5 flex flex-wrap items-center gap-2 text-xs text-slate-400"><span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/20 px-3 py-1.5"><MapPin size={13} /> NZD · New Zealand context</span><span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/20 px-3 py-1.5"><Shield size={13} /> Human review required</span></div>
    </section>

    <section id="deal-intake" className="scroll-mt-6 rounded-2xl border border-white/10 bg-slate-900/70 p-5">
      <div className="mb-4 flex items-center gap-2"><Building2 size={17} className="text-emerald-300" /><div><h2 className="font-semibold text-white">1 · Deal intake</h2><p className="text-xs text-slate-400">Enter figures from your source documents; all amounts are NZD.</p></div></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-300">Deal name</span><input value={deal.name} onChange={(e) => update('name', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-400/70" /></label>
        <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-300">Suburb / region</span><input value={deal.suburb} onChange={(e) => update('suburb', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-400/70" /></label>
        <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-300">Property type</span><input value={deal.propertyType} onChange={(e) => update('propertyType', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-400/70" /></label>
        <NumberField label="Purchase price" value={deal.price} onChange={(v) => update('price', v)} step={50000} suffix="NZD" />
        <NumberField label="Annual contracted rent" value={deal.rent} onChange={(v) => update('rent', v)} step={5000} suffix="NZD" />
        <NumberField label="Occupancy" value={deal.occupancy} onChange={(v) => update('occupancy', v)} max={100} step={1} suffix="%" />
        <NumberField label="Operating costs" value={deal.operatingCosts} onChange={(v) => update('operatingCosts', v)} max={100} step={1} suffix="% of effective rent" />
        <NumberField label="Proposed debt" value={deal.debt} onChange={(v) => update('debt', v)} step={50000} suffix="NZD" />
        <NumberField label="Interest assumption" value={deal.interestRate} onChange={(v) => update('interestRate', v)} step={0.1} suffix="% p.a." />
        <NumberField label="Market yield assumption" value={deal.marketYield} onChange={(v) => update('marketYield', v)} step={0.1} suffix="%" />
      </div>
    </section>

    <section id="underwriting" className="scroll-mt-6">
      <div className="mb-3 flex items-center gap-2"><Calculator size={17} className="text-emerald-300" /><div><h2 className="font-semibold text-white">2 · Underwriting snapshot</h2><p className="text-xs text-slate-400">Simple, transparent calculations from the inputs above.</p></div></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Net operating income" value={money(results.noi)} note={`${money(results.effectiveRent)} effective rent less costs`} />
        <Metric label="Gross / net yield" value={`${pct(results.grossYield)} / ${pct(results.netYield)}`} note="Before transaction costs and tax" />
        <Metric label="Debt / equity" value={`${money(deal.debt)} / ${money(results.equity)}`} note={`LVR ${pct(results.lvr)}`} positive={results.lvr <= 65} />
        <Metric label="Interest-only DSCR" value={`${results.dscr.toFixed(2)}x`} note={`${money(results.annualDebtCost)} annual interest assumption`} positive={results.dscr >= 1.25} />
      </div>
      <div className="mt-3 rounded-xl border border-sky-300/15 bg-sky-950/20 p-4"><div className="flex items-start gap-2"><Sparkles size={16} className="mt-0.5 shrink-0 text-sky-300" /><div><div className="text-sm font-medium text-sky-100">NZ market intelligence · yield scenario, not a market feed</div><p className="mt-1 text-xs leading-5 text-slate-300">Using your editable {pct(deal.marketYield)} market-yield assumption, the simple NOI capitalisation scenario is <strong className="text-white">{money(results.indicativeRange[0])}–{money(results.indicativeRange[1])}</strong> (±5%). Validate comparable sales, rent evidence, vacancy, incentives, outgoings and the applicable planning context with reliable local sources and qualified advisers.</p></div></div></div>
    </section>

    <section id="market-intelligence" className="scroll-mt-6 grid gap-4 lg:grid-cols-[1.05fr_.95fr]">
      <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5"><div className="mb-4 flex items-center gap-2"><CircleAlert size={17} className="text-amber-300" /><div><h2 className="font-semibold text-white">3 · Decision signals</h2><p className="text-xs text-slate-400">Rule-based prompts to investigate, not an automated approval.</p></div></div>
        <ul className="space-y-2">{results.flags.map((flag) => <li key={flag} className="flex gap-2 rounded-lg bg-slate-950/60 p-3 text-sm leading-5 text-slate-300"><ChevronRight size={16} className="mt-0.5 shrink-0 text-amber-300" />{flag}</li>)}</ul>
        <div className="mt-4 flex flex-wrap gap-2"><button onClick={copySummary} type="button" className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-200 hover:bg-white/5">{copied ? 'Copied' : 'Copy deal summary'}</button><button onClick={() => { setDeal(initialDeal); setChecked([]); }} type="button" className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5"><RotateCcw size={13} /> Reset sample</button></div>
      </div>
      <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5"><div className="mb-4 flex items-center gap-2"><ClipboardCheck size={17} className="text-emerald-300" /><div><h2 className="font-semibold text-white">4 · NZ close-readiness checklist</h2><p className="text-xs text-slate-400">{completed} of {diligenceItems.length} marked for follow-up.</p></div></div>
        <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${completed / diligenceItems.length * 100}%` }} /></div>
        <div className="space-y-2">{diligenceItems.map((item) => { const done = checked.includes(item.id); return <details key={item.id} className="group rounded-lg border border-white/5 bg-slate-950/50"><summary className="flex cursor-pointer list-none items-center gap-2 p-3"><button type="button" aria-label={`${done ? 'Unmark' : 'Mark'} ${item.label}`} onClick={(event) => { event.preventDefault(); setChecked((items) => done ? items.filter((id) => id !== item.id) : [...items, item.id]); }} className={`grid h-5 w-5 shrink-0 place-items-center rounded border ${done ? 'border-emerald-400 bg-emerald-400 text-slate-950' : 'border-slate-600 text-transparent'}`}><Check size={13} /></button><span className={`flex-1 text-sm ${done ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{item.label}</span><ChevronRight size={14} className="text-slate-500 transition-transform group-open:rotate-90" /></summary><p className="px-10 pb-3 text-xs leading-5 text-slate-400">{item.detail}</p></details>; })}</div>
      </div>
    </section>

    <section id="closing-plan" className="scroll-mt-6 rounded-2xl border border-emerald-300/15 bg-emerald-950/20 p-5"><div className="flex items-start gap-3"><BadgeCheck size={19} className="mt-0.5 shrink-0 text-emerald-300" /><div><h2 className="font-semibold text-white">5 · Next actions before a close decision</h2><p className="mt-1 text-sm leading-6 text-slate-300">Reconcile the model to source evidence, obtain independent valuation and specialist advice, agree conditions precedent with your legal and finance teams, then record a human-approved proceed / renegotiate / pause decision. This tool does not contact counterparties, make offers or execute transactions.</p></div></div></section>
    <p className="px-1 text-[11px] leading-5 text-slate-500">Important: outputs are illustrative decision-support only and may be incomplete or inaccurate. Not an offer, valuation, financial product advice, legal or tax advice, planning advice, or a substitute for professional due diligence. Verify all market, legal and council information directly with authoritative sources and qualified New Zealand professionals.</p>
  </div>;
}
