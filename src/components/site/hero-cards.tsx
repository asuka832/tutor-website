import { memo, useEffect, useRef, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ExtraCardThumbnail,
  ExtraInteractiveLab,
  type ExtraCardId,
} from "@/components/site/hero-cards-extra";
import { useTutoringApi } from "@/components/site/tutoring-api";
import {
  HERO_CARD_I18N,
  SUBJECT_LABELS,
  UI_COPY,
  type TutoringLang,
} from "@/lib/tutoring-i18n";
import type { LabCardId, SubjectOption } from "@/lib/tutoring-schema";
import { cn } from "@/lib/utils";

type HeroCardMeta = {
  id: LabCardId;
  bookingSubject: SubjectOption;
  subjectColor: string;
  offsetClass: string;
};

// 12 high-school STEM difficulty cards with a gentle periodic elevation wave
const HERO_CARDS: HeroCardMeta[] = [
  { id: "nested-roots", bookingSubject: "高中数学", subjectColor: "#3B6CE7", offsetClass: "lg:translate-y-1.5" },
  { id: "tangent-bound", bookingSubject: "高中数学", subjectColor: "#3B6CE7", offsetClass: "lg:translate-y-0" },
  { id: "conic-eccentricity", bookingSubject: "高中数学", subjectColor: "#3B6CE7", offsetClass: "lg:-translate-y-1.5" },
  { id: "em-induction-rod", bookingSubject: "高中物理", subjectColor: "#D94A82", offsetClass: "lg:-translate-y-2" },
  { id: "magnetic-circle", bookingSubject: "高中物理", subjectColor: "#D94A82", offsetClass: "lg:-translate-y-1.5" },
  { id: "acid-delta-ph", bookingSubject: "高中化学", subjectColor: "#1F9D45", offsetClass: "lg:translate-y-0" },
  { id: "chem-equilibrium-vt", bookingSubject: "高中化学", subjectColor: "#1F9D45", offsetClass: "lg:translate-y-1.5" },
  { id: "circumscribed-sphere", bookingSubject: "高中数学", subjectColor: "#3B6CE7", offsetClass: "lg:translate-y-0" },
  { id: "normal-three-sigma", bookingSubject: "高中数学", subjectColor: "#3B6CE7", offsetClass: "lg:-translate-y-1.5" },
  { id: "orbital-transfer", bookingSubject: "高中物理", subjectColor: "#D94A82", offsetClass: "lg:-translate-y-2" },
  { id: "ideal-transformer", bookingSubject: "高中物理", subjectColor: "#D94A82", offsetClass: "lg:-translate-y-1.5" },
  { id: "electrochem-ions", bookingSubject: "高中化学", subjectColor: "#1F9D45", offsetClass: "lg:translate-y-0" },
];

function isExtraCardId(id: LabCardId): id is ExtraCardId {
  return (
    id === "circumscribed-sphere" ||
    id === "normal-three-sigma" ||
    id === "orbital-transfer" ||
    id === "ideal-transformer" ||
    id === "electrochem-ions"
  );
}

/* --------------------------------------------------------------------------
   7 High-School STEM Difficulty SVG Card Thumbnails (Brilliant visual language)
   -------------------------------------------------------------------------- */
function NestedRootsThumb() {
  // f(x) = |x^2 - 2x| on [-0.7, 2.7] -> double-dip W curve with horizontal slices t1, t2
  return (
    <div className="flex flex-col gap-2">
      <svg viewBox="0 0 156 122" className="h-auto w-full" aria-hidden>
        <line x1="14" y1="98" x2="146" y2="98" stroke="#9EA4B3" strokeWidth="1.2" />
        <line x1="42" y1="14" x2="42" y2="110" stroke="#9EA4B3" strokeWidth="1.2" />
        {/* Horizontal slice t1 = 1 (3 roots) & t2 = 2.41 (2 roots) */}
        <line x1="14" y1="68" x2="144" y2="68" stroke="#4F7CF6" strokeWidth="1.2" strokeDasharray="3 2" />
        <line x1="14" y1="32" x2="144" y2="32" stroke="#EB5E95" strokeWidth="1.2" strokeDasharray="3 2" />
        {/* |x^2 - 2x| curve */}
        <path
          d="M 18 20 Q 30 68 42 98 Q 62 66 78 68 Q 94 66 114 98 Q 126 68 138 20"
          fill="none"
          stroke="#111111"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* 5 root dots */}
        <circle cx="29" cy="68" r="3.4" fill="#4F7CF6" />
        <circle cx="78" cy="68" r="3.4" fill="#4F7CF6" />
        <circle cx="127" cy="68" r="3.4" fill="#4F7CF6" />
        <circle cx="21" cy="32" r="3.4" fill="#EB5E95" />
        <circle cx="135" cy="32" r="3.4" fill="#EB5E95" />
        <text x="128" y="63" fontSize="8" fill="#4F7CF6" fontWeight="600">
          t₁
        </text>
        <text x="128" y="27" fontSize="8" fill="#EB5E95" fontWeight="600">
          t₂
        </text>
      </svg>
      <div className="flex items-center justify-center gap-1.5 text-[9px] font-semibold text-[#4F7CF6]">
        <span className="rounded-md bg-[#EEF3FF] px-2 py-0.5">t = f(x)</span>
        <span className="text-[#8E8E88]">→</span>
        <span className="rounded-md bg-[#FFF0F6] px-2 py-0.5 text-[#B83268]">5 roots</span>
      </div>
    </div>
  );
}

function TangentBoundThumb() {
  return (
    <div className="flex flex-col gap-2">
      <svg viewBox="0 0 156 62" className="h-auto w-full" aria-hidden>
        <line x1="12" y1="52" x2="146" y2="52" stroke="#CBD1DE" strokeWidth="1" />
        <line x1="68" y1="6" x2="68" y2="58" stroke="#CBD1DE" strokeWidth="1" />
        {/* y = e^x */}
        <path d="M 16 48 Q 52 46 68 38 T 126 10" fill="none" stroke="#111111" strokeWidth="2" />
        {/* y = x + 1 tangent */}
        <line x1="22" y1="56" x2="132" y2="14" stroke="#4F7CF6" strokeWidth="1.6" />
        <circle cx="68" cy="38" r="3.6" fill="#26C150" stroke="#FFFFFF" strokeWidth="1.2" />
        <text x="108" y="14" fontSize="8.5" fill="#111111" fontFamily="serif" fontStyle="italic">
          eˣ
        </text>
      </svg>
      <div className="rounded-xl bg-[#12151C] p-2.5 font-mono text-[7.5px] leading-[1.5] text-[#D8DEE9]">
        <p className="text-[#7AA2F7]">g(x) = eˣ − kx − 1</p>
        <p className="text-[#9ECE6A]">g&apos;(x) = eˣ − k = 0</p>
        <p className="rounded bg-white/10 px-1 text-[#E0AF68]">
          g_min = k(1 − ln k) − 1
        </p>
        <p className="text-[#73DACA]">≥ 0 ⇔ k = 1</p>
      </div>
    </div>
  );
}

function ConicThumb() {
  return (
    <div className="flex flex-col items-center gap-2">
      <svg viewBox="0 0 156 100" className="h-auto w-full" aria-hidden>
        <line x1="10" y1="56" x2="146" y2="56" stroke="#E0E2EA" strokeWidth="1" />
        <line x1="78" y1="10" x2="78" y2="94" stroke="#E0E2EA" strokeWidth="1" />
        <ellipse
          cx="78"
          cy="56"
          rx="60"
          ry="34"
          fill="#FFFDF6"
          stroke="#1D2230"
          strokeWidth="1.7"
        />
        {/* Golden focal triangle PF1F2 */}
        <polygon
          points="36,56 120,56 98,24"
          fill="#F5BE3A"
          fillOpacity="0.4"
          stroke="#D99518"
          strokeWidth="1.6"
        />
        <circle cx="36" cy="56" r="3" fill="#D99518" />
        <circle cx="120" cy="56" r="3" fill="#D99518" />
        <circle cx="98" cy="24" r="3.4" fill="#111111" />
        <text x="27" y="70" fontSize="8.5" fill="#7A560B" fontWeight="600">
          F₁
        </text>
        <text x="116" y="70" fontSize="8.5" fill="#7A560B" fontWeight="600">
          F₂
        </text>
        <text x="103" y="21" fontSize="8.5" fill="#111111" fontWeight="600">
          P
        </text>
      </svg>
      <div className="w-full rounded-xl border border-black/[0.06] bg-[#FAFAFA] px-2 py-1.5 text-center font-serif text-[9.5px] text-[#222220]">
        |PF₁| + |PF₂| = 2a · e = c/a
      </div>
    </div>
  );
}

