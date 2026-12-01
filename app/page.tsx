'use client';

import { useState } from 'react';
import SovereignDealCloser from './components/SovereignDealCloser';
import TaxDebtArchitect from './components/TaxDebtArchitect';
import TutorialGuide from './components/TutorialGuide';
import VoiceDealConcierge from './components/VoiceDealConcierge';

type Workspace = 'deal-closer' | 'tax-debt-architect' | 'voice-ai-concierge' | 'masterclass';
const tabs: { id: Workspace; label: string }[] = [
  { id: 'deal-closer', label: 'Deal Closer' },
  { id: 'tax-debt-architect', label: 'Tax & Debt Architect' },
  { id: 'voice-ai-concierge', label: 'Voice AI Concierge' },
  { id: 'masterclass', label: 'Masterclass Tutorial' },
];

export default function Home() {
  const [workspace, setWorkspace] = useState<Workspace>('deal-closer');
  return (
    <main className="min-h-screen bg-[#020617] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
          <div className="text-xs uppercase tracking-[.18em] text-emerald-300">Sovereign OS · Aotearoa property workflows</div>
          <h1 className="mt-2 text-2xl font-semibold text-white">Investment workspace</h1>
          <nav aria-label="Workspaces" className="mt-5 flex flex-wrap gap-2" role="tablist">
            {tabs.map((tab) => <button key={tab.id} type="button" role="tab" aria-selected={workspace === tab.id} onClick={() => setWorkspace(tab.id)} className={`rounded-lg border px-4 py-2.5 text-sm transition ${workspace === tab.id ? 'border-emerald-300/40 bg-emerald-400/10 text-emerald-100' : 'border-white/10 bg-slate-950/50 text-slate-400 hover:text-white'}`}>{tab.label}</button>)}
          </nav>
        </header>
        <div role="tabpanel" aria-label={tabs.find((tab) => tab.id === workspace)?.label}>
          {workspace === 'deal-closer' && <SovereignDealCloser />}
          {workspace === 'tax-debt-architect' && <TaxDebtArchitect />}
          {workspace === 'voice-ai-concierge' && <VoiceDealConcierge />}
          {workspace === 'masterclass' && <TutorialGuide onLaunchTaxDebt={() => setWorkspace('tax-debt-architect')} onLaunchVoiceConcierge={() => setWorkspace('voice-ai-concierge')} />}
        </div>
        <footer className="border-t border-white/10 pt-5 text-center text-xs text-slate-500">Sovereign OS · Deal analysis and learning tools for New Zealand property workflows</footer>
      </div>
    </main>
  );
}
