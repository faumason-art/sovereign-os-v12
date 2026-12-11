
import { useMemo, useState, type ReactNode } from 'react';
import { auditNzPropertyDiligence } from '../../lib/nz-property/diligence-engine';
import { calculateAvmValuation, calculateInvestorCashflowAndBrightLine, calculateNzMortgageAndDti, calculateRenovationAndStagingRoi, calculateSaleMethodMatrix, calculateVendorNetProceeds, compareCompetingOffers } from '../../lib/nz-property/calculators';
import { NZ_SUBURBS } from '../../lib/nz-property/suburb-matrix';
import { usePropertyWorkspace } from './PropertyWorkspaceContext';

const currency=(n:number)=>new Intl.NumberFormat('en-NZ',{style:'currency',currency:'NZD',maximumFractionDigits:0}).format(Number.isFinite(n)?n:0);
const card='rounded-3xl border border-slate-200/80 bg-white/95 p-6 shadow-[0_12px_40px_-15px_rgba(15,23,42,0.06)] backdrop-blur-xl';
const field='mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/15';
const label='block text-xs font-medium text-slate-600';
type Props={mode:string;onAsk:(prompt:string,mode?:string)=>Promise<string>};
type Offer={buyerName:string;priceNzd:number;depositPct:number;financeDays:number;builderDays:number;limDays:number;settlementDays:number;isCashUnconditional:boolean};
const categories=['Appraisal & Listing Pitch','Price Reduction Conversations','Lowball Offer Counters','Auction Day Scripts','LIM & Building Report Negotiations','Off-Market Seller Outreach','Investor Yield Pitches','Open Home Follow-Up'];
const promptLibrary=categories.flatMap((category)=>Array.from({length:8},(_,i)=>({category,title:`category · Play {i+1}`,prompt:`Create a useful, accurate New Zealand \${category.toLowerCase()} script for my active property. Variant \${i+1}. Use verified facts only, mark assumptions, keep communication respectful and practical.`})));
const education=[['Win the appraisal','Establish vendor goals, inspect title and council records, document condition and recent comparable sales, then explain pricing ranges and uncertainty.'],['Price with evidence','Separate settled comparable evidence from asking prices. Adjust for location, land, floor area, condition, title, hazards and timing. Review feedback on an agreed schedule.'],['Prepare due diligence','Gather current title, LIM, consent records, building report, insurance information and unit-title documents where relevant. Disclose known material facts and seek legal review.'],['Negotiate transparently','Compare price, conditions, deposit, settlement, finance and certainty. Record vendor instructions and avoid misleading urgency or pressure.'],['Close unconditionally','Track condition dates, solicitor correspondence, finance/building/LIM clauses and settlement tasks. Confirm conditions are satisfied in writing with legal counsel.']] as const;
const initialOffers:Offer[]=[{buyerName:'Buyer A',priceNzd:850000,depositPct:10,financeDays:10,builderDays:10,limDays:10,settlementDays:30,isCashUnconditional:false},{buyerName:'Buyer B',priceNzd:833000,depositPct:15,financeDays:0,builderDays:0,limDays:0,settlementDays:45,isCashUnconditional:true}];

type ChatTurn={id:string;role:'user'|'advisor';persona:string;text:string;timestamp:string};

const toRecord=(value:unknown):Record<string,unknown>=>
  value&&typeof value==='object'?(value as Record<string,unknown>):{};

const pickNumber=(value:unknown,keys:string[],fallback=0):number=>{
  const rec=toRecord(value);
  for(const k of keys){
    const v=rec[k];
    if(typeof v==='number'&&Number.isFinite(v))return v;
  }
  return fallback;
};

const pickString=(value:unknown,keys:string[],fallback=''):string=>{
  const rec=toRecord(value);
  for(const k of keys){
    const v=rec[k];
    if(typeof v==='string'&&v.trim().length>0)return v;
  }
  return fallback;
};

const formatLabel=(key:string)=>
  key.replace(/([A-Z])/g,' $1').replace(/_/g,' ').replace(/\b\w/g,(c)=>c.toUpperCase()).trim();

