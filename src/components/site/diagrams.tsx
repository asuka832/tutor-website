import { useState } from "react";
import { useTutoringApi } from "@/components/site/tutoring-api";
import { UI_COPY } from "@/lib/tutoring-i18n";
import { cn } from "@/lib/utils";

type Point = { x: number; y: number };

// Smooth cubic curve for interactive calculus tangent & monotonicity
const P0: Point = { x: 64, y: 236 };
const P1: Point = { x: 156, y: 66 };
const P2: Point = { x: 288, y: 268 };
const P3: Point = { x: 448, y: 74 };

function evalCubic(t: number): Point {
  const u = 1 - t;
  return {
    x:
      u * u * u * P0.x +
      3 * u * u * t * P1.x +
      3 * u * t * t * P2.x +
      t * t * t * P3.x,
    y:
      u * u * u * P0.y +
      3 * u * u * t * P1.y +
      3 * u * t * t * P2.y +
      t * t * t * P3.y,
  };
}

function evalDeriv(t: number): Point {
  const u = 1 - t;
  return {
    x:
      3 * u * u * (P1.x - P0.x) +
      6 * u * t * (P2.x - P1.x) +
      3 * t * t * (P3.x - P2.x),
    y:
      3 * u * u * (P1.y - P0.y) +
      6 * u * t * (P2.y - P1.y) +
      3 * t * t * (P3.y - P2.y),
  };
}

