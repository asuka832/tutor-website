import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarCheck2,
  Check,
  Copy,
  Download,
  GraduationCap,
  Mail,
  Phone,
  Search,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  ChemistryDiagramSvg,
  MathDiagramSvg,
  PhysicsDiagramSvg,
} from "@/components/site/diagrams";
import { HeroCardDeck } from "@/components/site/hero-cards";
import { useSectionNav } from "@/components/site/motion";
import { NumberTicker, Reveal } from "@/components/site/reveal";
import { useTutoringApi } from "@/components/site/tutoring-api";
import { gaokao, profile, type NoteItem } from "@/lib/content";
import {
  getNotesByLang,
  getNoteSubjectLabel,
  SUBJECT_LABELS,
  UI_COPY,
} from "@/lib/tutoring-i18n";
import type { NoteIndex } from "@/lib/tutoring-schema";
import { cn } from "@/lib/utils";

/* Minimal monochrome laurel wreath matching Brilliant's accolade badges */
function LaurelBranch({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 22 40"
      className={cn("h-8 w-4 shrink-0 text-[#9B9B95]", flip && "-scale-x-100")}
      fill="currentColor"
      aria-hidden
    >
      <path d="M17.5 36.2c-4.8-2.4-8.8-6.9-10.7-12.5-2-5.9-1.4-12.5 1.8-18.3l1.4.8c-2.9 5.3-3.5 11.4-1.7 16.9 1.7 5.2 5.4 9.3 9.9 11.6l-.7 1.5z" />
      <ellipse cx="11.2" cy="7.5" rx="3.8" ry="1.8" transform="rotate(-38 11.2 7.5)" />
      <ellipse cx="7.4" cy="13.2" rx="4" ry="1.9" transform="rotate(-22 7.4 13.2)" />
      <ellipse cx="5.6" cy="19.6" rx="4" ry="1.9" transform="rotate(-6 5.6 19.6)" />
      <ellipse cx="6.5" cy="25.8" rx="4" ry="1.9" transform="rotate(14 6.5 25.8)" />
      <ellipse cx="9.8" cy="31.2" rx="4" ry="1.9" transform="rotate(32 9.8 31.2)" />
      <ellipse cx="14.6" cy="34.8" rx="3.6" ry="1.7" transform="rotate(48 14.6 34.8)" />
    </svg>
  );
}

function LaurelBadge({
  icon,
  top,
  bottom,
}: {
  icon: "school" | "score";
  top: string;
  bottom: string;
}) {
  return (
    <div className="inline-flex items-center gap-1.5 text-[#878781]">
      <LaurelBranch />
      <div className="flex items-center gap-2 px-1">
        {icon === "school" ? (
          <GraduationCap className="size-4 shrink-0 text-[#7A7A75]" strokeWidth={1.8} />
        ) : (
          <Award className="size-4 shrink-0 text-[#7A7A75]" strokeWidth={1.8} />
        )}
        <div className="text-left leading-[1.2]">
          <p className="text-[11px] font-semibold tracking-tight text-[#6F6F6A]">{top}</p>
          <p className="text-[10.5px] font-medium text-[#8E8E88]">{bottom}</p>
        </div>
      </div>
      <LaurelBranch flip />
    </div>
  );
}

