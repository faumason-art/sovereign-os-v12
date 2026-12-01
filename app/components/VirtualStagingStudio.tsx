'use client';

import { FormEvent, useState } from 'react';
import { Calculator, Sparkles } from 'lucide-react';

type PropertyType = 'Modern NZ Townhouse' | 'Lower Hutt Character Villa' | 'Auckland Waterfront Penthouse' | 'Commercial Office Fit-Out' | 'Industrial Tech Hub';
type DesignStyle = 'Scandi-Coastal Minimalist' | 'Luxury Architectural Dark' | 'Executive Corporate' | 'High-Yield Co-Living';
type RenovationTier = 'Cosmetic Refresh' | 'Mid-Range Structural' | 'Luxury Architectural';

const PROPERTY_TYPES: PropertyType[] = ['Modern NZ Townhouse', 'Lower Hutt Character Villa', 'Auckland Waterfront Penthouse', 'Commercial Office Fit-Out', 'Industrial Tech Hub'];
const DESIGN_STYLES: DesignStyle[] = ['Scandi-Coastal Minimalist', 'Luxury Architectural Dark', 'Executive Corporate', 'High-Yield Co-Living'];
const TIER_RATE: Record<RenovationTier, number> = { 'Cosmetic Refresh': 850, 'Mid-Range Structural': 1850, 'Luxury Architectural': 3200 };
const card = 'rounded-2xl border border-emerald-400/25 bg-slate-900/50 p-4 shadow-[0_12px_60px_-36px_rgba(16,185,129,.32)] backdrop-blur-2xl';
const nzd = (amount: number) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 }).format(amount);

