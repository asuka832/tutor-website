import { useEffect, useRef, useState } from "react";
import type { TutoringLang } from "@/lib/tutoring-i18n";
import { cn } from "@/lib/utils";

export type ExtraCardId =
  | "circumscribed-sphere"
  | "normal-three-sigma"
  | "orbital-transfer"
  | "ideal-transformer"
  | "electrochem-ions";

/* --------------------------------------------------------------------------
   5 New High-School STEM Card SVG Thumbnails (Brilliant visual language)
   -------------------------------------------------------------------------- */
export function SphereThumb() {
  return (
    <div className="flex flex-col items-center gap-2">
      <svg viewBox="0 0 156 106" className="h-auto w-full" aria-hidden>
        <defs>
          <radialGradient id="br-sphere-grad" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E6EEFF" />
          </radialGradient>
        </defs>
        {/* Outer circumscribed sphere */}
        <circle cx="78" cy="54" r="44" fill="url(#br-sphere-grad)" stroke="#4F7CF6" strokeWidth="1.7" />
        {/* Equator dashed ellipse */}
        <ellipse cx="78" cy="54" rx="44" ry="12" fill="none" stroke="#9EB6FC" strokeWidth="1" strokeDasharray="3 3" />
        {/* Cross-section slice circle at height d */}
        <ellipse cx="78" cy="30" rx="35" ry="9" fill="#F4B835" fillOpacity="0.32" stroke="#D99518" strokeWidth="1.6" />
        {/* Right triangle O - O1 - A (d, r, R) */}
        <line x1="78" y1="54" x2="78" y2="30" stroke="#111111" strokeWidth="1.6" />
        <line x1="78" y1="30" x2="113" y2="30" stroke="#D99518" strokeWidth="1.8" />
        <line x1="78" y1="54" x2="113" y2="30" stroke="#4F7CF6" strokeWidth="1.8" />
        <rect x="78" y="30" width="5" height="5" fill="none" stroke="#111111" strokeWidth="1" />
        <circle cx="78" cy="54" r="2.6" fill="#111111" />
        <circle cx="78" cy="30" r="2.4" fill="#D99518" />
        <text x="69" y="45" fontSize="8.5" fill="#111111" fontWeight="700">
          d
        </text>
        <text x="94" y="26" fontSize="8.5" fill="#9A6700" fontWeight="700">
          r
        </text>
        <text x="98" y="47" fontSize="8.5" fill="#2A4EC2" fontWeight="700">
          R
        </text>
      </svg>
      <div className="w-full rounded-xl border border-black/[0.06] bg-[#FAFAFA] px-2 py-1 text-center font-mono text-[9px] font-semibold text-[#2A4EC2]">
        r² = R² − d²
      </div>
    </div>
  );
}

export function NormalSigmaThumb() {
  return (
    <div className="flex flex-col items-center gap-2">
      <svg viewBox="0 0 160 98" className="h-auto w-full" aria-hidden>
        <line x1="12" y1="80" x2="148" y2="80" stroke="#2D3142" strokeWidth="1.2" />
        {/* 2σ shaded fill */}
        <path
          d="M 38 80 L 38 72 C 52 64, 62 18, 80 18 C 98 18, 108 64, 122 72 L 122 80 Z"
          fill="#4F7CF6"
          fillOpacity="0.18"
        />
        {/* 1σ darker core fill */}
        <path
          d="M 56 80 L 56 50 C 64 28, 70 18, 80 18 C 90 18, 96 28, 104 50 L 104 80 Z"
          fill="#26C150"
          fillOpacity="0.28"
        />
        {/* Full bell curve */}
        <path
          d="M 16 79 C 34 78, 46 72, 56 50 C 64 28, 70 18, 80 18 C 90 18, 96 28, 104 50 C 114 72, 126 78, 144 79"
          fill="none"
          stroke="#111111"
          strokeWidth="2"
        />
        <line x1="80" y1="18" x2="80" y2="80" stroke="#111111" strokeWidth="1" strokeDasharray="3 2" />
        <text x="80" y="92" textAnchor="middle" fontSize="8" fill="#5C5C57" fontWeight="600">
          μ ± 2σ (95.4%)
        </text>
      </svg>
      <div className="flex items-center justify-center">
        <span className="flex size-6 items-center justify-center rounded-full bg-[#4F7CF6]/15">
          <span className="size-3 rounded-full bg-[#4F7CF6] shadow-[0_2px_6px_rgba(79,124,246,0.5)]" />
        </span>
      </div>
    </div>
  );
}