function Hero() {
  const { handleAnchorClick } = useSectionNav();
  const { lang, openBookingModal } = useTutoringApi();
  const th = UI_COPY[lang].hero;

  return (
    <section id="top" className="relative overflow-x-clip pt-5 pb-8 sm:pt-8 sm:pb-12 lg:pt-9">
      <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
        {/* Centered High-Contrast Editorial Serif Headline (Brilliant Rhythm) */}
        <h1 className="hero-fade br-serif mx-auto max-w-3xl text-[2rem] leading-[1.18] font-bold tracking-[-0.025em] text-[#111111] sm:text-[3.25rem] lg:text-[3.75rem]">
          <span className="block">{th.line1}</span>
          {lang === "zh" ? (
            <span className="mt-1 block pb-1">
              {th.line2Prefix}{" "}
              <em className="not-italic inline-block -skew-x-6 font-bold">
                {th.math}
              </em>
              、
              <em className="not-italic inline-block -skew-x-6 font-bold">
                {th.physics}
              </em>{" "}
              {th.and}{" "}
              <em className="not-italic inline-block -skew-x-6 font-bold">
                {th.chemistry}
              </em>
            </span>
          ) : (
            <span className="mt-1 block pb-1">
              <em className="italic font-bold">{th.math}</em>,{" "}
              <em className="italic font-bold">{th.physics}</em> {th.and}{" "}
              <em className="italic font-bold">{th.chemistry}</em>
            </span>
          )}
        </h1>

        {/* Concise 2-line muted subheadline */}
        <p className="hero-fade-delay-1 mx-auto mt-4 max-w-2xl text-[15px] leading-[1.68] text-[#6B6B66] sm:text-[17px]">
          {th.subLine1}
          <br className="hidden sm:inline" /> {th.subLine2}
        </p>

        {/* Dual symmetrical Brilliant 3D-lipped tactile pill CTAs */}
        <div className="hero-fade-delay-2 mt-6 flex flex-wrap items-center justify-center gap-3.5 sm:mt-7 sm:gap-4">
          <button
            type="button"
            onClick={() => openBookingModal({ tab: "book" })}
            className="br-btn-green inline-flex h-[50px] min-w-[184px] items-center justify-center whitespace-nowrap rounded-full px-8 text-[15px] font-bold"
          >
            {th.ctaPrimary}
          </button>
          <a
            href="#notes"
            onClick={(e) => handleAnchorClick(e, "#notes")}
            className="br-btn-white inline-flex h-[50px] min-w-[184px] items-center justify-center whitespace-nowrap rounded-full px-8 text-[15px] font-bold"
          >
            {th.ctaSecondary}
          </a>
        </div>

        {/* Twin subtle monochrome laurel badges (authentic credentials) */}
        <div className="hero-fade-delay-3 mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 sm:mt-6 sm:gap-x-8">
          <LaurelBadge icon="school" top={th.laurel1Top} bottom={th.laurel1Bottom} />
          <LaurelBadge icon="score" top={th.laurel2Top} bottom={th.laurel2Bottom} />
        </div>
      </div>

      {/* Sweeping 7-Card Tilted 3D Interactive STEM Showcase */}
      <HeroCardDeck />
    </section>
  );
}

