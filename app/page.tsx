'use client';

import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { Activity, ArrowDownRight, ArrowUpRight, Bot, ChevronRight, Circle, Send, Sparkles, TrendingUp } from 'lucide-react';
import DealRoomPro from './components/DealRoomPro';
import HeartbeatSaleEngine from './components/HeartbeatSaleEngine';
import OmniSuitePro from './components/OmniSuitePro';
import SovereignDealCloser from './components/SovereignDealCloser';
import TaxDebtArchitect from './components/TaxDebtArchitect';
import TutorialGuide from './components/TutorialGuide';
import VirtualStagingStudio from './components/VirtualStagingStudio';
import VoiceDealConcierge from './components/VoiceDealConcierge';

type Workspace = 'command-center' | 'war-room' | 'quant-lab' | 'omni-suite' | 'campaign' | 'deal-room' | 'saas-revenue' | 'deal-closer' | 'tax-debt-architect' | 'voice-ai-concierge' | 'heartbeat-sale-engine' | 'staging-studio' | 'masterclass';
type ChatMessage = { role: 'user' | 'assistant'; text: string };
type Message = ChatMessage;
type Currency = 'NZD' | 'USD' | 'AUD';
type Deal = { name: string; location: string; value: number; yield: number; occupancy: number; zone: string; walt: number; nla: number };
type MarketItem = { label: string; value: string; up: boolean };
type WorkspaceItem = { id: Workspace; label: string; group: 'Core' | 'Specialist' | 'Studio' | 'Learn' };

