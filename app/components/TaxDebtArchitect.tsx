'use client';

import { useMemo, useState } from 'react';
import { Activity, BadgeAlert, Calculator, CheckCircle2, LoaderCircle, Sparkles } from 'lucide-react';

type Entity = 'Look-Through Company (LTC)' | 'Limited Partnership (LP)' | 'Trust' | 'Corporate SPV';
type Tranche = 'Floating OCR-linked' | '2-year fixed swap' | '5-year fixed swap';

const entityOptions: Entity[] = ['Look-Through Company (LTC)', 'Limited Partnership (LP)', 'Trust', 'Corporate SPV'];
const trancheOptions: { key: Tranche; rate: number; description: string }[] = [
  { key: 'Floating OCR-linked', rate: 7.25, description: 'Floating assumption' },
  { key: '2-year fixed swap', rate: 6.85, description: '2-year fixed assumption' },
  { key: '5-year fixed swap', rate: 6.95, description: '5-year fixed assumption' },
];
const money = (value: number) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 }).format(Number.isFinite(value) ? value : 0);
const percent = (value: number) => `${(Number.isFinite(value) ? value : 0).toFixed(2)}%`;

function Slider({ label, value, min, max, step, onChange, format = String }: { label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void; format?: (value: number) => string }) {
  return <label className="block"><span className="mb-1 flex justify-between gap-3 text-xs text-slate-300"><span>{label}</span><strong className="text-white">{format(value)}</strong></span><input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="w-full accent-emerald-400" /><span className="flex justify-between text-[10px] text-slate-500"><span>{format(min)}</span><span>{format(max)}</span></span></label>;
}

function Result({ label, value, sub }: { label: string; value: string; sub: string }) {
  return <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4"><div className="text-[10px] uppercase tracking-[.15em] text-slate-500">{label}</div><div className="mt-2 text-xl font-semibold text-white">{value}</div><div className="mt-1 text-xs text-slate-400">{sub}</div></div>;
}