function EmRodThumb() {
  return (
    <div className="flex flex-col gap-2.5">
      <svg viewBox="0 0 162 110" className="h-auto w-full" aria-hidden>
        {/* Left v-t asymptote graph */}
        <line x1="18" y1="16" x2="18" y2="94" stroke="#2D3142" strokeWidth="1.3" />
        <line x1="18" y1="94" x2="96" y2="94" stroke="#2D3142" strokeWidth="1.3" />
        <line x1="18" y1="30" x2="94" y2="30" stroke="#EB5E95" strokeWidth="1.2" strokeDasharray="3 2" />
        <path
          d="M 18 94 C 28 52, 50 32, 94 31"
          fill="none"
          stroke="#4F7CF6"
          strokeWidth="2.1"
        />
        <text x="22" y="25" fontSize="8" fill="#EB5E95" fontWeight="700">
          vₘ
        </text>
        <text x="90" y="106" fontSize="7.5" fill="#6B6B66">
          t
        </text>

        {/* Right rail + moving rod in B field */}
        <rect x="106" y="22" width="46" height="72" rx="6" fill="#F5F7FC" stroke="#CBD3E6" />
        <text x="115" y="42" fontSize="9" fill="#8B96B2">
          × × ×
        </text>
        <text x="115" y="60" fontSize="9" fill="#8B96B2">
          × × ×
        </text>
        <text x="115" y="78" fontSize="9" fill="#8B96B2">
          × × ×
        </text>
        <line x1="112" y1="22" x2="112" y2="94" stroke="#2D3142" strokeWidth="1.6" />
        <line x1="146" y1="22" x2="146" y2="94" stroke="#2D3142" strokeWidth="1.6" />
        <rect x="109" y="54" width="40" height="7" rx="3" fill="#EB5E95" />
      </svg>
      <div className="flex items-center justify-center">
        <span className="flex size-6 items-center justify-center rounded-full bg-[#4F7CF6]/15">
          <span className="size-3 rounded-full bg-[#4F7CF6] shadow-[0_2px_6px_rgba(79,124,246,0.5)]" />
        </span>
      </div>
    </div>
  );
}

