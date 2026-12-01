'use client';

import { useMemo, useState } from 'react';
import { ArrowRight, Play, Search } from 'lucide-react';

type Deal = { name: string; location: string; value: number; yield: number; occupancy: number; zone: string; walt: number; nla: number };
type Category = 'Underwriting' | 'Fractional SPV' | 'NZ Council Zoning' | 'Investor Pitching' | 'Tax & Depreciation' | 'Legal Term Sheets' | 'Growth Funnels' | 'Risk Auditing';
type Props = { deal: Deal; lvr: number; interestRate: number; currency: string; fxRate: number };
type Tool = { id: string; category: Category; title: string; prompt: string };

const TITLES: Record<Category, string[]> = {
  Underwriting: ['Investment Snapshot', 'Income Quality Review', 'Five-Year Cash Flow', 'Debt Capacity Analysis', 'DSCR Sensitivity', 'Cap Rate Scenario'],
  'Fractional SPV': ['SPV Overview', 'Ownership Allocation', 'Investor Unit Schedule', 'Capital Call Plan', 'Distribution Waterfall'],
  'NZ Council Zoning': ['Planning Due-Diligence Checklist', 'District Plan Questions', 'Permitted Use Review', 'Height and Density Scan', 'Heritage Constraint Checklist'],
  'Investor Pitching': ['Investment Thesis', 'Executive Deal Summary', 'Investor FAQ', 'Portfolio Update Draft', 'Risk Disclosure Summary'],
  'Tax & Depreciation': ['Tax Due-Diligence Questions', 'Depreciation Information Checklist', 'Building Component Register Plan', 'GST Review Questions'],
  'Legal Term Sheets': ['Indicative Term Sheet Outline', 'Conditions Precedent List', 'Governance Terms Checklist', 'Distribution Terms Outline'],
  'Growth Funnels': ['Investor Funnel Map', 'Audience Segmentation', 'Lead Qualification Scorecard', 'Nurture Email Sequence'],
  'Risk Auditing': ['Enterprise Risk Register', 'Due-Diligence Gap Analysis', 'Liquidity Risk Review', 'Interest Rate Risk Memo'],
};
const categories = Object.keys(TITLES) as Category[];
const tools: Tool[] = categories.flatMap((category, categoryIndex) => TITLES[category].map((title, index) => ({
  id: `${categoryIndex + 1}-${index + 1}`,
  category,
  title,
  prompt: `Prepare a concise, decision-support ${title.toLowerCase()} for a New Zealand commercial property investment. State assumptions, list evidence to verify, and do not invent market facts or present this as professional advice.`,
})));
const chainPresets = [
  { label: 'Acquisition review', titles: ['Investment Snapshot', 'Five-Year Cash Flow', 'DSCR Sensitivity'] },
  { label: 'Council diligence', titles: ['Permitted Use Review', 'District Plan Questions', 'Planning Due-Diligence Checklist'] },
  { label: 'SPV preparation', titles: ['SPV Overview', 'Distribution Waterfall', 'Governance Terms Checklist'] },
];
const glass = 'rounded-2xl border border-emerald-400/25 bg-slate-900/50 p-4 shadow-[0_12px_60px_-36px_rgba(16,185,129,.35)] backdrop-blur-2xl';

export default function OmniSuitePro({ deal, lvr, interestRate, currency, fxRate }: Props) {
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [result, setResult] = useState('');
  const formatMoney = (amount: number) => new Intl.NumberFormat('en-NZ', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount * fxRate);
  const visible = useMemo(() => tools.filter((tool) => (category === 'All' || tool.category === category) && `${tool.title} ${tool.category}`.toLowerCase().includes(query.toLowerCase())), [category, query]);

  async function runTitles(titles: string[]) {
    if (busy) return;
    setBusy(true);
    setResult('');
    setStatus('Generating workspace brief…');
    try {
      const selected = titles.map((title) => tools.find((tool) => tool.title === title)).filter((tool): tool is Tool => Boolean(tool));
      const prompt = selected.map((tool) => `## ${tool.title}\n${tool.prompt}`).join('\n\n');
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: prompt || 'Prepare a useful investment diligence overview.' }],
          context: JSON.stringify({ deal, lvrPercent: lvr, interestRatePercent: interestRate, valuation: formatMoney(deal.value * 1_000_000), displayCurrency: currency }),
        }),
      });
      const data = await response.json() as { reply?: string };
      if (!response.ok || !data.reply) throw new Error(data.reply || 'The AI request failed.');
      setResult(data.reply);
      setStatus('Brief ready. Verify assumptions and supporting evidence.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Unable to generate the brief.');
    } finally {
      setBusy(false);
    }
  }

  return <section className={glass}>
    <header className="mb-4"><p className="text-[10px] uppercase tracking-[.18em] text-emerald-300">Eight categories · modular analysis tools</p><h1 className="mt-1 text-xl font-semibold text-white">200-in-1 Autonomous Omni-Suite</h1><p className="mt-1 text-xs text-slate-400">AI-assisted checklists and briefs for the selected property. Verify all outputs independently.</p></header>
    <div className="mb-4 grid gap-2 sm:grid-cols-3">{chainPresets.map((preset) => <button key={preset.label} type="button" disabled={busy} onClick={() => void runTitles(preset.titles)} className="rounded-lg border border-white/10 bg-slate-950/50 px-3 py-2 text-left text-xs text-slate-200 hover:border-emerald-300/30 disabled:opacity-50">{preset.label}<ArrowRight size={13} className="ml-2 inline" /></button>)}</div>
    <div className="mb-3 flex flex-wrap gap-2"><label className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg border border-slate-700 px-3"><Search size={14} className="text-slate-500" /><input aria-label="Search tools" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tools…" className="w-full bg-transparent py-2 text-xs text-white outline-none" /></label><select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value as Category | 'All')} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"><option value="All">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
    <div className="grid max-h-[55vh] gap-2 overflow-auto sm:grid-cols-2 xl:grid-cols-3">{visible.map((tool) => <article key={tool.id} className="rounded-lg border border-slate-800 bg-slate-950/70 p-3"><div className="text-[10px] text-emerald-300">{tool.category}</div><h2 className="mt-1 text-xs font-medium text-slate-100">{tool.title}</h2><button type="button" disabled={busy} onClick={() => void runTitles([tool.title])} className="mt-3 inline-flex items-center gap-1 rounded border border-white/10 px-2 py-1 text-[10px] text-slate-300 hover:bg-white/5 disabled:opacity-50"><Play size={11} />Run</button></article>)}</div>
    <p className="mt-3 min-h-4 text-[10px] text-slate-500" role="status">{status || `${visible.length} tools shown · ${tools.length} available`}</p>
    {result && <div className="mt-3 max-h-[50vh] overflow-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-slate-950/70 p-4 text-sm leading-6 text-slate-200">{result}</div>}
  </section>;
}