const fmt = (n: number, currency = 'NZD') => new Intl.NumberFormat('en-NZ', { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
const formatMoney = fmt;
const panel = 'rounded-3xl border border-white/[.09] bg-slate-900/65 shadow-[0_24px_100px_-52px_rgba(16,185,129,.35)] backdrop-blur-2xl';
const workspaces: WorkspaceItem[] = [
  { id: 'command-center', label: 'Command Center', group: 'Core' },
  { id: 'war-room', label: 'Multi-Agent War Room', group: 'Core' },
  { id: 'quant-lab', label: 'Quant & Monte Carlo Lab', group: 'Core' },
  { id: 'omni-suite', label: '200-in-1 Omni-Suite', group: 'Core' },
  { id: 'campaign', label: 'Campaign & Acquisition', group: 'Core' },
  { id: 'deal-room', label: 'Deal Room & Contract Auditor', group: 'Core' },
  { id: 'saas-revenue', label: 'SaaS Revenue Engine', group: 'Core' },
  { id: 'deal-closer', label: 'Autonomous Deal Closer', group: 'Specialist' },
  { id: 'tax-debt-architect', label: 'Tax & Debt Architect', group: 'Specialist' },
  { id: 'voice-ai-concierge', label: 'Voice AI Concierge', group: 'Specialist' },
  { id: 'heartbeat-sale-engine', label: 'Heartbeat Sale Engine', group: 'Studio' },
  { id: 'staging-studio', label: 'AI Staging & Dev Studio', group: 'Studio' },
  { id: 'masterclass', label: 'Masterclass Tutorial', group: 'Learn' },
];
const rooms = workspaces;
const dealPresets: Deal[] = [
  { name: 'Lower Hutt Tech & Residential Hub', location: 'Lower Hutt · Wellington', value: 28.5, yield: 6.8, occupancy: 94, zone: 'Mixed use · verify with council', walt: 4.8, nla: 15200 },
  { name: 'Wynyard Quarter Waterfront', location: 'Auckland · Waterfront mixed-use', value: 42.8, yield: 6.4, occupancy: 96.2, zone: 'Business – Mixed Use · verify with council', walt: 5.2, nla: 18400 },
  { name: 'Lambton Quay Central', location: 'Wellington · Premium office', value: 31.2, yield: 6.9, occupancy: 91.8, zone: 'City Centre · verify with council', walt: 4.1, nla: 12600 },
];
const regions = [
  { label: 'AKL CBD', yield: 6.1 }, { label: 'WLG Central', yield: 6.5 },
  { label: 'Lower Hutt', yield: 6.8 }, { label: 'CHC Metro', yield: 6.6 },
  { label: 'ZQN Alpine', yield: 7.4 }, { label: 'TGA Port', yield: 6.9 },
  { label: 'HLZ Waikato', yield: 7.0 }, { label: 'DUD South', yield: 7.2 },
];

function MarketTicker({ items }: { items: MarketItem[] }) {
  return <div aria-label="Market pulse ticker" className="overflow-hidden border-y border-emerald-300/10 bg-slate-950/75 py-3"><div className="ticker-track flex min-w-max items-center gap-8">{[...items, ...items].map((item, index) => <div key={`${item.label}-${index}`} className="inline-flex items-center gap-2 text-sm"><span className="text-slate-500">{item.label}</span><strong className="tabular-nums text-slate-100">{item.value}</strong>{item.up ? <ArrowUpRight size={15} className="text-emerald-300" /> : <ArrowDownRight size={15} className="text-rose-400" />}</div>)}</div></div>;
}

function Sparkline({ points }: { points: number[] }) {
  const coords = points.map((point, index) => `${(index / Math.max(1, points.length - 1)) * 300},${72 - point * 48}`).join(' ');
  return <svg viewBox="0 0 300 90" className="h-24 w-full" role="img" aria-label="Illustrative market-regime sparkline"><defs><linearGradient id="market-pulse-line" x1="0" x2="1"><stop offset="0%" stopColor="#34d399" /><stop offset="100%" stopColor="#38bdf8" /></linearGradient></defs><path d={`M ${coords}`} fill="none" stroke="url(#market-pulse-line)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><path d={`M 0 86 L ${coords} L 300 86 Z`} fill="url(#market-pulse-line)" opacity=".08" /></svg>;
}

function CommandCenter({ deal, onSelect, onIngest, currency, regime, points }: { deal: Deal; onSelect: (deal: Deal) => void; onIngest: (deal: Deal) => void; currency: Currency; regime: string; points: number[] }) {
  const [ingestOpen, setIngestOpen] = useState(false);
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const valuation = deal.value * 1_000_000;
  const noi = valuation * deal.yield / 100 * deal.occupancy / 100 * 0.72;
  const debt = valuation * 0.55;
  const equity = valuation - debt;
  const dscr = noi / Math.max(1, debt * 0.07);
  const metrics = [
    ['Indicative valuation', fmt(valuation, currency)],
    ['Annual NOI proxy', fmt(noi, currency)],
    ['Debt / equity', `${fmt(debt, currency)} / ${fmt(equity, currency)}`],
    ['DSCR / IRR proxy', `${dscr.toFixed(2)}x / ${(deal.yield * 1.35).toFixed(1)}%`],
  ];

  function addScenario(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(value);
    if (!name.trim() || !Number.isFinite(amount) || amount <= 0) return;
    onIngest({ name: name.trim(), location: 'User supplied · verify location', value: amount / 1_000_000, yield: 6.5, occupancy: 90, zone: 'Not supplied · verify with council', walt: 0, nla: 0 });
    setName(''); setValue(''); setIngestOpen(false);
  }

  return <div className="space-y-7">
    <section className={`${panel} relative overflow-hidden p-7 sm:p-10`}><div className="absolute -right-20 -top-28 h-96 w-96 rounded-full bg-emerald-400/[.08] blur-3xl" /><div className="relative"><p className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/5 px-4 py-2 text-xs uppercase tracking-[.2em] text-emerald-200"><Activity size={15} className="animate-pulse" /> NZ property decision terminal</p><div className="flex flex-wrap items-end justify-between gap-5"><div><h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl">Capital clarity.<br /><span className="text-emerald-300">Deal velocity.</span></h1><p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">A spacious, evidence-led workspace for New Zealand property analysis. Market pulses and financial outputs are illustrative; verify assumptions and source data.</p></div><div className="rounded-xl border border-white/10 bg-slate-950/75 px-4 py-3 text-sm text-slate-300">Market regime <strong className="ml-2 text-emerald-200">{regime}</strong></div></div><div className="mt-8 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">{metrics.map(([label, amount]) => <article key={label} className="rounded-2xl border border-white/10 bg-slate-950/55 p-5"><div className="text-xs uppercase tracking-[.14em] text-slate-500">{label}</div><div className="mt-3 break-words text-2xl font-semibold tabular-nums text-white sm:text-3xl">{amount}</div><div className="mt-2 text-xs text-slate-400">{deal.name}</div></article>)}</div></div></section>

    <section className="grid gap-5 2xl:grid-cols-[1.3fr_.7fr]"><div className={`${panel} p-6 sm:p-8`}><p className="text-xs uppercase tracking-[.18em] text-emerald-300">NZ demand & yield pulse</p><h2 className="mt-2 text-2xl font-semibold text-white">Market regime · {regime}</h2><Sparkline points={points} /><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{regions.map((region, index) => <div key={region.label} className="rounded-xl border border-white/[.07] bg-slate-950/50 p-3"><div className="text-xs text-slate-500">{region.label}</div><div className="mt-2 flex items-center gap-1 text-lg font-semibold tabular-nums text-white">{(region.yield + (points[index] - 0.5) * 0.12).toFixed(2)}%<TrendingUp size={14} className="text-emerald-300" /></div></div>)}</div></div>
      <div className={`${panel} p-6 sm:p-8`}><p className="text-xs uppercase tracking-[.18em] text-sky-300">Active asset</p><h2 className="mt-2 text-2xl font-semibold text-white">Deal presets</h2><p className="mt-2 text-sm text-slate-400">Select a scenario to update the workspace context.</p><div className="mt-5 space-y-2">{dealPresets.map((preset) => <button key={preset.name} type="button" onClick={() => onSelect(preset)} className={`w-full rounded-xl border p-4 text-left transition ${deal.name === preset.name ? 'border-emerald-300/30 bg-emerald-300/[.06]' : 'border-white/[.07] bg-slate-950/50 hover:border-white/20'}`}><span className="block text-sm font-semibold text-white">{preset.name}</span><span className="mt-1 block text-xs text-slate-400">{preset.location} · {fmt(preset.value * 1_000_000, currency)}</span></button>)}</div><button type="button" onClick={() => setIngestOpen((open) => !open)} className="mt-3 w-full rounded-xl border border-dashed border-emerald-300/30 px-4 py-3 text-sm text-emerald-200">＋ Ingest Deal</button>{ingestOpen && <form className="mt-3 space-y-2" onSubmit={addScenario}><input aria-label="Deal name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Deal name" className="w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white" /><input aria-label="Valuation NZD" required type="number" min="1" value={value} onChange={(event) => setValue(event.target.value)} placeholder="Valuation (NZD)" className="w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white" /><button type="submit" className="rounded-lg bg-emerald-300 px-4 py-2 text-sm font-semibold text-slate-950">Add scenario</button></form>}</div></section>

    <section className={`${panel} p-6 sm:p-8`}><p className="text-xs uppercase tracking-[.18em] text-emerald-300">Capital stack & cashflow</p><h2 className="mt-2 text-2xl font-semibold text-white">Illustrative five-year view</h2><div className="mt-5 grid items-center gap-8 lg:grid-cols-[250px_1fr]"><svg viewBox="0 0 240 240" className="mx-auto w-full max-w-[240px]" role="img" aria-label="Illustrative 55 percent debt and 45 percent equity capital stack"><circle cx="120" cy="120" r="88" fill="none" stroke="#1e293b" strokeWidth="22" /><circle cx="120" cy="120" r="88" fill="none" stroke="#34d399" strokeWidth="22" strokeDasharray="304 553" transform="rotate(-90 120 120)" /><text x="120" y="114" textAnchor="middle" fill="white" fontSize="25" fontWeight="700">55 / 45</text><text x="120" y="139" textAnchor="middle" fill="#94a3b8" fontSize="11">debt / equity</text></svg><div className="grid grid-cols-5 gap-2">{Array.from({ length: 5 }, (_, year) => { const growth = (1 + deal.yield / 100) ** year; const height = 28 + Math.min(115, deal.yield * growth * 2.2); return <div key={year} className="flex flex-col items-center justify-end gap-2"><span className="text-[10px] text-slate-400">Y{year + 1}</span><div className="flex h-36 w-full items-end rounded-t-lg bg-slate-950/60 p-1"><div className="w-full rounded-t-md bg-gradient-to-t from-emerald-500/40 to-cyan-300" style={{ height: `${height}px` }} /></div><span className="text-[10px] text-slate-500">{(deal.yield * growth).toFixed(1)}%</span></div>; })}</div></div><p className="mt-4 text-xs leading-5 text-slate-500">Yield bars are scenario illustrations, not a cashflow forecast. Validate rent, operating expenses, capex, debt terms and exit assumptions from source evidence.</p></section>
  </div>;
}

function AIWorkspace({ title, eyebrow, description, prompt, deal }: { title: string; eyebrow: string; description: string; prompt: string; deal: Deal }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function run() {
    if (busy) return;
    setBusy(true); setError(''); setAnswer('');
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: [{ role: 'user', content: `${prompt}\n\nUser request: ${question.trim() || 'Prepare a useful overview and prioritized next steps.'}` }], context: `Workspace: ${title}. Active deal: ${JSON.stringify(deal)}. Provide New Zealand property general information, state assumptions, do not invent live market data or provide formal professional advice.` }) });
      const data = await response.json() as { reply?: string };
      if (!response.ok || !data.reply) throw new Error(data.reply || 'The workspace could not complete this request.');
      setAnswer(data.reply);
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to complete this request.'); }
    finally { setBusy(false); }
  }
  return <section className={`${panel} space-y-5 p-7 sm:p-9`}><header><p className="text-xs uppercase tracking-[.18em] text-emerald-300">{eyebrow}</p><h1 className="mt-2 text-3xl font-semibold text-white">{title}</h1><p className="mt-3 max-w-3xl text-base leading-7 text-slate-400">{description}</p></header><label className="block text-sm text-slate-300">Workspace brief or question<textarea value={question} onChange={(event) => setQuestion(event.target.value)} rows={5} maxLength={4000} placeholder="Add context, goals, constraints or questions…" className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-4 text-base text-white outline-none focus:border-emerald-300/50" /></label><button type="button" disabled={busy} onClick={() => void run()} className="rounded-xl bg-emerald-300 px-6 py-3 text-base font-semibold text-slate-950 disabled:opacity-50">{busy ? 'Working…' : 'Generate brief'}</button>{error && <p role="alert" className="rounded-xl border border-rose-300/20 bg-rose-950/30 p-4 text-sm text-rose-200">{error}</p>}{answer && <div aria-live="polite" className="whitespace-pre-wrap rounded-2xl border border-white/10 bg-slate-950/75 p-6 text-base leading-7 text-slate-200">{answer}</div>}<p className="text-xs text-slate-500">General information only. Verify inputs and decisions with appropriately qualified New Zealand professionals.</p></section>;
}