export default function TaxDebtArchitect() {
  const [purchasePrice, setPurchasePrice] = useState(4_000_000);
  const [chattelsSplit, setChattelsSplit] = useState(12);
  const [taxRate, setTaxRate] = useState(33);
  const [entity, setEntity] = useState<Entity>('Look-Through Company (LTC)');
  const [debt, setDebt] = useState(2_200_000);
  const [trancheWeights, setTrancheWeights] = useState<Record<Tranche, number>>({ 'Floating OCR-linked': 40, '2-year fixed swap': 35, '5-year fixed swap': 25 });
  const [mezzanine, setMezzanine] = useState(0);
  const [mezzRate, setMezzRate] = useState(11);
  const [brief, setBrief] = useState('');
  const [briefBusy, setBriefBusy] = useState(false);
  const [briefError, setBriefError] = useState('');

  const analysis = useMemo(() => {
    // Straight-line chattels estimate is an editable illustration, not an IRD depreciation determination.
    const chattelsBasis = purchasePrice * chattelsSplit / 100;
    const annualDepreciation = chattelsBasis * 0.15;
    const annualTaxSaved = annualDepreciation * taxRate / 100;
    const annualRent = purchasePrice * 0.07;
    const noi = annualRent * 0.72;
    const weightsTotal = Object.values(trancheWeights).reduce((sum, item) => sum + item, 0) || 1;
    const seniorInterest = trancheOptions.reduce((sum, tranche) => sum + debt * (trancheWeights[tranche.key] / weightsTotal) * tranche.rate / 100, 0);
    const mezzInterest = mezzanine * mezzRate / 100;
    const totalDebt = debt + mezzanine;
    const debtInterest = seniorInterest + mezzInterest;
    const taxableIncomeIllustration = Math.max(0, noi - debtInterest - annualDepreciation);
    const taxCost = taxableIncomeIllustration * taxRate / 100;
    const afterTaxCash = noi - debtInterest - taxCost;
    const netYield = purchasePrice > 0 ? afterTaxCash / purchasePrice * 100 : 0;
    const blendedCost = totalDebt > 0 ? debtInterest / totalDebt * 100 : 0;
    const monthlySurplus = (noi - debtInterest) / 12;
    const breakEvenCeiling = totalDebt > 0 ? Math.max(0, (noi / 1.25 - debtInterest) / totalDebt * 100 + blendedCost) : 0;
    const mix = trancheOptions.map((item) => `${item.key}: ${Math.round(trancheWeights[item.key] / weightsTotal * 100)}% at ${percent(item.rate)}`).join('; ');
    return { annualDepreciation, annualTaxSaved, netYield, blendedCost, monthlySurplus, breakEvenCeiling, mix, noi, debtInterest, taxCost };
  }, [purchasePrice, chattelsSplit, taxRate, debt, trancheWeights, mezzanine, mezzRate]);

  async function generateBrief() {
    setBriefBusy(true);
    setBriefError('');
    setBrief('');
    const prompt = `Prepare an actionable preliminary New Zealand tax, GST and entity structuring checklist for the user's NZ property investment, to take to an NZ tax lawyer and chartered accountant. Address (1) Compulsory Zero-Rating (CZR) of GST on land transactions: purchaser/vendor registration, taxable activity, intended use, required representations/evidence, settlement and agreement wording to confirm; (2) interest deductibility checks including current rules, business purpose, tracing, restrictions and evidence; (3) investor withholding tax including RWT and AIL where relevant; (4) SPV/entity governance, investor rights, director/partner/trustee duties, records and approvals. Tailor questions to the deal facts below, clearly distinguish verified user inputs from assumptions, list documents/questions/actions, and flag points requiring professional confirmation. Explicitly state this is preliminary structuring guidance, not formal tax or legal advice, and do not claim a definitive tax outcome. Use practical NZ English and do not mention platform ownership.\n\nDeal facts and model assumptions: ${JSON.stringify({ purchasePriceNZD: purchasePrice, chattelsSplitPercent: chattelsSplit, marginalTaxRatePercent: taxRate, selectedEntity: entity, seniorDebtNZD: debt, trancheAllocation: analysis.mix, seniorDebtAssumedRates: trancheOptions.map((item) => ({ tranche: item.key, assumedRatePercent: item.rate })), mezzanineDebtNZD: mezzanine, mezzanineRatePercent: mezzRate, illustrativeAnnualDepreciationNZD: analysis.annualDepreciation, illustrativeAnnualTaxSavedNZD: analysis.annualTaxSaved, noiAssumptionNZD: analysis.noi })}`;
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: [{ role: 'user', content: prompt }], context: 'Produce a New Zealand professional-adviser briefing checklist. Maintain the preliminary-guidance disclaimer.' }) });
      const data = await response.json() as { reply?: string };
      if (!response.ok || !data.reply) throw new Error(data.reply || 'Brief service returned no response.');
      setBrief(data.reply);
    } catch (error) {
      setBriefError(error instanceof Error ? error.message : 'Unable to generate the brief. Please try again.');
    } finally {
      setBriefBusy(false);
    }
  }

  return <div id="tax-debt-architect" className="scroll-mt-6 space-y-5">
    <header className="rounded-2xl border border-violet-300/20 bg-gradient-to-br from-violet-950/60 via-slate-900 to-slate-950 p-5 sm:p-7"><div className="flex items-center gap-2 text-xs uppercase tracking-[.18em] text-violet-200"><Sparkles size={15} /> NZ tax · cashflow · financing</div><h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">Tax &amp; Debt Architect</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">Explore illustrative chattels, after-tax cashflow and debt-tranche scenarios. Treat all tax classifications, rates and outputs as assumptions for verification by a New Zealand chartered accountant, tax lawyer and lender.</p></header>

    <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5"><div className="mb-5 flex items-center gap-2"><Calculator size={17} className="text-emerald-300" /><div><h2 className="font-semibold text-white">1 · Chattels depreciation &amp; after-tax cashflow</h2><p className="text-xs text-slate-400">The model assumes 15% straight-line depreciation on the entered chattels allocation; confirm asset values and applicable IRD rates.</p></div></div>
      <div className="grid gap-x-8 gap-y-5 lg:grid-cols-2"><div className="space-y-5"><Slider label="Property purchase price (NZD)" value={purchasePrice} min={500_000} max={20_000_000} step={100_000} onChange={setPurchasePrice} format={money} /><Slider label="Commercial fit-out / chattels split" value={chattelsSplit} min={0} max={40} step={1} onChange={setChattelsSplit} format={(v) => `${v}%`} /><Slider label="Marginal tax rate" value={taxRate} min={17.5} max={39} step={0.5} onChange={setTaxRate} format={(v) => `${v}%`} /><label className="block text-xs text-slate-300">Ownership entity<select value={entity} onChange={(event) => setEntity(event.target.value as Entity)} className="mt-1.5 block w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white">{entityOptions.map((option) => <option key={option}>{option}</option>)}</select></label></div>
        <div className="grid gap-3 sm:grid-cols-2"><Result label="Annual non-cash depreciation shield" value={money(analysis.annualDepreciation)} sub={`${money(purchasePrice * chattelsSplit / 100)} assumed chattels basis × 15%`} /><Result label="Illustrative annual tax saved" value={money(analysis.annualTaxSaved)} sub={`Depreciation × ${taxRate}% assumed marginal rate`} /><Result label="True after-tax net yield" value={percent(analysis.netYield)} sub={`${entity} selected · annual after-tax cash / purchase price`} /><Result label="Illustrative taxable-income tax" value={money(analysis.taxCost)} sub="Simplified NOI less interest and depreciation model" /></div></div>
      <p className="mt-4 flex gap-2 rounded-lg border border-amber-300/15 bg-amber-950/20 p-3 text-xs leading-5 text-amber-100/80"><BadgeAlert size={15} className="mt-0.5 shrink-0 text-amber-300" />Illustrative only. Purchase price is not necessarily a chattels tax basis; entity-level tax treatment, depreciation eligibility/rates, loss use, GST and tax attribution vary. Obtain a chattels valuation and NZ chartered accountant verification before relying on any result.</p>
    </section>

    <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5"><div className="mb-5 flex items-center gap-2"><Activity size={17} className="text-sky-300" /><div><h2 className="font-semibold text-white">2 · Multi-tranche debt &amp; hedging optimizer</h2><p className="text-xs text-slate-400">Illustrative rates are editable planning assumptions; actual bank swap pricing and OCR terms vary.</p></div></div>
      <div className="grid gap-5 lg:grid-cols-2"><div className="space-y-5"><Slider label="Senior bank debt" value={debt} min={0} max={10_000_000} step={50_000} onChange={setDebt} format={money} />{trancheOptions.map((tranche) => <div key={tranche.key} className="rounded-lg border border-white/5 bg-slate-950/40 p-3"><Slider label={`${tranche.key} allocation · ${tranche.description} ${percent(tranche.rate)}`} value={trancheWeights[tranche.key]} min={0} max={100} step={1} onChange={(value) => setTrancheWeights((current) => ({ ...current, [tranche.key]: value }))} format={(v) => `${v}% mix weight`} /></div>)}<div className="grid gap-4 sm:grid-cols-2"><Slider label="Mezzanine / wholesale note" value={mezzanine} min={0} max={3_000_000} step={25_000} onChange={setMezzanine} format={money} /><Slider label="Mezzanine interest assumption" value={mezzRate} min={5} max={20} step={0.25} onChange={setMezzRate} format={(v) => `${v}%`} /></div></div>
        <div className="grid content-start gap-3 sm:grid-cols-2"><Result label="Blended cost of debt" value={percent(analysis.blendedCost)} sub="Interest-weighted across senior and mezzanine debt" /><Result label="Monthly cashflow surplus" value={money(analysis.monthlySurplus)} sub="Assumed NOI less interest, divided by 12; before tax/capex" /><Result label="Break-even rate ceiling" value={percent(analysis.breakEvenCeiling)} sub="Parallel debt-rate shock level at 1.25x simplified interest-only DSCR" /><Result label="Debt service coverage" value={`${(analysis.debtInterest > 0 ? analysis.noi / analysis.debtInterest : 0).toFixed(2)}x`} sub="Assumed NOI ÷ annual interest cost" /></div></div>
      <p className="mt-4 text-xs leading-5 text-slate-400">Tranche mix is normalized from the three slider weights. The break-even rate is a simplified interest-only stress ceiling using modeled NOI and total debt; it does not account for amortisation, fees, hedging break costs, covenants or lender methodology.</p>
    </section>

    <section className="rounded-2xl border border-white/10 bg-slate-900/70 p-5"><div className="mb-3 flex items-center gap-2"><Sparkles size={17} className="text-violet-300" /><div><h2 className="font-semibold text-white">3 · NZ tax, GST zero-rating &amp; entity structuring brief</h2><p className="text-xs text-slate-400">Generate an adviser-ready preliminary checklist using the Gemini-backed /api/chat route.</p></div></div>
      <button type="button" disabled={briefBusy} onClick={generateBrief} className="inline-flex items-center gap-2 rounded-lg bg-violet-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-violet-300 disabled:cursor-wait disabled:opacity-70">{briefBusy ? <LoaderCircle size={16} className="animate-spin" /> : <Sparkles size={16} />}{briefBusy ? 'Generating brief…' : 'Generate NZ Tax & Structuring Brief'}</button>
      {briefError && <p role="alert" className="mt-3 rounded-lg border border-rose-300/20 bg-rose-950/30 p-3 text-sm text-rose-200">{briefError}</p>}
      {brief && <div className="mt-4 whitespace-pre-wrap rounded-xl border border-violet-300/15 bg-slate-950/70 p-4 text-sm leading-6 text-slate-200">{brief}</div>}
      <p className="mt-3 flex gap-2 text-xs leading-5 text-slate-500"><CheckCircle2 size={14} className="mt-0.5 shrink-0" />Preliminary structuring guidance only—not formal tax or legal advice. Verify CZR, interest deductibility, RWT / AIL and entity governance with qualified NZ advisers.</p>
    </section>
  </div>;
}
