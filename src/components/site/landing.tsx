import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarCheck2,
  Check,
  Copy,
  Download,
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

const NOTE_DOTS: Record<NoteItem["subject"], string> = {
  数学: "#3B6CE7",
  物理: "#D94A82",
  化学: "#1F9D45",
};

/* ==========================================================================
   Block 1 & 2: Focused Academic Hero + 60fps 12-Card STEM Micro-Lab Stream
   ========================================================================== */
function Hero() {
  const { handleAnchorClick } = useSectionNav();
  const { lang, openBookingModal } = useTutoringApi();
  const th = UI_COPY[lang].hero;

  return (
    <section
      id="top"
      className="relative overflow-x-clip pt-5 pb-6 sm:pt-8 sm:pb-10 lg:pt-9"
    >
      <div className="mx-auto max-w-[900px] px-5 text-center sm:px-8">
        {/* Crisp 2-line editorial serif headline */}
        <h1 className="hero-fade br-serif mx-auto max-w-4xl text-[2rem] leading-[1.15] font-bold tracking-[-0.025em] text-[#141413] sm:text-[3.1rem] lg:text-[3.55rem]">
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
              {th.line2Suffix}
            </span>
          ) : (
            <span className="mt-1 block pb-1">
              {th.line2Prefix}
              <em className="italic font-bold">{th.math}</em>,{" "}
              <em className="italic font-bold">{th.physics}</em> {th.and}{" "}
              <em className="italic font-bold">{th.chemistry}</em>
            </span>
          )}
        </h1>

        {/* Concise single-sentence subheadline (audience + format + location only) */}
        <p className="hero-fade-delay-1 mx-auto mt-3.5 max-w-[600px] text-balance text-[14.5px] leading-[1.68] text-[#5F5F5A] sm:text-[16.5px]">
          {th.subtitle}
        </p>

        {/* Dual tactile pill CTAs */}
        <div className="hero-fade-delay-2 mt-5 flex flex-wrap items-center justify-center gap-3.5 sm:mt-6">
          <button
            type="button"
            onClick={() => openBookingModal({ tab: "book" })}
            className="br-btn-green inline-flex h-[46px] min-w-[172px] items-center justify-center whitespace-nowrap rounded-full px-8 text-[15px] font-bold"
          >
            {th.ctaPrimary}
          </button>
          <a
            href="#notes"
            onClick={(e) => handleAnchorClick(e, "#notes")}
            className="br-btn-white inline-flex h-[46px] min-w-[172px] items-center justify-center whitespace-nowrap rounded-full px-8 text-[15px] font-bold"
          >
            {th.ctaSecondary}
          </a>
        </div>

        {/* Quiet academic credential hairline */}
        <ul className="hero-fade-delay-3 mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[12px] font-medium text-[#7A7A73]">
          {th.credentials.map((item, idx) => (
            <li key={item} className="inline-flex items-center gap-5">
              {idx > 0 ? (
                <span
                  className="hidden size-1 rounded-full bg-black/20 sm:inline-block"
                  aria-hidden
                />
              ) : null}
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Block 2: 60fps STEM Micro-Lab Stream */}
      <HeroCardDeck />
    </section>
  );
}

/* ==========================================================================
   Block 3: Concise Personal Background & Gaokao Record
   ========================================================================== */