function QuantLab() {
  const [noi, setNoi] = useState(280_000); const [debt, setDebt] = useState(2_200_000); const [rate, setRate] = useState(7); const [shock, setShock] = useState(10);
  const dscr = noi * (1 - shock / 100) / Math.max(1, debt * rate / 100);
  const sliders = [{ label: 'Annual NOI (NZD)', value: noi, set: setNoi, min: 0, max: 2_000_000, step: 10_000 }, { label: 'Total debt (NZD)', value: debt, set: setDebt, min: 0, max: 10_000_000, step: 50_000 }, { label: 'Interest rate (%)', value: rate, set: setRate, min: 0, max: 20, step: 0.1 }, { label: 'NOI downside shock (%)', value: shock, set: setShock, min: 0, max: 80, step: 1 }];
  return <section className={`${panel} space-y-6 p-7 sm:p-9`}><header><p className="text-xs uppercase tracking-[.18em] text-sky-300">Scenario analysis</p><h1 className="mt-2 text-3xl font-semibold text-white">Quant &amp; Monte Carlo Lab</h1><p className="mt-3 text-base leading-7 text-slate-400">An interactive downside sensitivity model, not a probabilistic forecast.</p></header><div className="grid gap-6 sm:grid-cols-2">{sliders.map((field) => <label key={field.label} className="text-sm text-slate-300">{field.label}: <strong className="text-white">{field.value.toLocaleString('en-NZ')}</strong><input className="mt-3 block w-full accent-sky-300" type="range" min={field.min} max={field.max} step={field.step} value={field.value} onChange={(event) => field.set(Number(event.target.value))} /></label>)}</div><div className="rounded-2xl border border-white/10 bg-slate-950/60 p-6"><div className="text-sm uppercase tracking-wider text-slate-500">Illustrative stressed interest-only DSCR</div><div className="mt-3 text-5xl font-semibold tabular-nums text-white">{dscr.toFixed(2)}x</div></div></section>;
}

