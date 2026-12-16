use client';

export default function ButterflyFlower({ flying, backdrop = false }: { flying: boolean; backdrop?: boolean }) {
  return (
    <div className={backdrop ? 'pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden' : 'pointer-events-none relative mx-auto flex h-44 w-full max-w-2xl items-center justify-center overflow-visible'}>
      <style>{`
        @keyframes coutureGlide { 0%,100%{transform:translate(-16px,-6px) rotate(-4deg) scale(1)} 50%{transform:translate(16px,-16px) rotate(4deg) scale(1.03)} }
        @keyframes wingLuxL { 0%,100%{transform:perspective(750px) rotateY(12deg)} 50%{transform:perspective(750px) rotateY(44deg)} }
        @keyframes wingLuxR { 0%,100%{transform:perspective(750px) rotateY(-12deg)} 50%{transform:perspective(750px) rotateY(-44deg)} }
      `}</style>
      <div className={backdrop ? 'absolute h-[480px] w-[780px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.22),rgba(251,191,36,0.16)_45%,transparent_75%)] blur-3xl' : 'absolute h-44 w-[520px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.2),rgba(251,191,36,0.14)_50%,transparent_75%)] blur-2xl'} />
      <svg viewBox="0 0 320 180" className={backdrop ? 'h-[460px] w-[820px] opacity-40 drop-shadow-[0_24px_48px_rgba(16,185,129,0.25)]' : 'h-48 w-[420px] opacity-85 drop-shadow-[0_16px_32px_rgba(16,185,129,0.22)]'}>
        <defs>
          <linearGradient id="coutureWing" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity="0.9" /><stop offset="52%" stopColor="#34d399" stopOpacity="0.75" /><stop offset="100%" stopColor="#fbbf24" stopOpacity="0.88" /></linearGradient>
          <linearGradient id="pearlVein" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" /><stop offset="100%" stopColor="#fef3c7" stopOpacity="0.45" /></linearGradient>
        </defs>
        <g style={{ transformOrigin: '160px 90px', animation: flying ? 'coutureGlide 2.5s ease-in-out infinite' : 'coutureGlide 6.5s ease-in-out infinite' }}>
          <g style={{ transformOrigin: '158px 90px', animation: flying ? 'wingLuxL 0.28s ease-in-out infinite' : 'wingLuxL 4.2s ease-in-out infinite' }}>
            <path d="M158 84 C112 14 28 22 44 82 C54 118 114 116 158 96 Z" fill="url(#coutureWing)" stroke="#f59e0b" strokeWidth="1.2" />
            <path d="M152 85 C116 34 56 40 68 80 C76 104 118 102 152 92 Z" fill="url(#pearlVein)" />
            <path d="M158 98 C116 108 76 144 102 162 C122 174 146 144 158 110 Z" fill="url(#coutureWing)" stroke="#f59e0b" strokeWidth="1.1" />
            <circle cx="68" cy="64" r="4.5" fill="#fef08a" /><circle cx="106" cy="142" r="3.5" fill="#ffffff" />
          </g>
          <g style={{ transformOrigin: '162px 90px', animation: flying ? 'wingLuxR 0.28s ease-in-out infinite' : 'wingLuxR 4.2s ease-in-out infinite' }}>
            <path d="M162 84 C208 14 292 22 276 82 C266 118 206 116 162 96 Z" fill="url(#coutureWing)" stroke="#f59e0b" strokeWidth="1.2" />
            <path d="M168 85 C204 34 264 40 252 80 C244 104 202 102 168 92 Z" fill="url(#pearlVein)" />
            <path d="M162 98 C204 108 244 144 218 162 C198 174 174 144 162 110 Z" fill="url(#coutureWing)" stroke="#f59e0b" strokeWidth="1.1" />
            <circle cx="252" cy="64" r="4.5" fill="#fef08a" /><circle cx="214" cy="142" r="3.5" fill="#ffffff" />
          </g>
          <path d="M159 60 Q144 38 134 36 M161 60 Q176 38 186 36" stroke="#d97706" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <rect x="158" y="58" width="4" height="54" rx="2" fill="#065f46" />
        </g>
      </svg>
    </div>
  );
}
