'use client';

import SovereignDealCloser from './components/SovereignDealCloser';
import TutorialGuide from './components/TutorialGuide';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#020617] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <SovereignDealCloser />
        <TutorialGuide />
        <footer className="border-t border-white/10 pt-5 text-center text-xs text-slate-500">
          Sovereign OS · Deal analysis and learning tools for New Zealand property workflows
        </footer>
      </div>
    </main>
  );
}