export default function VirtualStagingStudio() {
  const [propertyType, setPropertyType] = useState<PropertyType>('Modern NZ Townhouse');
  const [style, setStyle] = useState<DesignStyle>('Scandi-Coastal Minimalist');
  const [area, setArea] = useState(145);
  const [tier, setTier] = useState<RenovationTier>('Mid-Range Structural');
  const [subdivision, setSubdivision] = useState(false);
  const [currentValue, setCurrentValue] = useState(850000);
  const [upliftRate, setUpliftRate] = useState(18);
  const [location, setLocation] = useState('Lower Hutt, Wellington');
  const [siteArea, setSiteArea] = useState(520);
  const [frontage, setFrontage] = useState(16);
  const [staging, setStaging] = useState('');
  const [feasibility, setFeasibility] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const baseBuild = area * TIER_RATE[tier];
  const subdivisionCost = subdivision ? 185000 : 0;
  const contingency = (baseBuild + subdivisionCost) * 0.15;
  const totalBudget = baseBuild + subdivisionCost + contingency;
  const valueUplift = currentValue * upliftRate / 100;
  const netEquityCreated = valueUplift - totalBudget;
  const buyerAppeal = Math.min(98, Math.round(62 + (style.length % 13) + (propertyType.length % 9) + (upliftRate > 15 ? 7 : 0)));

  async function askAI(prompt: string): Promise<string> {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: prompt }],
        context: JSON.stringify({ propertyType, style, areaSqm: area, renovationTier: tier, location, siteAreaSqm: siteArea, frontageMetres: frontage, subdivision, currentValueNZD: currentValue, estimatedBudgetNZD: totalBudget, indicativeValueUpliftNZD: valueUplift }),
      }),
    });
    const data = await response.json() as { reply?: string };
    if (!response.ok || !data.reply) throw new Error(data.reply || 'AI request failed.');
    return data.reply;
  }

  async function createStaging() {
    setError('');
    setBusy(true);
    try {
      setStaging(await askAI(`Create a photorealistic interior and exterior concept brief for a ${propertyType} in ${location}, using ${style} design. Return an image-generation prompt and a before/after renovation impact card covering visual changes, buyer persona, emotional appeal, materials and lighting. Do not claim to generate an image. State that the appeal score is illustrative, not measured.`));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Staging brief failed.');
    } finally {
      setBusy(false);
    }
  }

  async function assessSite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      setFeasibility(await askAI(`Prepare an actionable New Zealand medium-density and minor-subdivision feasibility instruction brief for ${location}. Inputs: site area ${siteArea} sqm, frontage ${frontage} metres, property type ${propertyType}. Identify district-plan controls to verify: height-in-relation-to-boundary, permeable surface coverage, parking, access, servicing and infrastructure connections. List evidence, planner/architect workstreams, constraints and council pre-application questions. This is preliminary guidance, not a consent determination or verified planning rule.`));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Feasibility request failed.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="space-y-5 text-slate-100">
    <header>
      <div className="text-[8px] uppercase tracking-[.22em] text-emerald-400">AI staging · renovation · planning</div>
      <h1 className="mt-1 text-2xl font-semibold">AI Staging &amp; Development Studio</h1>
      <p className="mt-1 text-sm text-slate-400">Explore visual concepts, indicative renovation costs and council due-diligence questions.</p>
    </header>
    <div className="grid gap-4 xl:grid-cols-2">
      <section className={card}>
        <div className="mb-4">
          <div className="text-[8px] uppercase tracking-[.2em] text-cyan-300">Concept generator</div>
          <h2 className="mt-1 text-sm font-semibold">Interior staging &amp; facade brief</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-[9px] text-slate-400">Property type<select value={propertyType} onChange={(event) => setPropertyType(event.target.value as PropertyType)} className="mt-1 block w-full rounded border border-slate-700 bg-slate-950 px-2 py-2 text-[9px]">{PROPERTY_TYPES.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="text-[9px] text-slate-400">Design style<select value={style} onChange={(event) => setStyle(event.target.value as DesignStyle)} className="mt-1 block w-full rounded border border-slate-700 bg-slate-950 px-2 py-2 text-[9px]">{DESIGN_STYLES.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="text-[9px] text-slate-400">Location<input value={location} onChange={(event) => setLocation(event.target.value)} className="mt-1 block w-full rounded border border-slate-700 bg-slate-950 px-2 py-2 text-[9px]" /></label>
          <label className="text-[9px] text-slate-400">Floor area · {area} sqm<input type="range" min="30" max="1500" step="5" value={area} onChange={(event) => setArea(Number(event.target.value))} className="mt-3 block w-full accent-cyan-400" /></label>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3"><div className="text-[8px] text-slate-500">Buyer appeal heuristic</div><b className="mt-1 block text-xl tabular-nums text-cyan-300">{buyerAppeal}/100</b></div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3"><div className="text-[8px] text-slate-500">Selected concept</div><b className="mt-1 block text-[9px] text-emerald-300">{style}</b></div>
        </div>
        <button type="button" disabled={busy} onClick={() => void createStaging()} className="mt-3 flex items-center gap-2 rounded-lg bg-cyan-400/10 px-3 py-2 text-[9px] text-cyan-200 disabled:opacity-40"><Sparkles size={11} />{busy ? 'Generating…' : 'Generate before / after staging brief'}</button>
        {staging && <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-[9px] leading-relaxed text-slate-300">{staging}</pre>}
      </section>

      <section className={card}>
        <div className="mb-4">
          <div className="text-[8px] uppercase tracking-[.2em] text-amber-300">Indicative cost planning</div>
          <h2 className="mt-1 text-sm font-semibold">NZ Quantity Surveyor Estimator</h2>
        </div>
        <label className="block text-[9px] text-slate-400">Renovation tier<select value={tier} onChange={(event) => setTier(event.target.value as RenovationTier)} className="mt-1 block w-full rounded border border-slate-700 bg-slate-950 px-2 py-2 text-[9px]">{(Object.keys(TIER_RATE) as RenovationTier[]).map((item) => <option key={item}>{item} · ${TIER_RATE[item].toLocaleString()}/sqm</option>)}</select></label>
        <label className="mt-3 block text-[9px] text-slate-400"><input type="checkbox" checked={subdivision} onChange={(event) => setSubdivision(event.target.checked)} className="mr-2 accent-emerald-400" />Include minor-dwelling allowance</label>
        <div className="mt-4 grid grid-cols-2 gap-2">{[['Base works', nzd(baseBuild)], ['15% contingency', nzd(contingency)], ['Total build budget', nzd(totalBudget)], ['Indicative uplift', nzd(valueUplift)], ['Net equity created', nzd(netEquityCreated)]].map(([label, value]) => <div key={label} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3"><div className="text-[7px] text-slate-500">{label}</div><b className="mt-1 block text-[10px] tabular-nums text-slate-100">{value}</b></div>)}</div>
        <label className="mt-3 block text-[8px] text-slate-500">Current value · {nzd(currentValue)}<input type="range" min="200000" max="5000000" step="10000" value={currentValue} onChange={(event) => setCurrentValue(Number(event.target.value))} className="mt-1 w-full" /></label>
        <label className="mt-2 block text-[8px] text-slate-500">Scenario uplift · {upliftRate}%<input type="range" min="0" max="50" step="1" value={upliftRate} onChange={(event) => setUpliftRate(Number(event.target.value))} className="mt-1 w-full" /></label>
      </section>
    </div>

    <section className={card}>
      <div className="mb-3">
        <div className="text-[8px] uppercase tracking-[.2em] text-emerald-400">AI resource-consent architect</div>
        <h2 className="mt-1 text-sm font-semibold">NZ Medium-Density / Subdivision Feasibility</h2>
      </div>
      <form onSubmit={assessSite} className="grid gap-3 sm:grid-cols-[1fr_150px_150px_auto]">
        <label className="text-[8px] text-slate-400">Site location<input value={location} onChange={(event) => setLocation(event.target.value)} required className="mt-1 block w-full rounded border border-slate-700 bg-slate-950 px-2 py-2 text-[9px]" /></label>
        <label className="text-[8px] text-slate-400">Site area · sqm<input type="number" min="1" value={siteArea} onChange={(event) => setSiteArea(Number(event.target.value))} className="mt-1 block w-full rounded border border-slate-700 bg-slate-950 px-2 py-2 text-[9px]" /></label>
        <label className="text-[8px] text-slate-400">Frontage · metres<input type="number" min="1" step="0.1" value={frontage} onChange={(event) => setFrontage(Number(event.target.value))} className="mt-1 block w-full rounded border border-slate-700 bg-slate-950 px-2 py-2 text-[9px]" /></label>
        <button type="submit" disabled={busy} className="self-end rounded-lg bg-emerald-400/10 px-4 py-2 text-[8px] text-emerald-300 disabled:opacity-40">Run feasibility</button>
      </form>
      {feasibility && <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-[9px] leading-relaxed text-slate-300">{feasibility}</pre>}
    </section>
    {error && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/5 p-3 text-[9px] text-rose-200">{error}</p>}
    <div className="flex items-center gap-2 text-[9px] text-slate-500"><Calculator size={13} />All budgets, appeal scores and uplift figures are illustrative assumptions—not a quantity survey, valuation, planning determination or advice.</div>
  </main>;
}