export function OrbitalTransferThumb() {
  return (
    <div className="flex flex-col gap-2">
      <div className="rounded-xl bg-[#10162B] p-2">
        <svg viewBox="0 0 144 82" className="h-auto w-full" aria-hidden>
          {/* Outer high circular orbit III */}
          <circle cx="52" cy="42" r="34" fill="none" stroke="#64D2FF" strokeWidth="1.1" strokeDasharray="3 3" />
          {/* Hohmann transfer ellipse II */}
          <ellipse cx="70" cy="42" rx="48" ry="26" fill="none" stroke="#F4B835" strokeWidth="1.9" />
          {/* Inner low circular orbit I */}
          <circle cx="52" cy="42" r="18" fill="none" stroke="#FFFFFF" strokeWidth="1.3" />
          {/* Central planet */}
          <circle cx="52" cy="42" r="7" fill="#4F7CF6" />
          {/* Perigee P & Apogee Q */}
          <circle cx="22" cy="42" r="3.2" fill="#26C150" />
          <circle cx="118" cy="42" r="3.2" fill="#EB5E95" />
          <text x="12" y="37" fontSize="8.5" fill="#26C150" fontWeight="700">
            P
          </text>
          <text x="123" y="45" fontSize="8.5" fill="#EB5E95" fontWeight="700">
            Q
          </text>
        </svg>
      </div>
      <div className="flex items-center justify-between rounded-lg bg-[#FFF8E6] px-2.5 py-1 text-[8.5px] font-bold text-[#9A6700]">
        <span>I → II → III</span>
        <span>a = GM/r²</span>
      </div>
    </div>
  );
}

export function TransformerThumb() {
  return (
    <div className="flex flex-col gap-2">
      <svg viewBox="0 0 158 96" className="h-auto w-full" aria-hidden>
        {/* Primary coil n1 (cobalt) */}
        <path
          d="M 22 24 L 52 24 C 60 24, 60 36, 52 36 C 60 36, 60 48, 52 48 C 60 48, 60 60, 52 60 C 60 60, 60 72, 52 72 L 22 72"
          fill="none"
          stroke="#4F7CF6"
          strokeWidth="2.1"
        />
        {/* Iron core bars */}
        <line x1="68" y1="18" x2="68" y2="78" stroke="#111111" strokeWidth="2.4" />
        <line x1="75" y1="18" x2="75" y2="78" stroke="#111111" strokeWidth="2.4" />
        {/* Secondary coil n2 (coral) */}
        <path
          d="M 116 24 L 90 24 C 82 24, 82 40, 90 40 C 82 40, 82 56, 90 56 C 82 56, 82 72, 90 72 L 116 72"
          fill="none"
          stroke="#EB5E95"
          strokeWidth="2.1"
        />
        {/* Variable resistor R */}
        <rect x="116" y="34" width="22" height="28" rx="4" fill="#FFF0F6" stroke="#EB5E95" strokeWidth="1.5" />
        <line x1="127" y1="24" x2="127" y2="34" stroke="#EB5E95" strokeWidth="1.5" />
        <line x1="127" y1="62" x2="127" y2="72" stroke="#EB5E95" strokeWidth="1.5" />
        <text x="127" y="52" textAnchor="middle" fontSize="9.5" fill="#B83268" fontWeight="700">
          R
        </text>
        <text x="24" y="52" fontSize="9" fill="#2A4EC2" fontWeight="700">
          U₁
        </text>
        <text x="50" y="90" fontSize="8" fill="#5C5C57" fontWeight="600">
          n₁ : n₂ = 10 : 1
        </text>
      </svg>
      <div className="grid grid-cols-2 gap-1 text-center text-[8.5px] font-bold">
        <span className="rounded-md bg-[#EEF3FF] py-1 text-[#2A4EC2]">U₂ const</span>
        <span className="rounded-md bg-[#FFF0F6] py-1 text-[#B83268]">I₁ ↑</span>
      </div>
    </div>
  );
}

export function ElectrochemThumb() {
  return (
    <div className="flex flex-col gap-2">
      <svg viewBox="0 0 158 98" className="h-auto w-full" aria-hidden>
        {/* Top wire with electron flow e- -> */}
        <path d="M 38 34 L 38 14 L 120 14 L 120 34" fill="none" stroke="#111111" strokeWidth="1.6" />
        <rect x="65" y="6" width="28" height="15" rx="7" fill="#FFF8E6" stroke="#F4B835" />
        <text x="79" y="16.5" textAnchor="middle" fontSize="8.5" fill="#9A6700" fontWeight="700">
          e⁻ →
        </text>
        {/* Two beakers */}
        <rect x="18" y="42" width="46" height="48" rx="6" fill="#F2F6FF" stroke="#CBD3E6" strokeWidth="1.4" />
        <rect x="94" y="42" width="46" height="48" rx="6" fill="#EFFAF2" stroke="#BEE8C8" strokeWidth="1.4" />
        {/* Electrodes */}
        <rect x="34" y="34" width="8" height="44" rx="2" fill="#4F7CF6" />
        <rect x="116" y="34" width="8" height="44" rx="2" fill="#EB5E95" />
        {/* Salt bridge */}
        <path d="M 54 64 L 54 34 L 104 34 L 104 64" fill="none" stroke="#9EA4B3" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity="0.35" />
        <path d="M 60 34 L 98 34" stroke="#26C150" strokeWidth="2" />
        <polygon points="101,34 94,30.5 94,37.5" fill="#26C150" />
        <text x="38" y="86" textAnchor="middle" fontSize="8" fill="#2A4EC2" fontWeight="700">
          Zn (−)
        </text>
        <text x="120" y="86" textAnchor="middle" fontSize="8" fill="#B83268" fontWeight="700">
          Cu (+)
        </text>
      </svg>
      <div className="flex items-center justify-center gap-1.5 rounded-lg bg-[#EFFAF2] px-2 py-1 text-[8.5px] font-bold text-[#177E33]">
        <span>K⁺ → (+)</span>
        <span className="text-[#8E8E88]">·</span>
        <span>Cl⁻ → (−)</span>
      </div>
    </div>
  );
}