function SaaSRevenueEngine() {
  const [seats, setSeats] = useState(500); const [price, setPrice] = useState(299); const mrr = seats * price;
  return <section className={`${panel} space-y-6 p-7 sm:p-9`}><header><p className="text-xs uppercase tracking-[.18em] text-violet-300">Subscription scenario planner</p><h1 className="mt-2 text-3xl font-semibold text-white">SaaS Revenue Engine</h1><p className="mt-3 text-base leading-7 text-slate-400">Simple recurring-revenue scenarios; account separately for churn, expenses, tax and discounts.</p></header><div className="grid gap-6 sm:grid-cols-2"><label className="text-sm text-slate-300">Paid seats · <b>{seats.toLocaleString()}</b><input className="mt-3 block w-full accent-violet-300" type="range" min={0} max={10_000} step={10} value={seats} onChange={(event) => setSeats(Number(event.target.value))} /></label><label className="text-sm text-slate-300">Monthly price · {fmt(price)}<input className="mt-3 block w-full accent-violet-300" type="range" min={0} max={2_000} step={10} value={price} onChange={(event) => setPrice(Number(event.target.value))} /></label></div><div className="grid gap-4 sm:grid-cols-2">{[['Scenario MRR', mrr], ['Scenario ARR', mrr * 12]].map(([label, amount]) => <div key={label} className="rounded-2xl border border-white/10 bg-slate-950/60 p-6"><div className="text-sm uppercase tracking-wider text-slate-500">{label}</div><div className="mt-3 text-3xl font-semibold tabular-nums text-white">{formatMoney(Number(amount))}</div></div>)}</div></section>;
}

