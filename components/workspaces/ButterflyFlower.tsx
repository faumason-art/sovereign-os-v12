'use client';

export default function ButterflyFlower({ flying, backdrop = false }: { flying: boolean; backdrop?: boolean }) {
  return (
    <div className={backdrop ? 'pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden' : 'relative flex h-24 w-48 items-center justify-center overflow-hidden rounded-3xl border border-emerald-200/80 bg-white shadow-xs'}>
      <style>{`
        @keyframes heroGlide { 0%,100%{transform:translate(-18px,-10px) rotate(-6deg) scale(1)} 50%{transform:translate(18px,-22px) rotate(6deg) scale(1.04)} }
        @keyframes wingBreatheL { 0%,100%{transform:perspective(600px) rotateY(14deg)} 50%{transform:perspective(600px) rotateY(48deg)} }
        @keyframes wingBreatheR { 0%,100%{transform:perspective(600px) rotateY(-14deg)} 50%{transform:perspective(600px) rotateY(-48deg)} }
      `}</style>
      <div className={backdrop ? 'pointer-events-none absolute h-[420px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.22),rgba(56,189,248,0.16)_48%,transparent_75%)] blur-3xl' : 'pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(16,185,129,0.16),transparent_75%)]'} />
      <svg viewBox="0 0 240 160" className={backdrop ? 'h-[420px] w-[580px] opacity-35 drop-shadow-[0_20px_40px_rgba(16,185,129,0.28)]' : 'h-full w-full drop-shadow-xs'}>
        <defs>
          <linearGradient id="etherealWing" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity="0.85" /><stop offset="50%" stopColor="#38bdf8" stopOpacity="0.75" /><stop offset="100%" stopColor="#818cf8" stopOpacity="0.85" /></linearGradient>
          <linearGradient id="innerGlow" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" /><stop offset="100%" stopColor="#a7f3d0" stopOpacity="0.3" /></linearGradient>
        </defs>
        <g style={{ transformOrigin: '120px 80px', animation: flying ? 'heroGlide 2.6s ease-in-out infinite' : 'heroGlide 7s ease-in-out infinite' }}>
          <g style={{ transformOrigin: '118px 80px', animation: flying ? 'wingBreatheL 0.28s ease-in-out infinite' : 'wingBreatheL 4.4s ease-in-out infinite' }}>
            <path d="M118 75 C82 22 24 28 36 74 C44 102 86 100 118 84 Z" fill="url(#etherealWing)" />
            <path d="M114 76 C86 38 46 42 54 72 C60 90 90 88 114 81 Z" fill="url(#innerGlow)" />
            <path d="M118 86 C86 94 56 122 76 138 C92 148 110 124 118 96 Z" fill="url(#etherealWing)" opacity="0.9" />
          </g>
          <g style={{ transformOrigin: '122px 80px', animation: flying ? 'wingBreatheR 0.28s ease-in-out infinite' : 'wingBreatheR 4.4s ease-in-out infinite' }}>
            <path d="M122 75 C158 22 216 28 204 74 C196 102 154 100 122 84 Z" fill="url(#etherealWing)" />
            <path d="M126 76 C154 38 194 42 186 72 C180 90 150 88 126 81 Z" fill="url(#innerGlow)" />
            <path d="M122 86 C154 94 184 122 164 138 C148 148 130 124 122 96 Z" fill="url(#etherealWing)" opacity="0.9" />
          </g>
          <path d="M119 56 Q108 38 100 36 M121 56 Q132 38 140 36" stroke="#0f172a" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.7" />
          <rect x="118.5" y="54" width="3" height="44" rx="1.5" fill="#0f172a" opacity="0.75" />
        </g>
      </svg>
    </div>
  );
}
