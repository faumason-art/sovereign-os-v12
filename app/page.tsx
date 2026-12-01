'use client';

import { useState } from 'react';
import DealRoomPro from './components/DealRoomPro';
import HeartbeatSaleEngine from './components/HeartbeatSaleEngine';
import OmniSuitePro from './components/OmniSuitePro';
import SovereignDealCloser from './components/SovereignDealCloser';
import TaxDebtArchitect from './components/TaxDebtArchitect';
import TutorialGuide from './components/TutorialGuide';
import VirtualStagingStudio from './components/VirtualStagingStudio';
import VoiceDealConcierge from './components/VoiceDealConcierge';

type Workspace =
  | 'command-center'
  | 'war-room'
  | 'quant-lab'
  | 'omni-suite'
  | 'campaign'
  | 'deal-room'
  | 'saas-revenue'
  | 'deal-closer'
  | 'tax-debt-architect'
  | 'voice-ai-concierge'
  | 'masterclass';

type NavItem = { id: Workspace; label: string; group: 'Core' | 'Specialist' | 'Learn' };
const navigation: NavItem[] = [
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
  { id: 'masterclass', label: 'Masterclass Tutorial', group: 'Learn' },
];

const activeDeal = {
  name: 'Wynyard Quarter',
  location: 'Auckland · Waterfront mixed-use',
  value: 42.8,
  yield: 6.4,
  occupancy: 96.2,
  zone: 'Business – Mixed Use (verify with council)',
  walt: 5.2,
  nla: 18400,
};

function AIWorkspace({ title, eyebrow, description, prompt }: { title: string; eyebrow: string; description: string; prompt: string }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function run() {
    if (busy) return;
    setBusy(true);
    setError('');
    setAnswer('');
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: `${prompt}\n\nUser request: ${question.trim() || 'Prepare a useful overview and prioritized next steps.'}` }],
          context: `Workspace: ${title}. Provide New Zealand property-related general information. State assumptions, do not invent live market data, and do not provide formal professional advice.`,
        }),
      });
      const data = await response.json() as { reply?: string };
      if (!response.ok || !data.reply) throw new Error(data.reply || 'The workspace could not complete this request.');
      setAnswer(data.reply);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <section className="space-y-4 rounded-2xl border border-emerald-400/20 bg-slate-900/70 p-5 sm:p-6">
    <header><p className="text-[10px] uppercase tracking-[.18em] text-emerald-300">{eyebrow}</p><h1 className="mt-1 text-2xl font-semibold text-white">{title}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">{description}</p></header>
    <label className="block text-xs text-slate-300">What should this workspace focus on?<textarea value={question} onChange={(event) => setQuestion(event.target.value)} rows={3} maxLength={4000} placeholder="Add context, goals, constraints or questions…" className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-emerald-300/50" /></label>
    <button type="button" disabled={busy} onClick={() => void run()} className="rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-50">{busy ? 'Working…' : 'Generate workspace brief'}</button>
    {error && <p role="alert" className="rounded-lg border border-rose-300/20 bg-rose-950/30 p-3 text-sm text-rose-200">{error}</p>}
    {answer && <div aria-live="polite" className="whitespace-pre-wrap rounded-xl border border-white/10 bg-slate-950/70 p-4 text-sm leading-6 text-slate-200">{answer}</div>}
    <p className="text-[11px] leading-5 text-slate-500">General information only. Verify inputs and decisions with appropriately qualified New Zealand professionals.</p>
  </section>;
}

function CommandCenter({ onNavigate }: { onNavigate: (workspace: Workspace) => void }) {
  return <section className="rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-emerald-950/50 via-slate-900 to-slate-950 p-5 sm:p-7">
    <p className="text-[10px] uppercase tracking-[.18em] text-emerald-300">Sovereign OS · Aotearoa property workflows</p>
    <h1 className="mt-2 text-3xl font-semibold text-white">Command Center</h1>
    <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">Choose a workspace to model a deal, run an AI-assisted review, prepare a campaign or learn the workflow. Outputs are decision-support only and require independent verification.</p>
    <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{navigation.filter((item) => item.id !== 'command-center').map((item) => <button key={item.id} type="button" onClick={() => onNavigate(item.id)} className="flex min-h-16 items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-left text-sm text-slate-200 transition hover:border-emerald-300/30 hover:bg-emerald-400/5"><span>{item.label}</span><span aria-hidden="true" className="text-emerald-300">→</span></button>)}</div>
  </section>;
}