export function ExtraCardThumbnail({ id }: { id: ExtraCardId }) {
  switch (id) {
    case "circumscribed-sphere":
      return <SphereThumb />;
    case "normal-three-sigma":
      return <NormalSigmaThumb />;
    case "orbital-transfer":
      return <OrbitalTransferThumb />;
    case "ideal-transformer":
      return <TransformerThumb />;
    case "electrochem-ions":
      return <ElectrochemThumb />;
  }
}

/* --------------------------------------------------------------------------
   5 New Interactive High-School STEM Micro-Labs (Bilingual ZH / EN)
   -------------------------------------------------------------------------- */
export function ExtraInteractiveLab({
  cardId,
  lang,
  onSolved,
}: {
  cardId: ExtraCardId;
  lang: TutoringLang;
  onSolved: () => void;
}) {
  const isEn = lang === "en";

  // 8. Circumscribed sphere R = 5, distance d in [0, 4.5]
  const [distD, setDistD] = useState(3.0);
  const [sphereChoice, setSphereChoice] = useState<string | null>(null);

  // 9. Normal distribution 3σ band k in {1, 2, 3}
  const [sigmaK, setSigmaK] = useState<1 | 2 | 3>(2);
  const [sigmaChoice, setSigmaChoice] = useState<string | null>(null);

  // 10. Orbital transfer stage
  const [orbitStage, setOrbitStage] = useState<"I" | "II" | "III">("II");
  const [orbitChoice, setOrbitChoice] = useState<string | null>(null);

  // 11. Ideal transformer load R in [5, 50] Ω
  const [loadR, setLoadR] = useState(20);
  const [transChoice, setTransChoice] = useState<string | null>(null);

  // 12. Electrochemistry cell mode
  const [cellMode, setCellMode] = useState<"galvanic" | "electrolytic">("galvanic");
  const [chemChoice, setChemChoice] = useState<string | null>(null);

  const solvedFiredRef = useRef(false);
  const isSolved =
    (cardId === "circumscribed-sphere" && sphereChoice === "16π") ||
    (cardId === "normal-three-sigma" && sigmaChoice === "0.023") ||
    (cardId === "orbital-transfer" && orbitChoice === "eq") ||
    (cardId === "ideal-transformer" && transChoice === "u-same-i-up") ||
    (cardId === "electrochem-ions" && chemChoice === "cat-pos");

  useEffect(() => {
    if (isSolved && !solvedFiredRef.current) {
      solvedFiredRef.current = true;
      onSolved();
    }
  }, [isSolved, onSolved]);

  // --- 8. Circumscribed Sphere & Cross-Section ---
  if (cardId === "circumscribed-sphere") {
    const R = 5;
    const r = Math.sqrt(Math.max(0, R * R - distD * distD));
    const rSq = Math.max(0, R * R - distD * distD);
    const sphereR = 54;
    const dPx = (distD / R) * sphereR;
    const rPx = (r / R) * sphereR;
    const cy = 72;
    const sliceY = cy - dPx;

    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#F7F7F5] p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-mono font-semibold text-[#111111]">
              R = 5 · d = {distD.toFixed(1)} · r = {r.toFixed(2)}
            </span>
            <span className="rounded-full bg-[#EEF3FF] px-2.5 py-0.5 font-bold text-[#2A4EC2]">
              S = {Number.isInteger(rSq) ? `${rSq}π` : `${rSq.toFixed(1)}π`}
            </span>
          </div>
          <svg viewBox="0 0 300 144" className="h-36 w-full rounded-xl bg-white">
            <circle cx="150" cy={cy} r={sphereR} fill="#F4F7FF" stroke="#4F7CF6" strokeWidth="1.8" />
            <ellipse cx="150" cy={cy} rx={sphereR} ry="14" fill="none" stroke="#B4C6FC" strokeWidth="1.1" strokeDasharray="3 3" />
            <ellipse
              cx="150"
              cy={sliceY}
              rx={rPx}
              ry={Math.max(3, rPx * 0.24)}
              fill="#F4B835"
              fillOpacity="0.34"
              stroke="#D99518"
              strokeWidth="1.8"
            />
            <line x1="150" y1={cy} x2="150" y2={sliceY} stroke="#111111" strokeWidth="1.8" />
            <line x1="150" y1={sliceY} x2={150 + rPx} y2={sliceY} stroke="#D99518" strokeWidth="2" />
            <line x1="150" y1={cy} x2={150 + rPx} y2={sliceY} stroke="#4F7CF6" strokeWidth="2" />
            <circle cx="150" cy={cy} r="3.2" fill="#111111" />
            <circle cx="150" cy={sliceY} r="2.8" fill="#D99518" />
            <text x="136" y={(cy + sliceY) / 2 + 4} fontSize="10" fill="#111111" fontWeight="700">
              d
            </text>
            <text x={150 + rPx / 2} y={sliceY - 6} fontSize="10" fill="#9A6700" fontWeight="700">
              r
            </text>
            <text x={156 + rPx / 2} y={(cy + sliceY) / 2 + 12} fontSize="10" fill="#2A4EC2" fontWeight="700">
              R
            </text>
          </svg>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#6B6B66]">
            <span>{isEn ? "Adjust distance d from center" : "拖动球心到截面距离 d"}</span>
            <span className="font-mono font-bold text-[#111111]">d = {distD.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={4.5}
            step={0.5}
            value={distD}
            onChange={(e) => setDistD(Number(e.target.value))}
            className="br-slider w-full"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#111111]">
            {isEn
              ? "Question: With R = 5 and plane distance d = 3, what is the cross-section area?"
              : "作答：已知外接球半径 R = 5，球心到截面距离 d = 3，截面圆面积为？"}
          </p>
          <div className="grid grid-cols-4 gap-2">
            {["9π", "12π", "16π", "25π"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSphereChoice(opt)}
                className={cn(
                  "h-10 rounded-xl border text-xs font-bold transition-all",
                  sphereChoice === opt
                    ? opt === "16π"
                      ? "border-[#19943B] bg-[#26C150] text-white"
                      : "border-[#EB5E95] bg-[#FFF0F6] text-[#B83268]"
                    : "border-black/10 bg-white text-[#111111] hover:border-[#4F7CF6]",
                )}
              >
                {opt}
              </button>
            ))}
          </div>
          {sphereChoice ? (
            <p
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs",
                sphereChoice === "16π"
                  ? "bg-[#EFFAF2] text-[#177E33]"
                  : "bg-[#FFF0F6] text-[#B83268]",
              )}
            >
              {sphereChoice === "16π"
                ? isEn
                  ? "Exact! By Pythagoras r = √(5² − 3²) = 4, so the section area is πr² = 16π."
                  : "答对了！由勾股定理 r = √(5² − 3²) = 4，故截面圆面积 S = πr² = 16π。"
                : isEn
                  ? "Set d = 3.0 with the slider and check r = √(R² − d²)."
                  : "把滑块调到 d = 3.0，用 R² = d² + r² 算一下截面半径 r。"}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  // --- 9. Normal Distribution & 3σ Rule ---
  if (cardId === "normal-three-sigma") {
    const PROBS: Record<1 | 2 | 3, { mid: string; tail: string }> = {
      1: { mid: "68.3%", tail: "15.9%" },
      2: { mid: "95.4%", tail: "2.3%" },
      3: { mid: "99.7%", tail: "0.15%" },
    };
    const mapX = (z: number) => 150 + z * 34;
    const pdfY = (z: number) => 116 - 94 * Math.exp(-0.5 * z * z);

    let fullCurve = "";
    let bandPath = `M ${mapX(-sigmaK).toFixed(1)} 116 `;
    let rightTailPath = `M ${mapX(sigmaK).toFixed(1)} 116 `;
    for (let i = 0; i <= 80; i++) {
      const z = -3.8 + (7.6 * i) / 80;
      fullCurve += `${i === 0 ? "M" : "L"} ${mapX(z).toFixed(1)} ${pdfY(z).toFixed(1)} `;
    }
    for (let i = 0; i <= 40; i++) {
      const z = -sigmaK + (2 * sigmaK * i) / 40;
      bandPath += `L ${mapX(z).toFixed(1)} ${pdfY(z).toFixed(1)} `;
    }
    bandPath += `L ${mapX(sigmaK).toFixed(1)} 116 Z`;
    for (let i = 0; i <= 24; i++) {
      const z = sigmaK + ((3.8 - sigmaK) * i) / 24;
      rightTailPath += `L ${mapX(z).toFixed(1)} ${pdfY(z).toFixed(1)} `;
    }
    rightTailPath += `L ${mapX(3.8).toFixed(1)} 116 Z`;

    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#F7F7F5] p-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono font-semibold text-[#111111]">
              P(|X − μ| ≤ {sigmaK}σ) ≈ {PROBS[sigmaK].mid}
            </span>
            <span className="rounded-full bg-[#FFF0F6] px-2.5 py-0.5 font-bold text-[#B83268]">
              {isEn ? "Right tail" : "右尾"} ≈ {PROBS[sigmaK].tail}
            </span>
          </div>
          <svg viewBox="0 0 300 134" className="h-34 w-full rounded-xl bg-white">
            <line x1="16" y1="116" x2="284" y2="116" stroke="#9EA4B3" strokeWidth="1.2" />
            <path d={bandPath} fill="#4F7CF6" fillOpacity="0.22" />
            <path d={rightTailPath} fill="#EB5E95" fillOpacity="0.45" />
            <path d={fullCurve} fill="none" stroke="#111111" strokeWidth="2.1" />
            <line x1="150" y1="22" x2="150" y2="116" stroke="#9EA4B3" strokeWidth="1" strokeDasharray="3 2" />
            <text x={mapX(-sigmaK)} y="129" textAnchor="middle" fontSize="9" fill="#2A4EC2" fontWeight="700">
              μ−{sigmaK}σ
            </text>
            <text x="150" y="129" textAnchor="middle" fontSize="9" fill="#5C5C57" fontWeight="700">
              μ
            </text>
            <text x={mapX(sigmaK)} y="129" textAnchor="middle" fontSize="9" fill="#B83268" fontWeight="700">
              μ+{sigmaK}σ
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {([1, 2, 3] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setSigmaK(k)}
              className={cn(
                "h-9 rounded-xl border text-xs font-bold transition-all",
                sigmaK === k
                  ? "border-[#4F7CF6] bg-[#EEF3FF] text-[#2A4EC2]"
                  : "border-black/10 bg-white text-[#5C5C57] hover:border-black/25",
              )}
            >
              μ ± {k}σ ({PROBS[k].mid})
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#111111]">
            {isEn
              ? "Question: For X ~ N(100, 10²), using P(|X − μ| ≤ 2σ) ≈ 0.954, P(X > 120) ≈ ?"
              : "作答：若 X ~ N(100, 10²)，利用 P(|X − μ| ≤ 2σ) ≈ 0.954，则 P(X > 120) 约为？"}
          </p>
          <div className="grid grid-cols-4 gap-2">
            {["0.023", "0.046", "0.159", "0.477"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSigmaChoice(opt)}
                className={cn(
                  "h-10 rounded-xl border text-xs font-bold transition-all",
                  sigmaChoice === opt
                    ? opt === "0.023"
                      ? "border-[#19943B] bg-[#26C150] text-white"
                      : "border-[#EB5E95] bg-[#FFF0F6] text-[#B83268]"
                    : "border-black/10 bg-white text-[#111111] hover:border-[#4F7CF6]",
                )}
              >
                {opt}
              </button>
            ))}
          </div>
          {sigmaChoice ? (
            <p
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs",
                sigmaChoice === "0.023"
                  ? "bg-[#EFFAF2] text-[#177E33]"
                  : "bg-[#FFF0F6] text-[#B83268]",
              )}
            >
              {sigmaChoice === "0.023"
                ? isEn
                  ? "Spot on! 120 = μ + 2σ, so by symmetry P(X > μ + 2σ) = (1 − 0.954) / 2 = 0.023."
                  : "完全正确！120 = μ + 2σ，由对称性得右尾概率 (1 − 0.954) / 2 = 0.023。"
                : isEn
                  ? "Notice 120 = 100 + 2×10 = μ + 2σ; select μ ± 2σ above and check the pink right tail."
                  : "注意 120 = μ + 2σ，切到上方 μ ± 2σ 看看粉色单侧右尾占比！"}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  // --- 10. Gravity & Hohmann Satellite Orbit Transfer ---
  if (cardId === "orbital-transfer") {
    const STAGE_INFO = {
      I: {
        zh: "近地圆轨 I：半径 r₁，v₁ = √(GM/r₁)，在 P 点向心加速度 a = GM/r₁²",
        en: "Low Orbit I (r₁): v₁ = √(GM/r₁), acceleration at P is a = GM/r₁²",
      },
      II: {
        zh: "椭圆转移轨 II：在 P 点点火加速（v_II,P > v₁），但 P 点距地心仍为 r₁，加速度仍为 GM/r₁²",
        en: "Transfer Ellipse II: boosts at P (v_II,P > v₁), yet r₁ is unchanged so a = GM/r₁²",
      },
      III: {
        zh: "高圆轨 III：在远地点 Q 再次点火进入高圆轨，r₂ > r₁ 故 v₃ < v₁ 且周期更大",
        en: "High Orbit III: circularizes at Q; larger r₂ gives slower speed v₃ < v₁",
      },
    }[orbitStage];

    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#10162B] p-3.5 text-white">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-mono text-[#93C5FD]">
              {isEn ? `Active: Orbit ${orbitStage}` : `当前高亮：轨道 ${orbitStage}`}
            </span>
            <div className="flex gap-1">
              {(["I", "II", "III"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setOrbitStage(s)}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors",
                    orbitStage === s
                      ? "bg-[#F4B835] text-[#111111]"
                      : "bg-white/10 text-white/75 hover:bg-white/20",
                  )}
                >
                  {isEn ? `Orbit ${s}` : `轨道 ${s}`}
                </button>
              ))}
            </div>
          </div>
          <svg viewBox="0 0 300 132" className="h-32 w-full rounded-xl bg-[#0B1021]">
            <circle
              cx="112"
              cy="66"
              r="54"
              fill="none"
              stroke={orbitStage === "III" ? "#64D2FF" : "#2D4263"}
              strokeWidth={orbitStage === "III" ? 2.4 : 1.2}
              strokeDasharray="4 3"
            />
            <ellipse
              cx="142"
              cy="66"
              rx="84"
              ry="42"
              fill="none"
              stroke={orbitStage === "II" ? "#F4B835" : "#4A4330"}
              strokeWidth={orbitStage === "II" ? 2.6 : 1.2}
            />
            <circle
              cx="112"
              cy="66"
              r="30"
              fill="none"
              stroke={orbitStage === "I" ? "#FFFFFF" : "#475569"}
              strokeWidth={orbitStage === "I" ? 2.4 : 1.2}
            />
            <circle cx="112" cy="66" r="11" fill="#4F7CF6" />
            <text x="112" y="70" textAnchor="middle" fontSize="9" fill="#FFFFFF" fontWeight="700">
              M
            </text>
            <circle cx="58" cy="66" r="4.5" fill="#26C150" />
            <text x="44" y="61" fontSize="10" fill="#26C150" fontWeight="700">
              P
            </text>
            <circle cx="226" cy="66" r="4.5" fill="#EB5E95" />
            <text x="234" y="70" fontSize="10" fill="#EB5E95" fontWeight="700">
              Q
            </text>
          </svg>
          <p className="mt-2 text-[11px] leading-relaxed text-[#CBD5E1]">
            {isEn ? STAGE_INFO.en : STAGE_INFO.zh}
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#111111]">
            {isEn
              ? "Question: Passing perigee P on Orbit I vs Orbit II, how do accelerations compare?"
              : "作答：卫星分别沿圆轨 I 和椭圆轨 II 经过近地点 P 时，加速度关系是？"}
          </p>
          <div className="grid grid-cols-4 gap-2">
            {(
              [
                { id: "gt", label: "a_II > a_I" },
                { id: "eq", label: "a_II = a_I" },
                { id: "lt", label: "a_II < a_I" },
                { id: "na", label: isEn ? "Depends" : "无法比较" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setOrbitChoice(opt.id)}
                className={cn(
                  "h-10 rounded-xl border text-xs font-bold transition-all",
                  orbitChoice === opt.id
                    ? opt.id === "eq"
                      ? "border-[#19943B] bg-[#26C150] text-white"
                      : "border-[#EB5E95] bg-[#FFF0F6] text-[#B83268]"
                    : "border-black/10 bg-white text-[#111111] hover:border-[#4F7CF6]",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {orbitChoice ? (
            <p
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs",
                orbitChoice === "eq"
                  ? "bg-[#EFFAF2] text-[#177E33]"
                  : "bg-[#FFF0F6] text-[#B83268]",
              )}
            >
              {orbitChoice === "eq"
                ? isEn
                  ? "Correct! Even though speed jumps at P, gravity F = GMm/r₁² depends solely on distance r₁, so a_II = a_I."
                  : "完全正确！变轨只瞬间改变了速度 v，但在同一点 P 万有引力 GMm/r₁² 相同，故加速度严格相等。"
                : isEn
                  ? "Careful—speed changes after ignition, but gravitational acceleration a = GM/r² depends only on r!"
                  : "注意高考高频坑：速度变了，但牛顿第二定律 a = GM/r² 只取决于到地心的距离 r！"}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  // --- 11. Ideal Transformer Dynamic Analysis ---
  if (cardId === "ideal-transformer") {
    const u1 = 220;
    const ratio = 10; // n1 : n2 = 10 : 1
    const u2 = u1 / ratio; // 22 V constant
    const i2 = u2 / loadR;
    const i1 = i2 / ratio;
    const pTotal = u2 * i2;

    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#F7F7F5] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono font-semibold text-[#111111]">
              U₁ = 220 V · n₁:n₂ = 10:1
            </span>
            <span className="rounded-full bg-[#EEF3FF] px-2.5 py-0.5 font-mono font-bold text-[#2A4EC2]">
              R = {loadR} Ω
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl border border-[#4F7CF6]/25 bg-white p-2.5">
              <p className="text-[10.5px] font-semibold text-[#6B6B66]">
                {isEn ? "Secondary U₂" : "副线圈电压 U₂"}
              </p>
              <p className="mt-1 font-mono text-lg font-extrabold text-[#2A4EC2]">
                {u2.toFixed(1)} V
              </p>
              <p className="text-[10px] font-medium text-[#177E33]">
                {isEn ? "Constant" : "恒定不变"}
              </p>
            </div>
            <div className="rounded-xl border border-[#EB5E95]/25 bg-white p-2.5">
              <p className="text-[10.5px] font-semibold text-[#6B6B66]">
                {isEn ? "Primary I₁" : "原线圈电流 I₁"}
              </p>
              <p className="mt-1 font-mono text-lg font-extrabold text-[#B83268]">
                {i1.toFixed(2)} A
              </p>
              <p className="text-[10px] font-medium text-[#6B6B66]">
                I₂ = {i2.toFixed(2)} A
              </p>
            </div>
            <div className="rounded-xl border border-[#26C150]/25 bg-white p-2.5">
              <p className="text-[10.5px] font-semibold text-[#6B6B66]">
                {isEn ? "Power P₁ = P₂" : "输入功率 P₁"}
              </p>
              <p className="mt-1 font-mono text-lg font-extrabold text-[#177E33]">
                {pTotal.toFixed(1)} W
              </p>
              <p className="text-[10px] font-medium text-[#6B6B66]">U₂² / R</p>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#6B6B66]">
            <span>{isEn ? "Slide load resistance R" : "拖动滑动变阻器阻值 R"}</span>
            <span className="font-mono font-bold text-[#111111]">R = {loadR} Ω</span>
          </div>
          <input
            type="range"
            min={5}
            max={50}
            step={5}
            value={loadR}
            onChange={(e) => setLoadR(Number(e.target.value))}
            className="br-slider w-full"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#111111]">
            {isEn
              ? "Question: Keeping U₁ fixed, lowering secondary load R makes U₂ and I₁:"
              : "作答：保持输入电压 U₁ 不变，把副线圈电阻 R 调小时，U₂ 与 I₁ 如何变化？"}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: "u-same-i-up", zh: "U₂ 不变，I₁ 增大", en: "U₂ constant, I₁ increases" },
                { id: "u-down-i-down", zh: "U₂ 减小，I₁ 减小", en: "U₂ drops, I₁ decreases" },
                { id: "u-up-i-same", zh: "U₂ 增大，I₁ 不变", en: "U₂ rises, I₁ constant" },
                { id: "u-same-i-down", zh: "U₂ 不变，I₁ 减小", en: "U₂ constant, I₁ decreases" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTransChoice(opt.id)}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-all",
                  transChoice === opt.id
                    ? opt.id === "u-same-i-up"
                      ? "border-[#19943B] bg-[#26C150] text-white"
                      : "border-[#EB5E95] bg-[#FFF0F6] text-[#B83268]"
                    : "border-black/10 bg-white text-[#111111] hover:border-[#4F7CF6]",
                )}
              >
                {isEn ? opt.en : opt.zh}
              </button>
            ))}
          </div>
          {transChoice ? (
            <p
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs",
                transChoice === "u-same-i-up"
                  ? "bg-[#EFFAF2] text-[#177E33]"
                  : "bg-[#FFF0F6] text-[#B83268]",
              )}
            >
              {transChoice === "u-same-i-up"
                ? isEn
                  ? "Correct! U₂ is locked by U₁ and turns ratio; lower R increases I₂ and P₂, which drives I₁ upward."
                  : "答对了！U₂ 只由 U₁ 和匝数比决定保持 22 V 不变；R 减小使 I₂ 和输出功率增大，倒推原线圈电流 I₁ 增大。"
                : isEn
                  ? "Slide R leftward (smaller R) and watch the three meters above!"
                  : "向左拖动 R 调小阻值，直接观察上方三个表盘的变化！"}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  // --- 12. Galvanic & Electrolytic Ion Migration ---
  const isGalvanic = cellMode === "galvanic";
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#F7F7F5] p-3.5">
        <div className="mb-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#111111]">
            {isGalvanic
              ? isEn
                ? "Galvanic Cell (Zn–Cu)"
                : "原电池（Zn–Cu 盐桥）"
              : isEn
                ? "Electrolytic Cell (CuCl₂)"
                : "电解池（惰性电极电解 CuCl₂）"}
          </span>
          <div className="flex gap-1 rounded-full bg-white p-0.5 ring-1 ring-black/[0.08]">
            {(["galvanic", "electrolytic"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setCellMode(m)}
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors",
                  cellMode === m
                    ? "bg-[#111111] text-white"
                    : "text-[#6B6B66] hover:text-[#111111]",
                )}
              >
                {m === "galvanic"
                  ? isEn
                    ? "Galvanic"
                    : "原电池"
                  : isEn
                    ? "Electrolytic"
                    : "电解池"}
              </button>
            ))}
          </div>
        </div>

        <svg viewBox="0 0 300 124" className="h-32 w-full rounded-xl bg-white">
          {/* External wire */}
          <path d="M 74 42 L 74 18 L 226 18 L 226 42" fill="none" stroke="#111111" strokeWidth="1.8" />
          <rect x="116" y="7" width="68" height="20" rx="10" fill="#FFF8E6" stroke="#F4B835" />
          <text x="150" y="20" textAnchor="middle" fontSize="10" fill="#9A6700" fontWeight="700">
            {isGalvanic ? "e⁻ →" : "DC  e⁻ →"}
          </text>

          {/* Left & Right electrodes */}
          <rect x="64" y="42" width="20" height="58" rx="4" fill="#4F7CF6" />
          <rect x="216" y="42" width="20" height="58" rx="4" fill="#EB5E95" />
          <text x="74" y="114" textAnchor="middle" fontSize="9.5" fill="#2A4EC2" fontWeight="700">
            {isGalvanic
              ? isEn
                ? "Anode (−) Zn"
                : "负极 Zn（失 e⁻）"
              : isEn
                ? "Anode (+) Cl⁻→Cl₂"
                : "阳极（氧化）"}
          </text>
          <text x="226" y="114" textAnchor="middle" fontSize="9.5" fill="#B83268" fontWeight="700">
            {isGalvanic
              ? isEn
                ? "Cathode (+) Cu"
                : "正极 Cu（得 e⁻）"
              : isEn
                ? "Cathode (−) Cu²⁺→Cu"
                : "阴极（还原）"}
          </text>

          {/* Ion migration arrows inside solution */}
          <line x1="104" y1="62" x2="196" y2="62" stroke="#26C150" strokeWidth="2.4" />
          <polygon points="202,62 192,57 192,67" fill="#26C150" />
          <text x="150" y="55" textAnchor="middle" fontSize="9.5" fill="#177E33" fontWeight="700">
            {isGalvanic
              ? isEn
                ? "Cations (K⁺) → Cathode (+)"
                : "阳离子 → 正极"
              : isEn
                ? "Cations (Cu²⁺) → Cathode (−)"
                : "阳离子 → 阴极"}
          </text>

          <line x1="196" y1="86" x2="104" y2="86" stroke="#EB5E95" strokeWidth="2.4" />
          <polygon points="98,86 108,81 108,91" fill="#EB5E95" />
          <text x="150" y="99" textAnchor="middle" fontSize="9.5" fill="#B83268" fontWeight="700">
            {isGalvanic
              ? isEn
                ? "Anions (Cl⁻) → Anode (−)"
                : "阴离子 → 负极"
              : isEn
                ? "Anions (Cl⁻) → Anode (+)"
                : "阴离子 → 阳极"}
          </text>
        </svg>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold text-[#111111]">
          {isEn
            ? "Question: Inside a galvanic cell's electrolyte & salt bridge, ions migrate:"
            : "作答：在原电池内部电解质溶液（含盐桥）中，离子定向迁移方向是？"}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              {
                id: "cat-pos",
                zh: "阳离子→正极，阴离子→负极",
                en: "Cations → (+), Anions → (−)",
              },
              {
                id: "cat-neg",
                zh: "阳离子→负极，阴离子→正极",
                en: "Cations → (−), Anions → (+)",
              },
              {
                id: "both-pos",
                zh: "阴阳离子都移向正极",
                en: "All ions move to (+)",
              },
              {
                id: "e-salt",
                zh: "电子穿过盐桥构成回路",
                en: "Electrons cross salt bridge",
              },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setChemChoice(opt.id)}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-all",
                chemChoice === opt.id
                  ? opt.id === "cat-pos"
                    ? "border-[#19943B] bg-[#26C150] text-white"
                    : "border-[#EB5E95] bg-[#FFF0F6] text-[#B83268]"
                  : "border-black/10 bg-white text-[#111111] hover:border-[#4F7CF6]",
              )}
            >
              {isEn ? opt.en : opt.zh}
            </button>
          ))}
        </div>
        {chemChoice ? (
          <p
            className={cn(
              "rounded-xl px-3.5 py-2 text-xs",
              chemChoice === "cat-pos"
                ? "bg-[#EFFAF2] text-[#177E33]"
                : "bg-[#FFF0F6] text-[#B83268]",
            )}
          >
            {chemChoice === "cat-pos"
              ? isEn
                ? "Exact! Electrons travel only through the external wire; inside the solution, cations move to the cathode (+) and anions to the anode (−)."
                : "完全正确！电子只走外电路导线不下水；内电路中阳离子移向正极、阴离子移向负极（阳正阴负）。"
              : isEn
                ? "Remember: electrons NEVER enter the solution. Check the green arrow in Galvanic mode!"
                : "牢记「电子不下水，离子不上岸」——看看原电池图中绿色与粉色箭头方向。"}
          </p>
        ) : null}
      </div>
    </div>
  );
}