export default function Home() {
  const [workspace, setWorkspace] = useState<Workspace>('command-center');
  const [deal, setDeal] = useState<Deal>(dealPresets[1]);
  const [currency, setCurrency] = useState<Currency>('NZD');
  const [regime, setRegime] = useState('Steady');
  const [pulse, setPulse] = useState(0);
  const [fx, setFx] = useState<Record<string, number>>({ USD: 0.61, AUD: 0.91 });
  const [gdp, setGdp] = useState(2.4);
  const [messages, setMessages] = useState<Message[]>([{ role: 'assistant', text: 'Neural Core is ready. Ask about the active deal, diligence gaps, or a scenario.' }]);
  const [chatInput, setChatInput] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const currentLabel = rooms.find((room) => room.id === workspace)?.label ?? 'Workspace';
  const points = useMemo(() => Array.from({ length: 12 }, (_, index) => 0.45 + Math.sin((index + pulse / 3) * 0.62) * 0.2 + Math.cos(index * 0.42 + pulse / 4) * 0.12), [pulse]);
  const rates: Record<Currency, number> = { NZD: 1, USD: fx.USD || 0.61, AUD: fx.AUD || 0.91 };
  const marketItems: MarketItem[] = [...regions.map((region, index) => ({ label: region.label, value: `${(region.yield + Math.sin(pulse / 2 + index) * 0.06).toFixed(2)}%`, up: Math.sin(pulse / 2 + index) >= 0 })), { label: 'NZ GDP', value: `${gdp.toFixed(1)}%`, up: pulse % 2 === 0 }, { label: 'NZD/USD', value: rates.USD.toFixed(4), up: pulse % 2 === 0 }, { label: 'NZD/AUD', value: rates.AUD.toFixed(4), up: pulse % 2 !== 0 }];

  useEffect(() => {
    const timer = window.setInterval(() => setPulse((current) => current + 1), 2_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    let mounted = true;
    async function refresh() {
      try {
        const response = await fetch('https://api.frankfurter.app/latest?from=NZD&to=USD,AUD');
        if (response.ok) {
          const data = await response.json() as { rates?: Record<string, number> };
          if (mounted && data.rates) setFx({ USD: data.rates.USD ?? 0.61, AUD: data.rates.AUD ?? 0.91 });
        }
      } catch { /* retain indicative fallback rates */ }
      try {
        const response = await fetch('https://api.worldbank.org/v2/country/NZ/indicator/NY.GDP.MKTP.KD.ZG?format=json&mrv=1&per_page=1');
        if (response.ok) {
          const data = await response.json() as [unknown, Array<{ value?: number } | null>];
          const value = data[1]?.[0]?.value;
          if (mounted && typeof value === 'number') setGdp(value);
        }
      } catch { /* retain illustrative fallback GDP */ }
    }
    void refresh();
    const timer = window.setInterval(() => void refresh(), 30 * 60 * 1000);
    return () => { mounted = false; window.clearInterval(timer); };
  }, []);

  async function sendCopilot(event?: FormEvent<HTMLFormElement>, prompt?: string) {
    event?.preventDefault();
    const text = (prompt ?? chatInput).trim();
    if (!text || chatBusy) return;
    const next = [...messages, { role: 'user' as const, text }];
    setMessages(next); setChatInput(''); setChatBusy(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: next.slice(-14).map((message) => ({ role: message.role, content: message.text })),
          context: `Workspace: ${currentLabel}. Active deal: ${JSON.stringify(deal)}. Regime: ${regime}. Currency: ${currency}. NZ GDP indicator: ${gdp}. FX NZD/USD and NZD/AUD: ${JSON.stringify(fx)}. Regional yields are illustrative. Clearly label assumptions and do not provide formal professional advice.`,
        }),
      });
      const data = await response.json() as { reply?: string };
      if (!response.ok || !data.reply) throw new Error(data.reply || 'Neural Core is temporarily unavailable.');
      setMessages((current) => [...current, { role: 'assistant', text: data.reply! }]);
    } catch (error) {
      setMessages((current) => [...current, { role: 'assistant', text: error instanceof Error ? error.message : 'Unable to complete that request.' }]);
    } finally { setChatBusy(false); }
  }

  const groups = ['Core', 'Specialist', 'Studio', 'Learn'] as const;
  const quickPrompts = ['Executive deal snapshot', 'Top diligence gaps', 'Downside stress test'];
  return <main className="min-h-screen bg-[#020617] text-slate-100"><style jsx global>{`@keyframes ticker-scroll{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}.ticker-track{animation:ticker-scroll 38s linear infinite}.ticker-track:hover{animation-play-state:paused}@media(prefers-reduced-motion:reduce){.ticker-track{animation:none}}`}</style>
    <div className="mx-auto max-w-[2400px] px-4 pb-8 pt-5 sm:px-7 lg:px-10">
      <header className={`${panel} mb-5 overflow-hidden`}><div className="flex flex-wrap items-end justify-between gap-5 p-6 sm:p-9"><div><p className="text-xs uppercase tracking-[.22em] text-emerald-300">Sovereign OS · Aotearoa property intelligence</p><h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">Flagship Deal Terminal</h1><p className="mt-2 text-sm text-slate-400">Cinematic workspace for evidence-led property decisions.</p></div><div className="flex flex-wrap items-end gap-3"><label className="text-xs text-slate-500">Market regime<select value={regime} onChange={(event) => setRegime(event.target.value)} className="mt-1 block rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white"><option>Bull Surge</option><option>Steady</option><option>Rate Shock</option></select></label><div className="flex gap-2">{(['NZD', 'USD', 'AUD'] as const).map((code) => <button key={code} type="button" onClick={() => setCurrency(code)} aria-pressed={currency === code} className={`rounded-xl border px-5 py-3 text-sm font-bold ${currency === code ? 'border-emerald-300/40 bg-emerald-300/10 text-emerald-100' : 'border-white/10 bg-slate-950 text-slate-400'}`}>{code}</button>)}</div></div></div><MarketTicker items={marketItems} /></header>
      <div className="grid gap-5 xl:grid-cols-[260px_minmax(0,1fr)] 2xl:grid-cols-[290px_minmax(0,1fr)_400px]">
        <aside className={`${panel} h-fit p-4 lg:sticky lg:top-4`}><p className="px-3 pb-3 text-xs uppercase tracking-[.2em] text-slate-500">13 workspaces</p><div className="space-y-5">{groups.map((group) => <div key={group}><div className="px-3 pb-2 text-[10px] uppercase tracking-[.2em] text-emerald-300/70">{group}</div><nav aria-label={`${group} workspaces`} className="space-y-1">{rooms.filter((room) => room.group === group).map((room) => { const index = rooms.indexOf(room) + 1; const active = workspace === room.id; return <button key={room.id} type="button" aria-current={active ? 'page' : undefined} onClick={() => setWorkspace(room.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${active ? 'border border-emerald-300/25 bg-emerald-300/[.09] text-white shadow-[0_0_30px_-15px_rgba(52,211,153,.65)]' : 'text-slate-400 hover:bg-white/[.04] hover:text-white'}`}><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border text-xs font-bold tabular-nums ${active ? 'border-emerald-300/40 bg-emerald-300/10 text-emerald-200' : 'border-white/10 bg-slate-950 text-slate-500'}`}>{String(index).padStart(2, '0')}</span><span className="text-sm font-medium leading-5">{room.label}</span>{active && <ChevronRight size={15} className="ml-auto text-emerald-300" />}</button>; })}</nav></div>)}</div></aside>

        <section aria-label={currentLabel} className="min-w-0">
          {workspace === 'command-center' && <CommandCenter deal={deal} onSelect={setDeal} onIngest={setDeal} currency={currency} regime={regime} points={points} />}
          {workspace === 'war-room' && <AIWorkspace title="Multi-Agent War Room" eyebrow="Investment committee simulation" description="Request an adversarial review from acquisition, finance, asset-management and risk perspectives." prompt="Review the active NZ property scenario from an acquisition lead, finance analyst, asset manager and risk reviewer. Present differing perspectives, key disagreements, diligence gaps and conditional next steps." deal={deal} />}
          {workspace === 'quant-lab' && <QuantLab />}
          {workspace === 'omni-suite' && <OmniSuitePro deal={deal} lvr={55} interestRate={7} currency={currency} fxRate={rates[currency]} />}
          {workspace === 'campaign' && <div className="space-y-5"><AIWorkspace title="Campaign & Acquisition" eyebrow="Investor and vendor communications" description="Draft an evidence-led campaign brief, investor update or acquisition outreach plan." prompt="Prepare a New Zealand property campaign or acquisition plan from supplied facts. Separate verified facts from proposed messaging and include compliance and consent checks." deal={deal} /><HeartbeatSaleEngine /></div>}
          {workspace === 'deal-room' && <DealRoomPro deal={deal} lvr={55} interestRate={7} currency={currency} fxRate={rates[currency]} />}
          {workspace === 'saas-revenue' && <SaaSRevenueEngine />}
          {workspace === 'deal-closer' && <SovereignDealCloser />}
          {workspace === 'tax-debt-architect' && <TaxDebtArchitect />}
          {workspace === 'voice-ai-concierge' && <VoiceDealConcierge />}
          {workspace === 'heartbeat-sale-engine' && <HeartbeatSaleEngine />}
          {workspace === 'staging-studio' && <VirtualStagingStudio />}
          {workspace === 'masterclass' && <TutorialGuide />}
        </section>

        <aside className={`${panel} hidden h-[calc(100vh-2rem)] min-h-[720px] flex-col overflow-hidden 2xl:sticky 2xl:top-4 2xl:flex`}><div className="border-b border-white/[.08] p-6"><div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-2xl border border-emerald-300/20 bg-emerald-300/10 text-emerald-200"><Bot size={23} /></div><div><div className="text-sm font-semibold text-white">Neural Core</div><div className="mt-1 flex items-center gap-2 text-xs text-emerald-300"><Circle size={8} fill="currentColor" className="animate-pulse" />AI assistant online</div></div></div><p className="mt-4 text-xs leading-5 text-slate-500">Active context: {deal.name} · {currentLabel}</p></div><div className="flex-1 space-y-4 overflow-y-auto p-5" aria-live="polite">{messages.map((message, index) => <div key={`${index}-${message.role}`} className={`whitespace-pre-wrap rounded-2xl p-4 text-sm leading-6 ${message.role === 'user' ? 'ml-6 bg-emerald-300/10 text-emerald-50' : 'mr-3 border border-white/[.07] bg-slate-950/70 text-slate-200'}`}><div className="mb-1 text-[10px] uppercase tracking-[.16em] text-slate-500">{message.role === 'user' ? 'You' : 'Neural Core'}</div>{message.text}</div>)}{chatBusy && <div className="text-sm text-slate-400">Thinking…</div>}</div><div className="border-t border-white/[.08] p-4"><div className="mb-3 grid gap-2">{quickPrompts.map((prompt) => <button key={prompt} type="button" disabled={chatBusy} onClick={() => void sendCopilot(undefined, `${prompt} for ${deal.name} (${deal.location}).`)} className="rounded-xl border border-white/10 bg-slate-950/65 px-3 py-3 text-left text-xs font-medium text-slate-200 hover:border-emerald-300/25 disabled:opacity-50"><Sparkles size={13} className="mr-2 inline text-emerald-300" />{prompt}</button>)}</div><form onSubmit={sendCopilot} className="flex gap-2"><input value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Ask Neural Core…" aria-label="Message Neural Core" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-emerald-300/40" /><button type="submit" aria-label="Send message" disabled={chatBusy || !chatInput.trim()} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-300 text-slate-950 disabled:opacity-40"><Send size={17} /></button></form></div></aside>
      </div>
      <footer className="mt-8 border-t border-white/[.08] pt-5 text-center text-xs text-slate-600">Market ticker combines external FX and GDP series with illustrative property-yield signals. This terminal is decision-support only; validate all assumptions independently.</footer>
    </div>
  </main>;
}