function QuantLab() {
  const [noi, setNoi] = useState(280000);
  const [debt, setDebt] = useState(2200000);
  const [rate, setRate] = useState(7);
  const [rentShock, setRentShock] = useState(10);
  const simulatedDscr = (noi * (1 - rentShock / 100)) / Math.max(1, debt * rate / 100);
  return <section className="space-y-5 rounded-2xl border border-sky-300/20 bg-slate-900/70 p-5 sm:p-6">
    <header><p className="text-[10px] uppercase tracking-[.18em] text-sky-300">Scenario analysis</p><h1 className="mt-1 text-2xl font-semibold text-white">Quant &amp; Monte Carlo Lab</h1><p className="mt-2 text-sm leading-6 text-slate-400">A transparent sensitivity view. This is not a probabilistic forecast; use sourced inputs and expand scenario ranges for investment review.</p></header>
    <div className="grid gap-4 sm:grid-cols-2">{[
      { label: 'Annual NOI (NZD)', value: noi, set: setNoi, min: 0, max: 2000000, step: 10000 },
      { label: 'Total debt (NZD)', value: debt, set: setDebt, min: 0, max: 10000000, step: 50000 },
      { label: 'Interest rate (%)', value: rate, set: setRate, min: 0, max: 20, step: 0.1 },
      { label: 'NOI downside shock (%)', value: rentShock, set: setRentShock, min: 0, max: 80, step: 1 },
    ].map((field) => <label key={field.label} className="text-xs text-slate-300">{field.label}: <strong className="text-white">{field.value.toLocaleString('en-NZ')}</strong><input className="mt-2 block w-full accent-sky-300" type="range" min={field.min} max={field.max} step={field.step} value={field.value} onChange={(event) => field.set(Number(event.target.value))} /></label>)}</div>
    <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-wider text-slate-500">Illustrative stressed interest-only DSCR</div><div className="mt-2 text-3xl font-semibold text-white">{simulatedDscr.toFixed(2)}x</div><p className="mt-1 text-xs text-slate-400">Scenario NOI after shock divided by annual interest. Excludes amortisation, fees and other debt service.</p></div>
  </section>;
}

function SaaSRevenueEngine() {
  const [paidSeats, setPaidSeats] = useState(500);
  const [monthlyPrice, setMonthlyPrice] = useState(299);
  const mrr = paidSeats * monthlyPrice;
  return <section className="space-y-5 rounded-2xl border border-violet-300/20 bg-slate-900/70 p-5 sm:p-6">
    <header><p className="text-[10px] uppercase tracking-[.18em] text-violet-300">Subscription scenario planner</p><h1 className="mt-1 text-2xl font-semibold text-white">SaaS Revenue Engine</h1><p className="mt-2 text-sm leading-6 text-slate-400">Model simple recurring revenue scenarios; exclude churn, discounts, tax and operating costs unless added to your own forecast.</p></header>
    <div className="grid gap-4 sm:grid-cols-2"><label className="text-xs text-slate-300">Paid seats <strong className="text-white">{paidSeats.toLocaleString()}</strong><input className="mt-2 block w-full accent-violet-300" type="range" min={0} max={10000} step={10} value={paidSeats} onChange={(event) => setPaidSeats(Number(event.target.value))} /></label><label className="text-xs text-slate-300">Monthly price (NZD) <strong className="text-white">${monthlyPrice}</strong><input className="mt-2 block w-full accent-violet-300" type="range" min={0} max={2000} step={10} value={monthlyPrice} onChange={(event) => setMonthlyPrice(Number(event.target.value))} /></label></div>
    <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-white/10 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-wider text-slate-500">Scenario MRR</div><div className="mt-2 text-2xl font-semibold text-white">{new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 }).format(mrr)}</div></div><div className="rounded-xl border border-white/10 bg-slate-950/60 p-4"><div className="text-xs uppercase tracking-wider text-slate-500">Scenario ARR</div><div className="mt-2 text-2xl font-semibold text-white">{new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 }).format(mrr * 12)}</div></div></div>
  </section>;
}

