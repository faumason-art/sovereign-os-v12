'use client';

export default function ButterflyFlower({ flying }: { flying: boolean }) {
  return (
    <div className="relative flex h-24 w-48 items-center justify-center overflow-hidden rounded-3xl border border-emerald-200/80 bg-white shadow-xs">
      <style>{`@keyframes glide{0%,100%{transform:translate(-45px,4px) rotate(-10deg)}50%{transform:translate(45px,-12px) rotate(10deg)}}@keyframes flap{0%,100%{transform:scaleX(1)}50%{transform:scaleX(0.35)}}`}</style>
      <svg viewBox="0 0 200 96" className="h-full w-full">
        <g opacity="0.2" fill="#10b981"><polygon points="24,28 12,92 36,92" /><polygon points="176,28 164,92 188,92" /></g>
        <line x1="100" y1="92" x2="100" y2="68" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="100" cy="63" r="9" fill="#fbcfe8" /><circle cx="100" cy="63" r="4" fill="#fbbf24" />
        <g style={{ transform: flying ? undefined : 'translate(0px,-6px)', transformOrigin: '100px 52px', animation: flying ? 'glide 2.4s ease-in-out infinite' : 'none' }}>
          <g style={{ transformOrigin: '100px 52px', animation: flying ? 'flap 0.22s ease-in-out infinite' : 'flap 3s ease-in-out infinite' }}>
            <path d="M98 50 C80 32 64 36 72 52 C77 60 90 58 98 53 Z" fill="#10b981" />
            <path d="M102 50 C120 32 136 36 128 52 C123 60 110 58 102 53 Z" fill="#38bdf8" />
          </g>
          <rect x="98.8" y="45" width="2.4" height="14" rx="1.2" fill="#0f172a" />
        </g>
      </svg>
      <span className="absolute bottom-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-800">{flying ? 'Gliding…' : 'Botanical AI'}</span>
    </div>
  );
}
