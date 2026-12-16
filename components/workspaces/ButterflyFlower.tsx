'use client';

export default function ButterflyFlower({ flying }: { flying: boolean }) {
  return (
    <div className="group relative flex h-28 w-48 items-center justify-center overflow-hidden rounded-3xl border border-emerald-200/80 bg-white shadow-[0_14px_34px_-12px_rgba(16,185,129,0.28)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(16,185,129,0.18),rgba(56,189,248,0.1)_55%,transparent_80%)]" />
      <style>{`
        @keyframes figure8 { 0%,100%{transform:translate(-20px,-12px) rotate(-14deg)} 25%{transform:translate(18px,-20px) rotate(12deg)} 50%{transform:translate(22px,-6px) rotate(8deg)} 75%{transform:translate(-16px,-18px) rotate(-10deg)} }
        @keyframes flapL { 0%,100%{transform:perspective(420px) rotateY(12deg)} 50%{transform:perspective(420px) rotateY(68deg)} }
        @keyframes flapR { 0%,100%{transform:perspective(420px) rotateY(-12deg)} 50%{transform:perspective(420px) rotateY(-68deg)} }
        @keyframes pollen { 0%,100%{opacity:.2;transform:translateY(0)} 50%{opacity:.95;transform:translateY(-6px)} }
      `}</style>
      <svg viewBox="0 0 180 112" className="relative h-full w-full drop-shadow-[0_8px_14px_rgba(15,23,42,0.14)]">
        <defs>
          <linearGradient id="bfWing" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#10b981" /><stop offset="50%" stopColor="#0ea5e9" /><stop offset="100%" stopColor="#6366f1" /></linearGradient>
          <radialGradient id="lotus" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#fdf2f8" /><stop offset="100%" stopColor="#f472b6" /></radialGradient>
        </defs>
        <path d="M90 108 C88 90 92 78 90 66" stroke="#059669" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <ellipse cx="81" cy="88" rx="8" ry="3.5" transform="rotate(-24 81 88)" fill="#34d399" opacity="0.85" />
        <ellipse cx="99" cy="83" rx="8" ry="3.5" transform="rotate(24 99 83)" fill="#10b981" opacity="0.85" />
        <ellipse cx="90" cy="60" rx="13" ry="6" fill="url(#lotus)" /><ellipse cx="90" cy="56" rx="9" ry="5" fill="#fbcfe8" /><circle cx="90" cy="58" r="3.5" fill="#f59e0b" />
        <circle cx="58" cy="30" r="1.8" fill="#fbbf24" style={{ animation: 'pollen 2.4s ease-in-out infinite' }} />
        <circle cx="124" cy="26" r="1.6" fill="#34d399" style={{ animation: 'pollen 3s ease-in-out infinite' }} />
        <g style={{ transform: flying ? undefined : 'translate(0px, -11px)', transformOrigin: '90px 50px', animation: flying ? 'figure8 2.8s ease-in-out infinite' : 'none', transition: 'transform 1s cubic-bezier(0.22,1,0.36,1)' }}>
          <g style={{ transformOrigin: '89px 50px', animation: flying ? 'flapL 0.24s ease-in-out infinite' : 'flapL 3.4s ease-in-out infinite' }}>
            <path d="M89 47 C64 16 32 20 39 45 C43 59 68 61 89 53 Z" fill="url(#bfWing)" stroke="#0f172a" strokeWidth="1.1" />
            <path d="M89 54 C69 59 51 75 63 85 C72 91 84 77 89 61 Z" fill="url(#bfWing)" stroke="#0f172a" strokeWidth="1" opacity="0.92" />
            <circle cx="52" cy="37" r="3" fill="#fef08a" /><circle cx="65" cy="74" r="2" fill="#ffffff" opacity="0.85" />
          </g>
          <g style={{ transformOrigin: '91px 50px', animation: flying ? 'flapR 0.24s ease-in-out infinite' : 'flapR 3.4s ease-in-out infinite' }}>
            <path d="M91 47 C116 16 148 20 141 45 C137 59 112 61 91 53 Z" fill="url(#bfWing)" stroke="#0f172a" strokeWidth="1.1" />
            <path d="M91 54 C111 59 129 75 117 85 C108 91 96 77 91 61 Z" fill="url(#bfWing)" stroke="#0f172a" strokeWidth="1" opacity="0.92" />
            <circle cx="128" cy="37" r="3" fill="#fef08a" /><circle cx="115" cy="74" r="2" fill="#ffffff" opacity="0.85" />
          </g>
          <path d="M89 38 Q83 27 78 26 M91 38 Q97 27 102 26" stroke="#0f172a" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <rect x="88.8" y="37" width="2.4" height="23" rx="1.2" fill="#0f172a" />
        </g>
      </svg>
      <span className="absolute bottom-1.5 rounded-full border border-emerald-200/80 bg-white/95 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-emerald-800">{flying ? 'In Flight…' : 'Botanical Core'}</span>
    </div>
  );
}
