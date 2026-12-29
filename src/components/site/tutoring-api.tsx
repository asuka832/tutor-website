import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  CalendarCheck2,
  Check,
  Copy,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  GRADE_LABELS,
  LANG_STORAGE_KEY,
  LESSON_MODE_LABELS,
  ROLE_LABELS,
  SLOT_LABELS,
  STATUS_META,
  SUBJECT_LABELS,
  UI_COPY,
  type TutoringLang,
} from "@/lib/tutoring-i18n";
import {
  GRADE_OPTIONS,
  LESSON_MODE_OPTIONS,
  SLOT_OPTIONS,
  SUBJECT_OPTIONS,
  type BookingReceipt,
  type BookingRole,
  type GradeOption,
  type LabCardId,
  type LabMetric,
  type LessonModeOption,
  type NoteIndex,
  type NoteMetric,
  type SlotOption,
  type SubjectOption,
  type TutoringOverview,
} from "@/lib/tutoring-schema";
import { cn } from "@/lib/utils";

const LAST_CODE_KEY = "tutoring_last_booking_code";

type OpenBookingOpts = {
  tab?: "book" | "lookup";
  role?: BookingRole;
  subject?: SubjectOption;
  lookupCode?: string;
};

type TutoringApiContextValue = {
  lang: TutoringLang;
  setLang: (next: TutoringLang) => void;
  selectedSubject: SubjectOption;
  setSelectedSubject: (next: SubjectOption) => void;
  overview: TutoringOverview | null;
  lastReceipt: BookingReceipt | null;
  openBookingModal: (opts?: OpenBookingOpts) => void;
  trackNote: (noteIndex: NoteIndex, action: "view" | "download") => Promise<void>;
  trackLab: (cardId: LabCardId, action: "open" | "solve") => Promise<void>;
};

const TutoringApiContext = createContext<TutoringApiContextValue>({
  lang: "zh",
  setLang: () => {},
  selectedSubject: "高中数学",
  setSelectedSubject: () => {},
  overview: null,
  lastReceipt: null,
  openBookingModal: () => {},
  trackNote: async () => {},
  trackLab: async () => {},
});

export function useTutoringApi() {
  return useContext(TutoringApiContext);
}

function localizeFieldError(
  field: string,
  serverMsg: string,
  lang: TutoringLang,
): string {
  if (lang === "zh") return serverMsg;
  if (field === "studentName") return "Please enter the student's name (1–30 chars).";
  if (field === "contact") return "Please enter a valid WeChat ID or phone number (3+ chars).";
  if (field === "note") return "Notes must be under 300 characters.";
  return "Please check this field.";
}

function localizeServerError(
  status: number,
  serverMsg: string | undefined,
  lang: TutoringLang,
  mode: "submit" | "lookup",
): string {
  if (lang === "zh") {
    return (
      serverMsg ??
      (mode === "lookup" ? UI_COPY.zh.booking.errLookupFail : UI_COPY.zh.booking.errSubmitFail)
    );
  }
  if (mode === "lookup") {
    if (status === 400) return "Invalid code format. Expected MJ-YYMMDD-XXXX.";
    if (status === 404) return UI_COPY.en.booking.errLookupFail;
    return "Unable to look up booking right now. Please try again.";
  }
  return UI_COPY.en.booking.errSubmitFail;
}

