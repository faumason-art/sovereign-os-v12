'use client';

export default function ButterflyFlower({ flying }: { flying: boolean }) {
  return (
    <div className="relative flex h-24 w-36 items-center justify-center overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-b from-sky-50/70 to-white">
      <style>{`
        @keyframes flyAround {
          0% { transform: translate(-26px, -18px) rotate(-18deg) scale(0.95); }
          50% { transform: translate(22px, -24px) rotate(16deg) scale(1.05); }
          100% { transform: translate(-26px, -18px) rotate(-18deg) scale(0.95); }
        }
        @keyframes wingFlap {
          0%, 100% { transform: scaleX(1); }
          50% { transform: scaleX(0.35); }
        }
      `}</style>
      <svg viewBox="0 0 140 96" className="h-full w-full">
        <path d="M70 92 Q68 68 70 48" stroke="#10b981" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <ellipse cx="61" cy="74" rx="8" ry="4" transform="rotate(-25 61 74)" fill="#34d399" opacity="0.8" />
        <ellipse cx="79" cy="68" rx="8" ry="4" transform="rotate(25 79 68)" fill="#34d399" opacity="0.8" />
        <circle cx="70" cy="40" r="7" fill="#fbcfe8" />
        <circle cx="63" cy="46" r="7" fill="#f9a8d4" />
        <circle cx="77" cy="46" r="7" fill="#f9a8d4" />
        <circle cx="70" cy="51" r="7" fill="#f472b6" />
        <circle cx="70" cy="45" r="4.5" fill="#fbbf24" />
        <g style={{ transform: flying ? undefined : 'translate(0px, -12px) rotate(-6deg)', transformOrigin: '70px 45px', animation: flying ? 'flyAround 2.2s ease-in-out infinite' : 'none', transition: 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)' }}>
          <g style={{ transformOrigin: '70px 45px', animation: flying ? 'wingFlap 0.25s ease-in-out infinite' : 'wingFlap 3.5s ease-in-out infinite' }}>
            <ellipse cx="61" cy="41" rx="8" ry="5.5" transform="rotate(-25 61 41)" fill="#38bdf8" opacity="0.9" />
            <ellipse cx="79" cy="41" rx="8" ry="5.5" transform="rotate(25 79 41)" fill="#10b981" opacity="0.9" />
            <ellipse cx="63" cy="48" rx="6" ry="4" transform="rotate(15 63 48)" fill="#818cf8" opacity="0.85" />
            <ellipse cx="77" cy="48" rx="6" ry="4" transform="rotate(-15 77 48)" fill="#34d399" opacity="0.85" />
          </g>
          <rect x="69" y="39" width="2" height="12" rx="1" fill="#0f172a" />
        </g>
      </svg>
      <span className="absolute bottom-1 text-[9px] font-bold uppercase tracking-widest text-emerald-700">
        {flying ? 'Thinking…' : 'Ready'}
      </span>
    </div>
  );
}
