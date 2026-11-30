'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, FileText, ShieldAlert } from 'lucide-react';

type DealRoomProperty = {
  name: string;
  location: string;
  value: number;
  yield: number;
  occupancy: number;
  zone: string;
  walt: number;
  nla: number;
};
type DealRoomProProps = {
  deal: DealRoomProperty;
  lvr: number;
  interestRate: number;
  currency: string;
  fxRate: number;
};

const CHECKLIST = [
  'LIM & District Plan Cert', 'Seismic NBS Report', 'ADLS Lease Audit', 'Registered Valuation',
  'FMCA Schedule 1 Certs', 'Senior Debt Term Sheet', 'SPV Shareholder Agreement', 'QS Depreciation Schedule',
] as const;
const SAMPLE_LEASE = 'ADLS commercial lease — Term: 9 years from settlement. Net lettable area: 1,250 sqm. Base rent: NZD $420,000 per annum plus GST and outgoings. Annual rent review: CPI or 2.5%, whichever is higher. Tenant may renew for two further 3-year terms by notice 6 months before expiry. Landlord may recover structural repair costs as outgoings. Seismic rating stated as 34% NBS in a 2018 report; no current engineering assessment attached. Assignment requires landlord consent, not to be unreasonably withheld.';
const glass = 'rounded-2xl border border-emerald-400/25 bg-slate-900/50 p-4 shadow-[0_12px_60px_-36px_rgba(16,185,129,.35)] backdrop-blur-2xl';