function buildAreaPath(tEnd: number): string {
  const steps = 24;
  const start = evalCubic(0.04);
  let d = `M ${start.x.toFixed(1)} 230 L ${start.x.toFixed(1)} ${start.y.toFixed(1)}`;
  for (let i = 1; i <= steps; i++) {
    const t = 0.04 + ((tEnd - 0.04) * i) / steps;
    const p = evalCubic(t);
    d += ` L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }
  const end = evalCubic(tEnd);
  d += ` L ${end.x.toFixed(1)} 230 Z`;
  return d;
}

export function MathDiagramSvg({ className }: { className?: string }) {
  const [t, setT] = useState(0.56);
  const { lang } = useTutoringApi();
  const td = UI_COPY[lang].diagrams;

  const p = evalCubic(t);
  const dp = evalDeriv(t);
  const len = Math.hypot(dp.x, dp.y) || 1;
  const ux = dp.x / len;
  const uy = dp.y / len;
  const half = 78;
  const slope = -dp.y / dp.x;
  const stateLabel =
    Math.abs(slope) < 0.12
      ? td.mathStationary
      : slope > 0
        ? td.mathInc
        : td.mathDec;

  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-[22px] border border-black/[0.07] bg-[#F7F7F5] p-4 sm:p-5",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#111111]">
          <span className="size-2 rounded-full bg-[#4F7CF6]" />
          {td.mathTitle}
        </span>
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-xs font-medium",
            Math.abs(slope) < 0.12
              ? "bg-[#F4B835]/20 text-[#996508]"
              : slope > 0
                ? "bg-[#26C150]/15 text-[#177E33]"
                : "bg-[#EB5E95]/15 text-[#B83268]",
          )}
        >
          {stateLabel}
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-2">
        <svg
          viewBox="0 0 500 280"
          className="h-auto w-full select-none"
          role="img"
          aria-label={td.mathTitle}
        >
          <defs>
            <pattern id="br-math-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#F0F1F5" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="500" height="280" fill="url(#br-math-grid)" />

          <line x1="42" y1="230" x2="472" y2="230" stroke="#9EA4B3" strokeWidth="1.2" />
          <line x1="80" y1="30" x2="80" y2="252" stroke="#9EA4B3" strokeWidth="1.2" />
          <path d="M 466 226 L 474 230 L 466 234" fill="none" stroke="#9EA4B3" strokeWidth="1.2" />
          <path d="M 76 36 L 80 28 L 84 36" fill="none" stroke="#9EA4B3" strokeWidth="1.2" />
          <text x="462" y="246" fill="#7D8291" fontSize="12" fontStyle="italic" fontFamily="serif">
            x
          </text>
          <text x="64" y="42" fill="#7D8291" fontSize="12" fontStyle="italic" fontFamily="serif">
            y
          </text>

          <path d={buildAreaPath(t)} fill="#4F7CF6" fillOpacity="0.11" />

          <path
            d={`M ${P0.x} ${P0.y} C ${P1.x} ${P1.y}, ${P2.x} ${P2.y}, ${P3.x} ${P3.y}`}
            fill="none"
            stroke="#111111"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          <line
            x1={p.x.toFixed(1)}
            y1={p.y.toFixed(1)}
            x2={p.x.toFixed(1)}
            y2="230"
            stroke="#4F7CF6"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />

          <line
            x1={(p.x - ux * half).toFixed(1)}
            y1={(p.y - uy * half).toFixed(1)}
            x2={(p.x + ux * half).toFixed(1)}
            y2={(p.y + uy * half).toFixed(1)}
            stroke="#4F7CF6"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          <circle cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r="10" fill="#4F7CF6" fillOpacity="0.18" />
          <circle
            cx={p.x.toFixed(1)}
            cy={p.y.toFixed(1)}
            r="5"
            fill="#FFFFFF"
            stroke="#4F7CF6"
            strokeWidth="2.5"
          />

          <rect x="286" y="24" width="174" height="32" rx="10" fill="#F7F8FC" stroke="#E2E7F5" />
          <text
            x="373"
            y="44"
            textAnchor="middle"
            fill="#2A4EC2"
            fontSize="12"
            fontWeight="600"
            fontFamily="monospace"
          >
            k = f&apos;(x₀) = {slope >= 0 ? "+" : ""}
            {slope.toFixed(2)}
          </text>
        </svg>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <span className="shrink-0 text-xs font-medium text-[#6B6B66]">
          {td.mathSlider}
        </span>
        <input
          type="range"
          min={0.08}
          max={0.92}
          step={0.01}
          value={t}
          onChange={(e) => setT(Number(e.target.value))}
          aria-label={td.mathSlider}
          className="br-slider w-full"
        />
      </div>
    </div>
  );
}

export function PhysicsDiagramSvg({ className }: { className?: string }) {
  const [angle, setAngle] = useState(26);
  const { lang } = useTutoringApi();
  const td = UI_COPY[lang].diagrams;

  const rad = (angle * Math.PI) / 180;
  const sinT = Math.sin(rad);
  const cosT = Math.cos(rad);
  const mu = 0.45;
  const sliding = sinT > mu * cosT;

  const baseW = 310;
  const riseH = Math.min(176, Math.tan(rad) * baseW);
  const topX = 106 + baseW;
  const topY = 236 - riseH;
  const midX = 106 + baseW * 0.62;
  const midY = 236 - riseH * 0.62;

  const gLen = 70;
  const nLen = gLen * cosT;
  const gSinLen = gLen * sinT;
  const fLen = Math.min(gSinLen, gLen * mu * cosT);

  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-[22px] border border-black/[0.07] bg-[#F7F7F5] p-4 sm:p-5",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#111111]">
          <span className="size-2 rounded-full bg-[#EB5E95]" />
          {td.physTitle}
        </span>
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-xs font-medium",
            sliding
              ? "bg-[#EB5E95]/15 text-[#B83268]"
              : "bg-[#26C150]/15 text-[#177E33]",
          )}
        >
          {sliding ? td.physSlide : td.physRest}
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-2">
        <svg
          viewBox="0 0 500 280"
          className="h-auto w-full select-none"
          role="img"
          aria-label={td.physTitle}
        >
          <defs>
            <pattern id="br-phys-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#F0F1F5" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="500" height="280" fill="url(#br-phys-grid)" />

          <line x1="48" y1="236" x2="452" y2="236" stroke="#9EA4B3" strokeWidth="1.5" />
          <polygon
            points={`106,236 ${topX},236 ${topX},${topY.toFixed(1)}`}
            fill="#F4F6FB"
            stroke="#CBD3E6"
            strokeWidth="1.6"
          />

          <text x="166" y="227" fill="#4F7CF6" fontSize="12" fontWeight="600">
            θ = {angle}°
          </text>

          <g transform={`translate(${midX.toFixed(1)}, ${midY.toFixed(1)}) rotate(${-angle})`}>
            <line x1="-96" y1="-16" x2="96" y2="-16" stroke="#D5DAE6" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="0" y1="-88" x2="0" y2="76" stroke="#D5DAE6" strokeWidth="1" strokeDasharray="3 3" />

            <rect
              x="-28"
              y="-32"
              width="56"
              height="32"
              rx="6"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="2"
            />
            <circle cx="0" cy="-16" r="3.2" fill="#111111" />

            <line x1="0" y1="-16" x2="0" y2={(-16 - nLen).toFixed(1)} stroke="#4F7CF6" strokeWidth="2.4" />
            <polygon
              points={`0,${(-22 - nLen).toFixed(1)} -4.5,${(-13 - nLen).toFixed(1)} 4.5,${(-13 - nLen).toFixed(1)}`}
              fill="#4F7CF6"
            />
            <text x="9" y={(-16 - nLen + 8).toFixed(1)} fill="#4F7CF6" fontSize="12" fontWeight="700">
              N
            </text>

            <line x1="0" y1="-16" x2={fLen.toFixed(1)} y2="-16" stroke="#26C150" strokeWidth="2.4" />
            <polygon
              points={`${(fLen + 6).toFixed(1)},-16 ${(fLen - 3).toFixed(1)},-20.5 ${(fLen - 3).toFixed(1)},-11.5`}
              fill="#26C150"
            />
            <text x={(fLen + 10).toFixed(1)} y="-12" fill="#19943B" fontSize="12" fontWeight="700">
              f
            </text>

            <line
              x1="0"
              y1="-16"
              x2={(-gSinLen).toFixed(1)}
              y2="-16"
              stroke="#EB5E95"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <line
              x1="0"
              y1="-16"
              x2="0"
              y2={(-16 + nLen).toFixed(1)}
              stroke="#F4B835"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
          </g>

          {(() => {
            const cx = midX - 16 * sinT;
            const cy = midY - 16 * cosT;
            return (
              <g>
                <line
                  x1={cx.toFixed(1)}
                  y1={cy.toFixed(1)}
                  x2={cx.toFixed(1)}
                  y2={(cy + gLen).toFixed(1)}
                  stroke="#111111"
                  strokeWidth="2.3"
                />
                <polygon
                  points={`${cx.toFixed(1)},${(cy + gLen + 6).toFixed(1)} ${(cx - 4.5).toFixed(1)},${(cy + gLen - 3).toFixed(1)} ${(cx + 4.5).toFixed(1)},${(cy + gLen - 3).toFixed(1)}`}
                  fill="#111111"
                />
                <text x={(cx + 9).toFixed(1)} y={(cy + gLen).toFixed(1)} fill="#111111" fontSize="12" fontWeight="600">
                  mg
                </text>
              </g>
            );
          })()}

          <rect x="20" y="16" width="204" height="48" rx="12" fill="#F7F8FC" stroke="#E5E8F0" />
          <text x="34" y="35" fill="#EB5E95" fontSize="11" fontWeight="600" fontFamily="monospace">
            mg·sinθ = {sinT.toFixed(2)} mg
          </text>
          <text x="34" y="53" fill="#4F7CF6" fontSize="11" fontWeight="600" fontFamily="monospace">
            N = mg·cosθ = {cosT.toFixed(2)} mg
          </text>
        </svg>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <span className="shrink-0 text-xs font-medium text-[#6B6B66]">
          {td.physSlider}
        </span>
        <input
          type="range"
          min={15}
          max={44}
          value={angle}
          onChange={(e) => setAngle(Number(e.target.value))}
          aria-label={td.physSlider}
          className="br-slider w-full"
        />
      </div>
    </div>
  );
}

export function ChemistryDiagramSvg({ className }: { className?: string }) {
  const [step, setStep] = useState<0 | 1 | 2>(1);
  const { lang } = useTutoringApi();
  const td = UI_COPY[lang].diagrams;

  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-[22px] border border-black/[0.07] bg-[#F7F7F5] p-4 sm:p-5",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#111111]">
          <span className="size-2 rounded-full bg-[#26C150]" />
          {td.chemTitle}
        </span>
        <div className="flex items-center gap-1 rounded-full bg-white p-1 shadow-xs ring-1 ring-black/[0.06]">
          {td.chemSteps.map((s, idx) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setStep(idx as 0 | 1 | 2)}
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                step === idx
                  ? "bg-[#26C150] text-white"
                  : "text-[#6B6B66] hover:text-[#111111]",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-2">
        <svg
          viewBox="0 0 500 280"
          className="h-auto w-full select-none"
          role="img"
          aria-label={td.chemTitle}
        >
          <defs>
            <pattern id="br-chem-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#F0F1F5" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="500" height="280" fill="url(#br-chem-grid)" />

          <g opacity={step >= 1 ? 1 : 0.2}>
            <path
              d="M 192 122 C 192 54, 398 54, 398 122"
              fill="none"
              stroke="#F4B835"
              strokeWidth="2.4"
            />
            <polygon points="398,128 393,118 403,118" fill="#F4B835" />
            <rect x="228" y="42" width="136" height="26" rx="13" fill="#FFF8E6" stroke="#F4B835" />
            <text x="296" y="59" textAnchor="middle" fill="#9A6700" fontSize="11" fontWeight="700">
              {td.chemOxBadge}
            </text>
          </g>

          <g opacity={step >= 1 ? 1 : 0.2}>
            <path
              d="M 102 174 C 102 238, 304 238, 304 174"
              fill="none"
              stroke="#26C150"
              strokeWidth="2.4"
            />
            <polygon points="304,168 299,178 309,178" fill="#26C150" />
            <rect x="132" y="216" width="142" height="26" rx="13" fill="#EFFAF2" stroke="#26C150" />
            <text x="203" y="233" textAnchor="middle" fill="#177E33" fontSize="11" fontWeight="700">
              {td.chemRedBadge}
            </text>
          </g>

          <g opacity={step >= 0 ? 1 : 0.3}>
            <rect x="86" y="106" width="32" height="19" rx="9" fill="#EFFAF2" />
            <text x="102" y="119" textAnchor="middle" fill="#177E33" fontSize="10.5" fontWeight="700">
              +3
            </text>

            <rect x="178" y="106" width="28" height="19" rx="9" fill="#FFF8E6" />
            <text x="192" y="119" textAnchor="middle" fill="#9A6700" fontSize="10.5" fontWeight="700">
              0
            </text>

            <rect x="288" y="106" width="32" height="19" rx="9" fill="#EFFAF2" />
            <text x="304" y="119" textAnchor="middle" fill="#177E33" fontSize="10.5" fontWeight="700">
              +2
            </text>

            <rect x="382" y="106" width="32" height="19" rx="9" fill="#FFF8E6" />
            <text x="398" y="119" textAnchor="middle" fill="#9A6700" fontSize="10.5" fontWeight="700">
              +2
            </text>
          </g>

          <g fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fontSize="22" fill="#111111">
            <text x="102" y="156" textAnchor="middle">
              2Fe³⁺
            </text>
            <text x="148" y="156" textAnchor="middle" fill="#8E8E88">
              +
            </text>
            <text x="192" y="156" textAnchor="middle">
              Cu
            </text>
            <text x="246" y="156" textAnchor="middle" fill="#4F7CF6">
              ===
            </text>
            <text x="304" y="156" textAnchor="middle">
              2Fe²⁺
            </text>
            <text x="352" y="156" textAnchor="middle" fill="#8E8E88">
              +
            </text>
            <text x="398" y="156" textAnchor="middle">
              Cu²⁺
            </text>
          </g>

          {step === 2 ? (
            <g>
              <rect x="292" y="216" width="182" height="26" rx="13" fill="#4F7CF6" />
              <text x="383" y="233" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600">
                {td.chemCheckBadge}
              </text>
            </g>
          ) : null}
        </svg>
      </div>

      <p className="mt-3.5 text-xs text-[#5C5C57]">{td.chemSteps[step].desc}</p>
    </div>
  );
}
