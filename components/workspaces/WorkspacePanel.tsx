'use client';

export default function ButterflyFlower({ flying }: { flying: boolean }) {
  return (
    <div className="relative h-32 w-64 overflow-hidden rounded-3xl border border-emerald-200/80 bg-gradient-to-b from-white via-sky-50/60 to-emerald-50/90 shadow-[0_14px_34px_-12px_rgba(16,185,129,0.25)]">
      <style>{`
        @keyframes glideWoods { 0%{transform:translate(-90px,6px) rotate(-10deg)} 50%{transform:translate(10px,-18px) rotate(8deg)} 100%{transform:translate(95px,-12px) rotate(-8deg)} }
        @keyframes flapMinimalL { 0%,100%{transform:scaleX(1)} 50%{transform:scaleX(0.35)} }
        @keyframes flapMinimalR { 0%,100%{transform:scaleX(1)} 50%{transform:scaleX(0.35)} }
      `}</style>
      <svg viewBox="0 0 260 128" className="h-full w-full">
        <defs>
          <linearGradient id="stylizedWing" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#10b981" /><stop offset="100%" stopColor="#38bdf8" /></linearGradient>
        </defs>
        <g opacity="0.22" fill="#10b981">
          <polygon points="28,38 14,122 42,122" /><polygon points="74,26 56,122 92,122" />
          <polygon points="188,32 170,122 206,122" /><polygon points="232,44 218,122 246,122" />
        </g>
        <ellipse cx="130" cy="126" rx="140" ry="16" fill="#34d399" opacity="0.25" />
        <line x1="130" y1="124" x2="130" y2="92" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
        <circle cx="130" cy="86" r="11" fill="#fbcfe8" /><circle cx="130" cy="86" r="5" fill="#fbbf24" />
        <g style={{ transform: flying ? undefined : 'translate(0px, -8px)', transformOrigin: '130px 72px', animation: flying ? 'glideWoods 2.8s ease-in-out infinite alternate' : 'none', transition: 'transform 0.9s cubic-bezier(0.22,1,0.36,1)' }}>
          <g style={{ transformOrigin: '130px 72px', animation: flying ? 'flapMinimalL 0.24s ease-in-out infinite' : 'flapMinimalL 3.2s ease-in-out infinite' }}>
            <path d="M128 70 C106 46 86 52 96 72 C102 82 118 80 128 74 Z" fill="url(#stylizedWing)" opacity="0.92" />
            <path d="M128 75 C112 78 104 90 116 94 C124 96 128 84 128 77 Z" fill="#34d399" opacity="0.85" />
          </g>
          <g style={{ transformOrigin: '130px 72px', animation: flying ? 'flapMinimalR 0.24s ease-in-out infinite' : 'flapMinimalR 3.2s ease-in-out infinite' }}>
            <path d="M132 70 C154 46 174 52 164 72 C158 82 142 80 132 74 Z" fill="url(#stylizedWing)" opacity="0.92" />
            <path d="M132 75 C148 78 156 90 144 94 C136 96 132 84 132 77 Z" fill="#38bdf8" opacity="0.85" />
          </g>
          <rect x="128.5" y="63" width="3" height="18" rx="1.5" fill="#0f172a" />
        </g>
      </svg>
      <span className="absolute bottom-1.5 left-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-emerald-700">{flying ? 'Gliding…' : 'Botanical AI'}</span>
    </div>
  );
}