function ProfileSection() {
  const { lang } = useTutoringApi();
  const tp = UI_COPY[lang].profile;

  const totalScore = Number(gaokao.headlineStats[0].value);
  const rankValue = Number(gaokao.headlineStats[1].value);

  return (
    <section
      id="profile"
      className="scroll-mt-24 border-t border-black/[0.06] bg-white py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <h2 className="br-serif text-[2rem] leading-[1.2] font-bold tracking-[-0.02em] text-[#141413] sm:text-[2.6rem]">
              {tp.title}
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.7] text-[#5F5F5A]">
              {tp.subtitle}
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left: Chronological Academic Timeline & Hairline Lesson Specs */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-base font-bold text-[#141413]">
                  {tp.nameDisplay}
                  <span className="ml-2.5 text-xs font-medium text-[#7A7A73]">
                    {tp.schoolFull}
                  </span>
                </p>

                <ol className="relative mt-6 space-y-5 border-l border-black/[0.1] pl-5">
                  {tp.timeline.map((item) => (
                    <li key={item.period} className="relative">
                      <span
                        className={cn(
                          "absolute top-1.5 -left-[24.5px] size-2 rounded-full ring-4 ring-white",
                          item.current ? "bg-[#1F9D45]" : "bg-[#141413]/35",
                        )}
                        aria-hidden
                      />
                      <p className="font-mono text-[11.5px] font-medium tracking-tight text-[#7A7A73] tabular-nums">
                        {item.period}
                      </p>
                      <p className="mt-0.5 text-[14.5px] font-bold text-[#141413]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[13.5px] leading-[1.65] text-[#5F5F5A]">
                        {item.detail}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <dl className="mt-8 grid grid-cols-1 gap-x-8 gap-y-4 border-t border-black/[0.08] pt-6 sm:grid-cols-2">
                {tp.specs.map((spec) => (
                  <div key={spec.label}>
                    <dt className="text-xs font-medium text-[#8B8B84]">
                      {spec.label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#141413]">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Right: Clean Academic Score Sheet */}
            <div className="rounded-[24px] border border-black/[0.08] bg-[#F8F8F6] p-6 sm:p-8 lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.07] pb-4 text-xs">
                <span className="font-medium text-[#5F5F5A]">
                  {tp.gaokaoTag}
                </span>
                <span className="font-semibold text-[#1F9D45]">
                  {tp.admission}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-medium text-[#7A7A73]">
                    {tp.totalScore}
                  </p>
                  <div className="mt-1.5 flex items-baseline gap-1">
                    <NumberTicker
                      value={totalScore}
                      className="br-brand text-4xl font-extrabold tracking-tight text-[#141413] tabular-nums sm:text-[42px]"
                    />
                    <span className="text-sm font-medium text-[#7A7A73]">
                      {tp.totalUnit}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#7A7A73]">
                    {tp.rankLabel}
                  </p>
                  <div className="mt-1.5 flex items-baseline gap-1">
                    {lang === "en" ? (
                      <span className="text-xl font-bold text-[#7A7A73]">
                        {tp.rankUnit}
                      </span>
                    ) : null}
                    <NumberTicker
                      value={rankValue}
                      className="br-brand text-4xl font-extrabold tracking-tight text-[#141413] tabular-nums sm:text-[42px]"
                    />
                    {lang === "zh" ? (
                      <span className="text-sm font-medium text-[#7A7A73]">
                        {tp.rankUnit}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-black/[0.07] pt-5">
                {tp.scoreBars.map((sub) => {
                  const pct = Math.round((sub.value / sub.max) * 100);
                  return (
                    <div
                      key={sub.label}
                      className="grid grid-cols-[64px_1fr_54px] items-center gap-3"
                    >
                      <span className="text-xs font-semibold text-[#3C3C38]">
                        {sub.label}
                      </span>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/[0.07]">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${pct}%`, backgroundColor: sub.color }}
                        />
                      </div>
                      <span className="text-right text-xs font-bold text-[#141413] tabular-nums">
                        {sub.value}
                        <span className="font-normal text-[#8B8B84]">
                          /{sub.max}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ==========================================================================
   Block 4: Curated Sample Notes & Minimalist Trial Booking Studio
   ========================================================================== */
function NotesAndBookingSection() {
  const [activeNoteIndex, setActiveNoteIndex] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { handleAnchorClick } = useSectionNav();
  const { lang, overview, lastReceipt, openBookingModal, trackNote } =
    useTutoringApi();
  const tn = UI_COPY[lang].notes;
  const tc = UI_COPY[lang].contact;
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
    <section
      id="notes"
      className="scroll-mt-24 border-t border-black/[0.06] pt-20 pb-28 sm:pt-24 sm:pb-16 lg:pt-28"
    >
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <h2 className="br-serif text-[2rem] leading-[1.2] font-bold tracking-[-0.02em] text-[#141413] sm:text-[2.6rem]">
              {tn.title}
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.7] text-[#5F5F5A]">
              {tn.subtitle}
            </p>
          </div>
        </Reveal>

        {/* Clean 2x2 Editorial Sample Notes Grid */}
        <Reveal delayMs={60}>
          <div id="subjects" className="mt-10 grid scroll-mt-24 gap-4 md:grid-cols-2">
            {localizedNotes.map((item) => {
              const metric = overview?.notes[item.index as NoteIndex];
              return (
                <article
                  key={item.href}
                  className="group flex flex-col justify-between rounded-[20px] border border-black/[0.08] bg-white p-6 transition-colors duration-200 hover:border-black/[0.16]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#141413]">
                        <span
                          className="size-1.5 rounded-full"
                          style={{ backgroundColor: NOTE_DOTS[item.subject] }}
                          aria-hidden
                        />
                        {getNoteSubjectLabel(item.subject, lang)}
                        <span className="font-normal text-[#8B8B84]">
                          · {item.kind}
                        </span>
                      </span>
                      <span className="text-[#8B8B84] tabular-nums">
                        {item.pages}
                        {metric ? ` · ${tn.views} ${metric.viewCount}` : ""}
                      </span>
                    </div>

                    <h3 className="br-serif mt-3.5 text-xl font-bold text-[#141413]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5F5F5A]">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-5 border-t border-black/[0.06] pt-4 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => handleOpenNote(item)}
                      className="inline-flex items-center gap-1.5 text-[#1F9D45] transition-colors hover:text-[#147130]"
                    >
                      <BookOpen className="size-3.5" />
                      <span>{tn.readOnline}</span>
                    </button>
                    <a
                      href={item.href}
                      download={item.filename}
                      onClick={() => handleDownloadNote(item)}
                      className="inline-flex items-center gap-1.5 text-[#5F5F5A] transition-colors hover:text-[#141413]"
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

        {/* Minimalist Trial Booking & Direct Studio Contact */}
        <div id="contact" className="mt-14 scroll-mt-24 lg:mt-16">
          <Reveal delayMs={100}>
            <div className="grid gap-10 rounded-[28px] border border-black/[0.08] bg-white p-7 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12">
              <div className="lg:col-span-6">
                <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#177E33]">
                  <span className="size-1.5 rounded-full bg-[#1F9D45]" />
                  {tc.pill}
                </p>
                <h3 className="br-serif mt-3 text-[1.75rem] leading-[1.24] font-bold text-[#141413] sm:text-[2.15rem]">
                  {tc.headingLine1}
                  <br />
                  {tc.headingLine2}
                </h3>
                <p className="mt-3 max-w-[44ch] text-sm leading-[1.8] text-[#5F5F5A]">
                  {tc.desc}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openBookingModal({ tab: "book" })}
                    className="br-btn-green inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full px-7 text-sm font-bold"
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
                    className="inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full border border-black/[0.12] bg-white px-5 text-xs font-bold text-[#141413] transition-colors hover:bg-[#F8F8F6]"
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
                    className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#177E33] hover:underline"
                  >
                    <span>
                      {tc.recentBooking}
                      <strong className="font-mono">
                        {lastReceipt.bookingCode}
                      </strong>
                      （{SUBJECT_LABELS[lang][lastReceipt.subject]}）
                    </span>
                    <span>{tc.view}</span>
                  </button>
                ) : null}
              </div>

              {/* Clean Hairline Contact Ledger */}
              <div className="divide-y divide-black/[0.08] border-t border-black/[0.08] lg:col-span-6 lg:border-t-0 lg:border-l lg:pl-10">
                <div className="flex items-center justify-between gap-4 py-4 first:pt-4 lg:first:pt-0">
                  <div>
                    <p className="text-xs font-medium text-[#177E33]">
                      {tc.wechatLabel}
                    </p>
                    <p className="br-brand mt-0.5 text-lg font-bold tracking-tight text-[#141413]">
                      {profile.wechat}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy("wechat", profile.wechat)}
                    className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#1F9D45]/25 bg-[#EFFAF2] px-4 text-xs font-bold text-[#177E33] transition-colors hover:bg-[#E1F5E7]"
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

                <div className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-xs font-medium text-[#7A7A73]">
                      {tc.phoneLabel}
                    </p>
                    <a
                      href={`tel:${profile.phone}`}
                      className="br-brand mt-0.5 inline-block text-base font-bold text-[#141413] transition-colors hover:text-[#1F9D45]"
                    >
                      {profile.phoneDisplay}
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy("phone", profile.phone)}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-black/[0.1] px-3 text-xs font-semibold text-[#5F5F5A] transition-colors hover:bg-[#F8F8F6] hover:text-[#141413]"
                    >
                      {copiedKey === "phone" ? (
                        <Check className="size-3 text-[#1F9D45]" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      <span>{copiedKey === "phone" ? tc.copied : tc.copy}</span>
                    </button>
                    <a
                      href={`tel:${profile.phone}`}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-black/[0.1] px-3 text-xs font-semibold text-[#141413] transition-colors hover:bg-[#F8F8F6]"
                    >
                      <Phone className="size-3" />
                      <span>{tc.call}</span>
                    </a>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 py-4 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#7A7A73]">
                      {tc.emailLabel}
                    </p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="mt-0.5 block truncate text-sm font-semibold text-[#141413] transition-colors hover:text-[#1F9D45]"
                    >
                      {profile.email}
                    </a>
                  </div>
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-black/[0.1] px-3 text-xs font-semibold text-[#141413] transition-colors hover:bg-[#F8F8F6]"
                  >
                    <Mail className="size-3" />
                    <span>{tc.sendEmail}</span>
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Quiet Single-Line Colophon Footer */}
        <footer className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-black/[0.08] pt-6 text-xs text-[#7A7A73] sm:flex-row sm:items-center">
          <p>
            <strong className="font-bold text-[#141413]">{profile.alias}</strong>{" "}
            · {UI_COPY[lang].profile.schoolFull} · {tc.location}
          </p>

          <div className="flex flex-wrap items-center gap-5 font-medium">
            <Link to="/" className="transition-colors hover:text-[#141413]">
              {tc.blogLink}
            </Link>
            <Link to="/posts" className="transition-colors hover:text-[#141413]">
              {tc.postsLink}
            </Link>
            <a
              href="#top"
              onClick={(e) => handleAnchorClick(e, "#top")}
              className="inline-flex items-center gap-1 text-[#141413] transition-colors hover:text-[#1F9D45]"
            >
              <span>{tc.backTop}</span>
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </footer>
      </div>

      {/* Inline Note Reader Drawer */}
      <Sheet
        open={activeNote !== null}
        onOpenChange={(o) => !o && setActiveNoteIndex(null)}
      >
        <SheetContent className="w-full max-w-xl overflow-y-auto border-black/10 bg-white p-6 text-[#141413] sm:p-9">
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
                          ? "bg-[#141413] text-white"
                          : "bg-[#F8F8F6] text-[#5F5F5A] hover:bg-[#ECECE7] hover:text-[#141413]",
                      )}
                    >
                      <span>{n.index}</span>
                      <span>{getNoteSubjectLabel(n.subject, lang)}</span>
                    </button>
                  );
                })}
              </div>

              <div key={`${activeNote.index}-${lang}`} className="note-view-enter pt-6">
                <div className="flex items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#141413]">
                    <span
                      className="size-1.5 rounded-full"
                      style={{ backgroundColor: NOTE_DOTS[activeNote.subject] }}
                    />
                    {getNoteSubjectLabel(activeNote.subject, lang)}
                  </span>
                  <span className="text-[#8B8B84]">
                    · {activeNote.kind} · {activeNote.pages}
                  </span>
                </div>

                <h3 className="br-serif mt-3 text-2xl font-bold text-[#141413]">
                  {activeNote.title}
                </h3>

                <p className="mt-4 rounded-2xl bg-[#F8F8F6] px-4 py-3 text-xs leading-relaxed text-[#5F5F5A]">
                  {activeNote.notice}
                </p>

                <div className="mt-7 space-y-6">
                  {activeNote.sections.map((sec) => (
                    <section key={sec.heading} className="space-y-2.5">
                      <h4 className="text-base font-bold text-[#141413]">
                        {sec.heading}
                      </h4>

                      {sec.paragraphs?.map((p) => (
                        <p key={p} className="text-sm leading-[1.85] text-[#5F5F5A]">
                          {p}
                        </p>
                      ))}

                      {sec.bullets ? (
                        <ul className="space-y-1.5 pl-4 text-sm leading-[1.8] text-[#222220]">
                          {sec.bullets.map((b) => (
                            <li key={b} className="list-disc marker:text-[#1F9D45]">
                              {b}
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {sec.table ? (
                        <div className="overflow-x-auto rounded-2xl border border-black/[0.08] bg-[#FAFAFA]">
                          <table className="w-full border-collapse text-left text-xs">
                            <thead>
                              <tr className="border-b border-black/[0.08] bg-[#F2F2EE] text-[#5F5F5A]">
                                {sec.table.headers.map((h) => (
                                  <th key={h} className="px-3.5 py-2.5 font-semibold">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-black/[0.06] text-[#141413]">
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

/* Mobile fixed bottom action bar */
function MobileContactBar() {
  const { lang, openBookingModal } = useTutoringApi();
  const tc = UI_COPY[lang].contact;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/[0.08] bg-white/95 px-4 pt-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
      <div className="grid grid-cols-2 gap-2.5">
        <a
          href={`tel:${profile.phone}`}
          className="br-btn-white flex h-11 items-center justify-center gap-1.5 rounded-full text-xs font-bold text-[#141413]"
        >
          <Phone className="size-3.5 text-[#1F9D45]" />
          <span>{tc.mobileCall}</span>
        </a>
        <button
          type="button"
          onClick={() => openBookingModal({ tab: "book" })}
          className="br-btn-green flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-bold"
        >
          <CalendarCheck2 className="size-3.5 shrink-0" />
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
      <NotesAndBookingSection />
      <MobileContactBar />
    </>
  );
}
