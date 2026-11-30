'use client';

import { FormEvent, useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, LoaderCircle, Sparkles } from 'lucide-react';

type SaleProperty = {
  address: string;
  bedrooms: number;
  floorArea: number;
  landArea: number;
  cv: number;
  standoutFeatures: string;
};
type Strategy = 'Deadline Sale' | 'Auction' | 'Negotiation' | 'Set Price';

const DEFAULT_PROPERTY: SaleProperty = {
  address: '', bedrooms: 3, floorArea: 140, landArea: 450, cv: 850000, standoutFeatures: '',
};
const CHECKLIST = [
  'Council LIM report',
  "Builder's inspection report",
  'Healthy Homes compliance certificate',
  'Title and cross-lease / unit title check',
  'Virtual staging / twilight photography',
  'Pre-approved sale and purchase agreement with solicitor',
] as const;
const STRATEGIES: Record<Strategy, { days: number; adjustment: number; note: string }> = {
  'Deadline Sale': { days: 24, adjustment: 1.015, note: 'Creates a clear response date; allow enough time for informed offers.' },
  Auction: { days: 21, adjustment: 1.04, note: 'Competitive bidding format; suitability depends on demand and vendor instructions.' },
  Negotiation: { days: 35, adjustment: 1, note: 'Flexible process; manage price discovery and follow-up carefully.' },
  'Set Price': { days: 28, adjustment: 0.99, note: 'Clear price signal; review against current comparable sales.' },
};
const CHECKLIST_DAYS = [3, 2, 2, 2, 2, 3];
const card = 'rounded-2xl border border-emerald-400/25 bg-slate-900/50 p-4 shadow-[0_12px_60px_-36px_rgba(16,185,129,.3)] backdrop-blur-2xl';

function money(amount: number) {
  return new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 }).format(amount);
}