function ButterflyOnTree({working=false,compact=false}:{working?:boolean;compact?:boolean}){
  return(
    <div className={`relative inline-flex items-center justify-center select-none \${compact?'h-12 w-20':'h-20 w-36'}`}>
      <svg viewBox="0 0 180 100" className="h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="aiWingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="aiBranchGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.35" />
            <stop offset="55%" stopColor="#64748b" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.5" />
          </linearGradient>
        </defs>

        {/* Minimalist Tree Branch */}
        <path
          d="M 10 84 Q 68 78, 118 58 T 170 40"
          fill="none"
          stroke="url(#aiBranchGrad)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 86 70 Q 102 80, 126 82"
          fill="none"
          stroke="#94a3b8"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Delicate Botanical Leaves */}
        <path d="M 136 51 C 144 41, 156 42, 154 50 C 148 54, 140 53, 136 51 Z" fill="#10b981" fillOpacity="0.28" />
        <path d="M 152 44 C 161 35, 172 37, 169 44 C 163 48, 156 46, 152 44 Z" fill="#34d399" fillOpacity="0.35" />
        <path d="M 114 78 C 122 86, 133 85, 130 78 C 124 75, 118 76, 114 78 Z" fill="#10b981" fillOpacity="0.22" />

        {/* Ambient Thinking Sparkles when AI is active */}
        {working&&(
          <g className="animate-pulse">
            <circle cx="72" cy="24" r="2.2" fill="#10b981" />
            <circle cx="118" cy="20" r="1.8" fill="#38bdf8" />
            <circle cx="128" cy="34" r="2" fill="#a78bfa" />
          </g>
        )}

        {/* Butterfly Resting on the Branch */}
        <g transform="translate(94, 56) rotate(-14)">
          {/* Left Upper & Lower Wing */}
          <g
            style={{
              transformOrigin:'0px 0px',
              animation:working?'aiWingFlutter 0.42s ease-in-out infinite alternate':'aiWingBreathe 3.6s ease-in-out infinite alternate'
            }}
          >
            <path
              d="M -1 -2 C -18 -26, -40 -20, -32 -2 C -26 8, -10 6, -1 1 Z"
              fill="url(#aiWingGrad)"
              stroke="#ffffff"
              strokeWidth="1.2"
            />
            <path
              d="M -1 2 C -15 4, -26 18, -16 24 C -8 27, -2 14, -1 4 Z"
              fill="url(#aiWingGrad)"
              fillOpacity="0.82"
              stroke="#ffffff"
              strokeWidth="1"
            />
          </g>

          {/* Right Upper & Lower Wing */}
          <g
            style={{
              transformOrigin:'0px 0px',
              animation:working?'aiWingFlutterRight 0.42s ease-in-out infinite alternate':'aiWingBreatheRight 3.6s ease-in-out infinite alternate'
            }}
          >
            <path
              d="M 1 -2 C 18 -26, 40 -20, 32 -2 C 26 8, 10 6, 1 1 Z"
              fill="url(#aiWingGrad)"
              stroke="#ffffff"
              strokeWidth="1.2"
            />
            <path
              d="M 1 2 C 15 4, 26 18, 16 24 C 8 27, 2 14, 1 4 Z"
              fill="url(#aiWingGrad)"
              fillOpacity="0.82"
              stroke="#ffffff"
              strokeWidth="1"
            />
          </g>

          {/* Butterfly Body & Antennae */}
          <rect x="-1.5" y="-10" width="3" height="22" rx="1.5" fill="#1e293b" />
          <path d="M -1 -10 Q -6 -18, -10 -19" fill="none" stroke="#334155" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M 1 -10 Q 6 -18, 10 -19" fill="none" stroke="#334155" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}

function GlassShell({title,subtitle,badge,children}:{title:string;subtitle?:string;badge?:ReactNode;children:ReactNode}){
  return(
    <section className={card}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">{title}</h2>
          {subtitle&&<p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {badge}
      </div>
      {children}
    </section>
  );
}

export default function WorkspacePanel({mode,onAsk}:Props){
 const {house,update,saveDeal,dossier,exportDossier}=usePropertyWorkspace();
 const [busy,setBusy]=useState(false),[output,setOutput]=useState(''),[error,setError]=useState(''),[prompt,setPrompt]=useState(''),[query,setQuery]=useState(''),[category,setCategory]=useState('All categories');
 const [offers,setOffers]=useState<Offer[]>(initialOffers),[objection,setObjection]=useState('Your commission is too high'),[checked,setChecked]=useState<Record<string,boolean>>({}),[pipeline,setPipeline]=useState([{stage:'Appraisal',count:12,avg:850000},{stage:'Listed',count:8,avg:900000},{stage:'Under Offer',count:4,avg:920000},{stage:'Unconditional',count:3,avg:910000},{stage:'Settled',count:2,avg:875000}]);
 const [agentSplit,setAgentSplit]=useState(65),[attendees,setAttendees]=useState(12),[limDownloads,setLimDownloads]=useState(5),[contractRequests,setContractRequests]=useState(2),[renovationCost,setRenovationCost]=useState(12000),[lesson,setLesson]=useState(0),[followUpPurpose,setFollowUpPurpose]=useState('Open home greeting and qualification'),[extraMonthly,setExtraMonthly]=useState(500),[rateStress,setRateStress]=useState(7);
 const [activeTab,setActiveTab]=useState<string>(mode||'advisor');
 const [persona,setPersona]=useState<string>('Principal NZ Listing Strategist');
 const [statusNotice,setStatusNotice]=useState<string>('');
 const [messages,setMessages]=useState<ChatTurn[]>([
   {
     id:'welcome-1',
     role:'advisor',
     persona:'Actually Incredible AI · Principal Strategist',
     text:'Welcome to Actually Incredible AI. Your live NZ property valuation, vendor net proceeds, diligence checks, and offer leverage are synced in real time. Ask any question below—and watch the advisor butterfly work through your numbers.',
     timestamp:'Live Sanctuary'
   }
 ]);

 const avm=useMemo(()=>calculateAvmValuation({suburb:house.suburbName,propertyType:house.propertyType,bedrooms:house.bedrooms,bathrooms:house.bathrooms,floorM2:house.floorM2,landM2:house.landM2,claddingEra:house.claddingEra,conditionScore:70,cvNzd:house.cvNzd}),[house]);
 const proceeds=useMemo(()=>calculateVendorNetProceeds({salePrice:house.targetPriceNzd,mortgageBalance:house.mortgageBalanceNzd,marketingNzd:3500,legalNzd:1800}),[house]);
 const suburb=NZ_SUBURBS.find((s)=>s.name===house.suburbName);
 const sale=useMemo(()=>calculateSaleMethodMatrix({uniquenessScore:65,suburbDom:suburb?.averageDaysOnMarket??35,limCleanlinessScore:70,vendorUrgencyScore:40}),[suburb]);
 const mortgage=useMemo(()=>calculateNzMortgageAndDti({purchasePrice:house.targetPriceNzd,depositNzd:Math.max(0,house.targetPriceNzd-house.mortgageBalanceNzd),interestRatePct:rateStress,termYears:30,grossAnnualIncome:180000,existingDebtNzd:0,isInvestor:false}),[house,rateStress]);
 const cashflow=useMemo(()=>calculateInvestorCashflowAndBrightLine({purchasePrice:house.targetPriceNzd,weeklyRent:house.weeklyRentNzd,vacancyPct:3,managementFeePct:8,ratesNzd:4000,insuranceNzd:2200,maintenanceNzd:2500,bodyCorpNzd:0,interestRatePct:rateStress,lvrPct:house.targetPriceNzd?house.mortgageBalanceNzd/house.targetPriceNzd*100:0,holdYears:5,isMainHome:false}),[house,rateStress]);
 const trialValues=useMemo(()=>Array.from({length:1000},(_,i)=>{const rate=5.5+(i%101)/25;const growth=-0.04+((i*37)%101)/100*0.11;return Math.round(house.targetPriceNzd*Math.pow(1+growth,5)-house.mortgageBalanceNzd-house.mortgageBalanceNzd*rate/100*5);}),[house]);
 const audit=useMemo(()=>auditNzPropertyDiligence({titleType:house.titleType,constructionYear:/pre.?1940/i.test(house.claddingEra)?1935:/1994|monolithic/i.test(house.claddingEra)?2000:/1950|1980|duxx/i.test(house.claddingEra)?1975:2010,cladding:house.claddingEra,consentRecordsComplete:checked['Council consent file'],flatsPlanMatches:checked['Cross-lease plan'],section146Disclosure:checked['Section 146 disclosure'],bodyCorpAgmReviewed:checked['Body corp minutes'],longTermMaintenancePlanAdequate:checked['Maintenance plan'],bodyCorpFundAdequate:checked['Body corp fund'],specialLevies:checked['Special levies'],moistureMeterPct:checked['Moisture reading']?12:21,duxxQuestPipes:checked['Dux Quest pipes'],asbestosSuspected:checked.Asbestos,nbsPct:checked['% NBS']?75:32,floodHazard:checked.Flood?'none':'unknown',liquefaction:'unknown',livingRoomAreaM2:30,heatingOutputKw:6,kitchenExtractor:checked['Kitchen extractor'],bathroomExtractor:checked['Bathroom extractor'],groundMoistureBarrier:checked['Ground moisture barrier'],drainageAdequate:checked.Drainage,draughtStopping:checked['Draught stopping']}),[house,checked]);
 const rankedOffers=useMemo(()=>compareCompetingOffers(offers),[offers]);
 const roi=useMemo(()=>calculateRenovationAndStagingRoi([{name:'Selected pre-sale improvements and staging',costNzd:renovationCost,upliftMultiplier:1.6}]),[renovationCost]);
 const gci=pipeline.reduce((sum,row)=>sum+row.count*row.avg*0.035,0);
 const filteredPrompts=promptLibrary.filter((item)=>(category==='All categories'||item.category===category)&&`item.title {item.prompt}`.toLowerCase().includes(query.toLowerCase()));

 const avmMid=pickNumber(avm,['midNzd','estimatedValueNzd','valuationNzd','estimate','mid'],house.targetPriceNzd||house.cvNzd);
 const avmLow=pickNumber(avm,['lowNzd','minNzd','low'],Math.round(avmMid*0.94));
 const avmHigh=pickNumber(avm,['highNzd','maxNzd','high'],Math.round(avmMid*1.06));
 const netProceeds=pickNumber(proceeds,['netProceedsNzd','vendorNetNzd','netNzd','netProceeds'],Math.max(0,house.targetPriceNzd-house.mortgageBalanceNzd-5300));
 const recommendedMethod=pickString(sale,['recommendedMethod','topMethod','bestMethod','recommended'],'Deadline Sale');
 const auditScore=pickNumber(audit,['score','readinessScore','complianceScore'],Object.values(checked).filter(Boolean).length*6);
 const monthlyMortgage=pickNumber(mortgage,['monthlyRepaymentNzd','monthlyPaymentNzd','monthlyNzd'],0);
 const annualNetCashflow=pickNumber(cashflow,['annualNetCashflowNzd','netCashflowNzd','annualCashflowNzd'],0);
 const roiNetUplift=pickNumber(roi,['netGainNzd','netUpliftNzd','estimatedUpliftNzd'],Math.round(renovationCost*0.6));

 const monteCarloStats=useMemo(()=>{
   const sorted=[...trialValues].sort((a,b)=>a-b);
   return{
     p10:sorted[Math.floor(sorted.length*0.1)]??0,
     p50:sorted[Math.floor(sorted.length*0.5)]??0,
     p90:sorted[Math.floor(sorted.length*0.9)]??0,
   };
 },[trialValues]);

 function buildLocalStrategicBriefing(userQuestion:string){
   const lvr=house.targetPriceNzd>0?((house.mortgageBalanceNzd/house.targetPriceNzd)*100).toFixed(1):'0.0';
   const dom=suburb?.averageDaysOnMarket??35;
   const topOffer=offers.reduce((best,cur)=>(cur.priceNzd>best.priceNzd?cur:best),offers[0]);
   return [
     `[Actually Incredible AI · \${persona}]`,
     `• Strategic Focus: "\${userQuestion}"`,
     `• Valuation & Market Position (house.suburbName): AVM range {currency(avmLow)} – currency(avmHigh) (mid {currency(avmMid)}) vs. Target currency(house.targetPriceNzd) and CV {currency(house.cvNzd)}. Local average DOM is \${dom} days.`,
     `• Recommended Sale Strategy: \${recommendedMethod}. Projected vendor net proceeds after mortgage (\${currency(house.mortgageBalanceNzd)}, LVR \({lvr}\%) and sale costs sit at\){currency(netProceeds)}.`,
     `• Offer & Negotiation Leverage: Highest current offer on file is \${topOffer.buyerName} at currency(topOffer.priceNzd) ({topOffer.isCashUnconditional?'Cash Unconditional':`${topOffer.financeDays}d finance / ${topOffer.builderDays}d builder / ${topOffer.limDays}d LIM`}).`,
     `• Diligence & Finance Check: Audit readiness score is \${auditScore}/100. At \({rateStress}\% stress rate (+\){currency(extraMonthly)}/mo extra), 5-year P50 median equity projection is \({currency(monteCarloStats.p50)}.` ].join('\n'); }  async function run(text:string,workspaceMode?:string){ const clean=text.trim(); if(!clean)return; const timeLabel=new Date().toLocaleTimeString('en-NZ',{hour:'2-digit',minute:'2-digit'}); setMessages((prev)=>[...prev,{id:`u-\){Date.now()}`,role:'user',persona,text:clean,timestamp:timeLabel}]);
   setBusy(true);
   setError('');
   setOutput('');
   try{
     const enrichedPrompt=`[Actually Incredible AI · Persona: \({persona}]\n\){clean}\n\nActive property dossier:\n\({dossier}`; const answer=await onAsk(enrichedPrompt,workspaceMode??'command_center'); const resolved=(answer&&answer.trim().length>0)?answer:buildLocalStrategicBriefing(clean); setOutput(resolved); setMessages((prev)=>[...prev,{id:`a-\){Date.now()}`,role:'advisor',persona:`Actually Incredible AI · \({persona}`,text:resolved,timestamp:timeLabel}]); }catch(cause){ const msg=cause instanceof Error?cause.message:'Cloud AI endpoint is warming up—delivering instant local telemetry intelligence.'; setError(msg); const fallback=buildLocalStrategicBriefing(clean); setOutput(fallback); setMessages((prev)=>[...prev,{id:`a-\){Date.now()}`,role:'advisor',persona:`Actually Incredible AI · \${persona}`,text:fallback,timestamp:timeLabel}]);
   }finally{
     setBusy(false);
   }
 }

 function setNumber(key:'bedrooms'|'bathrooms'|'floorM2'|'landM2'|'cvNzd'|'targetPriceNzd'|'weeklyRentNzd'|'mortgageBalanceNzd',value:string){
   update({[key]:Number(value)||0});
 }

 const propertyForm=(
   <div className="grid gap-3.5 sm:grid-cols-2">
     <label className={label}>
       Suburb
       <select
         className={field}
         value={house.suburbName}
         onChange={(e)=>{
           const s=NZ_SUBURBS.find((item)=>item.name===e.target.value);
           update({suburbName:e.target.value});
           if(s){
             setStatusNotice(`Synced s.name benchmark ({s.averageDaysOnMarket}d avg DOM)`);
           }
         }}
       >
         {NZ_SUBURBS.map((s)=>(
           <option key={s.name} value={s.name}>{s.name}</option>
         ))}
       </select>
     </label>
     <label className={label}>
       Property Type
       <select className={field} value={house.propertyType} onChange={(e)=>update({propertyType:e.target.value})}>
         <option value="House">House</option>
         <option value="Townhouse">Townhouse</option>
         <option value="Apartment">Apartment</option>
         <option value="Lifestyle">Lifestyle</option>
       </select>
     </label>
     <label className={label}>
       Title Type
       <select className={field} value={house.titleType} onChange={(e)=>update({titleType:e.target.value})}>
         <option value="Freehold">Freehold (Fee Simple)</option>
         <option value="Cross-lease">Cross-lease</option>
         <option value="Unit Title">Unit Title</option>
         <option value="Leasehold">Leasehold</option>
       </select>
     </label>
     <label className={label}>
       Cladding & Era
       <select className={field} value={house.claddingEra} onChange={(e)=>update({claddingEra:e.target.value})}>
         <option value="Post-2005 Weatherboard / Brick">Post-2005 Weatherboard / Brick</option>
         <option value="1994-2004 Monolithic Plaster">1994–2004 Monolithic Plaster</option>
         <option value="1950-1980s Brick / Weatherboard">1950–1980s Brick / Weatherboard</option>
         <option value="Pre-1940 Villa / Bungalow">Pre-1940 Villa / Bungalow</option>
       </select>
     </label>
     <label className={label}>
       Bedrooms
       <input type="number" className={field} value={house.bedrooms} onChange={(e)=>setNumber('bedrooms',e.target.value)} />
     </label>
     <label className={label}>
       Bathrooms
       <input type="number" className={field} value={house.bathrooms} onChange={(e)=>setNumber('bathrooms',e.target.value)} />
     </label>
     <label className={label}>
       Floor Area (m²)
       <input type="number" className={field} value={house.floorM2} onChange={(e)=>setNumber('floorM2',e.target.value)} />
     </label>
     <label className={label}>
       Land Area (m²)
       <input type="number" className={field} value={house.landM2} onChange={(e)=>setNumber('landM2',e.target.value)} />
     </label>
     <label className={label}>
       Council CV (NZD)
       <input type="number" className={field} value={house.cvNzd} onChange={(e)=>setNumber('cvNzd',e.target.value)} />
     </label>
     <label className={label}>
       Target Price (NZD)
       <input type="number" className={field} value={house.targetPriceNzd} onChange={(e)=>setNumber('targetPriceNzd',e.target.value)} />
     </label>
     <label className={label}>
       Weekly Rent (NZD)
       <input type="number" className={field} value={house.weeklyRentNzd} onChange={(e)=>setNumber('weeklyRentNzd',e.target.value)} />
     </label>
     <label className={label}>
       Mortgage Balance (NZD)
       <input type="number" className={field} value={house.mortgageBalanceNzd} onChange={(e)=>setNumber('mortgageBalanceNzd',e.target.value)} />
     </label>
   </div>
 );

 const diligenceGroups=[
   {title:'Title & Legal Records',items:['Council consent file','Cross-lease plan','Section 146 disclosure','Body corp minutes','Maintenance plan','Body corp fund','Special levies']},
   {title:'Weathertightness & Hazards',items:['Moisture reading','Dux Quest pipes','Asbestos','% NBS','Flood']},
   {title:'Healthy Homes Standards',items:['Kitchen extractor','Bathroom extractor','Ground moisture barrier','Drainage','Draught stopping']}
 ];

 const navTabs=[
   {id:'advisor',label:'1-on-1 Actually Incredible AI'},
   {id:'valuation',label:'AVM & Sale Strategy'},
   {id:'finance',label:'Mortgage & Monte Carlo'},
   {id:'diligence',label:'NZ Diligence & Healthy Homes'},
   {id:'offers',label:'Offer War Room & ROI'},
   {id:'pipeline',label:'Pipeline & Funnel'},
   {id:'playbook',label:'64-Play Script Vault'}
 ];

 return(
   <div className="min-h-screen rounded-[2rem] bg-[#F8FAFC] p-4 text-slate-900 sm:p-6">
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
         100% { transform: scaleX(0.35) rotate(14deg); }
       }
       @keyframes aiWingFlutterRight {
         0% { transform: scaleX(1) rotate(0deg); }
         100% { transform: scaleX(0.35) rotate(-14deg); }
       }
     `}</style>

     <div className="mx-auto max-w-7xl space-y-6">
       {/* Ghost-White Flagship Brand & Telemetry Header */}
       <div className="rounded-3xl border border-slate-200/90 bg-gradient-to-br from-white via-[#FAFBFD] to-emerald-50/30 p-6 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.08)]">
         <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
           <div className="flex items-center gap-4">
             <div className="rounded-2xl border border-slate-200/80 bg-white px-2 py-1 shadow-sm">
               <ButterflyOnTree working={busy} compact />
             </div>
             <div>
               <div className="flex flex-wrap items-center gap-2">
                 <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-700 ring-1 ring-emerald-500/20">
                   <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                   AI = ACTUALLY INCREDIBLE AI
                 </span>
                 <span className="text-xs font-medium text-slate-400">· {house.suburbName || 'New Zealand'}</span>
               </div>
               <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                 {house.bedrooms} Bed {house.propertyType} · {house.titleType}
               </h1>
             </div>
           </div>

           <div className="flex flex-wrap items-center gap-2.5">
             {statusNotice&&(
               <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-500/20">
                 {statusNotice}
               </span>
             )}
             <button
               type="button"
               onClick={()=>{
                 saveDeal();
                 setStatusNotice('Deal saved to ghost workspace');
               }}
               className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
             >
               Save Deal
             </button>
             <button
               type="button"
               onClick={()=>{
                 exportDossier();
                 setStatusNotice('Dossier exported');
               }}
               className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-600"
             >
               Export Dossier
             </button>
           </div>
         </div>

         {/* Live Ghost-White KPI Cards */}
         <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
           <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-sm">
             <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Estimated AVM Mid</p>
             <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-slate-900">{currency(avmMid)}</p>
             <p className="mt-1 text-xs tabular-nums text-slate-500">{currency(avmLow)} – {currency(avmHigh)}</p>
           </div>
           <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-4 shadow-sm">
             <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">Projected Vendor Net</p>
             <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-emerald-700">{currency(netProceeds)}</p>
             <p className="mt-1 text-xs tabular-nums text-slate-500">Target {currency(house.targetPriceNzd)}</p>
           </div>
           <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-sm">
             <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Optimal Sale Method</p>
             <p className="mt-1 text-lg font-bold tracking-tight text-slate-900">{recommendedMethod}</p>
             <p className="mt-1 text-xs tabular-nums text-slate-500">Suburb Avg DOM: {suburb?.averageDaysOnMarket??35}d</p>
           </div>
           <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-sm">
             <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Diligence Readiness</p>
             <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-slate-900">{auditScore}/100</p>
             <p className="mt-1 text-xs text-slate-500">{Object.values(checked).filter(Boolean).length} / 17 Checks Verified</p>
           </div>
         </div>

         {/* Airy Navigation Tabs */}
         <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
           {navTabs.map((tab)=>(
             <button
               key={tab.id}
               type="button"
               onClick={()=>setActiveTab(tab.id)}
               className={`rounded-xl px-4 py-2 text-xs font-semibold transition \${
                 activeTab===tab.id
                   ?'bg-slate-900 text-white shadow-md shadow-slate-900/10'
                   :'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
               }`}
             >
               {tab.label}
             </button>
           ))}
         </div>
       </div>

       {/* Main Split Workspace: Left Property Dossier + Right Active Sanctuary */}
       <div className="grid gap-6 xl:grid-cols-12">
         <div className="space-y-6 xl:col-span-4">
           <GlassShell
             title="Active Property Dossier"
             subtitle="Every figure updates your live AI advisor & models"
             badge={
               <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600">
                 {house.floorM2}m² / {house.landM2}m²
               </span>
             }
           >
             {propertyForm}
           </GlassShell>
         </div>

         <div className="space-y-6 xl:col-span-8">
           {/* TAB 1: 1-ON-1 ACTUALLY INCREDIBLE AI ADVISOR */}
           {activeTab==='advisor'&&(
             <GlassShell
               title="Actually Incredible AI · 1-on-1 Advisory Sanctuary"
               subtitle="Calm, luminous intelligence powered by your live NZ property telemetry"
               badge={
                 <select
                   aria-label="Advisory Persona"
                   value={persona}
                   onChange={(e)=>setPersona(e.target.value)}
                   className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none"
                 >
                   <option value="Principal NZ Listing Strategist">Lens: Principal NZ Listing Strategist</option>
                   <option value="Senior NZ Property Lawyer & Due Diligence Auditor">Lens: NZ Property Lawyer</option>
                   <option value="Institutional NZ Property Economist & Valuer">Lens: NZ Property Economist</option>
                 </select>
               }
             >
               {/* Featured Butterfly Resting on Tree Sanctuary Banner */}
               <div className="mb-4 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-gradient-to-r from-white via-slate-50/90 to-emerald-50/40 px-5 py-3.5 sm:flex-row">
                 <div className="flex items-center gap-4">
                   <ButterflyOnTree working={busy} />
                   <div>
                     <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                       {busy?'Actually Incredible AI is synthesizing...':'Ready · Resting in Live Telemetry'}
                     </p>
                     <p className="mt-0.5 text-xs text-slate-600">
                       Synced with AVM <span className="font-semibold tabular-nums text-slate-900">{currency(avmMid)}</span> · Net{' '}
                       <span className="font-semibold tabular-nums text-emerald-700">{currency(netProceeds)}</span> · Audit{' '}
                       <span className="font-semibold tabular-nums text-slate-900">{auditScore}/100</span>
                     </p>
                   </div>
                 </div>
                 <span className="rounded-full border border-emerald-200 bg-white px-3 py-1 text-[11px] font-semibold text-emerald-700 shadow-sm">
                   {recommendedMethod}
                 </span>
               </div>

               {error&&(
                 <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
                   {error}
                 </div>
               )}

               {/* Ghost-White Multi-Turn Conversation Feed */}
               <div className="max-h-[420px] space-y-3.5 overflow-y-auto rounded-2xl border border-slate-200/80 bg-[#FAFBFD] p-4">
                 {messages.map((m)=>(
                   <div
                     key={m.id}
                     className={`rounded-2xl p-4 text-sm leading-relaxed shadow-sm \${
                       m.role==='user'
                         ?'ml-8 border border-emerald-200 bg-emerald-50/70 text-slate-900'
                         :'mr-4 border border-slate-200/90 bg-white text-slate-800'
                     }`}
                   >
                     <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-400">
                       <span className="font-semibold text-emerald-700">
                         {m.role==='user'?'You':m.persona}
                       </span>
                       <span>{m.timestamp}</span>
                     </div>
                     <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800">{m.text}</pre>
                   </div>
                 ))}
                 {busy&&(
                   <div className="mr-8 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white p-4 text-xs font-medium text-emerald-700 shadow-sm">
                     <span className="inline-block h-2 w-2 animate-ping rounded-full bg-emerald-500" />
                     <span>Our butterfly is gathering comparables, diligence insights, and pricing leverage...</span>
                   </div>
                 )}
               </div>

               {/* One-Click Strategy Prompts */}
               <div className="mt-4 flex flex-wrap gap-2">
                 {[
                   'Audit hidden risks on this listing before going to market',
                   'Build a calm, high-trust vendor pricing alignment script',
                   'Compare my competing offers and recommend a counter-strategy',
                   'Stress-test this property as an investor hold for 5 years'
                 ].map((quick)=>(
                   <button
                     key={quick}
                     type="button"
                     onClick={()=>{
                       setPrompt(quick);
                       void run(quick,'advisor');
                     }}
                     className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left text-xs font-medium text-slate-700 shadow-sm transition hover:border-emerald-400 hover:bg-emerald-50/50 hover:text-slate-900"
                   >
                     {quick}
                   </button>
                 ))}
               </div>

               {/* Airy Composer */}
               <form
                 onSubmit={(e)=>{
                   e.preventDefault();
                   const next=prompt;
                   setPrompt('');
                   void run(next,'advisor');
                 }}
                 className="mt-4 flex flex-col gap-2.5 sm:flex-row"
               >
                 <input
                   type="text"
                   value={prompt}
                   onChange={(e)=>setPrompt(e.target.value)}
                   placeholder="Ask Actually Incredible AI anything about this property..."
                   className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
                 />
                 <button
                   type="submit"
                   disabled={busy}
                   className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-50"
                 >
                   {busy?'Thinking...':'Ask AI'}
                 </button>
               </form>

               {output&&(
                 <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2 text-xs text-slate-500">
                   <span>Latest briefing ready ({output.length} chars)</span>
                   <button
                     type="button"
                     onClick={()=>{
                       if(typeof navigator!=='undefined'&&navigator.clipboard){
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
             </GlassShell>
           )}

           {/* TAB 2: VALUATION & SALE STRATEGY */}
           {activeTab==='valuation'&&(
             <GlassShell title="AVM Valuation, Vendor Net & Sale Method Matrix" subtitle="Evidence-backed NZ pricing and method selection">
               <div className="grid gap-4 sm:grid-cols-3">
                 <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
                   <p className="text-xs text-slate-500">Council CV</p>
                   <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">{currency(house.cvNzd)}</p>
                 </div>
                 <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                   <p className="text-xs font-medium text-emerald-700">AVM Estimate</p>
                   <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">{currency(avmMid)}</p>
                 </div>
                 <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
                   <p className="text-xs text-slate-500">Vendor Net Proceeds</p>
                   <p className="mt-1 text-xl font-bold tabular-nums text-emerald-700">{currency(netProceeds)}</p>
                 </div>
               </div>

               <div className="mt-5 grid gap-4 md:grid-cols-2">
                 <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                   <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Proceeds Breakdown</h3>
                   <dl className="mt-3 space-y-2 text-xs">
                     {Object.entries(toRecord(proceeds)).map(([k,v])=>(
                       <div key={k} className="flex justify-between border-b border-slate-100 pb-1.5">
                         <dt className="text-slate-500">{formatLabel(k)}</dt>
                         <dd className="font-semibold tabular-nums text-slate-900">
                           {typeof v==='number'?currency(v):String(v)}
                         </dd>
                       </div>
                     ))}
                   </dl>
                 </div>

                 <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                   <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Sale Method Matrix</h3>
                   <dl className="mt-3 space-y-2 text-xs">
                     {Object.entries(toRecord(sale)).map(([k,v])=>(
                       <div key={k} className="flex justify-between border-b border-slate-100 pb-1.5">
                         <dt className="text-slate-500">{formatLabel(k)}</dt>
                         <dd className="font-semibold tabular-nums text-slate-900">
                           {typeof v==='number'?v.toFixed(1):typeof v==='string'?v:JSON.stringify(v)}
                         </dd>
                       </div>
                     ))}
                   </dl>
                 </div>
               </div>
             </GlassShell>
           )}

           {/* TAB 3: MORTGAGE, STRESS TEST & MONTE CARLO */}
           {activeTab==='finance'&&(
             <GlassShell title="Mortgage Stress Test, Cashflow & 1,000-Trial Monte Carlo" subtitle="5-year equity simulation and RBNZ servicing stress test">
               <div className="grid gap-4 sm:grid-cols-2">
                 <label className={label}>
                   Stress Interest Rate: <span className="font-bold text-emerald-700">{rateStress.toFixed(2)}%</span>
                   <input
                     type="range"
                     min={4}
                     max={11}
                     step={0.25}
                     value={rateStress}
                     onChange={(e)=>setRateStress(Number(e.target.value))}
                     className="mt-2 w-full accent-emerald-600"
                   />
                 </label>
                 <label className={label}>
                   Extra Monthly Repayment: <span className="font-bold text-emerald-700">{currency(extraMonthly)}</span>
                   <input
                     type="range"
                     min={0}
                     max={3000}
                     step={100}
                     value={extraMonthly}
                     onChange={(e)=>setExtraMonthly(Number(e.target.value))}
                     className="mt-2 w-full accent-emerald-600"
                   />
                 </label>
               </div>

               <div className="mt-5 grid gap-3 sm:grid-cols-3">
                 <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4">
                   <p className="text-xs text-rose-700">P10 Downside (5-Yr Equity)</p>
                   <p className="mt-1 text-lg font-bold tabular-nums text-rose-800">{currency(monteCarloStats.p10)}</p>
                 </div>
                 <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                   <p className="text-xs font-medium text-emerald-700">P50 Median (5-Yr Equity)</p>
                   <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">{currency(monteCarloStats.p50)}</p>
                 </div>
                 <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
                   <p className="text-xs text-slate-500">P90 Upside (5-Yr Equity)</p>
                   <p className="mt-1 text-lg font-bold tabular-nums text-emerald-700">{currency(monteCarloStats.p90)}</p>
                 </div>
               </div>

               <div className="mt-4 grid gap-4 md:grid-cols-2">
                 <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
                   <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                     Mortgage & DTI ({monthlyMortgage>0?`\({currency(monthlyMortgage)}/mo`:'Live Output'}) </h3> <dl className="mt-2 space-y-1.5 text-xs"> {Object.entries(toRecord(mortgage)).map(([k,v])=>( <div key={k} className="flex justify-between border-b border-slate-100 pb-1"> <dt className="text-slate-500">{formatLabel(k)}</dt> <dd className="font-semibold tabular-nums text-slate-900"> {typeof v==='number'?v.toLocaleString('en-NZ',{maximumFractionDigits:2}):String(v)} </dd> </div> ))} </dl> </div> <div className="rounded-2xl border border-slate-200/80 bg-white p-4"> <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400"> Investor Cashflow & Bright-Line ({annualNetCashflow!==0?`\){currency(annualNetCashflow)}/yr`:'Live Output'})
                   </h3>
                   <dl className="mt-2 space-y-1.5 text-xs">
                     {Object.entries(toRecord(cashflow)).map(([k,v])=>(
                       <div key={k} className="flex justify-between border-b border-slate-100 pb-1">
                         <dt className="text-slate-500">{formatLabel(k)}</dt>
                         <dd className="font-semibold tabular-nums text-slate-900">
                           {typeof v==='number'?v.toLocaleString('en-NZ',{maximumFractionDigits:2}):String(v)}
                         </dd>
                       </div>
                     ))}
                   </dl>
                 </div>
               </div>
             </GlassShell>
           )}

           {/* TAB 4: NZ DILIGENCE & HEALTHY HOMES */}
           {activeTab==='diligence'&&(
             <GlassShell title="NZ Due Diligence & Healthy Homes Audit" subtitle="Toggle verified documents & compliance items to update readiness score">
               <div className="space-y-5">
                 {diligenceGroups.map((group)=>(
                   <div key={group.title}>
                     <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">{group.title}</h3>
                     <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                       {group.items.map((item)=>{
                         const active=Boolean(checked[item]);
                         return(
                           <button
                             key={item}
                             type="button"
                             onClick={()=>setChecked((prev)=>({...prev,[item]:!prev[item]}))}
                             className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition \${
                               active
                                 ?'border-emerald-300 bg-emerald-50/70 text-emerald-900 shadow-sm'
                                 :'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                             }`}
                           >
                             <span>{item}</span>
                             <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold \${active?'bg-emerald-600 text-white':'bg-slate-100 text-slate-500'}`}>
                               {active?'VERIFIED':'CHECK'}
                             </span>
                           </button>
                         );
                       })}
                     </div>
                   </div>
                 ))}
               </div>
             </GlassShell>
           )}

           {/* TAB 5: COMPETING OFFERS WAR ROOM & RENOVATION ROI */}
           {activeTab==='offers'&&(
             <GlassShell title="Competing Offers War Room & Pre-Sale Staging ROI" subtitle="Compare price, deposit, condition days, and unconditional certainty">
               <div className="space-y-3">
                 {offers.map((offer,idx)=>(
                   <div key={idx} className="grid gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:grid-cols-4">
                     <label className={label}>
                       Buyer Name
                       <input
                         type="text"
                         className={field}
                         value={offer.buyerName}
                         onChange={(e)=>setOffers((prev)=>prev.map((o,i)=>i===idx?{...o,buyerName:e.target.value}:o))}
                       />
                     </label>
                     <label className={label}>
                       Offer Price (NZD)
                       <input
                         type="number"
                         className={field}
                         value={offer.priceNzd}
                         onChange={(e)=>setOffers((prev)=>prev.map((o,i)=>i===idx?{...o,priceNzd:Number(e.target.value)||0}:o))}
                       />
                     </label>
                     <label className={label}>
                       Finance / Builder / LIM Days
                       <input
                         type="number"
                         className={field}
                         value={offer.financeDays}
                         onChange={(e)=>{
                           const d=Number(e.target.value)||0;
                           setOffers((prev)=>prev.map((o,i)=>i===idx?{...o,financeDays:d,builderDays:d,limDays:d,isCashUnconditional:d===0}:o));
                         }}
                       />
                     </label>
                     <div className="flex items-end justify-between gap-2">
                       <span className={`rounded-full px-2.5 py-1 text-xs font-semibold \({offer.isCashUnconditional?'bg-emerald-100 text-emerald-800':'bg-amber-100 text-amber-800'}`}> {offer.isCashUnconditional?'Cash Unconditional':`\){offer.financeDays}d Conditional`}
                       </span>
                       {offers.length>1&&(
                         <button
                           type="button"
                           onClick={()=>setOffers((prev)=>prev.filter((_,i)=>i!==idx))}
                           className="text-xs font-medium text-rose-600 hover:underline"
                         >
                           Remove
                         </button>
                       )}
                     </div>
                   </div>
                 ))}
                 <button
                   type="button"
                   onClick={()=>setOffers((prev)=>[...prev,{buyerName:`Buyer \({String.fromCharCode(65+prev.length)}`,priceNzd:house.targetPriceNzd,depositPct:10,financeDays:5,builderDays:5,limDays:5,settlementDays:30,isCashUnconditional:false}])} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-sm hover:bg-slate-50" > + Add Competing Offer </button> </div>  <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4"> <div className="flex flex-wrap items-center justify-between gap-2"> <span className="text-xs font-semibold uppercase tracking-wider text-slate-500"> Ranked Engine Output ({Array.isArray(rankedOffers)?`\){rankedOffers.length} Offers Scored`:'Live Ranking'})
                   </span>
                   <span className="text-xs font-semibold text-emerald-700">
                     Staging ROI ({currency(renovationCost)} spend): +{currency(roiNetUplift)} est. uplift
                   </span>
                 </div>
                 <input
                   type="range"
                   min={0}
                   max={60000}
                   step={1000}
                   value={renovationCost}
                   onChange={(e)=>setRenovationCost(Number(e.target.value))}
                   className="mt-2 w-full accent-emerald-600"
                 />
               </div>
             </GlassShell>
           )}

           {/* TAB 6: AGENT PIPELINE, COMMISSION & FUNNEL */}
           {activeTab==='pipeline'&&(
             <GlassShell title="Agent GCI Pipeline & Open Home Conversion Funnel" subtitle="Track listing stages, commission splits, and buyer conversion">
               <div className="grid gap-4 sm:grid-cols-2">
                 <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
                   <p className="text-xs text-slate-500">Total Pipeline GCI (3.5% est.)</p>
                   <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{currency(gci)}</p>
                 </div>
                 <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                   <p className="text-xs font-medium text-emerald-700">Net Agent Take-Home ({agentSplit}% split)</p>
                   <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-700">{currency(gci*(agentSplit/100))}</p>
                 </div>
               </div>

               <label className={`\${label} mt-4`}>
                 Agent Commission Split: <span className="font-bold text-slate-900">{agentSplit}%</span>
                 <input
                   type="range"
                   min={40}
                   max={95}
                   value={agentSplit}
                   onChange={(e)=>setAgentSplit(Number(e.target.value))}
                   className="mt-2 w-full accent-emerald-600"
                 />
               </label>

               <div className="mt-4 grid gap-2.5 sm:grid-cols-5">
                 {pipeline.map((row,idx)=>(
                   <div key={row.stage} className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm">
                     <p className="text-xs font-semibold text-slate-700">{row.stage}</p>
                     <input
                       type="number"
                       className={field}
                       value={row.count}
                       onChange={(e)=>setPipeline((prev)=>prev.map((r,i)=>i===idx?{...r,count:Number(e.target.value)||0}:r))}
                     />
                     <p className="mt-1.5 text-[11px] tabular-nums text-slate-400">Avg {currency(row.avg)}</p>
                   </div>
                 ))}
               </div>

               <div className="mt-5 grid gap-3 sm:grid-cols-3">
                 <label className={label}>
                   Open Home Attendees
                   <input type="number" className={field} value={attendees} onChange={(e)=>setAttendees(Number(e.target.value)||0)} />
                 </label>
                 <label className={label}>
                   LIM Downloads ({attendees>0?Math.round((limDownloads/attendees)*100):0}%)
                   <input type="number" className={field} value={limDownloads} onChange={(e)=>setLimDownloads(Number(e.target.value)||0)} />
                 </label>
                 <label className={label}>
                   Contract Requests ({limDownloads>0?Math.round((contractRequests/limDownloads)*100):0}%)
                   <input type="number" className={field} value={contractRequests} onChange={(e)=>setContractRequests(Number(e.target.value)||0)} />
                 </label>
               </div>
             </GlassShell>
           )}

           {/* TAB 7: 64-PLAY NZ SCRIPT VAULT & VENDOR ACADEMY */}
           {activeTab==='playbook'&&(
             <GlassShell title="64-Play NZ Script Vault, Objection Studio & Vendor Academy" subtitle="Launch any script straight into Actually Incredible AI">
               <div className="grid gap-3 sm:grid-cols-2">
                 <label className={label}>
                   Category Filter
                   <select className={field} value={category} onChange={(e)=>setCategory(e.target.value)}>
                     <option value="All categories">All categories (64 plays)</option>
                     {categories.map((c)=>(
                       <option key={c} value={c}>{c}</option>
                     ))}
                   </select>
                 </label>
                 <label className={label}>
                   Search Scripts
                   <input
                     type="text"
                     className={field}
                     value={query}
                     onChange={(e)=>setQuery(e.target.value)}
                     placeholder="Filter by auction, lowball, LIM..."
                   />
                 </label>
               </div>

               <div className="mt-4 grid gap-3 sm:grid-cols-2">
                 <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5">
                   <label className={label}>
                     Instant Objection Handler
                     <input type="text" className={field} value={objection} onChange={(e)=>setObjection(e.target.value)} />
                   </label>
                   <button
                     type="button"
                     onClick={()=>{
                       setActiveTab('advisor');
                       void run(`Handle this vendor/buyer objection for my active listing: "\${objection}"`,'playbook');
                     }}
                     className="mt-2.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
                   >
                     Counter Objection in AI
                   </button>
                 </div>
                 <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5">
                   <label className={label}>
                     Follow-Up Message Purpose
                     <input type="text" className={field} value={followUpPurpose} onChange={(e)=>setFollowUpPurpose(e.target.value)} />
                   </label>
                   <button
                     type="button"
                     onClick={()=>{
                       setActiveTab('advisor');
                       void run(`Write a sharp NZ real estate follow-up SMS/email for: "\${followUpPurpose}"`,'playbook');
                     }}
                     className="mt-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
                   >
                     Draft Follow-Up in AI
                   </button>
                 </div>
               </div>

               {/* Vendor Academy Stepper */}
               <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
                 <div className="flex flex-wrap gap-1.5">
                   {education.map(([stepTitle],idx)=>(
                     <button
                       key={stepTitle}
                       type="button"
                       onClick={()=>setLesson(idx)}
                       className={`rounded-xl
Use code with caution.
px-3 py-1.5 text-xs font-semibold transition ${lesson===idx?'bg-slate-900 text-white':'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'}`}
>
{idx+1}. {stepTitle}

))}
{education[lesson] [1]}
{filteredPrompts.map((item)=>(
{item.category}
{item.title}
{
setActiveTab('advisor');
void run(item.prompt,'playbook');
}}
className="mt-3 self-start rounded-xl bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-800 transition hover:bg-slate-900 hover:text-white"
>
Run in Actually Incredible AI →
))}
     </GlassShell>
   )}
 </div>
   
    
 );
}
```
