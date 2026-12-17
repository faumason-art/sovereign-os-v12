"use client";

import type { CSSProperties } from "react";

export interface ButterflyFlowerProps {
  className?: string;
  opacity?: number;
  animated?: boolean;
  variant?: "hero" | "fullscreen";
}

export default function ButterflyFlower({
  className = "",
  opacity = 0.48,
  animated = true,
  variant = "hero",
}: ButterflyFlowerProps) {
  const fullscreen = variant === "fullscreen";

  const rootStyle: CSSProperties = {
    opacity,
    ["--wing-duration" as string]: animated ? "7s" : "0s",
  };

  return (
    <div
      aria-hidden="true"
      className={[
        "pointer-events-none select-none overflow-visible",
        fullscreen ? "absolute inset-0" : "relative",
        className,
      ].join(" ")}
      style={rootStyle}
    >
      <style>{`
        @keyframes ai-butterfly-breathe {
          0%, 100% {
            transform: perspective(1200px) rotateY(-5deg) scale(0.97);
          }
          50% {
            transform: perspective(1200px) rotateY(5deg) scale(1.04);
          }
        }

        @keyframes ai-wing-left {
          0%, 100% {
            transform: rotateY(-9deg) rotateZ(-2deg);
          }
          50% {
            transform: rotateY(17deg) rotateZ(2deg);
          }
        }

        @keyframes ai-wing-right {
          0%, 100% {
            transform: rotateY(9deg) rotateZ(2deg);
          }
          50% {
            transform: rotateY(-17deg) rotateZ(-2deg);
          }
        }

        .ai-butterfly-body {
          transform-origin: center;
          animation: ai-butterfly-breathe var(--wing-duration) ease-in-out infinite;
        }

        .ai-butterfly-left {
          transform-origin: 50% 55%;
          animation: ai-wing-left var(--wing-duration) ease-in-out infinite;
        }

        .ai-butterfly-right {
          transform-origin: 50% 55%;
          animation: ai-wing-right var(--wing-duration) ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .ai-butterfly-body,
          .ai-butterfly-left,
          .ai-butterfly-right {
            animation: none !important;
          }
        }
      `}</style>

      <svg
        viewBox="0 0 1000 760"
        width="100%"
        height="100%"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient
            id="ai-wing-emerald"
            x1="120"
            y1="80"
            x2="450"
            y2="620"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FFFFFF" stopOpacity=".96" />
            <stop offset=".24" stopColor="#A7F3D0" stopOpacity=".74" />
            <stop offset=".58" stopColor="#10B981" stopOpacity=".42" />
            <stop offset="1" stopColor="#059669" stopOpacity=".12" />
          </linearGradient>

          <linearGradient
            id="ai-wing-pearl"
            x1="220"
            y1="80"
            x2="490"
            y2="660"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FFFFFF" stopOpacity=".94" />
            <stop offset=".38" stopColor="#F9FBFD" stopOpacity=".67" />
            <stop offset=".72" stopColor="#D1FAE5" stopOpacity=".55" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity=".12" />
          </linearGradient>

          <linearGradient
            id="ai-wing-gold"
            x1="500"
            y1="100"
            x2="850"
            y2="600"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FDE68A" stopOpacity=".92" />
            <stop offset=".35" stopColor="#FBBF24" stopOpacity=".56" />
            <stop offset=".7" stopColor="#D97706" stopOpacity=".23" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity=".08" />
          </linearGradient>

          <linearGradient
            id="ai-butterfly-body-gradient"
            x1="500"
            y1="170"
            x2="500"
            y2="620"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FFFFFF" />
            <stop offset=".35" stopColor="#A7F3D0" />
            <stop offset=".72" stopColor="#059669" />
            <stop offset="1" stopColor="#D97706" />
          </linearGradient>

          <radialGradient id="ai-pearl-glow">
            <stop stopColor="#FFFFFF" stopOpacity=".95" />
            <stop offset=".35" stopColor="#D1FAE5" stopOpacity=".56" />
            <stop offset="1" stopColor="#10B981" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="ai-gold-glow">
            <stop stopColor="#FDE68A" stopOpacity=".66" />
            <stop offset="1" stopColor="#FBBF24" stopOpacity="0" />
          </radialGradient>

          <filter
            id="ai-butterfly-blur"
            x="-80%"
            y="-80%"
            width="260%"
            height="260%"
          >
            <feGaussianBlur stdDeviation="36" />
          </filter>

          <filter
            id="ai-butterfly-shadow"
            x="-40%"
            y="-40%"
            width="180%"
            height="180%"
          >
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>

        <ellipse
          cx="500"
          cy="385"
          rx="390"
          ry="280"
          fill="url(#ai-pearl-glow)"
          filter="url(#ai-butterfly-blur)"
        />

        <ellipse
          cx="500"
          cy="400"
          rx="250"
          ry="220"
          fill="url(#ai-gold-glow)"
          filter="url(#ai-butterfly-blur)"
        />

        <g className="ai-butterfly-body">
          <g className="ai-butterfly-left">
            <path
              d="M488 362C390 166 198 52 105 141C16 226 113 435 267 516C348 558 430 497 488 412C496 395 497 378 488 362Z"
              fill="url(#ai-wing-emerald)"
              stroke="#10B981"
              strokeOpacity=".42"
              strokeWidth="3"
            />

            <path
              d="M484 362C373 220 211 136 146 190C86 241 160 414 280 472C358 510 428 458 484 396"
              fill="url(#ai-wing-pearl)"
              stroke="#FFFFFF"
              strokeOpacity=".8"
              strokeWidth="4"
            />

            <path
              d="M482 374C388 287 254 252 208 288C170 318 235 433 325 454C390 470 445 420 482 393"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity=".72"
              strokeWidth="3"
            />

            <path
              d="M482 384C371 357 274 377 260 419C248 455 332 490 390 460C431 439 462 408 482 384"
              fill="none"
              stroke="#D97706"
              strokeOpacity=".45"
              strokeWidth="3"
            />

            <path
              d="M450 346C348 199 216 114 164 174"
              stroke="#FFFFFF"
              strokeWidth="9"
              strokeLinecap="round"
              strokeOpacity=".58"
            />

            <circle
              cx="260"
              cy="240"
              r="54"
              fill="url(#ai-gold-glow)"
            />

            <circle
              cx="355"
              cy="411"
              r="31"
              fill="url(#ai-pearl-glow)"
            />
          </g>

          <g className="ai-butterfly-right">
            <path
              d="M512 362C610 166 802 52 895 141C984 226 887 435 733 516C652 558 570 497 512 412C504 395 503 378 512 362Z"
              fill="url(#ai-wing-gold)"
              stroke="#D97706"
              strokeOpacity=".34"
              strokeWidth="3"
            />

            <path
              d="M516 362C627 220 789 136 854 190C914 241 840 414 720 472C642 510 572 458 516 396"
              fill="url(#ai-wing-pearl)"
              stroke="#FFFFFF"
              strokeOpacity=".8"
              strokeWidth="4"
            />

            <path
              d="M518 374C612 287 746 252 792 288C830 318 765 433 675 454C610 470 555 420 518 393"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity=".72"
              strokeWidth="3"
            />

            <path
              d="M518 384C629 357 726 377 740 419C752 455 668 490 610 460C569 439 538 408 518 384"
              fill="none"
              stroke="#059669"
              strokeOpacity=".44"
              strokeWidth="3"
            />

            <path
              d="M550 346C652 199 784 114 836 174"
              stroke="#FFFFFF"
              strokeWidth="9"
              strokeLinecap="round"
              strokeOpacity=".58"
            />

            <circle
              cx="740"
              cy="240"
              r="54"
              fill="url(#ai-pearl-glow)"
            />

            <circle
              cx="645"
              cy="411"
              r="31"
              fill="url(#ai-gold-glow)"
            />
          </g>

          <path
            d="M500 342C484 410 484 500 500 580C516 500 516 410 500 342Z"
            fill="url(#ai-butterfly-body-gradient)"
            stroke="#FFFFFF"
            strokeWidth="5"
          />

          <ellipse
            cx="500"
            cy="382"
            rx="13"
            ry="70"
            fill="#FFFFFF"
            fillOpacity=".48"
          />

          <path
            d="M495 352C475 300 445 268 418 255"
            stroke="#D97706"
            strokeWidth="4"
            strokeLinecap="round"
          />

          <path
            d="M505 352C525 300 555 268 582 255"
            stroke="#059669"
            strokeWidth="4"
            strokeLinecap="round"
          />

          <circle cx="416" cy="254" r="7" fill="#FBBF24" />
          <circle cx="584" cy="254" r="7" fill="#FBBF24" />
        </g>

        <g opacity=".65">
          <circle cx="162" cy="350" r="5" fill="#FBBF24" />
          <circle cx="842" cy="340" r="5" fill="#10B981" />
          <circle cx="325" cy="115" r="4" fill="#FFFFFF" />
          <circle cx="675" cy="110" r="4" fill="#FFFFFF" />
          <circle cx="500" cy="110" r="5" fill="#FBBF24" />
          <circle cx="500" cy="660" r="5" fill="#10B981" />
        </g>
      </svg>
    </div>
  );
}