export default function HeartbeatSaleEngine() {
  const [property, setProperty] = useState<SaleProperty>(DEFAULT_PROPERTY);
  const [selectedStrategy, setSelectedStrategy] = useState<Strategy>('Deadline Sale');
  const [commissionPct, setCommissionPct] = useState(3.5);
  const [legalFees, setLegalFees] = useState(2500);
  const [checklist, setChecklist] = useState<boolean[]>(Array(CHECKLIST.length).fill(false));
  const [listing, setListing] = useState('');
  const [objection, setObjection] = useState('');
  const [objectionReply, setObjectionReply] = useState('');
  const [loading, setLoading] = useState<'listing' | 'urgency' | 'objection' | null>(null);
  const [error, setError] = useState('');

  const score = Math.round(checklist.filter(Boolean).length / CHECKLIST.length * 100);
  const velocityDays = checklist.reduce((days, ready, index) => days + (ready ? CHECKLIST_DAYS[index] : 0), 0);
  const strategy = STRATEGIES[selectedStrategy];
  const guidePrice = property.cv * strategy.adjustment;
  const commission = guidePrice * commissionPct / 100;
  const netProceeds = Math.max(0, guidePrice - commission - legalFees);
  const estimatedDays = Math.max(7, strategy.days - velocityDays);
  const addressSummary = property.address.trim() || 'Unspecified property';
  const telemetry = useMemo(() => ({
    address: addressSummary,
    bedrooms: property.bedrooms,
    floor_area_sqm: property.floorArea,
    land_area_sqm: property.landArea,
    council_cv_nzd: property.cv,
    standout_features: property.standoutFeatures,
    sale_method: selectedStrategy,
    readiness_score_percent: score,
    estimated_days_on_market: estimatedDays,
    guide_price_estimate_nzd: Math.round(guidePrice),
  }), [addressSummary, property, selectedStrategy, score, estimatedDays, guidePrice]);

  async function askAI(prompt: string): Promise<string> {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: prompt }],
        context: `Heartbeat Sale Engine live property data: ${JSON.stringify(telemetry)}. Treat estimates as assumptions; do not invent comparable evidence or promise an outcome.`,
      }),
    });
    const data = await response.json() as { reply?: string; error?: string };
    if (!response.ok) throw new Error(data.reply || data.error || 'AI request failed.');
    return data.reply || 'No response was returned.';
  }

  async function generateListing(event: FormEvent) {
    event.preventDefault();
    setError(''); setLoading('listing');
    try {
      const content = await askAI(`Create a New Zealand residential property launch pack for ${addressSummary}. Provide (a) a Trade Me / realestate.co.nz headline and emotionally engaging but factual story description, (b) a 30-second vertical video script, (c) a Facebook / Google ad set with audience hypotheses and compliant copy, and (d) a VIP open-home SMS and email. Property facts: ${JSON.stringify(telemetry)}. Do not invent features, comparable sales, guarantees or legal claims; use placeholders for missing information.`);
      setListing(content);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Listing generation failed.');
    } finally { setLoading(null); }
  }

  async function generateUrgency() {
    setError(''); setLoading('urgency');
    try {
      const content = await askAI(`Build a fair, accurate buyer-urgency and multi-offer communication playbook for a New Zealand residential sale using this live scenario: ${JSON.stringify({ ...telemetry, strategy: selectedStrategy, daysEstimate: estimatedDays, netProceedsEstimate: Math.round(netProceeds) })}. Recommend a 7–14 day campaign only if market response supports it. Never fabricate competing interest, create false scarcity, or pressure buyers to waive due diligence or finance conditions.`);
      setListing(content);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Playbook generation failed.');
    } finally { setLoading(null); }
  }

  async function closeObjection(event: FormEvent) {
    event.preventDefault();
    if (!objection.trim()) return;
    setError(''); setLoading('objection');
    try {
      const response = await askAI(`A buyer has raised this concern: "${objection.trim()}". For the property context ${JSON.stringify(telemetry)}, give: 1) an empathetic, truthful verbal response; 2) one or two optional, vendor-approved structural concessions; 3) a clear counter-offer script. Do not recommend misleading claims, legal pressure, misrepresenting defects, or promising an unconditional signature. Encourage appropriate inspection, legal and finance review.`);
      setObjectionReply(response);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Negotiation assistant failed.');
    } finally { setLoading(null); }
  }

  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); }
    catch { setError('Clipboard access is unavailable in this browser.'); }
  }

  return <main className="space-y-5 text-slate-100">
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-[8px] uppercase tracking-[.22em] text-emerald-400">Rapid-sale workspace</p><h1 className="mt-1 text-2xl font-semibold">Heartbeat Sale Engine</h1><p className="mt-1 text-[10px] text-slate-400">Listing creative, sale readiness and negotiation support in one workflow.</p></div>
      <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/5 px-3 py-2 text-[9px] tabular-nums text-emerald-300">Readiness {score}% · {estimatedDays} estimated campaign days</div>
    </header>

    <div className="grid gap-4 xl:grid-cols-2">
      <section className={card}>
        <div className="mb-3 text-[8px] uppercase tracking-[.2em] text-cyan-300">Property intake</div>
        <form onSubmit={generateListing} className="space-y-3">
          <label className="block text-[9px] text-slate-400">Address / suburb<input value={property.address} onChange={e=>setProperty({...property,address:e.target.value})} placeholder="e.g. Lower Hutt, Wellington" required className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-[10px] text-white"/></label>
          <div className="grid grid-cols-2 gap-2">{([['Bedrooms','bedrooms',0,20],['Floor area (sqm)','floorArea',0,5000],['Land area (sqm)','landArea',0,50000],['RV / CV (NZD)','cv',0,100000000]] as const).map(([label,key,min,max])=><label key={key} className="text-[9px] text-slate-400">{label}<input type="number" min={min} max={max} value={property[key]} onChange={e=>setProperty({...property,[key]:Number(e.target.value)})} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-[10px] tabular-nums text-white"/></label>)}</div>
          <label className="block text-[9px] text-slate-400">Standout features<textarea value={property.standoutFeatures} onChange={e=>setProperty({...property,standoutFeatures:e.target.value})} maxLength={1500} placeholder="Only add verified details: renovation, outlook, transport, outdoor space…" className="mt-1 h-20 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-[10px] text-white"/></label>
          <button disabled={loading!==null} className="flex items-center gap-2 rounded-lg bg-emerald-400/10 px-4 py-2 text-[9px] text-emerald-300 disabled:opacity-40"><Sparkles size={12}/>{loading==='listing'?'Generating…':'Generate 60-second listing pack'}</button>
        </form>
      </section>

      <section className={card}>
        <div className="mb-3 flex items-center justify-between"><div><p className="text-[8px] uppercase tracking-[.2em] text-amber-300">Pre-sale readiness</p><h2 className="mt-1 text-sm font-semibold">Friction-elimination checklist</h2></div><div className="text-right"><b className="text-xl tabular-nums text-emerald-300">{score}%</b><div className="text-[8px] text-slate-500">Heartbeat Sale Velocity</div></div></div>
        <div className="mb-3 h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all" style={{width:`${score}%`}}/></div>
        <div className="space-y-2">{CHECKLIST.map((item,index)=><label key={item} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/50 p-2 text-[9px] text-slate-300"><input type="checkbox" checked={checklist[index]} onChange={e=>setChecklist(old=>old.map((ready,i)=>i===index?e.target.checked:ready))} className="accent-emerald-400"/><span className="flex-1">{item}</span><span className="tabular-nums text-emerald-300">−{CHECKLIST_DAYS[index]}d</span></label>)}</div>
        <p className="mt-3 text-[8px] leading-relaxed text-slate-500">Readiness is a workflow indicator, not a promise of sale timing. Time savings are illustrative; market response varies.</p>
      </section>
    </div>

    <div className="grid gap-4 xl:grid-cols-2">
      <section className={card}>
        <div className="mb-3 text-[8px] uppercase tracking-[.2em] text-cyan-300">Pricing & campaign strategy</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-[9px] text-slate-400">Sale method<select value={selectedStrategy} onChange={e=>setSelectedStrategy(e.target.value as Strategy)} className="mt-1 block w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-[10px] text-white">{Object.keys(STRATEGIES).map(name=><option key={name}>{name}</option>)}</select></label>
          <label className="text-[9px] text-slate-400">Estimated agency commission · {commissionPct.toFixed(2)}%<input type="range" min="1" max="6" step="0.1" value={commissionPct} onChange={e=>setCommissionPct(Number(e.target.value))} className="mt-2 w-full accent-cyan-400"/></label>
          <label className="text-[9px] text-slate-400">Estimated legal fees · {money(legalFees)}<input type="range" min="1000" max="10000" step="250" value={legalFees} onChange={e=>setLegalFees(Number(e.target.value))} className="mt-2 w-full accent-amber-400"/></label>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">{[['Indicative guide',money(guidePrice)],['Net vendor proceeds',money(netProceeds)],['Days on market',`${estimatedDays} days`]].map(([label,value])=><div key={label} className="rounded-lg border border-slate-800 bg-slate-950/70 p-3"><div className="text-[8px] text-slate-500">{label}</div><b className="mt-1 block text-[11px] tabular-nums text-emerald-300">{value}</b></div>)}</div>
        <p className="mt-2 text-[8px] text-slate-500">{strategy.note} Estimate uses CV as a scenario anchor, not a valuation or comparable-sales analysis.</p>
        <button disabled={loading!==null} onClick={()=>void generateUrgency()} className="mt-3 flex items-center gap-2 rounded-lg border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-[9px] text-amber-200 disabled:opacity-40"><Sparkles size={11}/>{loading==='urgency'?'Generating playbook…':'Generate buyer urgency playbook'}</button>
      </section>

      <section className={card}>
        <div className="mb-3 text-[8px] uppercase tracking-[.2em] text-rose-300">Buyer objection assistant</div>
        <form onSubmit={closeObjection} className="space-y-2"><label className="block text-[9px] text-slate-400">Buyer concern<textarea value={objection} onChange={e=>setObjection(e.target.value)} maxLength={1200} placeholder="e.g. Needs a new roof, waiting on finance, asking price feels high…" className="mt-1 h-20 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-[10px] text-white"/></label><button disabled={loading!==null||!objection.trim()} className="flex items-center gap-2 rounded-lg bg-rose-400/10 px-3 py-2 text-[9px] text-rose-200 disabled:opacity-40"><ArrowRight size={11}/>{loading==='objection'?'Preparing options…':'Draft response & counter-offer'}</button></form>
        {objectionReply&&<div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/70 p-3"><pre className="whitespace-pre-wrap text-[9px] leading-relaxed text-slate-300">{objectionReply}</pre><button onClick={()=>void copy(objectionReply)} className="mt-2 flex items-center gap-1 text-[8px] text-cyan-300"><Copy size={10}/>Copy response</button></div>}
        <p className="mt-2 text-[8px] text-slate-600">Use accurate disclosures and vendor-approved terms. Do not pressure buyers to waive finance, inspection or legal review.</p>
      </section>
    </div>

    {error&&<p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/5 p-3 text-[9px] text-rose-200">{error}</p>}
    {listing&&<section className={`${card} print:hidden`}><div className="mb-3 flex items-center justify-between"><div><p className="text-[8px] uppercase tracking-[.2em] text-emerald-400">AI campaign draft</p><h2 className="mt-1 text-sm font-semibold">{addressSummary}</h2></div><button onClick={()=>void copy(listing)} className="flex items-center gap-1 rounded border border-slate-700 px-3 py-2 text-[8px] text-slate-300"><Copy size={10}/>Copy</button></div><pre className="max-h-[520px] overflow-auto whitespace-pre-wrap text-[9px] leading-relaxed text-slate-300">{listing}</pre></section>}
    <div className="text-[7px] text-slate-600">Pricing, proceeds and timing are indicative scenarios only. Obtain qualified legal and property advice before relying on campaign or transaction outputs.</div>
  </main>;
}
