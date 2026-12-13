'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { auditNzPropertyDiligence } from '../../lib/nz-property/diligence-engine';
import {
  calculateAvmValuation,
  calculateInvestorCashflowAndBrightLine,
  calculateNzMortgageAndDti,
  calculateRenovationAndStagingRoi,
  calculateSaleMethodMatrix,
  calculateVendorNetProceeds,
  compareCompetingOffers,
} from '../../lib/nz-property/calculators';
import { NZ_SUBURBS } from '../../lib/nz-property/suburb-matrix';
import { usePropertyWorkspace } from './PropertyWorkspaceContext';

const currency = (n: number) =>
  new Intl.NumberFormat('en-NZ', {
    style: 'currency',
    currency: 'NZD',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);

const pct = (n: number) => `${(Number.isFinite(n) ? n : 0).toFixed(1)}%`;

const ghostCard =
  'rounded-[28px] border border-slate-200/85 bg-white/95 p-6 shadow-[0_20px_60px_-24px_rgba(15,23,42,0.07)] backdrop-blur-2xl';

const ghostInput =
  'mt-1.5 w-full rounded-2xl border border-slate-200/90 bg-[#F9FBFD] px-3.5 py-2.5 text-sm font-medium text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/10';

const ghostLabel = 'block text-xs font-semibold tracking-wide text-slate-600';

type Props = {
  mode: string;
  onAsk: (prompt: string, mode?: string) => Promise<string>;
};

type Offer = {
  buyerName: string;
  priceNzd: number;
  depositPct: number;
  financeDays: number;
  builderDays: number;
  limDays: number;
  settlementDays: number;
  isCashUnconditional: boolean;
};

type ChatTurn = {
  id: string;
  role: 'user' | 'advisor';
  persona: string;
  tone: string;
  text: string;
  timestamp: string;
  telemetryTag?: string;
};

type PipelineStage = {
  stage: string;
  count: number;
  avg: number;
  probability: number;
};

const CATEGORIES = [
  'Appraisal & Listing Pitch',
  'Price Reduction Conversations',
  'Lowball Offer Counters',
  'Auction Day Scripts',
  'LIM & Building Report Negotiations',
  'Off-Market Seller Outreach',
  'Investor Yield Pitches',
  'Open Home Follow-Up',
] as const;

const PROMPT_LIBRARY = CATEGORIES.flatMap((category) =>
  Array.from({ length: 8 }, (_, i) => ({
    category,
    title: `${category} · Play ${i + 1}`,
    badge: i === 0 ? 'Flagship' : i < 3 ? 'High-Trust' : 'Tactical',
    prompt: `Create an accurate New Zealand ${category.toLowerCase()} script for my active property. Variant ${
      i + 1
    }. Ground every figure in the active dossier, mark assumptions, and keep the tone calm, persuasive, and respectful.`,
  }))
);

const VENDOR_ACADEMY = [
  [
    'Win the Appraisal',
    'Establish vendor goals, inspect title and council records, document condition and settled comparable sales, then explain pricing ranges and market uncertainty transparently.',
    'Deliverable: Signed CMA & Pre-Listing Authority',
  ],
  [
    'Price with Evidence',
    'Separate settled comparable evidence from hopeful asking prices. Adjust methodically for land contour, sun aspect, floor area, cladding era, hazards, and buyer depth.',
    'Deliverable: Evidence-Backed Pricing Alignment Matrix',
  ],
  [
    'Prepare Due Diligence',
    'Assemble current Record of Title, Council LIM, code compliance certificates, building inspection, insurance terms, and unit-title disclosures upfront.',
    'Deliverable: Clean Vendor Disclosure & LIM Pack',
  ],
  [
    'Negotiate Transparently',
    'Weigh headline price alongside deposit size, finance/builder/LIM condition timelines, settlement flexibility, and buyer certainty under signed vendor instructions.',
    'Deliverable: Multi-Offer Comparison & Counter Plan',
  ],
  [
    'Close Unconditionally',
    'Track condition satisfaction dates, solicitor correspondence, pre-settlement inspection items, and key handover logistics in writing with legal counsel.',
    'Deliverable: Unconditional Confirmation & Settlement',
  ],
] as const;

const INITIAL_OFFERS: Offer[] = [
  {
    buyerName: 'Buyer A · Conditional Family',
    priceNzd: 865000,
    depositPct: 10,
    financeDays: 10,
    builderDays: 10,
    limDays: 10,
    settlementDays: 30,
    isCashUnconditional: false,
  },
  {
    buyerName: 'Buyer B · Cash Unconditional',
    priceNzd: 842000,
    depositPct: 15,
    financeDays: 0,
    builderDays: 0,
    limDays: 0,
    settlementDays: 45,
    isCashUnconditional: true,
  },
  {
    buyerName: 'Buyer C · Fast Finance',
    priceNzd: 855000,
    depositPct: 10,
    financeDays: 5,
    builderDays: 5,
    limDays: 5,
    settlementDays: 25,
    isCashUnconditional: false,
  },
];

const ADVISORY_PERSONAS = [
  {
    name: 'Principal NZ Listing Strategist',
    short: 'Listing Strategist',
    tagline: 'Auction psychology, vendor alignment & premium positioning',
  },
  {
    name: 'Senior NZ Property Lawyer & Due Diligence Auditor',
    short: 'NZ Property Lawyer',
    tagline: 'Title defects, LIM risk, cross-lease & Healthy Homes compliance',
  },
  {
    name: 'Institutional NZ Property Economist & Valuer',
    short: 'NZ Property Economist',
    tagline: 'RBNZ servicing stress tests, yield compression & 5-year equity',
  },
] as const;

const RESPONSE_TONES = [
  'Executive & Calm',
  'Warm Vendor Empathy',
  'Sharp Auctioneer',
  'Boardroom Analytical',
] as const;

const toRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {};

const pickNumber = (value: unknown, keys: string[], fallback = 0): number => {
  const rec = toRecord(value);
  for (const k of keys) {
    const v = rec[k];
    if (typeof v === 'number' && Number.isFinite(v)) return v;
  }
  return fallback;
};

const pickString = (value: unknown, keys: string[], fallback = ''): string => {
  const rec = toRecord(value);
  for (const k of keys) {
    const v = rec[k];
    if (typeof v === 'string' && v.trim().length > 0) return v;
  }
  return fallback;
};

const formatLabel = (key: string) =>
  key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();

function BotanicalButterflySanctuary({
  working = false,
  size = 'hero',
}: {
  working?: boolean;
  size?: 'compact' | 'hero';
}) {
  const dims = size === 'compact' ? 'h-14 w-24' : 'h-28 w-52';
  return (
    <div className={`relative inline-flex select-none items-center justify-center ${dims}`}>
      <div
        className={`pointer-events-none absolute inset-2 rounded-full blur-xl transition-all duration-700 ${
          working
            ? 'scale-110 bg-gradient-to-r from-emerald-300/40 via-sky-300/35 to-violet-300/40'
            : 'scale-95 bg-gradient-to-r from-emerald-200/25 via-teal-100/20 to-sky-200/25'
        }`}
      />
      <svg viewBox="0 0 240 130" className="relative h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="aiButterflyUpperWing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.92" />
            <stop offset="48%" stopColor="#38bdf8" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#818cf8" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id="aiButterflyLowerWing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="aiTreeBranch" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#64748b" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.55" />
          </linearGradient>
        </defs>

        <path d="M 12 108 Q 84 100, 152 74 T 228 48" fill="none" stroke="url(#aiTreeBranch)" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 108 90 Q 134 104, 168 106" fill="none" stroke="#94a3b8" strokeOpacity="0.45" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M 164 68 Q 182 54, 204 52" fill="none" stroke="#10b981" strokeOpacity="0.4" strokeWidth="1.8" strokeLinecap="round" />

        <path d="M 178 63 C 188 50, 204 51, 201 61 C 193 67, 183 66, 178 63 Z" fill="#10b981" fillOpacity="0.28" />
        <path d="M 200 54 C 212 42, 226 44, 222 54 C 214 60, 205 57, 200 54 Z" fill="#34d399" fillOpacity="0.38" />
        <path d="M 152 101 C 163 111, 177 110, 173 101 C 165 97, 157 98, 152 101 Z" fill="#10b981" fillOpacity="0.24" />
        <circle cx="195" cy="46" r="3.2" fill="#f472b6" fillOpacity="0.35" />
        <circle cx="216" cy="40" r="2.6" fill="#38bdf8" fillOpacity="0.35" />

        {working && (
          <g className="animate-pulse">
            <circle cx="92" cy="28" r="2.6" fill="#10b981" />
            <circle cx="148" cy="22" r="2.2" fill="#38bdf8" />
            <circle cx="164" cy="42" r="2.4" fill="#818cf8" />
            <circle cx="106" cy="18" r="1.8" fill="#34d399" />
          </g>
        )}

        <g transform="translate(124, 72) rotate(-15)">
          <g
            style={{
              transformOrigin: '0px 0px',
              animation: working
                ? 'aiWingFlutter 0.38s ease-in-out infinite alternate'
                : 'aiWingBreathe 3.8s ease-in-out infinite alternate',
            }}
          >
            <path d="M -1.5 -2 C -24 -34, -52 -26, -42 -2 C -34 11, -13 8, -1.5 1 Z" fill="url(#aiButterflyUpperWing)" stroke="#ffffff" strokeWidth="1.4" />
            <path d="M -1.5 2 C -20 5, -34 24, -21 31 C -10 35, -3 18, -1.5 5 Z" fill="url(#aiButterflyLowerWing)" stroke="#ffffff" strokeWidth="1.2" />
            <circle cx="-25" cy="-11" r="2.4" fill="#ffffff" fillOpacity="0.65" />
          </g>

          <g
            style={{
              transformOrigin: '0px 0px',
              animation: working
                ? 'aiWingFlutterRight 0.38s ease-in-out infinite alternate'
                : 'aiWingBreatheRight 3.8s ease-in-out infinite alternate',
            }}
          >
            <path d="M 1.5 -2 C 24 -34, 52 -26, 42 -2 C 34 11, 13 8, 1.5 1 Z" fill="url(#aiButterflyUpperWing)" stroke="#ffffff" strokeWidth="1.4" />
            <path d="M 1.5 2 C 20 5, 34 24, 21 31 C 10 35, 3 18, 1.5 5 Z" fill="url(#aiButterflyLowerWing)" stroke="#ffffff" strokeWidth="1.2" />
            <circle cx="25" cy="-11" r="2.4" fill="#ffffff" fillOpacity="0.65" />
          </g>

          <rect x="-1.8" y="-13" width="3.6" height="28" rx="1.8" fill="#0f172a" />
          <path d="M -1.2 -13 Q -8 -24, -13 -25" fill="none" stroke="#334155" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M 1.2 -13 Q 8 -24, 13 -25" fill="none" stroke="#334155" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="-13" cy="-25" r="1.4" fill="#10b981" />
          <circle cx="13" cy="-25" r="1.4" fill="#10b981" />
        </g>
      </svg>
    </div>
  );
}

function SanctuaryShell({
  title,
  subtitle,
  badge,
  children,
}: {
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={ghostCard}>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {badge}
      </div>
      {children}
    </section>
  );
}

export default function WorkspacePanel({ mode, onAsk }: Props) {
  const { house, update, saveDeal, dossier, exportDossier } = usePropertyWorkspace();
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [prompt, setPrompt] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const [offers, setOffers] = useState<Offer[]>(INITIAL_OFFERS);
  const [objection, setObjection] = useState('Your commission rate is higher than another agency');
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [pipeline, setPipeline] = useState<PipelineStage[]>([
    { stage: 'Appraisal', count: 12, avg: 850000, probability: 25 },
    { stage: 'Listed', count: 8, avg: 900000, probability: 55 },
    { stage: 'Under Offer', count: 4, avg: 920000, probability: 75 },
    { stage: 'Unconditional', count: 3, avg: 910000, probability: 95 },
    { stage: 'Settled', count: 2, avg: 875000, probability: 100 },
  ]);
  const [agentSplit, setAgentSplit] = useState(70);
  const [attendees, setAttendees] = useState(14);
  const [limDownloads, setLimDownloads] = useState(6);
  const [contractRequests, setContractRequests] = useState(3);
  const [renovationCost, setRenovationCost] = useState(15000);
  const [lesson, setLesson] = useState(0);
  const [followUpPurpose, setFollowUpPurpose] = useState('Sunday open home attendee follow-up & LIM invitation');
  const [extraMonthly, setExtraMonthly] = useState(500);
  const [rateStress, setRateStress] = useState(7.0);
  const [activeTab, setActiveTab] = useState<string>(mode || 'advisor');
  const [persona, setPersona] = useState<string>(ADVISORY_PERSONAS[0].name);
  const [tone, setTone] = useState<string>(RESPONSE_TONES[0]);
  const [statusNotice, setStatusNotice] = useState<string>('');
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: 'welcome-1',
      role: 'advisor',
      persona: 'Actually Incredible AI · Principal Strategist',
      tone: 'Executive & Calm',
      text: 'Welcome to Actually Incredible AI — your ghost-white New Zealand property intelligence sanctuary. Your live valuation band, vendor net proceeds, diligence audit, and competing offer leverage are synced below. Ask anything, and watch our butterfly synthesize your strategy.',
      timestamp: 'Live Sanctuary',
      telemetryTag: 'Live Property Telemetry Active',
    },
  ]);

  const avm = useMemo(
    () =>
      calculateAvmValuation({
        suburb: house.suburbName,
        propertyType: house.propertyType,
        bedrooms: house.bedrooms,
        bathrooms: house.bathrooms,
        floorM2: house.floorM2,
        landM2: house.landM2,
        claddingEra: house.claddingEra,
        conditionScore: 72,
        cvNzd: house.cvNzd,
      }),
    [house]
  );

  const proceeds = useMemo(
    () =>
      calculateVendorNetProceeds({
        salePrice: house.targetPriceNzd,
        mortgageBalance: house.mortgageBalanceNzd,
        marketingNzd: 3500,
        legalNzd: 1800,
      }),
    [house]
  );

  const suburb = NZ_SUBURBS.find((s) => s.name === house.suburbName);

  const sale = useMemo(
    () =>
      calculateSaleMethodMatrix({
        uniquenessScore: 68,
        suburbDom: suburb?.averageDaysOnMarket ?? 35,
        limCleanlinessScore: 72,
        vendorUrgencyScore: 40,
      }),
    [suburb]
  );

  const mortgage = useMemo(
    () =>
      calculateNzMortgageAndDti({
        purchasePrice: house.targetPriceNzd,
        depositNzd: Math.max(0, house.targetPriceNzd - house.mortgageBalanceNzd),
        interestRatePct: rateStress,
        termYears: 30,
        grossAnnualIncome: 180000,
        existingDebtNzd: 0,
        isInvestor: false,
      }),
    [house, rateStress]
  );

  const cashflow = useMemo(
    () =>
      calculateInvestorCashflowAndBrightLine({
        purchasePrice: house.targetPriceNzd,
        weeklyRent: house.weeklyRentNzd,
        vacancyPct: 3,
        managementFeePct: 8,
        ratesNzd: 4000,
        insuranceNzd: 2200,
        maintenanceNzd: 2500,
        bodyCorpNzd: 0,
        interestRatePct: rateStress,
        lvrPct: house.targetPriceNzd ? (house.mortgageBalanceNzd / house.targetPriceNzd) * 100 : 0,
        holdYears: 5,
        isMainHome: false,
      }),
    [house, rateStress]
  );

  const trialValues = useMemo(
    () =>
      Array.from({ length: 1000 }, (_, i) => {
        const rate = 5.5 + (i % 101) / 25;
        const growth = -0.04 + (((i * 37) % 101) / 100) * 0.11;
        return Math.round(
          house.targetPriceNzd * Math.pow(1 + growth, 5) -
            house.mortgageBalanceNzd -
            ((house.mortgageBalanceNzd * rate) / 100) * 5
        );
      }),
    [house]
  );

  const audit = useMemo(
    () =>
      auditNzPropertyDiligence({
        titleType: house.titleType,
        constructionYear: /pre.?1940/i.test(house.claddingEra)
          ? 1935
          : /1994|monolithic/i.test(house.claddingEra)
          ? 2000
          : /1950|1980|duxx/i.test(house.claddingEra)
          ? 1975
          : 2010,
        cladding: house.claddingEra,
        consentRecordsComplete: checked['Council consent file'],
        flatsPlanMatches: checked['Cross-lease plan'],
        section146Disclosure: checked['Section 146 disclosure'],
        bodyCorpAgmReviewed: checked['Body corp minutes'],
        longTermMaintenancePlanAdequate: checked['Maintenance plan'],
        bodyCorpFundAdequate: checked['Body corp fund'],
        specialLevies: checked['Special levies'],
        moistureMeterPct: checked['Moisture reading'] ? 12 : 21,
        duxxQuestPipes: checked['Dux Quest pipes'],
        asbestosSuspected: checked.Asbestos,
        nbsPct: checked['% NBS'] ? 75 : 32,
        floodHazard: checked.Flood ? 'none' : 'unknown',
        liquefaction: 'unknown',
        livingRoomAreaM2: 30,
        heatingOutputKw: 6,
        kitchenExtractor: checked['Kitchen extractor'],
        bathroomExtractor: checked['Bathroom extractor'],
        groundMoistureBarrier: checked['Ground moisture barrier'],
        drainageAdequate: checked.Drainage,
        draughtStopping: checked['Draught stopping'],
      }),
    [house, checked]
  );

  const rankedOffers = useMemo(() => compareCompetingOffers(offers), [offers]);
  const roi = useMemo(
    () =>
      calculateRenovationAndStagingRoi([
        {
          name: 'Selected pre-sale improvements and staging',
          costNzd: renovationCost,
          upliftMultiplier: 1.65,
        },
      ]),
    [renovationCost]
  );

  const gci = pipeline.reduce((sum, row) => sum + row.count * row.avg * 0.035, 0);
  const weightedGci = pipeline.reduce(
    (sum, row) => sum + row.count * row.avg * 0.035 * (row.probability / 100),
    0
  );

  const filteredPrompts = PROMPT_LIBRARY.filter(
    (item) =>
      (category === 'All categories' || item.category === category) &&
      `${item.title} ${item.prompt}`.toLowerCase().includes(query.toLowerCase())
  );

  const avmMid = pickNumber(
    avm,
    ['midNzd', 'estimatedValueNzd', 'valuationNzd', 'estimate', 'mid'],
    house.targetPriceNzd || house.cvNzd
  );
  const avmLow = pickNumber(avm, ['lowNzd', 'minNzd', 'low'], Math.round(avmMid * 0.94));
  const avmHigh = pickNumber(avm, ['highNzd', 'maxNzd', 'high'], Math.round(avmMid * 1.06));
  const netProceeds = pickNumber(
    proceeds,
    ['netProceedsNzd', 'vendorNetNzd', 'netNzd', 'netProceeds'],
    Math.max(0, house.targetPriceNzd - house.mortgageBalanceNzd - 5300)
  );
  const recommendedMethod = pickString(
    sale,
    ['recommendedMethod', 'topMethod', 'bestMethod', 'recommended'],
    'Deadline Sale'
  );
  const auditScore = pickNumber(
    audit,
    ['score', 'readinessScore', 'complianceScore'],
    Math.min(100, Object.values(checked).filter(Boolean).length * 6)
  );
  const monthlyMortgage = pickNumber(
    mortgage,
    ['monthlyRepaymentNzd', 'monthlyPaymentNzd', 'monthlyNzd'],
    0
  );
  const annualNetCashflow = pickNumber(
    cashflow,
    ['annualNetCashflowNzd', 'netCashflowNzd', 'annualCashflowNzd'],
    0
  );
  const roiNetUplift = pickNumber(
    roi,
    ['netGainNzd', 'netUpliftNzd', 'estimatedUpliftNzd'],
    Math.round(renovationCost * 0.65)
  );

  const grossYieldPct =
    house.targetPriceNzd > 0 ? ((house.weeklyRentNzd * 52) / house.targetPriceNzd) * 100 : 0;

  const monteCarloStats = useMemo(() => {
    const sorted = [...trialValues].sort((a, b) => a - b);
    return {
      p10: sorted[Math.floor(sorted.length * 0.1)] ?? 0,
      p50: sorted[Math.floor(sorted.length * 0.5)] ?? 0,
      p90: sorted[Math.floor(sorted.length * 0.9)] ?? 0,
    };
  }, [trialValues]);

  function buildLocalStrategicBriefing(userQuestion: string) {
    const lvr =
      house.targetPriceNzd > 0
        ? ((house.mortgageBalanceNzd / house.targetPriceNzd) * 100).toFixed(1)
        : '0.0';
    const dom = suburb?.averageDaysOnMarket ?? 35;
    const topOffer = offers.reduce(
      (best, cur) => (cur.priceNzd > best.priceNzd ? cur : best),
      offers[0]
    );
    const offerTerms = topOffer.isCashUnconditional
      ? 'Cash Unconditional'
      : `${topOffer.financeDays}d finance / ${topOffer.builderDays}d builder / ${topOffer.limDays}d LIM`;

    return [
      `[Actually Incredible AI · ${persona} · Tone: ${tone}]`,
      `• Strategic Focus: "${userQuestion}"`,
      `• Valuation & Market Position (${house.suburbName}): AVM range ${currency(avmLow)} – ${currency(
        avmHigh
      )} (mid ${currency(avmMid)}) vs. Target ${currency(house.targetPriceNzd)} and CV ${currency(
        house.cvNzd
      )}. Local suburb average DOM is ${dom} days.`,
      `• Recommended Sale Strategy: ${recommendedMethod}. Projected vendor net proceeds after mortgage (${currency(
        house.mortgageBalanceNzd
      )}, LVR ${lvr}%) and sale costs sit at ${currency(netProceeds)}.`,
      `• Offer & Negotiation Leverage: Highest current offer on file is ${topOffer.buyerName} at ${currency(
        topOffer.priceNzd
      )} (${offerTerms}).`,
      `• Diligence & Finance Check: Audit readiness score is ${auditScore}/100 (Gross Yield ${pct(
        grossYieldPct
      )}). At ${rateStress.toFixed(2)}% stress rate (+${currency(
        extraMonthly
      )}/mo extra), 5-year P50 median equity projection is ${currency(monteCarloStats.p50)}.`,
    ].join('\n');
  }

  async function run(text: string, workspaceMode?: string) {
    const clean = text.trim();
    if (!clean) return;
    const timeLabel = new Date().toLocaleTimeString('en-NZ', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: 'user',
        persona,
        tone,
        text: clean,
        timestamp: timeLabel,
      },
    ]);
    setBusy(true);
    setError('');
    setOutput('');
    try {
      const enrichedPrompt = `[Actually Incredible AI · Persona: ${persona} · Tone: ${tone}]\n${clean}\n\nActive property dossier:\n${dossier}`;
      const answer = await onAsk(enrichedPrompt, workspaceMode ?? 'command_center');
      const resolved =
        answer && answer.trim().length > 0 ? answer : buildLocalStrategicBriefing(clean);
      setOutput(resolved);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'advisor',
          persona: `Actually Incredible AI · ${persona}`,
          tone,
          text: resolved,
          timestamp: timeLabel,
          telemetryTag: `AVM ${currency(avmMid)} · Net ${currency(netProceeds)}`,
        },
      ]);
    } catch (cause) {
      const msg =
        cause instanceof Error
          ? cause.message
          : 'Cloud AI endpoint is warming up — delivering instant local telemetry intelligence.';
      setError(msg);
      const fallback = buildLocalStrategicBriefing(clean);
      setOutput(fallback);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'advisor',
          persona: `Actually Incredible AI · ${persona}`,
          tone,
          text: fallback,
          timestamp: timeLabel,
          telemetryTag: 'Local Telemetry Engine',
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function setNumber(
    key:
      | 'bedrooms'
      | 'bathrooms'
      | 'floorM2'
      | 'landM2'
      | 'cvNzd'
      | 'targetPriceNzd'
      | 'weeklyRentNzd'
      | 'mortgageBalanceNzd',
    value: string
  ) {
    update({ [key]: Number(value) || 0 });
  }

  const propertyForm = (
    <div className="grid gap-3.5 sm:grid-cols-2">
      <label className={ghostLabel}>
        Suburb
        <select
          className={ghostInput}
          value={house.suburbName}
          onChange={(e) => {
            const s = NZ_SUBURBS.find((item) => item.name === e.target.value);
            update({ suburbName: e.target.value });
            if (s) {
              setStatusNotice(`Synced ${s.name} market benchmark (${s.averageDaysOnMarket}d avg DOM)`);
            }
          }}
        >
          {NZ_SUBURBS.map((s) => (
            <option key={s.name} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
      </label>

      <label className={ghostLabel}>
        Property Type
        <select
          className={ghostInput}
          value={house.propertyType}
          onChange={(e) => update({ propertyType: e.target.value })}
        >
          <option value="House">House</option>
          <option value="Townhouse">Townhouse</option>
          <option value="Apartment">Apartment</option>
          <option value="Lifestyle">Lifestyle</option>
        </select>
      </label>

      <label className={ghostLabel}>
        Title Type
        <select
          className={ghostInput}
          value={house.titleType}
          onChange={(e) => update({ titleType: e.target.value })}
        >
          <option value="Freehold">Freehold (Fee Simple)</option>
          <option value="Cross-lease">Cross-lease</option>
          <option value="Unit Title">Unit Title</option>
          <option value="Leasehold">Leasehold</option>
        </select>
      </label>

      <label className={ghostLabel}>
        Cladding & Era
        <select
          className={ghostInput}
          value={house.claddingEra}
          onChange={(e) => update({ claddingEra: e.target.value })}
        >
          <option value="Post-2005 Weatherboard / Brick">Post-2005 Weatherboard / Brick</option>
          <option value="1994-2004 Monolithic Plaster">1994–2004 Monolithic Plaster</option>
          <option value="1950-1980s Brick / Weatherboard">1950–1980s Brick / Weatherboard</option>
          <option value="Pre-1940 Villa / Bungalow">Pre-1940 Villa / Bungalow</option>
        </select>
      </label>

      <label className={ghostLabel}>
        Bedrooms
        <input
          type="number"
          className={ghostInput}
          value={house.bedrooms}
          onChange={(e) => setNumber('bedrooms', e.target.value)}
        />
      </label>

      <label className={ghostLabel}>
        Bathrooms
        <input
          type="number"
          className={ghostInput}
          value={house.bathrooms}
          onChange={(e) => setNumber('bathrooms', e.target.value)}
        />
      </label>

      <label className={ghostLabel}>
        Floor Area (m²)
        <input
          type="number"
          className={ghostInput}
          value={house.floorM2}
          onChange={(e) => setNumber('floorM2', e.target.value)}
        />
      </label>

      <label className={ghostLabel}>
        Land Area (m²)
        <input
          type="number"
          className={ghostInput}
          value={house.landM2}
          onChange={(e) => setNumber('landM2', e.target.value)}
        />
      </label>

      <label className={ghostLabel}>
        Council CV (NZD)
        <input
          type="number"
          className={ghostInput}
          value={house.cvNzd}
          onChange={(e) => setNumber('cvNzd', e.target.value)}
        />
      </label>

      <label className={ghostLabel}>
        Target Price (NZD)
        <input
          type="number"
          className={ghostInput}
          value={house.targetPriceNzd}
          onChange={(e) => setNumber('targetPriceNzd', e.target.value)}
        />
      </label>

      <label className={ghostLabel}>
        Weekly Rent (NZD)
        <input
          type="number"
          className={ghostInput}
          value={house.weeklyRentNzd}
          onChange={(e) => setNumber('weeklyRentNzd', e.target.value)}
        />
      </label>

      <label className={ghostLabel}>
        Mortgage Balance (NZD)
        <input
          type="number"
          className={ghostInput}
          value={house.mortgageBalanceNzd}
          onChange={(e) => setNumber('mortgageBalanceNzd', e.target.value)}
        />
      </label>
    </div>
  );

  const diligenceGroups = [
    {
      title: 'Title & Legal Records',
      items: [
        'Council consent file',
        'Cross-lease plan',
        'Section 146 disclosure',
        'Body corp minutes',
        'Maintenance plan',
        'Body corp fund',
        'Special levies',
      ],
    },
    {
      title: 'Weathertightness & Hazards',
      items: ['Moisture reading', 'Dux Quest pipes', 'Asbestos', '% NBS', 'Flood'],
    },
    {
      title: 'Healthy Homes Standards',
      items: [
        'Kitchen extractor',
        'Bathroom extractor',
        'Ground moisture barrier',
        'Drainage',
        'Draught stopping',
      ],
    },
  ];

  const navTabs = [
    { id: 'advisor', label: '1-on-1 Actually Incredible AI' },
    { id: 'valuation', label: 'AVM & Sale Strategy' },
    { id: 'finance', label: 'Mortgage & Monte Carlo' },
    { id: 'diligence', label: 'NZ Diligence & Healthy Homes' },
    { id: 'offers', label: 'Offer War Room & ROI' },
    { id: 'pipeline', label: 'Pipeline & Funnel' },
    { id: 'playbook', label: '64-Play Script Vault' },
  ];

  const verifiedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="min-h-screen rounded-[2.25rem] bg-[#F8FAFC] p-4 text-slate-900 sm:p-7">
      <style>{`
        @keyframes aiWingBreathe {
          0% { transform: scaleX(1) skewY(0deg); }
          100% { transform: scaleX(0.84) skewY(6deg); }
        }
        @keyframes aiWingBreatheRight {
          0% { transform: scaleX(1) skewY(0deg); }
          100% { transform: scaleX(0.84) skewY(-6deg); }
        }
        @keyframes aiWingFlutter {
          0% { transform: scaleX(1) rotate(0deg); }
          100% { transform: scaleX(0.32) rotate(15deg); }
        }
        @keyframes aiWingFlutterRight {
          0% { transform: scaleX(1) rotate(0deg); }
          100% { transform: scaleX(0.32) rotate(-15deg); }
        }
      `}</style>

      <div className="mx-auto max-w-7xl space-y-6">
        <header className="rounded-[32px] border border-slate-200/90 bg-gradient-to-br from-white via-[#FAFBFD] to-emerald-50/35 p-6 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.08)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-4">
              <div className="rounded-2xl border border-slate-200/80 bg-white px-2.5 py-1.5 shadow-sm">
                <BotanicalButterflySanctuary working={busy} size="compact" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-0.5 text-[11px] font-bold tracking-wider text-emerald-700 ring-1 ring-emerald-500/20">
                    <span className={`h-1.5 w-1.5 rounded-full bg-emerald-500 ${busy ? 'animate-ping' : ''}`} />
                    AI = ACTUALLY INCREDIBLE AI
                  </span>
                  <span className="text-xs font-medium text-slate-400">
                    · {house.suburbName || 'New Zealand'} · Gross Yield {pct(grossYieldPct)}
                  </span>
                </div>
                <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                  {house.bedrooms} Bed {house.propertyType} · {house.titleType}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {statusNotice && (
                <span className="rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-500/20">
                  {statusNotice}
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  saveDeal();
                  setStatusNotice('Deal saved to Ghost Sanctuary');
                }}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
              >
                Save Deal
              </button>
              <button
                type="button"
                onClick={() => {
                  exportDossier();
                  setStatusNotice('Dossier exported');
                }}
                className="rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-600"
              >
                Export Dossier
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200/75 bg-white/95 p-4 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Estimated AVM Mid
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-slate-900">
                {currency(avmMid)}
              </p>
              <p className="mt-1 text-xs tabular-nums text-slate-500">
                {currency(avmLow)} – {currency(avmHigh)}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/45 p-4 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Projected Vendor Net
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-emerald-700">
                {currency(netProceeds)}
              </p>
              <p className="mt-1 text-xs tabular-nums text-slate-500">
                Target {currency(house.targetPriceNzd)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/75 bg-white/95 p-4 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Optimal Sale Method
              </p>
              <p className="mt-1 text-lg font-bold tracking-tight text-slate-900">
                {recommendedMethod}
              </p>
              <p className="mt-1 text-xs tabular-nums text-slate-500">
                Suburb Avg DOM: {suburb?.averageDaysOnMarket ?? 35}d
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/75 bg-white/95 p-4 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Diligence Readiness
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-slate-900">
                {auditScore}/100
              </p>
              <p className="mt-1 text-xs text-slate-500">{verifiedCount} / 17 Checks Verified</p>
            </div>
          </div>

          <nav className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4" aria-label="Workspace Sections">
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-2xl px-4 py-2 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-slate-900 text-white shadow-md shadow-slate-900/10'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </header>

        <div className="grid gap-6 xl:grid-cols-12">
          <div className="space-y-6 xl:col-span-4">
            <SanctuaryShell
              title="Active Property Dossier"
              subtitle="Every parameter updates your live AI advisor & models"
              badge={
                <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600">
                  {house.floorM2}m² / {house.landM2}m²
                </span>
              }
            >
              {propertyForm}
            </SanctuaryShell>
          </div>

          <div className="space-y-6 xl:col-span-8">
            {activeTab === 'advisor' && (
              <SanctuaryShell
                title="Actually Incredible AI · 1-on-1 Advisory Sanctuary"
                subtitle="Luminous, calm strategy synced with your live NZ property telemetry"
                badge={
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Advisory Persona"
                      value={persona}
                      onChange={(e) => setPersona(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none"
                    >
                      {ADVISORY_PERSONAS.map((p) => (
                        <option key={p.name} value={p.name}>
                          Lens: {p.short}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Response Tone"
                      value={tone}
                      onChange={(e) => setTone(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none"
                    >
                      {RESPONSE_TONES.map((t) => (
                        <option key={t} value={t}>
                          Tone: {t}
                        </option>
                      ))}
                    </select>
                  </div>
                }
              >
                <div className="mb-4 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-white via-slate-50/90 to-emerald-50/45 px-5 py-4 sm:flex-row">
                  <div className="flex items-center gap-4">
                    <BotanicalButterflySanctuary working={busy} size="hero" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                        {busy
                          ? 'Actually Incredible AI is fluttering through your telemetry...'
                          : 'Sanctuary Ready · Butterfly Resting on Branch'}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        Synced with AVM{' '}
                        <span className="font-semibold tabular-nums text-slate-900">
                          {currency(avmMid)}
                        </span>{' '}
                        · Net{' '}
                        <span className="font-semibold tabular-nums text-emerald-700">
                          {currency(netProceeds)}
                        </span>{' '}
                        · Audit{' '}
                        <span className="font-semibold tabular-nums text-slate-900">
                          {auditScore}/100
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {ADVISORY_PERSONAS.find((p) => p.name === persona)?.tagline}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-emerald-200 bg-white px-3.5 py-1 text-[11px] font-semibold text-emerald-700 shadow-sm">
                    {recommendedMethod}
                  </span>
                </div>

                {error && (
                  <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
                    {error}
                  </div>
                )}

                <div className="max-h-[430px] space-y-3.5 overflow-y-auto rounded-2xl border border-slate-200/80 bg-[#FAFBFD] p-4">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-2xl p-4 text-sm leading-relaxed shadow-sm ${
                        m.role === 'user'
                          ? 'ml-8 border border-emerald-200 bg-emerald-50/70 text-slate-900'
                          : 'mr-4 border border-slate-200/90 bg-white text-slate-800'
                      }`}
                    >
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span className="font-semibold text-emerald-700">
                          {m.role === 'user' ? 'You' : m.persona}
                        </span>
                        <div className="flex items-center gap-2">
                          {m.telemetryTag && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                              {m.telemetryTag}
                            </span>
                          )}
                          <span>{m.timestamp}</span>
                        </div>
                      </div>
                      <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800">
                        {m.text}
                      </pre>
                    </div>
                  ))}
                  {busy && (
                    <div className="mr-8 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white p-4 text-xs font-medium text-emerald-700 shadow-sm">
                      <span className="inline-block h-2 w-2 animate-ping rounded-full bg-emerald-500" />
                      <span>
                        Our butterfly is weaving comparables, diligence insights, and pricing leverage...
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    'Audit hidden risks on this listing before going to market',
                    'Build a calm, high-trust vendor pricing alignment script',
                    'Compare my competing offers and recommend a counter-strategy',
                    'Stress-test this property as an investor hold for 5 years',
                  ].map((quick) => (
                    <button
                      key={quick}
                      type="button"
                      onClick={() => {
                        setPrompt(quick);
                        void run(quick, 'advisor');
                      }}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left text-xs font-medium text-slate-700 shadow-sm transition hover:border-emerald-400 hover:bg-emerald-50/50 hover:text-slate-900"
                    >
                      {quick}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const next = prompt;
                    setPrompt('');
                    void run(next, 'advisor');
                  }}
                  className="mt-4 flex flex-col gap-2.5 sm:flex-row"
                >
                  <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Ask Actually Incredible AI anything about this property..."
                    className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/10"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-2xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-50"
                  >
                    {busy ? 'Synthesizing...' : 'Ask AI'}
                  </button>
                </form>

                {output && (
                  <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs text-slate-500">
                    <span>Latest briefing ready ({output.length} chars)</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof navigator !== 'undefined' && navigator.clipboard) {
                          void navigator.clipboard.writeText(output);
                          setStatusNotice('Copied briefing to clipboard');
                        }
                      }}
                      className="font-semibold text-emerald-700 hover:underline"
                    >
                      Copy Latest Response
                    </button>
                  </div>
                )}
              </SanctuaryShell>
            )}

            {activeTab === 'valuation' && (
              <SanctuaryShell
                title="AVM Valuation, Vendor Net & Sale Method Matrix"
                subtitle="Evidence-backed NZ pricing and method selection"
              >
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
                    <p className="text-xs text-slate-500">Council CV</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                      {currency(house.cvNzd)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                    <p className="text-xs font-medium text-emerald-700">AVM Estimate</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                      {currency(avmMid)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
                    <p className="text-xs text-slate-500">Vendor Net Proceeds</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-emerald-700">
                      {currency(netProceeds)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Proceeds Breakdown
                    </h3>
                    <dl className="mt-3 space-y-2 text-xs">
                      {Object.entries(toRecord(proceeds)).map(([k, v]) => (
                        <div key={k} className="flex justify-between border-b border-slate-100 pb-1.5">
                          <dt className="text-slate-500">{formatLabel(k)}</dt>
                          <dd className="font-semibold tabular-nums text-slate-900">
                            {typeof v === 'number' ? currency(v) : String(v)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Sale Method Matrix
                    </h3>
                    <dl className="mt-3 space-y-2 text-xs">
                      {Object.entries(toRecord(sale)).map(([k, v]) => (
                        <div key={k} className="flex justify-between border-b border-slate-100 pb-1.5">
                          <dt className="text-slate-500">{formatLabel(k)}</dt>
                          <dd className="font-semibold tabular-nums text-slate-900">
                            {typeof v === 'number'
                              ? v.toFixed(1)
                              : typeof v === 'string'
                              ? v
                              : JSON.stringify(v)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </SanctuaryShell>
            )}

            {activeTab === 'finance' && (
              <SanctuaryShell
                title="Mortgage Stress Test, Cashflow & 1,000-Trial Monte Carlo"
                subtitle="5-year equity simulation and RBNZ servicing stress test"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className={ghostLabel}>
                    Stress Interest Rate:{' '}
                    <span className="font-bold text-emerald-700">{rateStress.toFixed(2)}%</span>
                    <input
                      type="range"
                      min={4}
                      max={11}
                      step={0.25}
                      value={rateStress}
                      onChange={(e) => setRateStress(Number(e.target.value))}
                      className="mt-2 w-full accent-emerald-600"
                    />
                  </label>
                  <label className={ghostLabel}>
                    Extra Monthly Repayment:{' '}
                    <span className="font-bold text-emerald-700">{currency(extraMonthly)}</span>
                    <input
                      type="range"
                      min={0}
                      max={3000}
                      step={100}
                      value={extraMonthly}
                      onChange={(e) => setExtraMonthly(Number(e.target.value))}
                      className="mt-2 w-full accent-emerald-600"
                    />
                  </label>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4">
                    <p className="text-xs text-rose-700">P10 Downside (5-Yr Equity)</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-rose-800">
                      {currency(monteCarloStats.p10)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                    <p className="text-xs font-medium text-emerald-700">P50 Median (5-Yr Equity)</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">
                      {currency(monteCarloStats.p50)}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
                    <p className="text-xs text-slate-500">P90 Upside (5-Yr Equity)</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-emerald-700">
                      {currency(monteCarloStats.p90)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Mortgage & DTI (
                      {monthlyMortgage > 0 ? `${currency(monthlyMortgage)}/mo` : 'Live Output'})
                    </h3>
                    <dl className="mt-2 space-y-1.5 text-xs">
                      {Object.entries(toRecord(mortgage)).map(([k, v]) => (
                        <div key={k} className="flex justify-between border-b border-slate-100 pb-1">
                          <dt className="text-slate-500">{formatLabel(k)}</dt>
                          <dd className="font-semibold tabular-nums text-slate-900">
                            {typeof v === 'number'
                              ? v.toLocaleString('en-NZ', { maximumFractionDigits: 2 })
                              : String(v)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Investor Cashflow & Bright-Line (
                      {annualNetCashflow !== 0 ? `${currency(annualNetCashflow)}/yr` : 'Live Output'})
                    </h3>
                    <dl className="mt-2 space-y-1.5 text-xs">
                      {Object.entries(toRecord(cashflow)).map(([k, v]) => (
                        <div key={k} className="flex justify-between border-b border-slate-100 pb-1">
                          <dt className="text-slate-500">{formatLabel(k)}</dt>
                          <dd className="font-semibold tabular-nums text-slate-900">
                            {typeof v === 'number'
                              ? v.toLocaleString('en-NZ', { maximumFractionDigits: 2 })
                              : String(v)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </SanctuaryShell>
            )}

            {activeTab === 'diligence' && (
              <SanctuaryShell
                title="NZ Due Diligence & Healthy Homes Audit"
                subtitle="Toggle verified documents & compliance items to update readiness score"
              >
                <div className="space-y-5">
                  {diligenceGroups.map((group) => (
                    <div key={group.title}>
                      <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {group.title}
                      </h3>
                      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {group.items.map((item) => {
                          const active = Boolean(checked[item]);
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() =>
                                setChecked((prev) => ({ ...prev, [item]: !prev[item] }))
                              }
Use code with caution.
className={flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${ active ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900 shadow-sm' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50' }}
{item}
{active ? 'VERIFIED' : 'CHECK'}
        </button>
      );
    })}
  </div>
</div>
))}
  
)}{activeTab === 'offers' && (
{offers.map((offer, idx) => (
Buyer Name
setOffers((prev) =>
prev.map((o, i) =>
i === idx ? { ...o, buyerName: e.target.value } : o
)
)}
/>
Offer Price (NZD)
setOffers((prev) =>
prev.map((o, i) =>
i === idx ? { ...o, priceNzd: Number(e.target.value) || 0 } : o
)
)}
/>
Finance / Builder / LIM Days
{
const d = Number(e.target.value) || 0;
setOffers((prev) =>
prev.map((o, i) =>
i === idx
? {
...o,
financeDays: d,
builderDays: d,
limDays: d,
isCashUnconditional: d === 0,
}
: o
)
);
}}
/>
{offer.isCashUnconditional
? 'Cash Unconditional'
: ${offer.financeDays}d Conditional}
{offers.length > 1 && (
setOffers((prev) => prev.filter((_, i) => i !== idx))}
className="text-xs font-medium text-rose-600 hover:underline"
Remove
)}
))}
setOffers((prev) => [
...prev,
{
buyerName: Buyer ${String.fromCharCode(65 + prev.length)},
priceNzd: house.targetPriceNzd,
depositPct: 10,
financeDays: 5,
builderDays: 5,
limDays: 5,
settlementDays: 30,
isCashUnconditional: false,
},
])}
className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
• Add Competing Offer
Ranked Engine Output (
{Array.isArray(rankedOffers)
? ${rankedOffers.length} Offers Scored
: 'Live Ranking'}
)
Staging ROI ({currency(renovationCost)} spend): +{currency(roiNetUplift)}{' '}
est. uplift
setRenovationCost(Number(e.target.value))}
className="mt-2 w-full accent-emerald-600"
/>
)}
{activeTab === 'pipeline' && (
Total Pipeline GCI (3.5%)
{currency(gci)}
Probability-Weighted GCI
{currency(weightedGci)}
Net Take-Home ({agentSplit}% split)
{currency(gci * (agentSplit / 100))}
Agent Commission Split: {agentSplit}%
setAgentSplit(Number(e.target.value))}
className="mt-2 w-full accent-emerald-600"
/>
{pipeline.map((row, idx) => (
{row.stage}
{row.probability}%
setPipeline((prev) =>
prev.map((r, i) =>
i === idx ? { ...r, count: Number(e.target.value) || 0 } : r
)
)}
/>
Avg {currency(row.avg)}
))}
Open Home Attendees
setAttendees(Number(e.target.value) || 0)}
/>
LIM Downloads (
{attendees > 0 ? Math.round((limDownloads / attendees) * 100) : 0}%)
setLimDownloads(Number(e.target.value) || 0)}
/>
Contract Requests (
{limDownloads > 0 ? Math.round((contractRequests / limDownloads) * 100) : 0}%)
setContractRequests(Number(e.target.value) || 0)}
/>
)}
{activeTab === 'playbook' && (
Category Filter
setCategory(e.target.value)}
>
All categories (64 plays)
{CATEGORIES.map((c) => (
{c}
))}
Search Scripts
setQuery(e.target.value)}
placeholder="Filter by auction, lowball, LIM..."
/>
Instant Objection Handler
setObjection(e.target.value)}
/>
{
setActiveTab('advisor');
void run(
Handle this vendor/buyer objection for my active listing: "${objection}",
'playbook'
);
}}
className="mt-2.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
>
Counter Objection in AI
Follow-Up Message Purpose
setFollowUpPurpose(e.target.value)}
/>
{
setActiveTab('advisor');
void run(
Write a sharp NZ real estate follow-up SMS/email for: "${followUpPurpose}",
'playbook'
);
}}
className="mt-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
>
Draft Follow-Up in AI
{VENDOR_ACADEMY.map(([stepTitle], idx) => (
setLesson(idx)}
className={rounded-xl px-3 py-1.5 text-xs font-semibold transition ${ lesson === idx ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100' }}
>
{idx + 1}. {stepTitle}
))}
{VENDOR_ACADEMY[lesson] [1]}
{VENDOR_ACADEMY[lesson] [2]}
{filteredPrompts.map((item) => (
{item.category}
{item.badge}
{item.title}
{
setActiveTab('advisor');
void run(item.prompt, 'playbook');
}}
className="mt-3 self-start rounded-xl bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-800 transition hover:bg-slate-900 hover:text-white"
>
Run in Actually Incredible AI →
))}
    )}
  </div>
</div>
  
);
}
}