function MagneticCircleThumb() {
  return (
    <div className="flex flex-col gap-2">
      <div className="rounded-xl bg-[#10162B] p-2">
        <svg viewBox="0 0 140 78" className="h-auto w-full" aria-hidden>
          <text x="16" y="22" fontSize="9" fill="#3B4B7C">
            ×   ×   ×   ×
          </text>
          <text x="16" y="44" fontSize="9" fill="#3B4B7C">
            ×   ×   ×   ×
          </text>
          <text x="16" y="66" fontSize="9" fill="#3B4B7C">
            ×   ×   ×   ×
          </text>
          {/* Right boundary wall x = d */}
          <line x1="104" y1="6" x2="104" y2="72" stroke="#64D2FF" strokeWidth="1.4" strokeDasharray="3 2" />
          {/* Critical tangent quarter arc R = d */}
          <path
            d="M 24 68 A 40 40 0 0 0 64 28"
            fill="none"
            stroke="#A78BFA"
            strokeWidth="1.4"
            strokeDasharray="3 2"
          />
          <path
            d="M 24 68 A 80 80 0 0 0 104 12"
            fill="none"
            stroke="#26C150"
            strokeWidth="2.3"
          />
          <circle cx="24" cy="68" r="3.5" fill="#FFFFFF" />
          <circle cx="104" cy="12" r="3.5" fill="#26C150" />
        </svg>
      </div>
      <div className="space-y-1 text-[8.5px] font-medium">
        <div className="flex items-center justify-between rounded-lg bg-[#F2F6FF] px-2 py-1 text-[#3158C9]">
          <span>R = mv / qB</span>
          <span>B ⊗</span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-[#EFFAF2] px-2 py-1 text-[#197A34]">
          <span>R = d</span>
          <span>Tangent</span>
        </div>
      </div>
    </div>
  );
}

function AcidDeltaThumb() {
  return (
    <div className="flex flex-col items-center gap-2.5">
      <p className="font-mono text-[9.5px] font-semibold text-[#4F7CF6]">
        δ(HA) vs δ(A⁻)
      </p>
      <svg viewBox="0 0 160 88" className="h-auto w-full" aria-hidden>
        <line x1="16" y1="74" x2="148" y2="74" stroke="#2D3142" strokeWidth="1.1" />
        <line x1="16" y1="10" x2="16" y2="74" stroke="#2D3142" strokeWidth="1.1" />
        <line x1="82" y1="12" x2="82" y2="74" stroke="#CBD5F5" strokeWidth="1.2" strokeDasharray="3 2" />
        {/* δ(HA) decreasing sigmoid */}
        <path d="M 18 16 C 58 16, 66 42, 82 42 C 98 42, 106 70, 144 70" fill="none" stroke="#4F7CF6" strokeWidth="2.1" />
        {/* δ(A-) increasing sigmoid */}
        <path d="M 18 70 C 58 70, 66 42, 82 42 C 98 42, 106 16, 144 16" fill="none" stroke="#EB5E95" strokeWidth="2.1" />
        <circle cx="82" cy="42" r="4" fill="#111111" stroke="#FFFFFF" strokeWidth="1.4" />
        <text x="68" y="85" fontSize="8" fill="#5C5C57" fontWeight="600">
          pH = pKₐ
        </text>
      </svg>
      <span className="flex size-6 items-center justify-center rounded-full bg-[#4F7CF6]/15">
        <span className="size-3 rounded-full bg-[#4F7CF6] shadow-[0_2px_6px_rgba(79,124,246,0.5)]" />
      </span>
    </div>
  );
}

function EquilibriumVtThumb() {
  return (
    <div className="flex flex-col items-center gap-2">
      <svg viewBox="0 0 156 98" className="h-auto w-full" aria-hidden>
        <line x1="16" y1="84" x2="146" y2="84" stroke="#2D3142" strokeWidth="1.2" />
        <line x1="16" y1="12" x2="16" y2="84" stroke="#2D3142" strokeWidth="1.2" />
        <line x1="60" y1="14" x2="60" y2="84" stroke="#CBD1DE" strokeWidth="1.1" strokeDasharray="3 2" />
        {/* Initial equilibrium */}
        <line x1="16" y1="62" x2="60" y2="62" stroke="#111111" strokeWidth="1.8" />
        {/* After heating at t1: v_rev jumps higher than v_fwd */}
        <path d="M 60 22 Q 86 38 118 40 L 144 40" fill="none" stroke="#EB5E95" strokeWidth="2" />
        <path d="M 60 48 Q 86 41 118 40 L 144 40" fill="none" stroke="#26C150" strokeWidth="2" />
        <text x="64" y="20" fontSize="8" fill="#EB5E95" fontWeight="700">
          v_逆
        </text>
        <text x="64" y="56" fontSize="8" fill="#19943B" fontWeight="700">
          v_正
        </text>
        <text x="56" y="94" fontSize="8" fill="#6B6B66">
          t₁
        </text>
      </svg>
      <div className="grid w-full grid-cols-3 gap-1 text-center text-[8px] font-bold">
        <span className="rounded-md bg-[#FFF0F6] py-1 text-[#B83268]">+T</span>
        <span className="rounded-md bg-[#EEF3FF] py-1 text-[#2A4EC2]">+P</span>
        <span className="rounded-md bg-[#EFFAF2] py-1 text-[#177E33]">+c</span>
      </div>
    </div>
  );
}

const CardThumbnail = memo(function CardThumbnail({ id }: { id: LabCardId }) {
  if (isExtraCardId(id)) {
    return <ExtraCardThumbnail id={id} />;
  }
  switch (id) {
    case "nested-roots":
      return <NestedRootsThumb />;
    case "tangent-bound":
      return <TangentBoundThumb />;
    case "conic-eccentricity":
      return <ConicThumb />;
    case "em-induction-rod":
      return <EmRodThumb />;
    case "magnetic-circle":
      return <MagneticCircleThumb />;
    case "acid-delta-ph":
      return <AcidDeltaThumb />;
    case "chem-equilibrium-vt":
      return <EquilibriumVtThumb />;
  }
});

/* --------------------------------------------------------------------------
   7 Real High-School STEM Interactive Micro-Labs (Bilingual ZH / EN)
   -------------------------------------------------------------------------- */
function InteractiveLab({
  cardId,
  lang,
  onSolved,
}: {
  cardId: LabCardId;
  lang: TutoringLang;
  onSolved: () => void;
}) {
  const isEn = lang === "en";

  // 1. Nested roots: f(x) = |x^2 - 2x|, parameter k in [0, 2.0]
  const [kVal, setKVal] = useState(0.75);
  const [rootsChoice, setRootsChoice] = useState<number | null>(null);

  // 2. Parametric tangent bound: e^x vs kx + 1
  const [slopeK, setSlopeK] = useState(1.4);
  const [tangentChoice, setTangentChoice] = useState<string | null>(null);

  // 3. Conic eccentricity e in [0.30, 0.85]
  const [ecc, setEcc] = useState(0.55);
  const [eccChoice, setEccChoice] = useState<string | null>(null);

  // 4. EM rod B field in [0.5, 2.0] T
  const [bField, setBField] = useState(1.0);
  const [rodChoice, setRodChoice] = useState<string | null>(null);

  // 5. Magnetic scaling circle ratio R/d in [0.4, 1.6]
  const [rRatio, setRRatio] = useState(0.7);
  const [magChoice, setMagChoice] = useState<string | null>(null);

  // 6. Weak acid pH in [1.0, 9.0] (pKa = 4.75)
  const [phVal, setPhVal] = useState(3.75);
  const [phChoice, setPhChoice] = useState<string | null>(null);

  // 7. Chemical equilibrium perturbation mode
  const [perturb, setPerturb] = useState<"temp" | "pressure" | "conc" | "cat">("temp");
  const [eqChoice, setEqChoice] = useState<string | null>(null);

  const solvedFiredRef = useRef(false);
  const isSolved =
    (cardId === "nested-roots" && rootsChoice === 5) ||
    (cardId === "tangent-bound" && tangentChoice === "k = 1") ||
    (cardId === "conic-eccentricity" && eccChoice === "√2/2") ||
    (cardId === "em-induction-rod" && rodChoice === "1/4") ||
    (cardId === "magnetic-circle" && magChoice === "R = d") ||
    (cardId === "acid-delta-ph" && phChoice === "pH = pKₐ") ||
    (cardId === "chem-equilibrium-vt" && eqChoice === "both-up-rev");

  useEffect(() => {
    if (isSolved && !solvedFiredRef.current) {
      solvedFiredRef.current = true;
      onSolved();
    }
  }, [isSolved, onSolved]);

  // --- 1. Nested Function Roots ---
  if (cardId === "nested-roots") {
    // f(x) = |x^2 - 2x|, solve f(t) = k for t >= 0
    const outerRoots: number[] = [];
    if (kVal === 0) {
      outerRoots.push(0, 2);
    } else if (kVal < 1) {
      const s = Math.sqrt(1 - kVal);
      outerRoots.push(1 - s, 1 + s, 1 + Math.sqrt(1 + kVal));
    } else if (Math.abs(kVal - 1) < 1e-6) {
      outerRoots.push(1, 1 + Math.sqrt(2));
    } else {
      outerRoots.push(1 + Math.sqrt(1 + kVal));
    }

    const xRootsPerT = (t: number) => {
      const xs: number[] = [];
      if (Math.abs(t) < 1e-6) return [0, 2];
      if (t < 1) {
        const s1 = Math.sqrt(1 - t);
        const s2 = Math.sqrt(1 + t);
        xs.push(1 - s2, 1 - s1, 1 + s1, 1 + s2);
      } else if (Math.abs(t - 1) < 1e-6) {
        xs.push(1 - Math.sqrt(2), 1, 1 + Math.sqrt(2));
      } else {
        const s2 = Math.sqrt(1 + t);
        xs.push(1 - s2, 1 + s2);
      }
      return xs;
    };

    const allXRoots = outerRoots.flatMap((t) =>
      xRootsPerT(t).map((x) => ({ x, y: t })),
    );

    const mapX = (x: number) => 26 + ((x + 1.2) / 4.4) * 248;
    const mapY = (y: number) => 124 - (y / 3.2) * 102;
    let curvePath = "";
    for (let i = 0; i <= 88; i++) {
      const x = -1.1 + (4.2 * i) / 88;
      const y = Math.min(3.1, Math.abs(x * x - 2 * x));
      curvePath += `${i === 0 ? "M" : "L"} ${mapX(x).toFixed(1)} ${mapY(y).toFixed(1)} `;
    }

    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#F7F7F5] p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-mono font-semibold text-[#111111]">
              f(x) = |x² − 2x| · k = {kVal.toFixed(2)}
            </span>
            <span className="rounded-full bg-[#EEF3FF] px-2.5 py-0.5 font-bold text-[#2A4EC2]">
              {isEn
                ? `${allXRoots.length} real roots`
                : `共 ${allXRoots.length} 个实根`}
            </span>
          </div>
          <svg viewBox="0 0 300 140" className="h-36 w-full rounded-xl bg-white">
            <line x1="20" y1={mapY(0)} x2="284" y2={mapY(0)} stroke="#9EA4B3" strokeWidth="1" />
            <line x1={mapX(0)} y1="12" x2={mapX(0)} y2="132" stroke="#9EA4B3" strokeWidth="1" />
            {outerRoots.map((t, idx) => (
              <line
                key={idx}
                x1="20"
                y1={mapY(t)}
                x2="284"
                y2={mapY(t)}
                stroke={idx === 0 ? "#4F7CF6" : "#EB5E95"}
                strokeWidth="1.3"
                strokeDasharray="4 3"
              />
            ))}
            <path d={curvePath} fill="none" stroke="#111111" strokeWidth="2.1" />
            {allXRoots.map((pt, idx) => (
              <circle
                key={idx}
                cx={mapX(pt.x)}
                cy={mapY(pt.y)}
                r="3.8"
                fill="#4F7CF6"
                stroke="#FFFFFF"
                strokeWidth="1.2"
              />
            ))}
          </svg>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#6B6B66]">
            <span>{isEn ? "Adjust parameter k" : "拖动参数 k"}</span>
            <span className="font-mono font-bold text-[#111111]">k = {kVal.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={2}
            step={0.25}
            value={kVal}
            onChange={(e) => setKVal(Number(e.target.value))}
            className="br-slider w-full"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#111111]">
            {isEn
              ? "Question: When k = 1, how many distinct real roots does f(f(x)) = 1 have?"
              : "作答：当 k = 1 时，方程 f(f(x)) = 1 有几个不同实根？"}
          </p>
          <div className="grid grid-cols-4 gap-2">
            {[3, 4, 5, 8].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRootsChoice(n)}
                className={cn(
                  "h-10 rounded-xl border text-sm font-bold transition-all",
                  rootsChoice === n
                    ? n === 5
                      ? "border-[#19943B] bg-[#26C150] text-white"
                      : "border-[#EB5E95] bg-[#FFF0F6] text-[#B83268]"
                    : "border-black/10 bg-white text-[#111111] hover:border-[#4F7CF6]",
                )}
              >
                {n}
              </button>
            ))}
          </div>
          {rootsChoice !== null ? (
            <p
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs",
                rootsChoice === 5
                  ? "bg-[#EFFAF2] text-[#177E33]"
                  : "bg-[#FFF0F6] text-[#B83268]",
              )}
            >
              {rootsChoice === 5
                ? isEn
                  ? "Correct! f(t) = 1 yields t₁ = 1 (3 x-roots) and t₂ = 1 + √2 (2 x-roots), totaling 5."
                  : "答对了！外层 f(t) = 1 得 t₁ = 1（对应 3 个根）和 t₂ = 1 + √2（对应 2 个根），共 5 个实根。"
                : isEn
                  ? "Try dragging k to 1.00 and count the dots across both horizontal slices."
                  : "把滑块拉到 k = 1.00，数一数两条水平虚线与曲线的交点总数。"}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  // --- 2. Parametric Tangent Bound (e^x >= kx + 1) ---
  if (cardId === "tangent-bound") {
    const mapX = (x: number) => 150 + x * 64;
    const mapY = (y: number) => 124 - y * 24;
    let expPath = "";
    for (let i = 0; i <= 70; i++) {
      const x = -2.0 + (3.6 * i) / 70;
      const y = Math.min(4.8, Math.exp(x));
      expPath += `${i === 0 ? "M" : "L"} ${mapX(x).toFixed(1)} ${mapY(y).toFixed(1)} `;
    }
    const gMin = slopeK * (1 - Math.log(slopeK)) - 1;
    const validGlobally = Math.abs(slopeK - 1) < 0.01;

    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#F7F7F5] p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-mono font-semibold text-[#111111]">
              y = eˣ vs y = {slopeK.toFixed(1)}x + 1
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 font-bold",
                validGlobally
                  ? "bg-[#EFFAF2] text-[#177E33]"
                  : "bg-[#FFF0F6] text-[#B83268]",
              )}
            >
              {validGlobally
                ? isEn
                  ? "Tangent · Global ≥ 0"
                  : "恰好相切 · 恒成立"
                : isEn
                  ? `Crosses! min g = ${gMin.toFixed(2)}`
                  : `穿过曲线！min g = ${gMin.toFixed(2)}`}
            </span>
          </div>
          <svg viewBox="0 0 300 140" className="h-36 w-full rounded-xl bg-white">
            <line x1="16" y1={mapY(0)} x2="284" y2={mapY(0)} stroke="#9EA4B3" strokeWidth="1" />
            <line x1={mapX(0)} y1="10" x2={mapX(0)} y2="132" stroke="#9EA4B3" strokeWidth="1" />
            <path d={expPath} fill="none" stroke="#111111" strokeWidth="2.2" />
            <line
              x1={mapX(-2)}
              y1={mapY(slopeK * -2 + 1)}
              x2={mapX(1.8)}
              y2={mapY(slopeK * 1.8 + 1)}
              stroke={validGlobally ? "#26C150" : "#EB5E95"}
              strokeWidth="2"
            />
            <circle cx={mapX(0)} cy={mapY(1)} r="4" fill="#4F7CF6" stroke="#FFFFFF" strokeWidth="1.4" />
          </svg>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#6B6B66]">
            <span>{isEn ? "Rotate line slope k" : "拖动直线斜率 k"}</span>
            <span className="font-mono font-bold text-[#111111]">k = {slopeK.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min={0.3}
            max={2.0}
            step={0.1}
            value={slopeK}
            onChange={(e) => setSlopeK(Number(e.target.value))}
            className="br-slider w-full"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#111111]">
            {isEn
              ? "Question: For eˣ ≥ kx + 1 to hold for all real x, k must satisfy:"
              : "作答：若 eˣ ≥ kx + 1 对一切实数 x 恒成立，则参数 k 满足？"}
          </p>
          <div className="grid grid-cols-4 gap-2">
            {["k ≤ 1", "k = 1", "k ≥ 1", "k = e"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setTangentChoice(opt)}
                className={cn(
                  "h-10 rounded-xl border text-xs font-bold transition-all",
                  tangentChoice === opt
                    ? opt === "k = 1"
                      ? "border-[#19943B] bg-[#26C150] text-white"
                      : "border-[#EB5E95] bg-[#FFF0F6] text-[#B83268]"
                    : "border-black/10 bg-white text-[#111111] hover:border-[#4F7CF6]",
                )}
              >
                {opt}
              </button>
            ))}
          </div>
          {tangentChoice ? (
            <p
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs",
                tangentChoice === "k = 1"
                  ? "bg-[#EFFAF2] text-[#177E33]"
                  : "bg-[#FFF0F6] text-[#B83268]",
              )}
            >
              {tangentChoice === "k = 1"
                ? isEn
                  ? "Spot on! Since both pass through (0, 1), any k ≠ 1 crosses eˣ on one side. Only tangent slope k = f'(0) = 1 works globally."
                  : "完全正确！直线与 eˣ 在 (0, 1) 相交，k 偏大或偏小都会在一侧穿过，唯有切线斜率 k = f'(0) = 1 恒成立。"
                : isEn
                  ? "Watch what happens at x < 0 when k < 1, and at x > 0 when k > 1!"
                  : "拖动滑块看看：k < 1 时在 x < 0 处会穿过，k > 1 时在 x > 0 处会穿过。"}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  // --- 3. Conic Focus Triangle & Eccentricity ---
  if (cardId === "conic-eccentricity") {
    const rx = 104;
    const ry = rx * Math.sqrt(1 - ecc * ecc);
    const cPx = rx * ecc;
    const maxAngleDeg = ((2 * Math.asin(ecc) * 180) / Math.PI).toFixed(1);
    const reaches90 = Number(maxAngleDeg) >= 90;

    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#F7F7F5] p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-mono font-semibold text-[#111111]">
              e = c/a = {ecc.toFixed(2)}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 font-bold",
                reaches90
                  ? "bg-[#EFFAF2] text-[#177E33]"
                  : "bg-[#FFF8E6] text-[#9A6700]",
              )}
            >
              max ∠F₁PF₂ = {maxAngleDeg}°
            </span>
          </div>
          <svg viewBox="0 0 300 146" className="h-36 w-full rounded-xl bg-white">
            <line x1="20" y1="73" x2="280" y2="73" stroke="#E2E5EE" strokeWidth="1" />
            <line x1="150" y1="10" x2="150" y2="136" stroke="#E2E5EE" strokeWidth="1" />
            <ellipse cx="150" cy="73" rx={rx} ry={ry} fill="#FFFDF6" stroke="#111111" strokeWidth="1.8" />
            <polygon
              points={`${150 - cPx},73 ${150 + cPx},73 150,${73 - ry}`}
              fill="#F4B835"
              fillOpacity="0.35"
              stroke="#D99518"
              strokeWidth="1.8"
            />
            <circle cx={150 - cPx} cy="73" r="4" fill="#D99518" />
            <circle cx={150 + cPx} cy="73" r="4" fill="#D99518" />
            <circle cx="150" cy={73 - ry} r="4.2" fill="#4F7CF6" />
            <text x={144 - cPx} y="89" fontSize="10" fill="#7A560B" fontWeight="700">
              F₁
            </text>
            <text x={144 + cPx} y="89" fontSize="10" fill="#7A560B" fontWeight="700">
              F₂
            </text>
            <text x="157" y={71 - ry} fontSize="10" fill="#2A4EC2" fontWeight="700">
              B
            </text>
          </svg>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#6B6B66]">
            <span>{isEn ? "Adjust eccentricity e" : "调节椭圆离心率 e"}</span>
            <span className="font-mono font-bold text-[#111111]">e = {ecc.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.3}
            max={0.85}
            step={0.05}
            value={ecc}
            onChange={(e) => setEcc(Number(e.target.value))}
            className="br-slider w-full"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#111111]">
            {isEn
              ? "Question: Minimum e so there exists P on the ellipse with ∠F₁PF₂ = 90°?"
              : "作答：椭圆上存在点 P 使 ∠F₁PF₂ = 90°，离心率 e 至少为？"}
          </p>
          <div className="grid grid-cols-4 gap-2">
            {["1/2", "√2/2", "√3/2", "1"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setEccChoice(opt)}
                className={cn(
                  "h-10 rounded-xl border text-xs font-bold transition-all",
                  eccChoice === opt
                    ? opt === "√2/2"
                      ? "border-[#19943B] bg-[#26C150] text-white"
                      : "border-[#EB5E95] bg-[#FFF0F6] text-[#B83268]"
                    : "border-black/10 bg-white text-[#111111] hover:border-[#4F7CF6]",
                )}
              >
                {opt}
              </button>
            ))}
          </div>
          {eccChoice ? (
            <p
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs",
                eccChoice === "√2/2"
                  ? "bg-[#EFFAF2] text-[#177E33]"
                  : "bg-[#FFF0F6] text-[#B83268]",
              )}
            >
              {eccChoice === "√2/2"
                ? isEn
                  ? "Correct! At minor-axis vertex B, sin(∠F₁BF₂ / 2) = c/a = e ≥ sin 45° = √2/2."
                  : "正确！短轴顶点 B 处张角最大，sin(∠F₁BF₂ / 2) = c/a = e ≥ sin 45° = √2/2。"
                : isEn
                  ? "Drag e upward until max ∠F₁PF₂ reaches 90° (around 0.71)."
                  : "向右拖动 e 观察 ∠F₁PF₂ 何时首次达到 90°（约 0.71）。"}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  // --- 4. EM Induction Single Rod & Terminal Velocity ---
  if (cardId === "em-induction-rod") {
    // v_m = 16 / B^2 (normalized so B=1 -> 16 m/s, B=2 -> 4 m/s)
    const vm = 16 / (bField * bField);
    const tau = 1.6 / (bField * bField);
    const maxVPlot = 24;
    let vtPath = "";
    for (let i = 0; i <= 60; i++) {
      const t = (5 * i) / 60;
      const v = Math.min(maxVPlot, vm * (1 - Math.exp(-t / tau)));
      const x = 32 + (t / 5) * 242;
      const y = 122 - (v / maxVPlot) * 100;
      vtPath += `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    const vmY = Math.max(18, 122 - (Math.min(maxVPlot, vm) / maxVPlot) * 100);

    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#F7F7F5] p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-mono font-semibold text-[#111111]">
              B = {bField.toFixed(1)} T · vₘ = FR / (B²L²)
            </span>
            <span className="rounded-full bg-[#FFF0F6] px-2.5 py-0.5 font-bold text-[#B83268]">
              vₘ = {vm.toFixed(1)} m/s
            </span>
          </div>
          <svg viewBox="0 0 300 140" className="h-36 w-full rounded-xl bg-white">
            <line x1="32" y1="122" x2="282" y2="122" stroke="#9EA4B3" strokeWidth="1.2" />
            <line x1="32" y1="14" x2="32" y2="122" stroke="#9EA4B3" strokeWidth="1.2" />
            <line x1="32" y1={vmY} x2="278" y2={vmY} stroke="#EB5E95" strokeWidth="1.3" strokeDasharray="4 3" />
            <path d={vtPath} fill="none" stroke="#4F7CF6" strokeWidth="2.3" />
            <text x="38" y={vmY - 5} fontSize="9.5" fill="#EB5E95" fontWeight="700">
              vₘ = {vm.toFixed(1)} m/s
            </text>
            <text x="274" y="135" fontSize="9" fill="#6B6B66">
              t
            </text>
          </svg>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#6B6B66]">
            <span>{isEn ? "Adjust magnetic field B" : "调节磁感应强度 B"}</span>
            <span className="font-mono font-bold text-[#111111]">B = {bField.toFixed(1)} T</span>
          </div>
          <input
            type="range"
            min={0.8}
            max={2.0}
            step={0.2}
            value={bField}
            onChange={(e) => setBField(Number(e.target.value))}
            className="br-slider w-full"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#111111]">
            {isEn
              ? "Question: If B doubles (F, L, R unchanged), terminal velocity vₘ becomes:"
              : "作答：仅将磁感应强度 B 增大为原来 2 倍，收尾速度 vₘ 变为原来的？"}
          </p>
          <div className="grid grid-cols-4 gap-2">
            {(
              [
                { id: "1/2", label: "1/2" },
                { id: "1/4", label: "1/4" },
                { id: "2x", label: isEn ? "2×" : "2 倍" },
                { id: "same", label: isEn ? "Same" : "不变" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRodChoice(opt.id)}
                className={cn(
                  "h-10 rounded-xl border text-xs font-bold transition-all",
                  rodChoice === opt.id
                    ? opt.id === "1/4"
                      ? "border-[#19943B] bg-[#26C150] text-white"
                      : "border-[#EB5E95] bg-[#FFF0F6] text-[#B83268]"
                    : "border-black/10 bg-white text-[#111111] hover:border-[#4F7CF6]",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {rodChoice ? (
            <p
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs",
                rodChoice === "1/4"
                  ? "bg-[#EFFAF2] text-[#177E33]"
                  : "bg-[#FFF0F6] text-[#B83268]",
              )}
            >
              {rodChoice === "1/4"
                ? isEn
                  ? "Correct! At balance F = B²L²vₘ / R, so vₘ ∝ 1/B². Doubling B cuts vₘ to 1/4 (16 → 4 m/s)."
                  : "答对了！平衡时 F = B²L²vₘ / R，vₘ 与 B² 成反比，B 加倍则 vₘ 变为 1/4（16 → 4 m/s）。"
                : isEn
                  ? "Compare vₘ at B = 1.0 T vs B = 2.0 T using the slider above."
                  : "用滑块对比一下 B = 1.0 T 和 B = 2.0 T 时的 vₘ 数值。"}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  // --- 5. Charged Particle Bounded Magnetic Field Critical Circle ---
  if (cardId === "magnetic-circle") {
    const dPx = 110;
    const xLeft = 60;
    const xRight = xLeft + dPx;
    const yEntry = 118;
    const rPx = rRatio * dPx;
    const isCritical = Math.abs(rRatio - 1.0) < 0.02;
    const escapes = rRatio > 1.01;

    // Arc starting at (xLeft, yEntry) moving right (+x), center at (xLeft, yEntry - rPx)
    let arcD = "";
    if (!escapes) {
      // Half circle exiting left wall at (xLeft, yEntry - 2*rPx) or clipped neatly
      const thetaMax = isCritical ? Math.PI / 2 : Math.PI;
      const steps = 36;
      for (let i = 0; i <= steps; i++) {
        const th = (thetaMax * i) / steps;
        const x = xLeft + rPx * Math.sin(th);
        const y = yEntry - rPx * (1 - Math.cos(th));
        arcD += `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)} `;
      }
    } else {
      const thExit = Math.asin(dPx / rPx);
      const steps = 30;
      for (let i = 0; i <= steps; i++) {
        const th = (thExit * i) / steps;
        const x = xLeft + rPx * Math.sin(th);
        const y = yEntry - rPx * (1 - Math.cos(th));
        arcD += `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)} `;
      }
    }

    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#10162B] p-3.5 text-white">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-mono text-[#A5B4FC]">R / d = {rRatio.toFixed(1)}</span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 font-bold",
                isCritical
                  ? "bg-[#26C150] text-white"
                  : escapes
                    ? "bg-[#EB5E95]/25 text-[#FCA5C6]"
                    : "bg-[#4F7CF6]/25 text-[#93C5FD]",
              )}
            >
              {isCritical
                ? isEn
                  ? "Critical Tangency (R = d)"
                  : "临界相切（R = d）"
                : escapes
                  ? isEn
                    ? "Exits Right Wall"
                    : "穿出右边界"
                  : isEn
                    ? "Returns Left Wall"
                    : "从左边界折返"}
            </span>
          </div>
          <svg viewBox="0 0 300 136" className="h-34 w-full rounded-xl bg-[#0B1021]">
            <line x1={xLeft} y1="6" x2={xLeft} y2="130" stroke="#475569" strokeWidth="1.5" />
            <line x1={xRight} y1="6" x2={xRight} y2="130" stroke="#64D2FF" strokeWidth="1.8" strokeDasharray="4 3" />
            {[82, 114, 146].map((x) =>
              [26, 62, 98].map((y) => (
                <text key={`${x}-${y}`} x={x} y={y} fontSize="11" fill="#2A3A63">
                  ×
                </text>
              )),
            )}
            <path
              d={arcD}
              fill="none"
              stroke={isCritical ? "#26C150" : escapes ? "#EB5E95" : "#64D2FF"}
              strokeWidth="2.5"
            />
            <circle cx={xLeft} cy={yEntry} r="4" fill="#FFFFFF" />
            <text x="108" y="130" fontSize="9.5" fill="#94A3B8">
              ← d →
            </text>
          </svg>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#6B6B66]">
            <span>{isEn ? "Scale radius R / d" : "放缩圆半径比 R / d"}</span>
            <span className="font-mono font-bold text-[#111111]">R = {rRatio.toFixed(1)} d</span>
          </div>
          <input
            type="range"
            min={0.4}
            max={1.6}
            step={0.1}
            value={rRatio}
            onChange={(e) => setRRatio(Number(e.target.value))}
            className="br-slider w-full"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#111111]">
            {isEn
              ? "Question: Entering perpendicular to a magnetic strip of width d, critical R to just avoid exiting the right wall?"
              : "作答：粒子垂直射入宽度为 d 的磁场，恰好不从右边界穿出时半径 R =？"}
          </p>
          <div className="grid grid-cols-4 gap-2">
            {["R = d/2", "R = d", "R = √2 d", "R = 2d"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setMagChoice(opt)}
                className={cn(
                  "h-10 rounded-xl border text-xs font-bold transition-all",
                  magChoice === opt
                    ? opt === "R = d"
                      ? "border-[#19943B] bg-[#26C150] text-white"
                      : "border-[#EB5E95] bg-[#FFF0F6] text-[#B83268]"
                    : "border-black/10 bg-white text-[#111111] hover:border-[#4F7CF6]",
                )}
              >
                {opt}
              </button>
            ))}
          </div>
          {magChoice ? (
            <p
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs",
                magChoice === "R = d"
                  ? "bg-[#EFFAF2] text-[#177E33]"
                  : "bg-[#FFF0F6] text-[#B83268]",
              )}
            >
              {magChoice === "R = d"
                ? isEn
                  ? "Correct! Perpendicular entry puts the circle center on the left edge, so tangency to the right wall occurs exactly at R = d."
                  : "正确！垂直射入时圆心在左边界上，轨迹与右边界相切时恰有 R = d。"
                : isEn
                  ? "Slide R/d until the green arc kisses the dashed right boundary."
                  : "拖动滑块看看圆弧刚好与右侧虚线边界相切时 R/d 是多少。"}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  // --- 6. Weak Electrolyte δ-pH Distribution Curve ---
  if (cardId === "acid-delta-ph") {
    const pKa = 4.75;
    const deltaA = 1 / (1 + Math.pow(10, pKa - phVal));
    const deltaHA = 1 - deltaA;
    const mapX = (ph: number) => 24 + ((ph - 1) / 8) * 252;
    const mapY = (d: number) => 118 - d * 96;

    let pathHA = "";
    let pathA = "";
    for (let i = 0; i <= 64; i++) {
      const p = 1 + (8 * i) / 64;
      const dA = 1 / (1 + Math.pow(10, pKa - p));
      const dHA = 1 - dA;
      pathHA += `${i === 0 ? "M" : "L"} ${mapX(p).toFixed(1)} ${mapY(dHA).toFixed(1)} `;
      pathA += `${i === 0 ? "M" : "L"} ${mapX(p).toFixed(1)} ${mapY(dA).toFixed(1)} `;
    }

    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#F7F7F5] p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-mono font-semibold text-[#111111]">
              CH₃COOH (pKₐ = 4.75) · pH = {phVal.toFixed(2)}
            </span>
            <span className="font-mono text-[11px] font-bold text-[#4F7CF6]">
              HA {(deltaHA * 100).toFixed(0)}% / A⁻ {(deltaA * 100).toFixed(0)}%
            </span>
          </div>
          <svg viewBox="0 0 300 134" className="h-34 w-full rounded-xl bg-white">
            <line x1="24" y1="118" x2="282" y2="118" stroke="#9EA4B3" strokeWidth="1" />
            <line x1="24" y1="16" x2="24" y2="118" stroke="#9EA4B3" strokeWidth="1" />
            <line
              x1={mapX(phVal)}
              y1="16"
              x2={mapX(phVal)}
              y2="118"
              stroke="#111111"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <path d={pathHA} fill="none" stroke="#4F7CF6" strokeWidth="2.2" />
            <path d={pathA} fill="none" stroke="#EB5E95" strokeWidth="2.2" />
            <circle cx={mapX(phVal)} cy={mapY(deltaHA)} r="4" fill="#4F7CF6" />
            <circle cx={mapX(phVal)} cy={mapY(deltaA)} r="4" fill="#EB5E95" />
            <text x="32" y="34" fontSize="9.5" fill="#4F7CF6" fontWeight="700">
              δ(HA)
            </text>
            <text x="242" y="34" fontSize="9.5" fill="#EB5E95" fontWeight="700">
              δ(A⁻)
            </text>
          </svg>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#6B6B66]">
            <span>{isEn ? "Scrub solution pH" : "拖动溶液 pH"}</span>
            <span className="font-mono font-bold text-[#111111]">pH = {phVal.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={1}
            max={9}
            step={0.25}
            value={phVal}
            onChange={(e) => setPhVal(Number(e.target.value))}
            className="br-slider w-full"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#111111]">
            {isEn
              ? "Question: At the crossing point where δ(HA) = δ(A⁻) = 0.5, pH equals:"
              : "作答：当 δ(HA) = δ(A⁻) = 0.5（两曲线交点）时，溶液 pH 等于？"}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {["pH = 7", "pH = pKₐ", "pH = ½pKₐ", "14 − pKₐ"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setPhChoice(opt)}
                className={cn(
                  "h-10 rounded-xl border text-xs font-bold transition-all",
                  phChoice === opt
                    ? opt === "pH = pKₐ"
                      ? "border-[#19943B] bg-[#26C150] text-white"
                      : "border-[#EB5E95] bg-[#FFF0F6] text-[#B83268]"
                    : "border-black/10 bg-white text-[#111111] hover:border-[#4F7CF6]",
                )}
              >
                {opt}
              </button>
            ))}
          </div>
          {phChoice ? (
            <p
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs",
                phChoice === "pH = pKₐ"
                  ? "bg-[#EFFAF2] text-[#177E33]"
                  : "bg-[#FFF0F6] text-[#B83268]",
              )}
            >
              {phChoice === "pH = pKₐ"
                ? isEn
                  ? "Exact! From Kₐ = c(H⁺)·c(A⁻)/c(HA), equal concentrations mean c(H⁺) = Kₐ, hence pH = pKₐ."
                  : "完全正确！由 Kₐ = c(H⁺)·c(A⁻)/c(HA)，当 c(HA) = c(A⁻) 时 c(H⁺) = Kₐ，即 pH = pKₐ。"
                : isEn
                  ? "Drag pH to 4.75 (equal to pKₐ) and check the percentages."
                  : "把 pH 拖到 4.75（即 pKₐ），看看两条曲线是不是正好相交在 50%。"}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  // --- 7. Chemical Equilibrium v-t Rate Curves ---
  const PERTURB_CFG = {
    temp: {
      zhLabel: "升高温度",
      enLabel: "+ Temp",
      vFwdStart: 62,
      vRevStart: 24,
      vEnd: 46,
      zhSummary: "正逆速率均突变增大，因 ΔH < 0，v_逆 > v_正，平衡逆向移动",
      enSummary: "Both rates jump up; since ΔH < 0, v_rev > v_fwd → shifts reverse",
    },
    pressure: {
      zhLabel: "增大压强",
      enLabel: "+ Pressure",
      vFwdStart: 24,
      vRevStart: 56,
      vEnd: 42,
      zhSummary: "正逆速率均增大，气体系数 4→2 使 v_正 > v_逆，平衡正向移动",
      enSummary: "Both jump up; 4→2 gas moles gives v_fwd > v_rev → shifts forward",
    },
    conc: {
      zhLabel: "增大 N₂ 浓度",
      enLabel: "+ [N₂]",
      vFwdStart: 28,
      vRevStart: 82,
      vEnd: 58,
      zhSummary: "v_正瞬间跃升、v_逆从原平衡点连续上升，平衡正向移动",
      enSummary: "v_fwd jumps abruptly while v_rev rises continuously → shifts forward",
    },
    cat: {
      zhLabel: "加催化剂",
      enLabel: "+ Catalyst",
      vFwdStart: 36,
      vRevStart: 36,
      vEnd: 36,
      zhSummary: "正逆速率同等倍数增大，v_正 = v_逆，平衡不移动",
      enSummary: "Both rates jump equally (v_fwd = v_rev) → no equilibrium shift",
    },
  }[perturb];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#F7F7F5] p-3.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-xs">
          <span className="font-mono font-semibold text-[#111111]">
            N₂ + 3H₂ ⇌ 2NH₃ (ΔH &lt; 0)
          </span>
          <div className="flex gap-1">
            {(["temp", "pressure", "conc", "cat"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPerturb(mode)}
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10.5px] font-bold transition-colors",
                  perturb === mode
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#5C5C57] hover:text-[#111111]",
                )}
              >
                {mode === "temp"
                  ? isEn
                    ? "+T"
                    : "升温"
                  : mode === "pressure"
                    ? isEn
                      ? "+P"
                      : "加压"
                    : mode === "conc"
                      ? isEn
                        ? "+c"
                        : "增浓"
                      : isEn
                        ? "+Cat"
                        : "催化"}
              </button>
            ))}
          </div>
        </div>
        <svg viewBox="0 0 300 124" className="h-32 w-full rounded-xl bg-white">
          <line x1="24" y1="108" x2="282" y2="108" stroke="#9EA4B3" strokeWidth="1.1" />
          <line x1="24" y1="14" x2="24" y2="108" stroke="#9EA4B3" strokeWidth="1.1" />
          <line x1="108" y1="16" x2="108" y2="108" stroke="#CBD1DE" strokeWidth="1.2" strokeDasharray="3 3" />
          {/* Initial equilibrium line y = 82 */}
          <line x1="24" y1="82" x2="108" y2="82" stroke="#111111" strokeWidth="2" />
          {/* v_rev (coral) */}
          <path
            d={`M 108 ${PERTURB_CFG.vRevStart} Q 158 ${PERTURB_CFG.vEnd} 206 ${PERTURB_CFG.vEnd} L 274 ${PERTURB_CFG.vEnd}`}
            fill="none"
            stroke="#EB5E95"
            strokeWidth="2.2"
          />
          {/* v_fwd (emerald) */}
          <path
            d={`M 108 ${PERTURB_CFG.vFwdStart} Q 158 ${PERTURB_CFG.vEnd} 206 ${PERTURB_CFG.vEnd} L 274 ${PERTURB_CFG.vEnd}`}
            fill="none"
            stroke="#26C150"
            strokeWidth="2.2"
          />
          <text x="114" y={PERTURB_CFG.vRevStart - 5} fontSize="9.5" fill="#EB5E95" fontWeight="700">
            {isEn ? "v_rev" : "v_逆"}
          </text>
          <text x="114" y={PERTURB_CFG.vFwdStart + 11} fontSize="9.5" fill="#177E33" fontWeight="700">
            {isEn ? "v_fwd" : "v_正"}
          </text>
        </svg>
        <p className="mt-2 text-[11px] font-medium text-[#5C5C57]">
          {isEn ? PERTURB_CFG.enSummary : PERTURB_CFG.zhSummary}
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold text-[#111111]">
          {isEn
            ? "Question: Heating this exothermic reaction (ΔH < 0) causes:"
            : "作答：对放热反应 N₂ + 3H₂ ⇌ 2NH₃ 升高温度瞬间，速率与平衡变化是？"}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              {
                id: "both-up-rev",
                zh: "v_正、v_逆均增，逆向移动",
                en: "Both rise, shifts reverse",
              },
              {
                id: "fwd-up-rev-down",
                zh: "v_正增 v_逆减，正向移动",
                en: "v_fwd up, v_rev down",
              },
              {
                id: "both-up-fwd",
                zh: "v_正、v_逆均增，正向移动",
                en: "Both rise, shifts forward",
              },
              {
                id: "no-shift",
                zh: "正逆同等增大，不移动",
                en: "Equal rise, no shift",
              },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setEqChoice(opt.id)}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-all",
                eqChoice === opt.id
                  ? opt.id === "both-up-rev"
                    ? "border-[#19943B] bg-[#26C150] text-white"
                    : "border-[#EB5E95] bg-[#FFF0F6] text-[#B83268]"
                  : "border-black/10 bg-white text-[#111111] hover:border-[#4F7CF6]",
              )}
            >
              {isEn ? opt.en : opt.zh}
            </button>
          ))}
        </div>
        {eqChoice ? (
          <p
            className={cn(
              "rounded-xl px-3.5 py-2 text-xs",
              eqChoice === "both-up-rev"
                ? "bg-[#EFFAF2] text-[#177E33]"
                : "bg-[#FFF0F6] text-[#B83268]",
            )}
          >
            {eqChoice === "both-up-rev"
              ? isEn
                ? "Spot on! Heating always increases both rates, and boosts the endothermic (reverse) direction more."
                : "答对了！升温一定使正逆速率都增大，且对吸热方向（逆反应）增幅更大，故平衡逆移。"
              : isEn
                ? "Select '+T' above: notice BOTH v_fwd and v_rev jump above the old line, with v_rev higher."
                : "点击上方「升温」看图：正逆速率都在原水平线之上，且 v_逆 跳得更高。"}
          </p>
        ) : null}
      </div>
    </div>
  );
}

type LabFilter = "all" | "高中数学" | "高中物理" | "高中化学";

export function HeroCardDeck() {
  const [activeCard, setActiveCard] = useState<HeroCardMeta | null>(null);
  const [filter, setFilter] = useState<LabFilter>("all");
  const [resetSeed, setResetSeed] = useState(0);
  const { lang, overview, setSelectedSubject, trackLab, openBookingModal } =
    useTutoringApi();
  const tc = UI_COPY[lang].cards;
  const tl = UI_COPY[lang].labs;

  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const primaryGroupRef = useRef<HTMLDivElement>(null);

  const offsetRef = useRef(0);
  const speedRef = useRef(0);
  const loopWidthRef = useRef(0);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const modalOpenRef = useRef(false);
  const inViewRef = useRef(true);

  modalOpenRef.current = activeCard !== null;

  // 60fps velocity-damped marquee loop (zero React re-renders, smooth hover inertia)
  useEffect(() => {
    if (filter !== "all") {
      if (trackRef.current) {
        trackRef.current.style.transform = "translate3d(0, 0, 0)";
      }
      return;
    }

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const measure = () => {
      if (primaryGroupRef.current) {
        loopWidthRef.current = primaryGroupRef.current.offsetWidth;
      }
    };
    measure();

    const ro = new ResizeObserver(measure);
    if (primaryGroupRef.current) ro.observe(primaryGroupRef.current);

    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: "120px 0px" },
    );
    if (viewportRef.current) io.observe(viewportRef.current);

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);

      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      if (document.hidden || !inViewRef.current) return;

      const baseSpeed = window.innerWidth < 768 ? 22 : 30;
      const shouldStop =
        hoveredRef.current || focusedRef.current || modalOpenRef.current;
      const targetSpeed = shouldStop ? 0 : baseSpeed;

      // Exponential damping gives silky vinyl-turntable deceleration instead of a hard brake
      const damp = 1 - Math.exp(-6.5 * dt);
      speedRef.current += (targetSpeed - speedRef.current) * damp;
      if (Math.abs(speedRef.current) < 0.08 && shouldStop) {
        speedRef.current = 0;
      }

      const loopWidth = loopWidthRef.current;
      if (loopWidth > 0 && speedRef.current > 0) {
        offsetRef.current += speedRef.current * dt;
        if (offsetRef.current >= loopWidth) {
          offsetRef.current -= loopWidth;
        }
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${-offsetRef.current.toFixed(2)}px, 0, 0)`;
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [filter]);

  function handleSelectFilter(next: LabFilter) {
    setFilter(next);
    if (next !== "all") {
      setSelectedSubject(next);
    }
  }

  function handleOpenCard(card: HeroCardMeta) {
    setResetSeed((s) => s + 1);
    setActiveCard(card);
    setSelectedSubject(card.bookingSubject);
    void trackLab(card.id, "open");
  }

  const activeMetric = activeCard ? overview?.labs[activeCard.id] : undefined;
  const filteredCards =
    filter === "all"
      ? HERO_CARDS
      : HERO_CARDS.filter((c) => c.bookingSubject === filter);

  const filterButtons: Array<{ id: LabFilter; label: string; dot?: string }> = [
    { id: "all", label: tl.filterAll },
    { id: "高中数学", label: tl.filterMath, dot: "#3B6CE7" },
    { id: "高中物理", label: tl.filterPhysics, dot: "#D94A82" },
    { id: "高中化学", label: tl.filterChemistry, dot: "#1F9D45" },
  ];

  function renderCardButton(card: HeroCardMeta, isClone: boolean, applyWave: boolean) {
    const copy = HERO_CARD_I18N[card.id][lang];
    return (
      <button
        key={`${card.id}-${isClone ? "clone" : "main"}`}
        type="button"
        data-card-id={isClone ? undefined : card.id}
        data-marquee-clone={isClone ? "true" : undefined}
        tabIndex={isClone ? -1 : undefined}
        onClick={() => handleOpenCard(card)}
        className={cn(
          "br-lab-card group flex w-[212px] shrink-0 flex-col justify-between p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F9D45] sm:w-[224px]",
          applyWave && card.offsetClass,
        )}
      >
        <div>
          <p className="text-[12px] leading-[1.35] font-semibold text-[#2A2A27] transition-colors group-hover:text-[#141413]">
            {copy.prompt}
          </p>
          <div className="mt-2.5">
            <CardThumbnail id={card.id} />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/[0.05] pt-2.5 text-[10.5px] text-[#7A7A73]">
          <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-medium">
            <span
              className="size-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: card.subjectColor }}
              aria-hidden
            />
            <span className="truncate">{copy.subject}</span>
          </span>
          <span className="shrink-0 whitespace-nowrap font-semibold text-[#1F9D45] opacity-80 transition-opacity group-hover:opacity-100">
            {tc.tryIt}
          </span>
        </div>
      </button>
    );
  }

  return (
    <section
      id="labs"
      aria-label={tl.eyebrow}
      className="relative mx-auto mt-6 w-full max-w-[1440px] scroll-mt-24 sm:mt-7"
    >
      {/* Calm inline filter bar & interaction hint */}
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3 px-5 sm:px-8">
        <div
          role="tablist"
          aria-label={tl.eyebrow}
          className="inline-flex flex-wrap items-center gap-1 rounded-full border border-black/[0.08] bg-white/90 p-1"
        >
          {filterButtons.map((btn) => {
            const active = filter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectFilter(btn.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150",
                  active
                    ? "bg-[#141413] text-white"
                    : "text-[#5F5F5A] hover:text-[#141413]",
                )}
              >
                {btn.dot ? (
                  <span
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: btn.dot }}
                    aria-hidden
                  />
                ) : null}
                <span>{btn.label}</span>
              </button>
            );
          })}
        </div>

        <p className="text-xs font-medium text-[#7A7A73]">{tl.hint}</p>
      </div>

      {/* Seamless 60fps stream (All 12) OR calm centered grid when filtered */}
      {filter === "all" ? (
        <div
          ref={viewportRef}
          className="br-stream-viewport pt-6 pb-10 sm:pt-7 sm:pb-12"
          data-paused={activeCard !== null ? "true" : "false"}
          onPointerEnter={() => {
            hoveredRef.current = true;
          }}
          onPointerLeave={() => {
            hoveredRef.current = false;
          }}
          onFocusCapture={() => {
            focusedRef.current = true;
          }}
          onBlurCapture={() => {
            focusedRef.current = false;
          }}
        >
          <div className="br-stream-fade-left" aria-hidden />
          <div className="br-stream-fade-right" aria-hidden />

          <div ref={trackRef} className="br-stream-track">
            <div
              ref={primaryGroupRef}
              className="flex shrink-0 items-stretch gap-4 pr-4 sm:gap-5 sm:pr-5"
            >
              {HERO_CARDS.map((card) => renderCardButton(card, false, true))}
            </div>
            <div
              aria-hidden="true"
              className="br-marquee-clone flex shrink-0 items-stretch gap-4 pr-4 sm:gap-5 sm:pr-5"
            >
              {HERO_CARDS.map((card) => renderCardButton(card, true, true))}
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-[1120px] px-5 pt-6 pb-10 sm:px-8 sm:pt-7 sm:pb-12">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredCards.map((card) => {
              const copy = HERO_CARD_I18N[card.id][lang];
              return (
                <button
                  key={card.id}
                  type="button"
                  data-card-id={card.id}
                  onClick={() => handleOpenCard(card)}
                  className="br-lab-card group flex w-full flex-col justify-between p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F9D45]"
                >
                  <div>
                    <p className="text-[12px] leading-[1.35] font-semibold text-[#2A2A27] transition-colors group-hover:text-[#141413]">
                      {copy.prompt}
                    </p>
                    <div className="mt-2.5">
                      <CardThumbnail id={card.id} />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/[0.05] pt-2.5 text-[10.5px] text-[#7A7A73]">
                    <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-medium">
                      <span
                        className="size-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: card.subjectColor }}
                        aria-hidden
                      />
                      <span className="truncate">{copy.subject}</span>
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-semibold text-[#1F9D45]">
                      {tc.tryIt}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Interactive Micro-Lab Dialog */}
      <Dialog
        open={activeCard !== null}
        onOpenChange={(open) => {
          if (!open) setActiveCard(null);
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl border border-black/10 bg-white p-6 text-[#141413] shadow-2xl sm:max-w-[500px] sm:p-7">
          {activeCard ? (
            <div>
              <div className="flex items-center justify-between pr-8">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F8F6] px-3 py-1 text-xs font-medium text-[#5F5F5A]">
                  <Sparkles className="size-3.5 text-[#1F9D45]" />
                  {HERO_CARD_I18N[activeCard.id][lang].subject} {tc.labTagSuffix}
                </span>
                <button
                  type="button"
                  onClick={() => setResetSeed((s) => s + 1)}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-[#5F5F5A] transition-colors hover:bg-[#F8F8F6] hover:text-[#141413]"
                >
                  <RotateCcw className="size-3" />
                  {tc.reset}
                </button>
              </div>

              <DialogTitle className="br-serif mt-4 text-xl font-bold text-[#141413]">
                {HERO_CARD_I18N[activeCard.id][lang].prompt}
              </DialogTitle>
              <DialogDescription className="mt-1.5 text-sm text-[#5F5F5A]">
                {HERO_CARD_I18N[activeCard.id][lang].hint}
              </DialogDescription>

              <div key={`${activeCard.id}-${resetSeed}`} className="mt-5">
                {isExtraCardId(activeCard.id) ? (
                  <ExtraInteractiveLab
                    cardId={activeCard.id}
                    lang={lang}
                    onSolved={() => {
                      void trackLab(activeCard.id, "solve");
                    }}
                  />
                ) : (
                  <InteractiveLab
                    cardId={activeCard.id}
                    lang={lang}
                    onSolved={() => {
                      void trackLab(activeCard.id, "solve");
                    }}
                  />
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] pt-4">
                <span className="text-[11px] font-medium text-[#8B8B84] tabular-nums">
                  {activeMetric
                    ? tc.statsFmt(activeMetric.openCount, activeMetric.solveCount)
                    : tc.fallbackTag}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const bookingSubject = activeCard.bookingSubject;
                    setActiveCard(null);
                    openBookingModal({ tab: "book", subject: bookingSubject });
                  }}
                  className="inline-flex items-center rounded-full bg-[#EFFAF2] px-3 py-1 text-xs font-bold text-[#177E33] transition-colors hover:bg-[#DCF4E3]"
                >
                  {tc.bookSubjectFmt(SUBJECT_LABELS[lang][activeCard.bookingSubject])}
                </button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