export default function DealRoomPro({ deal, lvr, interestRate, currency, fxRate }: DealRoomProProps) {
  const [hurdle, setHurdle] = useState(8);
  const [promote, setPromote] = useState(20);
  const [ticket, setTicket] = useState(100_000);
  const [commitPct, setCommitPct] = useState(65);
  const [checked, setChecked] = useState<boolean[]>(Array(8).fill(false));
  const [clauses, setClauses] = useState('');
  const [audit, setAudit] = useState('');
  const [auditing, setAuditing] = useState(false);

  const formatMoney = (amount: number) => new Intl.NumberFormat('en-NZ', {
    style: 'currency', currency, maximumFractionDigits: 0,
  }).format(amount * fxRate);
  const equity = deal.value * 1_000_000 * (1 - lvr / 100);
  const debt = deal.value * 1_000_000 * lvr / 100;
  const noi = deal.value * 1_000_000 * deal.yield / 100 * deal.occupancy / 100 * 0.72;
  const annualDebtService = debt * (interestRate / 100 + 1 / 20);
  const exitValue = noi * Math.pow(1.025, 5) / 0.065;
  const residualEquity = Math.max(0, exitValue - debt);
  const preferredMultiple = Math.pow(1 + hurdle / 100, 5);
  const lpCapital = equity * commitPct / 100;
  const committed = lpCapital;
  const remaining = Math.max(0, equity - committed);
  const lpSlots = ticket > 0 ? Math.ceil(remaining / ticket) : 0;
  const profitAfterPref = Math.max(0, residualEquity - equity * preferredMultiple);
  const gpPromote = profitAfterPref * promote / 100;
  const lpProceeds = Math.max(0, residualEquity - gpPromote);
  const lpNetIrr = lpCapital > 0 ? (Math.pow(Math.max(0.001, lpProceeds / lpCapital), 0.2) - 1) * 100 : 0;
  const readiness = Math.round(checked.filter(Boolean).length / CHECKLIST.length * 100);
  const years = useMemo(() => Array.from({ length: 5 }, (_, i) => i + 1), []);
  const memo = `# Institutional Investment Memorandum — ${deal.name}\n\n## Executive Summary\n${deal.name} · ${deal.location}. Indicative valuation ${formatMoney(deal.value * 1_000_000)}; yield ${deal.yield.toFixed(2)}%; occupancy ${deal.occupancy.toFixed(1)}%; WALT ${deal.walt.toFixed(1)} years; NLA ${deal.nla.toLocaleString()} sqm. Outputs are illustrative and require independent verification.\n\n## Capital Stack Breakdown\n| Component | Amount |\n|---|---:|\n| Debt (${lvr.toFixed(1)}% LVR) | ${formatMoney(debt)} |\n| Equity required | ${formatMoney(equity)} |\n| Soft-circled commitments | ${formatMoney(committed)} |\n| Remaining raise | ${formatMoney(remaining)} |\n\n## 5-Year Cashflow Summary\n| Year | NOI proxy | Debt service proxy | Exit value proxy |\n|---:|---:|---:|---:|\n${years.map((year) => `| ${year} | ${formatMoney(noi * Math.pow(1.025, year))} | ${formatMoney(annualDebtService)} | ${formatMoney(exitValue)} |`).join('\n')}\n\n## Key Risk Mitigants\n- Verify rent roll, expenses, WALT, vacancy, capex, debt terms and valuation evidence.\n- Confirm seismic, insurance, title, district plan and consent status with qualified advisers.\n- Review refinance headroom, LP eligibility, governance, fees, conflicts and liquidity.\n\n## NZ FMCA Wholesale Investor Compliance Notice\nThis draft is not an offer. Confirm offer classification, investor eligibility, disclosure and financial promotion obligations with qualified New Zealand counsel before distribution. Zoning and planning status are unverified.`;

  async function auditClauses() {
    if (!clauses.trim() || auditing) return;
    setAuditing(true);
    setAudit('Reviewing clauses…');
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: `Issue-spot this NZ commercial lease or sale and purchase text. Extract supported numbers, dates, lease terms and stated zoning; identify inconsistencies, covenant traps, seismic/NBS risks, negotiation leverage and diligence questions. Distinguish text from inference. This is not a legal opinion.\n\n${clauses.slice(0, 12000)}` }],
          context: JSON.stringify({ property: deal, lvr, interestRate, currency }),
        }),
      });
      const result = await response.json() as { reply?: string };
      if (!response.ok) throw new Error(result.reply || 'Audit request failed.');
      setAudit(result.reply || 'No audit response was returned.');
    } catch (error) {
      setAudit(error instanceof Error ? error.message : 'Unable to analyze these clauses.');
    } finally {
      setAuditing(false);
    }
  }

  return <div className="grid gap-4 xl:grid-cols-2">
    <section className={`${glass} print-memo bg-white text-slate-900`}>
      <div className="flex items-center justify-between border-b border-slate-300 pb-3">
        <div><div className="text-[8px] tracking-widest text-emerald-800">CONFIDENTIAL · INVESTMENT REVIEW</div><h2 className="mt-2 text-xl font-bold">{deal.name}</h2><p className="mt-1 text-xs">{deal.location} · {deal.zone}</p></div>
        <FileText size={22} className="text-emerald-700" />
      </div>
      <h3 className="mt-4 text-sm font-bold">Executive Summary</h3>
      <p className="mt-1 text-[9px]">Valuation {formatMoney(deal.value * 1_000_000)}, passing yield {deal.yield.toFixed(2)}%, occupancy {deal.occupancy.toFixed(1)}%, WALT {deal.walt.toFixed(1)} years, NLA {deal.nla.toLocaleString()} sqm.</p>
      <h3 className="mt-4 text-sm font-bold">Capital Stack Breakdown</h3>
      <div className="mt-2 grid grid-cols-2 gap-2 text-[9px]">{[['Debt', formatMoney(debt)], ['Equity', formatMoney(equity)], ['LVR', `${lvr.toFixed(1)}%`], ['Interest rate', `${interestRate.toFixed(2)}%`]].map(([label, amount]) => <div key={label} className="border border-slate-300 p-2">{label}<b className="ml-1 tabular-nums">{amount}</b></div>)}</div>
      <h3 className="mt-4 text-sm font-bold">5-Year Cashflow Summary</h3>
      <p className="mt-1 text-[9px]">Illustrative annual NOI proxy: {formatMoney(noi)} · modeled exit value: {formatMoney(exitValue)}.</p>
      <h3 className="mt-4 text-sm font-bold">Key Risk Mitigants</h3>
      <ul className="mt-1 list-disc pl-4 text-[8px]"><li>Verify title, leases, operating costs, WALT and valuation evidence.</li><li>Obtain council/planner confirmation of zoning, consents and overlays.</li><li>Review lender covenants, seismic reports, insurance and liquidity scenarios.</li></ul>
      <h3 className="mt-4 text-sm font-bold">NZ FMCA Wholesale Investor Compliance Notice</h3>
      <p className="mt-1 text-[8px]">Not an offer or financial advice. Confirm offer classification, investor eligibility, disclosure and financial promotion requirements with qualified New Zealand counsel.</p>
      <button onClick={() => window.print()} className="no-print mt-4 rounded bg-slate-900 px-3 py-2 text-[8px] text-white">Print / Save PDF</button>
    </section>

    <section className={glass}>
      <div className="mb-4"><div className="text-[8px] uppercase tracking-[.2em] text-emerald-400">SPV capital formation</div><h2 className="mt-1 text-sm font-semibold">Waterfall, Promote & Closing Readiness</h2></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-[8px] text-slate-400">Preferred hurdle · <span className="tabular-nums text-slate-100">{hurdle.toFixed(1)}%</span><input aria-label="Preferred hurdle rate" type="range" min="6" max="12" step="0.1" value={hurdle} onChange={(e) => setHurdle(Number(e.target.value))} className="mt-1 w-full accent-emerald-400" /></label>
        <label className="text-[8px] text-slate-400">GP promote · <span className="tabular-nums text-slate-100">{promote.toFixed(1)}%</span><input aria-label="GP carried interest promote" type="range" min="10" max="35" step="0.5" value={promote} onChange={(e) => setPromote(Number(e.target.value))} className="mt-1 w-full accent-cyan-400" /></label>
        <label className="text-[8px] text-slate-400">Minimum LP ticket<select value={ticket} onChange={(e) => setTicket(Number(e.target.value))} className="mt-1 block w-full rounded border border-slate-700 bg-slate-950 px-2 py-2 text-[9px] text-slate-100"><option value={50000}>$50,000</option><option value={100000}>$100,000</option><option value={250000}>$250,000</option><option value={500000}>$500,000</option></select></label>
        <label className="text-[8px] text-slate-400">Soft-circled commitments · <span className="tabular-nums text-slate-100">{commitPct}%</span><input aria-label="Soft-circled LP commitments percent" type="range" min="0" max="100" step="1" value={commitPct} onChange={(e) => setCommitPct(Number(e.target.value))} className="mt-1 w-full accent-amber-400" /></label>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">{[['Equity required',formatMoney(equity)],['Committed',formatMoney(committed)],['Raise gap',formatMoney(remaining)],['LP slots remaining',lpSlots.toLocaleString()],['LP net IRR proxy',`${lpNetIrr.toFixed(1)}%`],['GP promote at exit',formatMoney(gpPromote)]].map(([label,amount])=><div key={label} className="rounded-lg border border-slate-800 bg-slate-950/70 p-2"><div className="text-[7px] text-slate-500">{label}</div><b className="mt-1 block text-[11px] tabular-nums text-emerald-300">{amount}</b></div>)}</div>
      <p className="mt-2 text-[7px] leading-relaxed text-slate-600">Promote model applies the hurdle to contributed equity over five years, then allocates residual profits at the selected promote. Illustrative only; actual waterfall terms and cash-flow timing may differ.</p>
      <div className="mt-4 border-t border-slate-800 pt-3"><div className="flex items-center justify-between text-[8px]"><b>NZ closing data room</b><span className="tabular-nums text-emerald-300">{readiness}% ready</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${readiness}%` }} /></div><div className="mt-3 grid gap-2 sm:grid-cols-2">{CHECKLIST.map((item,index)=><label key={item} className="flex cursor-pointer items-center gap-2 rounded border border-slate-800 bg-slate-950/50 p-2 text-[8px] text-slate-300"><input type="checkbox" checked={checked[index]} onChange={(e)=>setChecked(old=>old.map((value,i)=>i===index?e.target.checked:value))} className="accent-emerald-400"/><span>{item}</span></label>)}</div></div>
    </section>

    <section className={`${glass} xl:col-span-2`}>
      <div className="mb-3"><div className="text-[8px] uppercase tracking-[.2em] text-amber-400">Document issue spotting</div><h2 className="mt-1 text-sm font-semibold">AI Lease & SPA Red-Flag Auditor</h2></div>
      <textarea value={clauses} onChange={(e)=>setClauses(e.target.value)} maxLength={12000} placeholder="Paste NZ lease or sale and purchase clauses for commercial issue spotting…" className="h-28 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-[9px]" />
      <div className="mt-2 flex flex-wrap gap-2"><button onClick={()=>setClauses(SAMPLE_LEASE)} className="rounded border border-cyan-400/20 px-3 py-2 text-[8px] text-cyan-300">Load sample ADLS lease</button><button disabled={!clauses.trim()||auditing} onClick={()=>void auditClauses()} className="rounded bg-amber-400/10 px-3 py-2 text-[8px] text-amber-300 disabled:opacity-40">{auditing?'Auditing…':'Audit clauses'}</button></div>
      {audit&&<pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap rounded border border-slate-800 bg-slate-950 p-3 text-[8px] leading-relaxed">{audit}</pre>}
      <div className="mt-2 flex items-center gap-1 text-[7px] text-slate-600"><ShieldAlert size={10}/> Issue-spotting only, not a legal opinion. Verify extracted details with counsel.</div>
    </section>
  </div>;
}