export default function Home() {
  const [workspace, setWorkspace] = useState<Workspace>('command-center');
  const currentLabel = navigation.find((item) => item.id === workspace)?.label ?? 'Workspace';

  return <main className="min-h-screen bg-[#020617] px-3 py-5 text-slate-100 sm:px-5 lg:px-8">
    <div className="mx-auto max-w-[1900px] space-y-5">
      <header className="rounded-2xl border border-white/10 bg-slate-900/80 p-4 sm:p-5">
        <p className="text-[10px] uppercase tracking-[.18em] text-emerald-300">Sovereign OS · Aotearoa property workflows</p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-2"><h1 className="text-2xl font-semibold text-white">Investment workspace</h1><span className="text-xs text-slate-500">Selected: {currentLabel}</span></div>
        <nav aria-label="Main workspaces" className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
          {navigation.map((item) => <button key={item.id} type="button" aria-current={workspace === item.id ? 'page' : undefined} onClick={() => setWorkspace(item.id)} className={`min-h-11 rounded-lg border px-3 py-2 text-left text-xs font-medium leading-4 transition sm:text-sm ${workspace === item.id ? 'border-emerald-300/50 bg-emerald-400/10 text-emerald-100 ring-1 ring-emerald-300/20' : 'border-white/10 bg-slate-950/60 text-slate-300 hover:border-white/25 hover:bg-slate-800'}`}><span className="mr-2 inline-block h-1.5 w-1.5 rounded-full align-middle" style={{ backgroundColor: item.group === 'Core' ? '#38bdf8' : item.group === 'Specialist' ? '#34d399' : '#c084fc' }} /><span className="align-middle">{item.label}</span></button>)}
        </nav>
      </header>

      <section aria-label={currentLabel}>
        {workspace === 'command-center' && <CommandCenter onNavigate={setWorkspace} />}
        {workspace === 'war-room' && <AIWorkspace title="Multi-Agent War Room" eyebrow="Investment committee simulation" description="Request a structured review from complementary investment perspectives. The response is AI-generated analysis, not a real committee decision." prompt="Review the stated NZ property scenario from an acquisition lead, finance analyst, asset manager and risk reviewer perspective. Present each view, disagreements, diligence gaps and a conditional list of next steps. Never issue an automatic approval." />}
        {workspace === 'quant-lab' && <QuantLab />}
        {workspace === 'omni-suite' && <OmniSuitePro deal={activeDeal} lvr={55} interestRate={7} currency="NZD" fxRate={1} />}
        {workspace === 'campaign' && <AIWorkspace title="Campaign & Acquisition" eyebrow="Investor and vendor communications" description="Draft an evidence-led campaign brief, investor update or acquisition outreach plan. Review claims and permissions before use." prompt="Prepare a New Zealand property campaign and acquisition plan based on the user's supplied facts. Separate verified facts from proposed messaging and include compliance and consent checks." />}
        {workspace === 'deal-room' && <DealRoomPro deal={activeDeal} lvr={55} interestRate={7} currency="NZD" fxRate={1} />}
        {workspace === 'saas-revenue' && <SaaSRevenueEngine />}
        {workspace === 'deal-closer' && <SovereignDealCloser />}
        {workspace === 'tax-debt-architect' && <TaxDebtArchitect />}
        {workspace === 'voice-ai-concierge' && <VoiceDealConcierge />}
        {workspace === 'masterclass' && <TutorialGuide onLaunchTaxDebt={() => setWorkspace('tax-debt-architect')} onLaunchVoiceConcierge={() => setWorkspace('voice-ai-concierge')} />}
        {workspace === 'campaign' && <div className="mt-5"><HeartbeatSaleEngine /></div>}
        {workspace === 'campaign' && <div className="mt-5"><VirtualStagingStudio /></div>}
      </section>

      <footer className="border-t border-white/10 pt-4 text-center text-xs text-slate-500">Sovereign OS · Decision-support and learning tools for New Zealand property workflows</footer>
    </div>
  </main>;
}