function ProfileSection() {
  const { lang } = useTutoringApi();
  const tp = UI_COPY[lang].profile;

  const headlineStats = [
    {
      label: tp.totalScore,
      value: Number(gaokao.headlineStats[0].value),
      unit: tp.totalUnit,
      prefix: false,
    },
    {
      label: tp.rankLabel,
      value: Number(gaokao.headlineStats[1].value),
      unit: tp.rankUnit,
      prefix: lang === "en",
    },
  ];

  return (
    <section id="profile" className="scroll-mt-24 py-16 sm:py-22 lg:py-26">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <h2 className="br-serif text-[2rem] leading-[1.2] font-bold tracking-[-0.02em] text-[#111111] sm:text-[2.5rem]">
              {tp.title}
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-[#6B6B66]">
              {tp.subtitle}
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Left Bento Card: Bio + Structured Lesson Specs */}
          <Reveal className="lg:col-span-5" delayMs={60}>
            <div className="flex h-full flex-col justify-between rounded-[26px] border border-black/[0.07] bg-white p-6 shadow-[0_12px_32px_-20px_rgba(17,17,17,0.12)] sm:p-8">
              <div>
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-[#EFFAF2] text-[#19943B]">
                    <GraduationCap className="size-5" />
                  </span>
                  <div>
                    <p className="text-base font-bold text-[#111111]">
                      {tp.nameDisplay}
                    </p>
                    <p className="text-xs font-medium text-[#6B6B66]">
                      {tp.schoolFull}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3 text-[14.5px] leading-[1.85] text-[#5C5C57]">
                  <p>{tp.bio1}</p>
                  <p>{tp.bio2}</p>
                </div>
              </div>

              <dl className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {tp.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-baseline justify-between gap-4 rounded-2xl bg-[#F7F7F5] px-4 py-3 text-sm"
                  >
                    <dt className="shrink-0 text-xs font-semibold text-[#6B6B66]">
                      {spec.label}
                    </dt>
                    <dd className="text-right font-medium text-[#111111]">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          {/* Right Bento Card: Visual Gaokao Score Dashboard */}
          <Reveal className="lg:col-span-7" delayMs={120}>
            <div className="flex h-full flex-col justify-between rounded-[26px] border border-black/[0.07] bg-white p-6 shadow-[0_12px_32px_-20px_rgba(17,17,17,0.12)] sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center rounded-full bg-[#F7F7F5] px-3 py-1 text-xs font-semibold text-[#5C5C57]">
                  {tp.gaokaoTag}
                </span>
                <span className="text-xs font-semibold text-[#19943B]">
                  {tp.admission}
                </span>
              </div>

              {/* Big Hero Numbers */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                {headlineStats.map((stat, idx) => (
                  <div
                    key={stat.label}
                    className={cn(
                      "rounded-2xl p-5 sm:p-6",
                      idx === 0
                        ? "bg-[#111111] text-white"
                        : "bg-[#F7F7F5] text-[#111111]",
                    )}
                  >
                    <p
                      className={cn(
                        "text-xs font-semibold",
                        idx === 0 ? "text-white/65" : "text-[#6B6B66]",
                      )}
                    >
                      {stat.label}
                    </p>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      {stat.prefix ? (
                        <span className="text-xl font-bold text-[#6B6B66]">
                          {stat.unit}
                        </span>
                      ) : null}
                      <NumberTicker
                        value={stat.value}
                        className="br-brand text-4xl font-extrabold tracking-tight sm:text-5xl"
                      />
                      {!stat.prefix ? (
                        <span
                          className={cn(
                            "text-sm font-semibold",
                            idx === 0 ? "text-white/70" : "text-[#6B6B66]",
                          )}
                        >
                          {stat.unit}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>

              {/* 4 Vibrant Single-Subject Progress Bars */}
              <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
                {tp.scoreBars.map((sub) => {
                  const pct = Math.round((sub.value / sub.max) * 100);
                  return (
                    <div
                      key={sub.label}
                      className="rounded-2xl border border-black/[0.06] bg-[#FAFAFA] p-4"
                    >
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm font-bold text-[#111111]">
                          {sub.label}
                        </span>
                        <span className="br-brand text-lg font-extrabold text-[#111111] tabular-nums">
                          {sub.value}
                          <span className="ml-0.5 text-xs font-medium text-[#8E8E88]">
                            /{sub.max}
                          </span>
                        </span>
                      </div>
                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-black/[0.06]">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${pct}%`, backgroundColor: sub.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const SUBJECT_ACCENTS = {
  math: {
    color: "#4F7CF6",
    soft: "#EEF3FF",
    text: "#2A4EC2",
  },
  physics: {
    color: "#EB5E95",
    soft: "#FFF0F6",
    text: "#B83268",
  },
  chemistry: {
    color: "#26C150",
    soft: "#EFFAF2",
    text: "#177E33",
  },
} as const;

function SubjectsSection() {
  const [selectedId, setSelectedId] = useState<"math" | "physics" | "chemistry">("math");
  const { lang, openBookingModal } = useTutoringApi();
  const ts = UI_COPY[lang].subjects;
  const activeSubject = ts.items.find((s) => s.id === selectedId) ?? ts.items[0];
  const accent = SUBJECT_ACCENTS[activeSubject.id];

  return (
    <section
      id="subjects"
      className="scroll-mt-24 border-y border-black/[0.06] bg-[#F1F1ED]/70 py-16 sm:py-22 lg:py-26"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <h2 className="br-serif text-[2rem] leading-[1.2] font-bold tracking-[-0.02em] text-[#111111] sm:text-[2.5rem]">
                {ts.title}
              </h2>
              <p className="mt-3 text-[15.5px] leading-relaxed text-[#6B6B66]">
                {ts.subtitle}
              </p>
            </div>

            {/* Tactile pill tab switcher */}
            <div
              role="tablist"
              aria-label={ts.title}
              className="inline-flex max-w-full flex-wrap rounded-full border border-black/[0.08] bg-white p-1.5 shadow-xs"
            >
              {ts.items.map((sub) => {
                const isSelected = sub.id === selectedId;
                const subAccent = SUBJECT_ACCENTS[sub.id];
                return (
                  <button
                    key={sub.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedId(sub.id)}
                    className={cn(
                      "inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-bold transition-all duration-150 sm:px-5",
                      isSelected
                        ? "bg-[#111111] text-white shadow-xs"
                        : "text-[#5C5C57] hover:text-[#111111]",
                    )}
                  >
                    <span
                      className="size-2 rounded-full"
                      style={{ backgroundColor: subAccent.color }}
                      aria-hidden
                    />
                    <span>{sub.tabLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Flagship Interactive Subject Studio Card */}
        <Reveal delayMs={80}>
          <div className="mt-8 grid items-center gap-8 rounded-[28px] border border-black/[0.08] bg-white p-6 shadow-[0_18px_40px_-24px_rgba(17,17,17,0.14)] sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
            <div key={`${activeSubject.id}-${lang}`} className="note-view-enter lg:col-span-5">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold"
                  style={{ backgroundColor: accent.soft, color: accent.text }}
                >
                  {activeSubject.grade}
                </span>
                <span className="text-xs font-semibold text-[#8E8E88]">
                  {ts.modeTag}
                </span>
              </div>

              <h3 className="br-serif mt-4 text-2xl font-bold text-[#111111] sm:text-3xl">
                {activeSubject.title}
              </h3>
              <p className="mt-3 text-[15px] leading-[1.8] text-[#5C5C57]">
                {activeSubject.summary}
              </p>

              <ol className="mt-6 space-y-3">
                {activeSubject.steps.map((step, idx) => (
                  <li
                    key={step}
                    className="flex items-center gap-3.5 rounded-2xl border border-black/[0.06] bg-[#FAFAFA] px-4 py-3.5 text-sm font-medium text-[#111111]"
                  >
                    <span
                      className="flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: accent.color }}
                    >
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() =>
                    openBookingModal({
                      tab: "book",
                      subject: activeSubject.bookingSubject,
                    })
                  }
                  className="br-btn-white inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-bold text-[#111111]"
                >
                  <CalendarCheck2 className="size-3.5 text-[#26C150]" />
                  <span>
                    {ts.bookPrefix}
                    {activeSubject.title}
                    {ts.bookSuffix}
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              {selectedId === "math" ? <MathDiagramSvg /> : null}
              {selectedId === "physics" ? <PhysicsDiagramSvg /> : null}
              {selectedId === "chemistry" ? <ChemistryDiagramSvg /> : null}
            </div>
          </div>
        </Reveal>

        {/* Compact 3-subject glance strip */}
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {ts.items.map((sub) => {
            const isSelected = sub.id === selectedId;
            const subAccent = SUBJECT_ACCENTS[sub.id];
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedId(sub.id)}
                className={cn(
                  "flex flex-col items-start rounded-2xl border p-5 text-left transition-all duration-150",
                  isSelected
                    ? "border-black/20 bg-white shadow-sm"
                    : "border-black/[0.06] bg-white/60 hover:bg-white",
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-[#111111]">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: subAccent.color }}
                    />
                    {sub.title}
                  </span>
                  <span className="text-xs font-medium text-[#8E8E88]">
                    {sub.grade}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#6B6B66]">
                  {sub.summary}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const NOTE_BADGES: Record<NoteItem["subject"], { bg: string; text: string }> = {
  数学: { bg: "#EEF3FF", text: "#2A4EC2" },
  物理: { bg: "#FFF0F6", text: "#B83268" },
  化学: { bg: "#EFFAF2", text: "#177E33" },
};

function NotesSection() {
  const [activeNoteIndex, setActiveNoteIndex] = useState<string | null>(null);
  const { lang, overview, trackNote } = useTutoringApi();
  const tn = UI_COPY[lang].notes;
  const localizedNotes = getNotesByLang(lang);

  const activeIdx = activeNoteIndex
    ? localizedNotes.findIndex((n) => n.index === activeNoteIndex)
    : -1;
  const activeNote = activeIdx >= 0 ? localizedNotes[activeIdx] : null;
  const prevNote = activeIdx > 0 ? localizedNotes[activeIdx - 1] : null;
  const nextNote =
    activeIdx >= 0 && activeIdx < localizedNotes.length - 1
      ? localizedNotes[activeIdx + 1]
      : null;

  function handleOpenNote(item: NoteItem) {
    setActiveNoteIndex(item.index);
    void trackNote(item.index as NoteIndex, "view");
  }

  function handleDownloadNote(item: NoteItem) {
    void trackNote(item.index as NoteIndex, "download");
  }

  return (
    <section id="notes" className="scroll-mt-24 py-16 sm:py-22 lg:py-26">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <h2 className="br-serif text-[2rem] leading-[1.2] font-bold tracking-[-0.02em] text-[#111111] sm:text-[2.5rem]">
              {tn.title}
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-[#6B6B66]">
              {tn.subtitle}
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {localizedNotes.map((item) => {
              const badge = NOTE_BADGES[item.subject];
              const metric = overview?.notes[item.index as NoteIndex];
              return (
                <article
                  key={item.href}
                  className="group flex flex-col justify-between rounded-[24px] border border-black/[0.07] bg-white p-6 shadow-[0_10px_28px_-20px_rgba(17,17,17,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:border-black/[0.14] hover:shadow-[0_16px_34px_-20px_rgba(17,17,17,0.18)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold"
                        style={{ backgroundColor: badge.bg, color: badge.text }}
                      >
                        {getNoteSubjectLabel(item.subject, lang)}
                      </span>
                      <span className="text-xs font-medium text-[#8E8E88] tabular-nums">
                        {item.kind} · {item.pages}
                        {metric
                          ? ` · ${tn.views} ${metric.viewCount} · ${tn.downloads} ${metric.downloadCount}`
                          : ""}
                      </span>
                    </div>

                    <h3 className="br-serif mt-4 text-xl font-bold text-[#111111]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#6B6B66]">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-black/[0.06] pt-4">
                    <button
                      type="button"
                      onClick={() => handleOpenNote(item)}
                      className="br-btn-green inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-xs font-bold"
                    >
                      <BookOpen className="size-3.5" />
                      <span>{tn.readOnline}</span>
                    </button>
                    <a
                      href={item.href}
                      download={item.filename}
                      onClick={() => handleDownloadNote(item)}
                      className="br-btn-white inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-bold"
                    >
                      <Download className="size-3.5" />
                      <span>{tn.download}</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </Reveal>
      </div>

      {/* Inline Note Reader Drawer */}
      <Sheet
        open={activeNote !== null}
        onOpenChange={(o) => !o && setActiveNoteIndex(null)}
      >
        <SheetContent className="w-full max-w-xl overflow-y-auto border-black/10 bg-white p-6 text-[#111111] sm:p-9">
          <SheetTitle className="sr-only">
            {activeNote ? activeNote.title : tn.title}
          </SheetTitle>
          <SheetDescription className="sr-only">
            {activeNote ? activeNote.summary : tn.subtitle}
          </SheetDescription>
          {activeNote ? (
            <div className="pb-6">
              <div className="flex flex-wrap items-center gap-1.5 border-b border-black/[0.08] pb-4 pr-8">
                {localizedNotes.map((n) => {
                  const selected = n.index === activeNote.index;
                  return (
                    <button
                      key={n.index}
                      type="button"
                      onClick={() => handleOpenNote(n)}
                      className={cn(
                        "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors",
                        selected
                          ? "bg-[#111111] text-white"
                          : "bg-[#F7F7F5] text-[#5C5C57] hover:bg-[#ECECE7] hover:text-[#111111]",
                      )}
                    >
                      <span>{n.index}</span>
                      <span>{getNoteSubjectLabel(n.subject, lang)}</span>
                    </button>
                  );
                })}
              </div>

              <div key={`${activeNote.index}-${lang}`} className="note-view-enter pt-6">
                <div className="flex items-center gap-2.5">
                  <span
                    className="rounded-full px-3 py-0.5 text-xs font-bold"
                    style={{
                      backgroundColor: NOTE_BADGES[activeNote.subject].bg,
                      color: NOTE_BADGES[activeNote.subject].text,
                    }}
                  >
                    {getNoteSubjectLabel(activeNote.subject, lang)}
                  </span>
                  <span className="text-xs font-medium text-[#8E8E88]">
                    {activeNote.kind} · {activeNote.pages}
                  </span>
                </div>

                <h3 className="br-serif mt-3.5 text-2xl font-bold text-[#111111]">
                  {activeNote.title}
                </h3>

                <p className="mt-4 rounded-2xl bg-[#F7F7F5] px-4 py-3 text-xs leading-relaxed text-[#5C5C57]">
                  {activeNote.notice}
                </p>

                <div className="mt-7 space-y-6">
                  {activeNote.sections.map((sec) => (
                    <section key={sec.heading} className="space-y-2.5">
                      <h4 className="text-base font-bold text-[#111111]">
                        {sec.heading}
                      </h4>

                      {sec.paragraphs?.map((p) => (
                        <p key={p} className="text-sm leading-[1.85] text-[#5C5C57]">
                          {p}
                        </p>
                      ))}

                      {sec.bullets ? (
                        <ul className="space-y-1.5 pl-4 text-sm leading-[1.8] text-[#222220]">
                          {sec.bullets.map((b) => (
                            <li key={b} className="list-disc marker:text-[#26C150]">
                              {b}
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {sec.table ? (
                        <div className="overflow-x-auto rounded-2xl border border-black/[0.08] bg-[#FAFAFA]">
                          <table className="w-full border-collapse text-left text-xs">
                            <thead>
                              <tr className="border-b border-black/[0.08] bg-[#F2F2EE] text-[#5C5C57]">
                                {sec.table.headers.map((h) => (
                                  <th key={h} className="px-3.5 py-2.5 font-semibold">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-black/[0.06] text-[#111111]">
                              {sec.table.rows.map((row) => (
                                <tr key={row[0]}>
                                  {row.map((cell, i) => (
                                    <td key={i} className="px-3.5 py-2.5">
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : null}
                    </section>
                  ))}
                </div>

                <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.08] pt-5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!prevNote}
                      onClick={() => prevNote && handleOpenNote(prevNote)}
                      className="br-btn-white inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold disabled:pointer-events-none disabled:opacity-40"
                    >
                      <ArrowLeft className="size-3.5" />
                      <span>{tn.prev}</span>
                    </button>
                    <button
                      type="button"
                      disabled={!nextNote}
                      onClick={() => nextNote && handleOpenNote(nextNote)}
                      className="br-btn-white inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold disabled:pointer-events-none disabled:opacity-40"
                    >
                      <span>{tn.next}</span>
                      <ArrowRight className="size-3.5" />
                    </button>
                  </div>

                  <a
                    href={activeNote.href}
                    download={activeNote.filename}
                    onClick={() => handleDownloadNote(activeNote)}
                    className="br-btn-green inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-bold"
                  >
                    <Download className="size-3.5" />
                    <span>{tn.download}</span>
                  </a>
                </div>
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </section>
  );
}

function ContactFooter() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { handleAnchorClick } = useSectionNav();
  const { lang, lastReceipt, openBookingModal } = useTutoringApi();
  const tc = UI_COPY[lang].contact;

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      /* ignore clipboard error */
    }
  }

  return (
    <footer
      id="contact"
      className="scroll-mt-24 pt-6 pb-28 sm:pt-10 sm:pb-16"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <Reveal>
          <div className="grid gap-8 rounded-[30px] border border-black/[0.08] bg-white p-7 shadow-[0_20px_48px_-28px_rgba(17,17,17,0.16)] sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFFAF2] px-3 py-1 text-xs font-bold text-[#177E33]">
                <span className="size-1.5 rounded-full bg-[#26C150]" />
                {tc.pill}
              </span>
              <h2 className="br-serif mt-4 text-[1.9rem] leading-[1.25] font-bold text-[#111111] sm:text-[2.35rem]">
                {tc.headingLine1}
                <br />
                {tc.headingLine2}
              </h2>
              <p className="mt-4 text-sm leading-[1.85] text-[#6B6B66]">
                {tc.desc}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openBookingModal({ tab: "book" })}
                  className="br-btn-green inline-flex h-11 items-center gap-2 rounded-full px-6 text-xs font-bold"
                >
                  <CalendarCheck2 className="size-4" />
                  <span>{tc.ctaBook}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openBookingModal({
                      tab: "lookup",
                      lookupCode: lastReceipt?.bookingCode,
                    })
                  }
                  className="br-btn-white inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-xs font-bold text-[#111111]"
                >
                  <Search className="size-3.5" />
                  <span>{tc.ctaLookup}</span>
                </button>
              </div>

              {lastReceipt ? (
                <button
                  type="button"
                  onClick={() =>
                    openBookingModal({
                      tab: "lookup",
                      lookupCode: lastReceipt.bookingCode,
                    })
                  }
                  className="mt-4 flex w-full items-center justify-between rounded-2xl border border-[#26C150]/25 bg-[#F6FDF8] px-4 py-2.5 text-left text-xs transition-colors hover:border-[#26C150]/50"
                >
                  <span className="font-medium text-[#177E33]">
                    {tc.recentBooking}
                    <strong className="font-mono">{lastReceipt.bookingCode}</strong>（
                    {SUBJECT_LABELS[lang][lastReceipt.subject]}）
                  </span>
                  <span className="font-bold text-[#177E33]">{tc.view}</span>
                </button>
              ) : null}
            </div>

            <div className="space-y-3 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#26C150]/25 bg-[#F6FDF8] px-5 py-4">
                <div>
                  <p className="text-xs font-semibold text-[#177E33]">
                    {tc.wechatLabel}
                  </p>
                  <p className="br-brand mt-0.5 text-xl font-bold tracking-tight text-[#111111]">
                    {profile.wechat}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy("wechat", profile.wechat)}
                  className="br-btn-green inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-bold"
                >
                  {copiedKey === "wechat" ? (
                    <>
                      <Check className="size-3.5" />
                      <span>{tc.copiedWechat}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" />
                      <span>{tc.copyWechat}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/[0.07] bg-[#F7F7F5] px-5 py-4">
                <div>
                  <p className="text-xs font-semibold text-[#6B6B66]">
                    {tc.phoneLabel}
                  </p>
                  <a
                    href={`tel:${profile.phone}`}
                    className="br-brand mt-0.5 inline-block text-lg font-bold text-[#111111] transition-colors hover:text-[#19943B]"
                  >
                    {profile.phoneDisplay}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy("phone", profile.phone)}
                    className="br-btn-white inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-bold"
                  >
                    {copiedKey === "phone" ? (
                      <>
                        <Check className="size-3.5" />
                        <span>{tc.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        <span>{tc.copy}</span>
                      </>
                    )}
                  </button>
                  <a
                    href={`tel:${profile.phone}`}
                    className="br-btn-white inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-bold text-[#111111]"
                  >
                    <Phone className="size-3.5" />
                    <span>{tc.call}</span>
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/[0.07] bg-[#F7F7F5] px-5 py-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#6B6B66]">
                    {tc.emailLabel}
                  </p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="mt-0.5 block break-all text-sm font-semibold text-[#111111] transition-colors hover:text-[#19943B] sm:text-base"
                  >
                    {profile.email}
                  </a>
                </div>
                <a
                  href={`mailto:${profile.email}`}
                  className="br-btn-white inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-bold text-[#111111]"
                >
                  <Mail className="size-3.5" />
                  <span>{tc.sendEmail}</span>
                </a>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-black/[0.08] pt-7 text-xs text-[#6B6B66] sm:flex-row sm:items-center">
          <div>
            <p className="br-brand text-base font-extrabold text-[#111111]">
              {profile.alias} {UI_COPY[lang].brandSub}
            </p>
            <p className="mt-1">
              {UI_COPY[lang].profile.schoolFull} · {tc.location}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-medium">
            <Link to="/" className="transition-colors hover:text-[#111111]">
              {tc.blogLink}
            </Link>
            <Link to="/posts" className="transition-colors hover:text-[#111111]">
              {tc.postsLink}
            </Link>
            <a
              href="#top"
              onClick={(e) => handleAnchorClick(e, "#top")}
              className="inline-flex items-center gap-1 text-[#111111] transition-colors hover:text-[#19943B]"
            >
              <span>{tc.backTop}</span>
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function MobileContactBar() {
  const { lang, openBookingModal } = useTutoringApi();
  const tc = UI_COPY[lang].contact;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/[0.08] bg-white/95 px-4 pt-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
      <div className="grid grid-cols-2 gap-2.5">
        <a
          href={`tel:${profile.phone}`}
          className="br-btn-white flex h-11 items-center justify-center gap-1.5 rounded-full text-xs font-bold text-[#111111]"
        >
          <Phone className="size-3.5 text-[#26C150]" />
          <span>{tc.mobileCall}</span>
        </a>
        <button
          type="button"
          onClick={() => openBookingModal({ tab: "book" })}
          className="br-btn-green flex h-11 items-center justify-center gap-1.5 rounded-full text-xs font-bold"
        >
          <CalendarCheck2 className="size-3.5" />
          <span>{tc.mobileBook}</span>
        </button>
      </div>
    </div>
  );
}

export function Landing() {
  return (
    <>
      <Hero />
      <ProfileSection />
      <SubjectsSection />
      <NotesSection />
      <ContactFooter />
      <MobileContactBar />
    </>
  );
}