function formatTime(iso: string, lang: TutoringLang): string {
  try {
    return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function TutoringDataProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<TutoringLang>("zh");
  const [overview, setOverview] = useState<TutoringOverview | null>(null);
  const [lastReceipt, setLastReceipt] = useState<BookingReceipt | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"book" | "lookup">("book");

  // Booking form state (canonical Chinese values for DB consistency; localized in UI)
  const [role, setRole] = useState<BookingRole>("student");
  const [studentName, setStudentName] = useState("");
  const [grade, setGrade] = useState<GradeOption>("高一");
  const [selectedSubject, setSelectedSubjectState] = useState<SubjectOption>("高中数学");
  const [subject, setSubject] = useState<SubjectOption>("高中数学");
  const [lessonMode, setLessonMode] = useState<LessonModeOption>("线上 1 对 1");
  const [preferredSlot, setPreferredSlot] = useState<SlotOption>("周六上午");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [createdReceipt, setCreatedReceipt] = useState<BookingReceipt | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Lookup state
  const [lookupInput, setLookupInput] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<BookingReceipt | null>(null);

  const setLang = useCallback((next: TutoringLang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      /* ignore restricted storage */
    }
  }, []);

  // Sync persisted language & fetch initial backend overview after mount
  useEffect(() => {
    let active = true;

    try {
      const savedLang = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang === "en" || savedLang === "zh") {
        setLangState(savedLang);
      }
    } catch {
      /* ignore */
    }

    fetch("/api/tutoring/overview")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: TutoringOverview | null) => {
        if (active && data) setOverview(data);
      })
      .catch(() => {
        /* keep graceful fallback UI */
      });

    try {
      const savedCode = window.localStorage.getItem(LAST_CODE_KEY);
      if (savedCode) {
        setLookupInput(savedCode);
        fetch(`/api/tutoring/bookings?code=${encodeURIComponent(savedCode)}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((data: { booking?: BookingReceipt } | null) => {
            if (active && data?.booking) {
              setLastReceipt(data.booking);
            }
          })
          .catch(() => {
            /* ignore */
          });
      }
    } catch {
      /* ignore restricted storage */
    }

    return () => {
      active = false;
    };
  }, []);

  const setSelectedSubject = useCallback((next: SubjectOption) => {
    setSelectedSubjectState(next);
    setSubject(next);
  }, []);

  const openBookingModal = useCallback(
    (opts?: OpenBookingOpts) => {
      setFormError(null);
      setFieldErrors({});
      setLookupError(null);
      if (opts?.role) setRole(opts.role);
      const nextSubject = opts?.subject ?? selectedSubject;
      setSelectedSubjectState(nextSubject);
      setSubject(nextSubject);
      if (opts?.lookupCode) setLookupInput(opts.lookupCode);
      setActiveTab(opts?.tab ?? "book");
      if (opts?.tab !== "lookup") {
        setCreatedReceipt(null);
      }
      setDialogOpen(true);
    },
    [selectedSubject],
  );

  const trackNote = useCallback(
    async (noteIndex: NoteIndex, action: "view" | "download") => {
      try {
        const res = await fetch(`/api/tutoring/notes/${noteIndex}`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { metric?: NoteMetric };
        if (!data.metric) return;
        setOverview((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            notes: {
              ...prev.notes,
              [noteIndex]: data.metric!,
            },
          };
        });
      } catch {
        /* non-blocking analytics */
      }
    },
    [],
  );

  const trackLab = useCallback(
    async (cardId: LabCardId, action: "open" | "solve") => {
      try {
        const res = await fetch(`/api/tutoring/labs/${cardId}`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { metric?: LabMetric };
        if (!data.metric) return;
        setOverview((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            labs: {
              ...prev.labs,
              [cardId]: data.metric!,
            },
          };
        });
      } catch {
        /* non-blocking analytics */
      }
    },
    [],
  );

  const t = UI_COPY[lang].booking;

  async function handleBookingSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    try {
      const res = await fetch("/api/tutoring/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          role,
          studentName,
          grade,
          subject,
          lessonMode,
          preferredSlot,
          contact,
          note,
        }),
      });

      const data = (await res.json()) as {
        booking?: BookingReceipt;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok || !data.booking) {
        setFormError(localizeServerError(res.status, data.error, lang, "submit"));
        if (data.fieldErrors) {
          const localized: Record<string, string> = {};
          for (const [k, v] of Object.entries(data.fieldErrors)) {
            localized[k] = localizeFieldError(k, v, lang);
          }
          setFieldErrors(localized);
        }
        return;
      }

      setCreatedReceipt(data.booking);
      setLastReceipt(data.booking);
      setLookupInput(data.booking.bookingCode);
      setLookupResult(data.booking);
      setOverview((prev) =>
        prev ? { ...prev, totalBookings: prev.totalBookings + 1 } : prev,
      );

      try {
        window.localStorage.setItem(LAST_CODE_KEY, data.booking.bookingCode);
      } catch {
        /* ignore */
      }

      setStudentName("");
      setContact("");
      setNote("");
    } catch {
      setFormError(t.errNetwork);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLookupSubmit(event: FormEvent) {
    event.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) {
      setLookupError(t.errEmptyCode);
      return;
    }

    setLookupLoading(true);
    setLookupError(null);
    setLookupResult(null);

    try {
      const res = await fetch(
        `/api/tutoring/bookings?code=${encodeURIComponent(cleaned)}`,
      );
      const data = (await res.json()) as {
        booking?: BookingReceipt;
        error?: string;
      };
      if (!res.ok || !data.booking) {
        setLookupError(localizeServerError(res.status, data.error, lang, "lookup"));
        return;
      }
      setLookupResult(data.booking);
      setLastReceipt(data.booking);
    } catch {
      setLookupError(t.errNetwork);
    } finally {
      setLookupLoading(false);
    }
  }

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      /* ignore */
    }
  }

  return (
    <TutoringApiContext.Provider
      value={{
        lang,
        setLang,
        selectedSubject,
        setSelectedSubject,
        overview,
        lastReceipt,
        openBookingModal,
        trackNote,
        trackLab,
      }}
    >
      {children}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-[28px] border border-black/10 bg-white p-6 text-[#111111] shadow-2xl sm:max-w-[540px] sm:p-7">
          <div className="pr-8">
            <div className="inline-flex rounded-full border border-black/[0.08] bg-[#F7F7F5] p-1">
              <button
                type="button"
                onClick={() => setActiveTab("book")}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-bold transition-colors",
                  activeTab === "book"
                    ? "bg-[#111111] text-white"
                    : "text-[#5C5C57] hover:text-[#111111]",
                )}
              >
                {t.tabBook}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("lookup")}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-bold transition-colors",
                  activeTab === "lookup"
                    ? "bg-[#111111] text-white"
                    : "text-[#5C5C57] hover:text-[#111111]",
                )}
              >
                {t.tabLookup}
              </button>
            </div>

            <DialogTitle className="br-serif mt-4 text-2xl font-bold text-[#111111]">
              {activeTab === "book" ? t.titleBook : t.titleLookup}
            </DialogTitle>
            <DialogDescription className="mt-1 text-sm text-[#6B6B66]">
              {activeTab === "book" ? t.descBook : t.descLookup}
            </DialogDescription>
          </div>

          {activeTab === "book" ? (
            createdReceipt ? (
              <div className="mt-4 space-y-5">
                <div className="rounded-2xl border border-[#26C150]/30 bg-[#F4FCF6] p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#177E33]">
                    <CalendarCheck2 className="size-4" />
                    <span>{t.savedTitle}</span>
                  </div>
                  <p className="mt-2 text-xs text-[#5C5C57]">{t.savedDesc}</p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-white px-4 py-3">
                    <div>
                      <p className="text-[11px] font-medium text-[#8E8E88]">
                        {t.codeLabel}
                      </p>
                      <p className="font-mono text-lg font-bold tracking-wider text-[#111111]">
                        {createdReceipt.bookingCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(createdReceipt.bookingCode)}
                      className="br-btn-white inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold text-[#111111]"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="size-3.5 text-[#26C150]" />
                          <span>{t.copiedCode}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" />
                          <span>{t.copyCode}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-white/80 px-3 py-2">
                      <dt className="text-[#8E8E88]">{t.fieldSubjectGrade}</dt>
                      <dd className="mt-0.5 font-semibold text-[#111111]">
                        {GRADE_LABELS[lang][createdReceipt.grade]} ·{" "}
                        {SUBJECT_LABELS[lang][createdReceipt.subject]}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white/80 px-3 py-2">
                      <dt className="text-[#8E8E88]">{t.fieldMode}</dt>
                      <dd className="mt-0.5 font-semibold text-[#111111]">
                        {LESSON_MODE_LABELS[lang][createdReceipt.lessonMode]}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white/80 px-3 py-2">
                      <dt className="text-[#8E8E88]">{t.fieldSlot}</dt>
                      <dd className="mt-0.5 font-semibold text-[#111111]">
                        {SLOT_LABELS[lang][createdReceipt.preferredSlot]}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white/80 px-3 py-2">
                      <dt className="text-[#8E8E88]">{t.fieldContact}</dt>
                      <dd className="mt-0.5 font-semibold text-[#111111]">
                        {createdReceipt.contactMasked}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("lookup");
                      setLookupInput(createdReceipt.bookingCode);
                      setLookupResult(createdReceipt);
                    }}
                    className="br-btn-white inline-flex h-10 items-center rounded-full px-5 text-xs font-bold text-[#111111]"
                  >
                    {t.checkStatus}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDialogOpen(false)}
                    className="br-btn-green inline-flex h-10 items-center rounded-full px-6 text-xs font-bold"
                  >
                    {t.done}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="mt-4 space-y-4">
                {/* Identity toggle */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#111111]">
                    {t.roleLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "student", label: t.roleStudent },
                        { id: "parent", label: t.roleParent },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRole(opt.id)}
                        className={cn(
                          "h-10 rounded-xl border text-xs font-bold transition-all",
                          role === opt.id
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-black/10 bg-[#FAFAFA] text-[#5C5C57] hover:border-black/25 hover:text-[#111111]",
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Student name + Grade */}
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-name"
                      className="block text-xs font-bold text-[#111111]"
                    >
                      {t.nameLabel}
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      className="h-10 w-full rounded-xl border border-black/15 bg-white px-3.5 text-sm text-[#111111] placeholder:text-[#8E8E88] focus:border-[#4F7CF6] focus:outline-none focus:ring-2 focus:ring-[#4F7CF6]/20"
                    />
                    {fieldErrors.studentName ? (
                      <p className="text-xs text-[#C2326B]">
                        {fieldErrors.studentName}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-xs font-bold text-[#111111]">
                      {t.gradeLabel}
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {GRADE_OPTIONS.map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setGrade(g)}
                          className={cn(
                            "h-10 rounded-xl border text-xs font-bold transition-all",
                            grade === g
                              ? "border-[#4F7CF6] bg-[#EEF3FF] text-[#2A4EC2]"
                              : "border-black/10 bg-[#FAFAFA] text-[#5C5C57] hover:border-black/25",
                          )}
                        >
                          {GRADE_LABELS[lang][g]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Subject */}
                <div className="space-y-1.5">
                  <span className="block text-xs font-bold text-[#111111]">
                    {t.subjectLabel}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {SUBJECT_OPTIONS.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setSubject(sub)}
                        className={cn(
                          "h-9 rounded-xl border text-xs font-bold transition-all",
                          subject === sub
                            ? "border-[#26C150] bg-[#EFFAF2] text-[#177E33]"
                            : "border-black/10 bg-[#FAFAFA] text-[#5C5C57] hover:border-black/25",
                        )}
                      >
                        {SUBJECT_LABELS[lang][sub]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mode & Preferred Slot */}
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-mode"
                      className="block text-xs font-bold text-[#111111]"
                    >
                      {t.modeLabel}
                    </label>
                    <select
                      id="booking-mode"
                      value={lessonMode}
                      onChange={(e) =>
                        setLessonMode(e.target.value as LessonModeOption)
                      }
                      className="h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium text-[#111111] focus:border-[#4F7CF6] focus:outline-none focus:ring-2 focus:ring-[#4F7CF6]/20"
                    >
                      {LESSON_MODE_OPTIONS.map((m) => (
                        <option key={m} value={m}>
                          {LESSON_MODE_LABELS[lang][m]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-slot"
                      className="block text-xs font-bold text-[#111111]"
                    >
                      {t.slotLabel}
                    </label>
                    <select
                      id="booking-slot"
                      value={preferredSlot}
                      onChange={(e) =>
                        setPreferredSlot(e.target.value as SlotOption)
                      }
                      className="h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium text-[#111111] focus:border-[#4F7CF6] focus:outline-none focus:ring-2 focus:ring-[#4F7CF6]/20"
                    >
                      {SLOT_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {SLOT_LABELS[lang][s]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Contact */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="booking-contact"
                    className="block text-xs font-bold text-[#111111]"
                  >
                    {t.contactLabel}
                  </label>
                  <input
                    id="booking-contact"
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={t.contactPlaceholder}
                    className="h-10 w-full rounded-xl border border-black/15 bg-white px-3.5 text-sm text-[#111111] placeholder:text-[#8E8E88] focus:border-[#4F7CF6] focus:outline-none focus:ring-2 focus:ring-[#4F7CF6]/20"
                  />
                  {fieldErrors.contact ? (
                    <p className="text-xs text-[#C2326B]">{fieldErrors.contact}</p>
                  ) : null}
                </div>

                {/* Optional Note */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="booking-note"
                    className="block text-xs font-bold text-[#111111]"
                  >
                    {t.noteLabel}
                  </label>
                  <textarea
                    id="booking-note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t.notePlaceholder}
                    className="w-full rounded-xl border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#8E8E88] focus:border-[#4F7CF6] focus:outline-none focus:ring-2 focus:ring-[#4F7CF6]/20"
                  />
                </div>

                {formError ? (
                  <p
                    role="alert"
                    className="rounded-xl bg-[#FFF0F6] px-3.5 py-2.5 text-xs font-medium text-[#B83268]"
                  >
                    {formError}
                  </p>
                ) : null}

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="inline-flex items-center gap-1 text-xs text-[#6B6B66]">
                    <Sparkles className="size-3.5 text-[#26C150]" />
                    {t.footerHint}
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="br-btn-green inline-flex h-11 items-center gap-2 rounded-full px-7 text-sm font-bold disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        <span>{t.submitting}</span>
                      </>
                    ) : (
                      <span>{t.submit}</span>
                    )}
                  </button>
                </div>
              </form>
            )
          ) : (
            <div className="mt-4 space-y-4">
              <form onSubmit={handleLookupSubmit} className="flex gap-2">
                <input
                  type="text"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder={t.lookupPlaceholder}
                  aria-label={t.codeLabel}
                  className="h-11 flex-1 rounded-full border border-black/15 bg-white px-4 font-mono text-sm text-[#111111] placeholder:font-sans placeholder:text-[#8E8E88] focus:border-[#4F7CF6] focus:outline-none focus:ring-2 focus:ring-[#4F7CF6]/20"
                />
                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="br-btn-green inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-5 text-xs font-bold disabled:opacity-60"
                >
                  {lookupLoading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Search className="size-4" />
                  )}
                  <span>{t.lookupBtn}</span>
                </button>
              </form>

              {lookupError ? (
                <p
                  role="alert"
                  className="rounded-xl bg-[#FFF0F6] px-4 py-3 text-xs font-medium text-[#B83268]"
                >
                  {lookupError}
                </p>
              ) : null}

              {lookupResult ? (
                <div className="rounded-2xl border border-black/[0.08] bg-[#F7F7F5] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-base font-bold text-[#111111]">
                      {lookupResult.bookingCode}
                    </span>
                    <span
                      className="rounded-full px-3 py-1 text-xs font-bold"
                      style={{
                        backgroundColor: STATUS_META[lang][lookupResult.status].bg,
                        color: STATUS_META[lang][lookupResult.status].text,
                      }}
                    >
                      {STATUS_META[lang][lookupResult.status].label}
                    </span>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-white px-3 py-2">
                      <dt className="text-[#8E8E88]">{t.fieldStudentRole}</dt>
                      <dd className="mt-0.5 font-semibold text-[#111111]">
                        {lookupResult.studentNameMasked} ·{" "}
                        {ROLE_LABELS[lang][lookupResult.role]}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white px-3 py-2">
                      <dt className="text-[#8E8E88]">{t.fieldSubjectGrade}</dt>
                      <dd className="mt-0.5 font-semibold text-[#111111]">
                        {GRADE_LABELS[lang][lookupResult.grade]} ·{" "}
                        {SUBJECT_LABELS[lang][lookupResult.subject]}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white px-3 py-2">
                      <dt className="text-[#8E8E88]">{t.fieldMode}</dt>
                      <dd className="mt-0.5 font-semibold text-[#111111]">
                        {LESSON_MODE_LABELS[lang][lookupResult.lessonMode]}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white px-3 py-2">
                      <dt className="text-[#8E8E88]">{t.fieldSlot}</dt>
                      <dd className="mt-0.5 font-semibold text-[#111111]">
                        {SLOT_LABELS[lang][lookupResult.preferredSlot]}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white px-3 py-2">
                      <dt className="text-[#8E8E88]">{t.fieldContact}</dt>
                      <dd className="mt-0.5 font-semibold text-[#111111]">
                        {lookupResult.contactMasked}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white px-3 py-2">
                      <dt className="text-[#8E8E88]">{t.fieldCreatedAt}</dt>
                      <dd className="mt-0.5 font-semibold text-[#111111]">
                        {formatTime(lookupResult.createdAt, lang)}
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-black/10 bg-[#FAFAFA] px-4 py-6 text-center text-xs text-[#6B6B66]">
                  {t.lookupEmpty}
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </TutoringApiContext.Provider>
  );
}
