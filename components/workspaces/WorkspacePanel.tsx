'use client';

import { useMemo, useState } from 'react';
import { usePropertyWorkspace } from './PropertyWorkspaceContext';

const currency = (n: number) =>
  new Intl.NumberFormat('en-NZ', {
    style: 'currency',
    currency: 'NZD',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);

const card =
  'rounded-[28px] border border-slate-200/85 bg-white/95 p-6 shadow-[0_20px_60px_-24px_rgba(15,23,42,0.07)] backdrop-blur-2xl';

type Props = {
  mode: string;
  onAsk: (prompt: string, mode?: string) => Promise<string>;
};

type EngineTab = 'campaign' | 'staging' | 'crm-nurture' | 'brokerage' | 'vip-vault';

export default function WorkspacePanel({ mode, onAsk }: Props) {
  const { house, update, saveDeal, exportDossier } = usePropertyWorkspace();
  const [tab, setTab] = useState<EngineTab>('campaign');
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');

  // Staging & Video Studio state (Beats BetterSpace)
  const [stagingStyle, setStagingStyle] = useState('Modern NZ Architectural Warmth');
  const [roomFocus, setRoomFocus] = useState('Open-Plan Living, Kitchen & Indoor-Outdoor Deck');

  // CRM & Pipeline state (Beats Lofty + HubSpot)
  const [pipeline, setPipeline] = useState([
    { stage: 'Appraisals Booked', deals: 8, avgPrice: 890000, prob: 0.35 },
    { stage: 'Active Listings', deals: 5, avgPrice: 920000, prob: 0.65 },
    { stage: 'Under Conditional Offer', deals: 3, avgPrice: 910000, prob: 0.85 },
    { stage: 'Unconditional / Settling', deals: 2, avgPrice: 945000, prob: 0.98 },
  ]);
  const [leadType, setLeadType] = useState('Hot Open-Home Buyer (Pre-Approved)');

  // Brokerage Workflow Checklist (Beats Rechat)
  const [stepsDone, setStepsDone] = useState<Record<string, boolean>>({
    'CMA & Evidence Pricing Pack': true,
    'Council LIM & Record of Title Audit': true,
  });

  // VIP Paywall Vault
  const [vipUnlocked, setVipUnlocked] = useState(false);
  const [vipCode, setVipCode] = useState('');
  const [vipMsg, setVipMsg] = useState('');

  const price = Number(house?.targetPriceNzd ?? 895000);
  const suburb = house?.suburbName || 'Lower Hutt, Wellington';

  const weightedCommission = useMemo(
    () =>
      pipeline.reduce(
        (sum, row) => sum + row.deals * row.avgPrice * 0.032 * row.prob,
        0
      ),
    [pipeline]
  );

  async function generateAsset(taskPrompt: string) {
    if (busy) return;
    setBusy(true);
    try {
      const brief = `Active NZ Property: ${suburb} | Target Price: ${currency(price)} | Workspace: ${mode}.\n\n${taskPrompt}`;
      const reply = await onAsk(brief, mode);
      setOutput(reply);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6 text-slate-900">
      {/* Top Executive Header */}
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
          <div>
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700">
              All-in-One Real Estate OS · Beats Lofty, ListingAI, Rechat, BetterSpace & HubSpot
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              {suburb} · {currency(price)}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => saveDeal?.()}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-slate-900"
            >
              Save Deal
            </button>
            <button
              type="button"
              onClick={() => exportDossier?.()}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-slate-900"
            >
              Export Dossier
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Print White PDF
            </button>
          </div>
        </div>

        {/* Property Quick-Edit Bar */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-slate-600">
            Suburb / Property Title
            <input
              type="text"
              value={house?.suburbName || ''}
              onChange={(e) => update({ suburbName: e.target.value })}
              placeholder="e.g. Woburn, Lower Hutt"
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-[#F9FBFD] px-3.5 py-2 text-sm text-slate-900"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-600">
            Target Price / Guide (NZD)
            <input
              type="number"
              value={price}
              onChange={(e) => update({ targetPriceNzd: Number(e.target.value) || 0 })}
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-[#F9FBFD] px-3.5 py-2 text-sm text-slate-900"
            />
          </label>
        </div>

        {/* 5-Pillar Navigation */}
        <div className="mt-5 flex flex-wrap gap-2">
          {(
            [
              ['campaign', '1 · ListingAI Campaign Engine'],
              ['staging', '2 · BetterSpace Staging & Video'],
              ['crm-nurture', '3 · Lofty + HubSpot CRM & Ads'],
              ['brokerage', '4 · Rechat Team Workflows'],
              ['vip-vault', vipUnlocked ? '5 · Sovereign VIP Vault (Unlocked)' : '5 · Sovereign VIP Vault (Locked)'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === id
                  ? 'bg-slate-950 text-white shadow-sm'
                  : id === 'vip-vault'
                    ? 'border border-amber-300 bg-amber-50 text-amber-900'
                    : 'border border-slate-200 bg-[#F9FBFD] text-slate-700 hover:border-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* 1. LISTINGAI CAMPAIGN ENGINE */}
      {tab === 'campaign' && (
        <section className={`${card} space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-950">Single-Property Omnichannel Campaign Pack</h3>
              <p className="text-xs text-slate-500">
                Beats ListingAI: Generates Trade Me / OneRoof copy, social posts, open-home flyer, and launch schedule in one click.
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                generateAsset(
                  'Create a complete single-property NZ listing campaign pack: (A) High-converting Trade Me & OneRoof headline + property description, (B) Instagram & Facebook carousel post copy, (C) Open-home brochure bullet highlights, and (D) 21-day Auction/Deadline Sale launch calendar.'
                )
              }
              className="rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {busy ? 'Building Campaign…' : 'Launch Full Listing Campaign'}
            </button>
          </div>
        </section>
      )}

      {/* 2. BETTERSPACE STAGING & VIDEO */}
      {tab === 'staging' && (
        <section className={`${card} space-y-4`}>
          <h3 className="text-lg font-bold text-slate-950">AI Virtual Staging & Cinematic Video Director</h3>
          <p className="text-xs text-slate-500">
            Beats BetterSpace: Room-by-room staging architecture, image-generation prompts, and 30-second vertical video scripts.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-600">
              Staging Design Direction
              <input
                type="text"
                value={stagingStyle}
                onChange={(e) => setStagingStyle(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-slate-200 bg-[#F9FBFD] px-3.5 py-2 text-sm text-slate-900"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-600">
              Hero Rooms to Stage
              <input
                type="text"
                value={roomFocus}
                onChange={(e) => setRoomFocus(e.target.value)}
                className="mt-1 w-full rounded-2xl border border-slate-200 bg-[#F9FBFD] px-3.5 py-2 text-sm text-slate-900"
              />
            </label>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              generateAsset(
                `Act as an architectural virtual staging director and luxury property filmmaker. Style: "${stagingStyle}". Target spaces: "${roomFocus}". Provide: (1) Photorealistic AI virtual staging prompts for each room, (2) Estimated staging uplift ROI in NZD, and (3) A shot-by-shot 30-second vertical walkthrough video script with voiceover hooks.`
              )
            }
            className="rounded-full bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
Use code with caution.
{busy ? 'Directing Assets…' : 'Generate Staging Prompts & Video Script'}

)}
{/* 3. LOFTY + HUBSPOT CRM, ADS & NURTURE */}
{tab === 'crm-nurture' && (
Autonomous CRM Pipeline, Ads & Lead Nurture
Beats Lofty & HubSpot: Weighted commission pipeline + automated SMS/email nurture journeys + Meta/Google ad copy.
Weighted Pipeline GCI
{currency(weightedCommission)}

{pipeline.map((row, idx) => (

{row.stage}

{row.deals} deals
<button
type="button"
onClick={() =>
setPipeline((prev) =>
prev.map((item, i) => (i === idx ? { ...item, deals: item.deals + 1 } : item))
)
}
className="rounded-lg border border-slate-300 bg-white px-2 py-0.5 text-xs font-bold hover:bg-slate-900 hover:text-white"
>
+1


Avg: {currency(row.avgPrice)}

))}
Lead Segment for Automated Journey
<button
type="button"
disabled={busy}
onClick={() =>
generateAsset(
Build a complete Lofty/HubSpot-beating lead conversion engine for "${leadType}": (1) High-converting Facebook/Instagram lead-gen ad copy, (2) Instant 2-minute SMS reply, (3) 4-step automated email nurture sequence with psychological triggers, and (4) Phone call objection-handling script.
)
}
className="rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
>
{busy ? 'Generating Funnel…' : 'Generate Ads + 4-Step Nurture Funnel'}


)}
{/* 4. RECHAT TEAM WORKFLOWS & COMPLIANCE */}
{tab === 'brokerage' && (
Standardized NZ Brokerage Listing Workflow
Beats Rechat: Shared team compliance checklists, vendor reporting templates, and REA-safe disclosures.
<button
type="button"
disabled={busy}
onClick={() =>
generateAsset(
'Generate a weekly Vendor Campaign & Marketing Report template for this property covering buyer feedback themes, LIM/building report status, online portal engagement insights, and a calm pricing-alignment recommendation.'
)
}
className="rounded-full bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
>
{busy ? 'Drafting Vendor Report…' : 'Generate Weekly Vendor Report'}

{[
'CMA & Evidence Pricing Pack',
'Council LIM & Record of Title Audit',
'REA Agency Agreement & Disclosures Signed',
'Trade Me / OneRoof / Social Campaign Live',
'Weekly Written Vendor Feedback Report Sent',
'Multi-Offer & Pre-Auction Strategy Confirmed',
].map((step) => {
const done = Boolean(stepsDone[step]);
return (
<button
key={step}
type="button"
onClick={() => setStepsDone((prev) => ({ ...prev, [step]: !prev[step] }))}
className={flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-xs font-semibold transition ${ done ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950' : 'border-slate-200 bg-[#F9FBFD] text-slate-700 hover:border-slate-400' }}
>
{step}
<span className={done ? 'text-emerald-700' : 'text-amber-600'}>
{done ? 'COMPLETE' : 'PENDING'}


);
})}

)}
{/* 5. SOVEREIGN PRO VIP PAYWALL VAULT */}
{tab === 'vip-vault' && (
{!vipUnlocked ? (


Restricted · Sovereign Pro Members Only


Unlock the Secret Equity & Subdivision Arbitrage Vault
Access institutional subdivision feasibility matrices, adversarial negotiation scripts, and lender-ready memos.
<input
type="text"
value={vipCode}
onChange={(e) => setVipCode(e.target.value)}
placeholder="Enter VIP Key (SOVEREIGN-PRO-2026)"
className="w-full rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900"
/>
<button
type="button"
onClick={() => {
if (vipCode.trim().toUpperCase() === 'SOVEREIGN-PRO-2026') {
setVipUnlocked(true);
setVipMsg('');
} else {
setVipMsg('Enter SOVEREIGN-PRO-2026 to unlock VIP access.');
}
}}
className="shrink-0 rounded-full bg-slate-950 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
>
Unlock


{vipMsg && {vipMsg}}

) : (




Sovereign Pro Unlocked · Institutional Arbitrage


4-Way NZ Development & Highest-Best-Use X-Ray


<button
type="button"
disabled={busy}
onClick={() =>
generateAsset(
'Run a full 4-way NZ highest-and-best-use feasibility comparison for this site: (1) Cosmetic Renovation Flip, (2) 60sqm Minor Dwelling Dual-Income Addition, (3) Boundary Subdivision + New Build under Medium-Density rules, and (4) Long-Term Commercial/Residential Hold. Include NZ build cost assumptions, holding interest, and net equity created.'
)
}
className="rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
>
Generate Full Subdivision & Equity Memo



)}
)}
{/* Custom Command Input & Live Output */}
<input
type="text"
value={customPrompt}
onChange={(e) => setCustomPrompt(e.target.value)}
placeholder="Command your all-in-one Real Estate OS (ads, staging, scripts, LIM audit, or valuation)..."
className="w-full rounded-full border border-slate-200 bg-[#F9FBFD] px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
/>
<button
type="button"
disabled={busy || !customPrompt.trim()}
onClick={() => generateAsset(customPrompt)}
className="shrink-0 rounded-full bg-slate-950 px-6 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
>
{busy ? 'Executing…' : 'Execute'}

{output && (

{output}

)}

);
}
