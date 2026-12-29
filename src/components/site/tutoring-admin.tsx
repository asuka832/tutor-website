import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  Bell,
  BellRing,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Save,
  Search,
  Send,
  XCircle,
} from "lucide-react";
import type {
  AdminBookingCounts,
  AdminBookingRecord,
  BookingStatus,
  NotifyChannel,
  NotifyEnvHints,
  NotifyLogItem,
  NotifySettings,
} from "@/lib/tutoring-schema";
import { cn } from "@/lib/utils";

const STATUS_BADGE: Record<
  BookingStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  pending: { label: "待确认", bg: "#FFF8E6", text: "#9A6700", dot: "#F4B835" },
  confirmed: { label: "已确认", bg: "#EEF3FF", text: "#2A4EC2", dot: "#4F7CF6" },
  completed: { label: "已完成", bg: "#EFFAF2", text: "#177E33", dot: "#26C150" },
  cancelled: { label: "已取消", bg: "#FFF0F6", text: "#B83268", dot: "#EB5E95" },
};

const CHANNEL_LABELS: Record<NotifyChannel, string> = {
  ntfy: "ntfy.sh 推送",
  webhook: "通用 Webhook",
  resend: "Resend 邮件",
  telegram: "Telegram Bot",
};

const EMPTY_COUNTS: AdminBookingCounts = {
  total: 0,
  pending: 0,
  confirmed: 0,
  completed: 0,
  cancelled: 0,
};

const EMPTY_SETTINGS: NotifySettings = {
  ntfyEnabled: false,
  ntfyServer: "https://ntfy.sh",
  ntfyTopic: "",
  webhookEnabled: false,
  webhookUrl: "",
  resendEnabled: false,
  resendApiKey: "",
  resendTo: "",
  resendFrom: "onboarding@resend.dev",
  telegramEnabled: false,
  telegramBotToken: "",
  telegramChatId: "",
};

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function TutoringAdminConsole() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [tab, setTab] = useState<"bookings" | "notifications">("bookings");

  // Bookings state
  const [statusFilter, setStatusFilter] = useState<"all" | BookingStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [counts, setCounts] = useState<AdminBookingCounts>(EMPTY_COUNTS);
  const [bookings, setBookings] = useState<AdminBookingRecord[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [savingCode, setSavingCode] = useState<string | null>(null);
  const [savedNoteCode, setSavedNoteCode] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Live polling new-booking alert
  const knownTotalRef = useRef<number | null>(null);
  const [newArrivalCount, setNewArrivalCount] = useState(0);

  // Notification settings & logs state
  const [settings, setSettings] = useState<NotifySettings>(EMPTY_SETTINGS);
  const [envHints, setEnvHints] = useState<NotifyEnvHints>({
    ntfy: false,
    webhook: false,
    resend: false,
    telegram: false,
  });
  const [logs, setLogs] = useState<NotifyLogItem[]>([]);
  const [loadingNotify, setLoadingNotify] = useState(false);
  const [savingNotify, setSavingNotify] = useState(false);
  const [testingNotify, setTestingNotify] = useState(false);
  const [notifyFeedback, setNotifyFeedback] = useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);

  const fetchBookings = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!opts?.silent) setLoadingBookings(true);
      setBookingsError(null);
      try {
        const params = new URLSearchParams();
        if (statusFilter !== "all") params.set("status", statusFilter);
        if (searchQuery.trim()) params.set("q", searchQuery.trim());
        const res = await fetch(`/api/tutoring/admin/bookings?${params.toString()}`);
        if (res.status === 401) {
          setAuthenticated(false);
          return;
        }
        if (!res.ok) {
          setBookingsError("加载预约失败，请稍后重试");
          return;
        }
        const data = (await res.json()) as {
          counts: AdminBookingCounts;
          bookings: AdminBookingRecord[];
        };
        setCounts(data.counts);
        setBookings(data.bookings);
        setNoteDrafts((prev) => {
          const next = { ...prev };
          for (const b of data.bookings) {
            if (!(b.bookingCode in next)) {
              next[b.bookingCode] = b.teacherNotes;
            }
          }
          return next;
        });

        if (knownTotalRef.current === null) {
          knownTotalRef.current = data.counts.total;
        } else if (data.counts.total > knownTotalRef.current) {
          const delta = data.counts.total - knownTotalRef.current;
          knownTotalRef.current = data.counts.total;
          setNewArrivalCount((n) => n + delta);
        } else {
          knownTotalRef.current = data.counts.total;
        }
      } catch {
        if (!opts?.silent) setBookingsError("网络异常，无法加载预约列表");
      } finally {
        if (!opts?.silent) setLoadingBookings(false);
      }
    },
    [statusFilter, searchQuery],
  );

  const fetchNotifications = useCallback(async () => {
    setLoadingNotify(true);
    try {
      const res = await fetch("/api/tutoring/admin/notifications");
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as {
        settings: NotifySettings;
        envHints: NotifyEnvHints;
        logs: NotifyLogItem[];
      };
      setSettings(data.settings);
      setEnvHints(data.envHints);
      setLogs(data.logs);
    } finally {
      setLoadingNotify(false);
    }
  }, []);

  // Check session on mount
  useEffect(() => {
    fetch("/api/tutoring/admin/session")
      .then((res) => (res.ok ? res.json() : { authenticated: false }))
      .then((data: { authenticated?: boolean }) => {
        setAuthenticated(Boolean(data.authenticated));
      })
      .catch(() => setAuthenticated(false))
      .finally(() => setAuthChecked(true));
  }, []);

  // Load bookings & notifications once authenticated
  useEffect(() => {
    if (!authenticated) return;
    void fetchBookings();
  }, [authenticated, fetchBookings]);

  useEffect(() => {
    if (!authenticated) return;
    void fetchNotifications();
  }, [authenticated, fetchNotifications]);

  // Poll every 20s for new bookings while admin page is open
  useEffect(() => {
    if (!authenticated) return;
    const id = window.setInterval(() => {
      void fetchBookings({ silent: true });
    }, 20000);
    return () => window.clearInterval(id);
  }, [authenticated, fetchBookings]);

  // Reflect unread arrivals in browser tab title
  useEffect(() => {
    if (newArrivalCount > 0) {
      document.title = `(${newArrivalCount} 新单) Major · 老师接单后台`;
    } else {
      document.title = "Major · 老师接单后台";
    }
  }, [newArrivalCount]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/tutoring/admin/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setLoginError(data.error ?? "登录失败，请检查口令");
        return;
      }
      setPassword("");
      knownTotalRef.current = null;
      setNewArrivalCount(0);
      setAuthenticated(true);
    } catch {
      setLoginError("网络异常，请稍后重试");
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/tutoring/admin/session", { method: "DELETE" });
    } finally {
      setAuthenticated(false);
      setBookings([]);
      setNewArrivalCount(0);
      knownTotalRef.current = null;
    }
  }

  async function handleCopyContact(code: string, contact: string) {
    try {
      await navigator.clipboard.writeText(contact);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      /* ignore */
    }
  }

  async function handleUpdateBooking(
    bookingCode: string,
    patch: { status?: BookingStatus; teacherNotes?: string },
  ) {
    setSavingCode(bookingCode);
    try {
      const res = await fetch(
        `/api/tutoring/admin/bookings/${encodeURIComponent(bookingCode)}`,
        {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(patch),
        },
      );
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as { booking: AdminBookingRecord };
      setBookings((prev) =>
        prev.map((item) =>
          item.bookingCode === bookingCode ? data.booking : item,
        ),
      );
      setNoteDrafts((prev) => ({
        ...prev,
        [bookingCode]: data.booking.teacherNotes,
      }));
      if (patch.teacherNotes !== undefined) {
        setSavedNoteCode(bookingCode);
        window.setTimeout(() => setSavedNoteCode(null), 1800);
      }
      if (patch.status !== undefined) {
        void fetchBookings({ silent: true });
      }
    } finally {
      setSavingCode(null);
    }
  }

  async function handleSaveNotifications(e: FormEvent) {
    e.preventDefault();
    setSavingNotify(true);
    setNotifyFeedback(null);
    try {
      const res = await fetch("/api/tutoring/admin/notifications", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as {
        settings?: NotifySettings;
        error?: string;
      };
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok || !data.settings) {
        setNotifyFeedback({
          kind: "error",
          text: data.error ?? "保存设置失败",
        });
        return;
      }
      setSettings(data.settings);
      setNotifyFeedback({ kind: "ok", text: "新单提醒设置已保存到数据库" });
    } catch {
      setNotifyFeedback({ kind: "error", text: "网络异常，保存失败" });
    } finally {
      setSavingNotify(false);
    }
  }

  async function handleTestNotify() {
    setTestingNotify(true);
    setNotifyFeedback(null);
    try {
      // Save current edits first so test reflects what is on screen
      const saveRes = await fetch("/api/tutoring/admin/notifications", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (saveRes.status === 401) {
        setAuthenticated(false);
        return;
      }

      const res = await fetch("/api/tutoring/admin/notifications", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = (await res.json()) as {
        results?: Array<{ channel: NotifyChannel; status: "ok" | "error"; detail: string }>;
        logs?: NotifyLogItem[];
        error?: string;
      };
      if (data.logs) setLogs(data.logs);
      if (!res.ok) {
        setNotifyFeedback({
          kind: "error",
          text: data.error ?? "测试提醒发送失败",
        });
        return;
      }
      const results = data.results ?? [];
      const okCount = results.filter((r) => r.status === "ok").length;
      const errCount = results.length - okCount;
      setNotifyFeedback({
        kind: errCount === 0 ? "ok" : "error",
        text:
          errCount === 0
            ? `测试提醒已成功发出（${okCount}/${results.length} 个通道成功），请检查手机或邮箱！`
            : `测试完成：${okCount} 个成功，${errCount} 个失败，详见下方推送日志。`,
      });
    } catch {
      setNotifyFeedback({ kind: "error", text: "发送测试提醒时网络异常" });
    } finally {
      setTestingNotify(false);
    }
  }

  if (!authChecked) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-5">
        <div className="flex items-center gap-2.5 rounded-full border border-black/[0.08] bg-white px-5 py-3 text-sm font-semibold text-[#5C5C57] shadow-xs">
          <Loader2 className="size-4 animate-spin text-[#26C150]" />
          <span>正在检查登录状态...</span>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-5 py-12">
        <div className="w-full max-w-[420px] rounded-[28px] border border-black/[0.08] bg-white p-7 shadow-[0_24px_48px_-28px_rgba(17,17,17,0.18)] sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-[#EFFAF2] text-[#177E33]">
              <Lock className="size-5" />
            </span>
            <div>
              <p className="br-brand text-lg font-extrabold tracking-tight text-[#111111]">
                Major · 老师接单后台
              </p>
              <p className="text-xs text-[#6B6B66]">
                试听预约管理与新单推送配置
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold text-[#111111]"
              >
                管理员口令
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入后台口令"
                  autoComplete="current-password"
                  className="h-11 w-full rounded-xl border border-black/15 bg-white pr-11 pl-3.5 text-sm text-[#111111] placeholder:text-[#8E8E88] focus:border-[#4F7CF6] focus:outline-none focus:ring-2 focus:ring-[#4F7CF6]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "隐藏口令" : "显示口令"}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-[#6B6B66] hover:text-[#111111]"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            {loginError ? (
              <p
                role="alert"
                className="rounded-xl bg-[#FFF0F6] px-3.5 py-2.5 text-xs font-medium text-[#B83268]"
              >
                {loginError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loginLoading || !password}
              className="br-btn-green flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-bold disabled:opacity-55"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>验证中...</span>
                </>
              ) : (
                <span>登录接单后台</span>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-black/[0.06] pt-4 text-center">
            <Link
              to="/tutoring"
              className="text-xs font-medium text-[#6B6B66] transition-colors hover:text-[#111111]"
            >
              ← 返回家教公开页
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-16">
      {/* Top Floating Pill Header */}
      <header className="sticky top-0 z-30 px-4 pt-4 pb-2 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 rounded-[26px] border border-black/[0.08] bg-white/95 px-4 py-2.5 shadow-[0_2px_14px_rgba(17,17,17,0.04)] backdrop-blur-md sm:rounded-full sm:px-6">
          <div className="flex items-center gap-3">
            <span className="br-brand text-[17px] font-extrabold tracking-tight text-[#111111]">
              Major · 接单后台
            </span>
            <span className="hidden items-center gap-1.5 rounded-full bg-[#EFFAF2] px-2.5 py-0.5 text-[11px] font-semibold text-[#177E33] sm:inline-flex">
              <span className="size-1.5 rounded-full bg-[#26C150]" />
              每 20s 轮询新单
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-black/[0.08] bg-[#F4F4F0] p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setTab("bookings")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors",
                  tab === "bookings"
                    ? "bg-[#111111] text-white"
                    : "text-[#5C5C57] hover:text-[#111111]",
                )}
              >
                <ClipboardList className="size-3.5" />
                <span>预约接单</span>
                {counts.pending > 0 ? (
                  <span className="rounded-full bg-[#26C150] px-1.5 text-[10px] text-white">
                    {counts.pending}
                  </span>
                ) : null}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("notifications");
                  void fetchNotifications();
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors",
                  tab === "notifications"
                    ? "bg-[#111111] text-white"
                    : "text-[#5C5C57] hover:text-[#111111]",
                )}
              >
                <Bell className="size-3.5" />
                <span>新单提醒设置</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setNewArrivalCount(0);
                void fetchBookings();
                if (tab === "notifications") void fetchNotifications();
              }}
              aria-label="刷新数据"
              className="inline-flex h-8 items-center gap-1 rounded-full border border-black/[0.1] bg-white px-3 text-xs font-semibold text-[#5C5C57] transition-colors hover:bg-[#F7F7F5] hover:text-[#111111]"
            >
              <RefreshCw
                className={cn(
                  "size-3.5",
                  (loadingBookings || loadingNotify) && "animate-spin",
                )}
              />
              <span className="hidden sm:inline">刷新</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-black/[0.1] bg-white px-3 text-xs font-semibold text-[#5C5C57] transition-colors hover:border-[#EB5E95]/40 hover:text-[#B83268]"
            >
              <LogOut className="size-3.5" />
              <span>退出</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-4 max-w-[1160px] px-4 sm:px-6 lg:px-8">
        {/* Live New-Order Arrival Banner */}
        {newArrivalCount > 0 ? (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#26C150]/40 bg-[#EFFAF2] px-5 py-3.5 text-sm">
            <div className="flex items-center gap-2.5 font-bold text-[#177E33]">
              <BellRing className="size-4 shrink-0" />
              <span>刚刚有 {newArrivalCount} 条新的试听预约到达！</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setNewArrivalCount(0);
                setTab("bookings");
                setStatusFilter("pending");
              }}
              className="br-btn-green inline-flex h-8 items-center rounded-full px-4 text-xs font-bold"
            >
              查看待确认新单
            </button>
          </div>
        ) : null}

        {tab === "bookings" ? (
          <div className="space-y-6">
            {/* 5 Status Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {(
                [
                  { key: "all", label: "全部预约", value: counts.total, accent: "#111111" },
                  { key: "pending", label: "待确认", value: counts.pending, accent: "#D99518" },
                  { key: "confirmed", label: "已确认", value: counts.confirmed, accent: "#4F7CF6" },
                  { key: "completed", label: "已完成", value: counts.completed, accent: "#26C150" },
                  { key: "cancelled", label: "已取消", value: counts.cancelled, accent: "#EB5E95" },
                ] as const
              ).map((card) => {
                const active = statusFilter === card.key;
                return (
                  <button
                    key={card.key}
                    type="button"
                    onClick={() => setStatusFilter(card.key)}
                    className={cn(
                      "rounded-2xl border p-4 text-left transition-all",
                      active
                        ? "border-[#111111] bg-white shadow-sm ring-1 ring-[#111111]/10"
                        : "border-black/[0.07] bg-white/80 hover:border-black/20 hover:bg-white",
                    )}
                  >
                    <p className="text-xs font-semibold text-[#6B6B66]">
                      {card.label}
                    </p>
                    <p
                      className="br-brand mt-2 text-3xl font-extrabold tabular-nums"
                      style={{ color: card.accent }}
                    >
                      {card.value}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col gap-3 rounded-2xl border border-black/[0.07] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#8E8E88]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索预约码、学生姓名、联系方式、学科或诉求..."
                  aria-label="搜索预约"
                  className="h-10 w-full rounded-full border border-black/12 bg-[#FAFAFA] pr-4 pl-10 text-sm text-[#111111] placeholder:text-[#8E8E88] focus:border-[#4F7CF6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CF6]/15"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { key: "all", label: "全部" },
                    { key: "pending", label: "待确认" },
                    { key: "confirmed", label: "已确认" },
                    { key: "completed", label: "已完成" },
                    { key: "cancelled", label: "已取消" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setStatusFilter(item.key)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-bold transition-colors",
                      statusFilter === item.key
                        ? "bg-[#111111] text-white"
                        : "bg-[#F4F4F0] text-[#5C5C57] hover:text-[#111111]",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {bookingsError ? (
              <div className="rounded-2xl bg-[#FFF0F6] px-5 py-4 text-sm font-medium text-[#B83268]">
                {bookingsError}
              </div>
            ) : null}

            {/* Bookings List */}
            {loadingBookings && bookings.length === 0 ? (
              <div className="rounded-3xl border border-black/[0.07] bg-white p-10 text-center text-sm text-[#6B6B66]">
                正在加载预约记录...
              </div>
            ) : bookings.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-black/15 bg-white p-12 text-center">
                <p className="br-serif text-lg font-bold text-[#111111]">
                  当前筛选条件下暂无预约记录
                </p>
                <p className="mt-1.5 text-xs text-[#6B6B66]">
                  学生在 /tutoring 提交试听预约后会自动出现在这里，并实时触发你的新单提醒。
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((item) => {
                  const badge = STATUS_BADGE[item.status];
                  const draft = noteDrafts[item.bookingCode] ?? item.teacherNotes;
                  const noteDirty = draft !== item.teacherNotes;
                  const isBusy = savingCode === item.bookingCode;

                  return (
                    <article
                      key={item.bookingCode}
                      data-booking-code={item.bookingCode}
                      className="rounded-[24px] border border-black/[0.08] bg-white p-5 shadow-[0_10px_28px_-22px_rgba(17,17,17,0.16)] sm:p-6"
                    >
                      {/* Top row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-sm font-extrabold tracking-wide text-[#111111]">
                            {item.bookingCode}
                          </span>
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold"
                            style={{ backgroundColor: badge.bg, color: badge.text }}
                          >
                            <span
                              className="size-1.5 rounded-full"
                              style={{ backgroundColor: badge.dot }}
                            />
                            {badge.label}
                          </span>
                          <span className="rounded-full bg-[#F4F4F0] px-2.5 py-0.5 text-xs font-semibold text-[#5C5C57]">
                            {item.role === "parent" ? "家长代约" : "学生本人"}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-[#8E8E88] tabular-nums">
                          {formatDateTime(item.createdAt)}
                        </span>
                      </div>

                      {/* Details grid */}
                      <div className="mt-4 grid gap-4 lg:grid-cols-12">
                        <div className="space-y-3 lg:col-span-7">
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="text-base font-bold text-[#111111]">
                              {item.studentName}
                            </span>
                            <span className="rounded-lg bg-[#EEF3FF] px-2.5 py-0.5 text-xs font-bold text-[#2A4EC2]">
                              {item.grade}
                            </span>
                            <span className="rounded-lg bg-[#EFFAF2] px-2.5 py-0.5 text-xs font-bold text-[#177E33]">
                              {item.subject}
                            </span>
                            <span className="rounded-lg bg-[#F4F4F0] px-2.5 py-0.5 text-xs font-semibold text-[#5C5C57]">
                              {item.lessonMode}
                            </span>
                            <span className="rounded-lg bg-[#FFF8E6] px-2.5 py-0.5 text-xs font-semibold text-[#9A6700]">
                              {item.preferredSlot}
                            </span>
                          </div>

                          {/* Contact with 1-click copy */}
                          <div className="flex flex-wrap items-center gap-2.5 rounded-2xl bg-[#F7F7F5] px-4 py-2.5">
                            <span className="text-xs font-semibold text-[#6B6B66]">
                              联系方式：
                            </span>
                            <span className="font-mono text-sm font-bold text-[#111111]">
                              {item.contact}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyContact(item.bookingCode, item.contact)
                              }
                              className="ml-auto inline-flex h-7 items-center gap-1 rounded-full border border-black/12 bg-white px-3 text-xs font-bold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
                            >
                              {copiedCode === item.bookingCode ? (
                                <>
                                  <Check className="size-3 text-[#26C150]" />
                                  <span>已复制</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="size-3" />
                                  <span>一键复制</span>
                                </>
                              )}
                            </button>
                          </div>

                          <div className="rounded-2xl border border-black/[0.06] bg-[#FAFAFA] px-4 py-2.5 text-xs leading-relaxed text-[#5C5C57]">
                            <span className="font-bold text-[#111111]">学生诉求：</span>
                            {item.note ? item.note : "（未填写补充说明）"}
                          </div>

                          {/* Quick status transitions */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="text-xs font-semibold text-[#8E8E88]">
                              快速变更状态：
                            </span>
                            {item.status !== "confirmed" ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleUpdateBooking(item.bookingCode, {
                                    status: "confirmed",
                                  })
                                }
                                className="inline-flex h-8 items-center gap-1 rounded-full bg-[#EEF3FF] px-3.5 text-xs font-bold text-[#2A4EC2] transition-colors hover:bg-[#4F7CF6] hover:text-white disabled:opacity-50"
                              >
                                <Check className="size-3.5" />
                                <span>已确认</span>
                              </button>
                            ) : null}
                            {item.status !== "completed" ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleUpdateBooking(item.bookingCode, {
                                    status: "completed",
                                  })
                                }
                                className="inline-flex h-8 items-center gap-1 rounded-full bg-[#EFFAF2] px-3.5 text-xs font-bold text-[#177E33] transition-colors hover:bg-[#26C150] hover:text-white disabled:opacity-50"
                              >
                                <CheckCircle2 className="size-3.5" />
                                <span>已完成</span>
                              </button>
                            ) : null}
                            {item.status !== "cancelled" ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleUpdateBooking(item.bookingCode, {
                                    status: "cancelled",
                                  })
                                }
                                className="inline-flex h-8 items-center gap-1 rounded-full bg-[#FFF0F6] px-3.5 text-xs font-bold text-[#B83268] transition-colors hover:bg-[#EB5E95] hover:text-white disabled:opacity-50"
                              >
                                <XCircle className="size-3.5" />
                                <span>取消</span>
                              </button>
                            ) : null}
                            {item.status !== "pending" ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleUpdateBooking(item.bookingCode, {
                                    status: "pending",
                                  })
                                }
                                className="inline-flex h-8 items-center gap-1 rounded-full bg-[#F4F4F0] px-3.5 text-xs font-bold text-[#5C5C57] transition-colors hover:bg-[#111111] hover:text-white disabled:opacity-50"
                              >
                                <span>恢复待确认</span>
                              </button>
                            ) : null}
                          </div>
                        </div>

                        {/* Teacher Notes Column */}
                        <div className="flex flex-col justify-between rounded-2xl border border-black/[0.06] bg-[#F7F7F5] p-4 lg:col-span-5">
                          <div>
                            <label
                              htmlFor={`note-${item.bookingCode}`}
                              className="block text-xs font-bold text-[#111111]"
                            >
                              老师内部备注（仅后台可见）
                            </label>
                            <textarea
                              id={`note-${item.bookingCode}`}
                              rows={3}
                              value={draft}
                              onChange={(e) =>
                                setNoteDrafts((prev) => ({
                                  ...prev,
                                  [item.bookingCode]: e.target.value,
                                }))
                              }
                              placeholder="记录沟通进展、试听时间安排、基础诊断、报价与续课计划..."
                              className="mt-2 w-full rounded-xl border border-black/12 bg-white px-3 py-2 text-xs leading-relaxed text-[#111111] placeholder:text-[#8E8E88] focus:border-[#4F7CF6] focus:outline-none focus:ring-2 focus:ring-[#4F7CF6]/15"
                            />
                          </div>
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <span className="text-[11px] text-[#6B6B66]">
                              {savedNoteCode === item.bookingCode
                                ? "✓ 备注已保存"
                                : noteDirty
                                  ? "有未保存修改"
                                  : "已同步"}
                            </span>
                            <button
                              type="button"
                              disabled={isBusy || !noteDirty}
                              onClick={() =>
                                handleUpdateBooking(item.bookingCode, {
                                  teacherNotes: draft,
                                })
                              }
                              className="br-btn-green inline-flex h-8 items-center gap-1.5 rounded-full px-4 text-xs font-bold disabled:opacity-45"
                            >
                              <Save className="size-3.5" />
                              <span>保存备注</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* View 2: Instant Notification Settings & Delivery Logs */
          <div className="space-y-6">
            <form onSubmit={handleSaveNotifications} className="space-y-4">
              <div className="rounded-[24px] border border-black/[0.08] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="br-serif text-xl font-bold text-[#111111]">
                      新单即时提醒通道
                    </h2>
                    <p className="mt-1 text-xs text-[#6B6B66]">
                      学生或家长提交试听预约后，后台异步推送到所有已开启通道（推送失败不影响预约入库）。
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={testingNotify || savingNotify}
                      onClick={handleTestNotify}
                      className="br-btn-white inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-bold text-[#111111] disabled:opacity-55"
                    >
                      {testingNotify ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Send className="size-3.5 text-[#4F7CF6]" />
                      )}
                      <span>一键发送测试提醒</span>
                    </button>
                    <button
                      type="submit"
                      disabled={savingNotify}
                      className="br-btn-green inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-xs font-bold disabled:opacity-55"
                    >
                      {savingNotify ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Save className="size-3.5" />
                      )}
                      <span>保存提醒设置</span>
                    </button>
                  </div>
                </div>

                {notifyFeedback ? (
                  <p
                    role="status"
                    className={cn(
                      "mt-4 rounded-xl px-4 py-2.5 text-xs font-semibold",
                      notifyFeedback.kind === "ok"
                        ? "bg-[#EFFAF2] text-[#177E33]"
                        : "bg-[#FFF0F6] text-[#B83268]",
                    )}
                  >
                    {notifyFeedback.text}
                  </p>
                ) : null}

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {/* 1. ntfy.sh */}
                  <div className="rounded-2xl border border-[#26C150]/30 bg-[#F7FDF9] p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#111111]">
                          1. ntfy.sh 手机推送（最零门槛推荐）
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#5C5C57]">
                          手机装免费 ntfy App 订阅同一个私密 Topic，秒级弹窗提醒。
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#177E33]">
                        <input
                          type="checkbox"
                          checked={settings.ntfyEnabled}
                          onChange={(e) =>
                            setSettings((s) => ({ ...s, ntfyEnabled: e.target.checked }))
                          }
                          className="size-4 accent-[#26C150]"
                        />
                        启用
                      </label>
                    </div>
                    {envHints.ntfy ? (
                      <p className="mt-2 text-[11px] font-medium text-[#177E33]">
                        已检测到环境变量 NTFY_TOPIC 兜底
                      </p>
                    ) : null}
                    <div className="mt-3.5 space-y-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-[#111111]">
                          私密 Topic 名称（建议随机复杂字符串）
                        </label>
                        <input
                          type="text"
                          value={settings.ntfyTopic}
                          onChange={(e) =>
                            setSettings((s) => ({ ...s, ntfyTopic: e.target.value }))
                          }
                          placeholder="例如：major-tutor-9x4k2p8q"
                          className="mt-1 h-9 w-full rounded-xl border border-black/15 bg-white px-3 text-xs text-[#111111]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#111111]">
                          ntfy 服务地址
                        </label>
                        <input
                          type="text"
                          value={settings.ntfyServer}
                          onChange={(e) =>
                            setSettings((s) => ({ ...s, ntfyServer: e.target.value }))
                          }
                          placeholder="https://ntfy.sh"
                          className="mt-1 h-9 w-full rounded-xl border border-black/15 bg-white px-3 text-xs text-[#111111]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 2. Universal Webhook */}
                  <div className="rounded-2xl border border-black/[0.08] bg-[#FAFAFA] p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#111111]">
                          2. 通用 Webhook（飞书/企微/钉钉/Bark/Server酱）
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#5C5C57]">
                          自动识别常见国内推送与机器人地址格式，其余发送标准 JSON。
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                        <input
                          type="checkbox"
                          checked={settings.webhookEnabled}
                          onChange={(e) =>
                            setSettings((s) => ({
                              ...s,
                              webhookEnabled: e.target.checked,
                            }))
                          }
                          className="size-4 accent-[#26C150]"
                        />
                        启用
                      </label>
                    </div>
                    {envHints.webhook ? (
                      <p className="mt-2 text-[11px] font-medium text-[#2A4EC2]">
                        已检测到环境变量 TUTORING_WEBHOOK_URL 兜底
                      </p>
                    ) : null}
                    <div className="mt-3.5">
                      <label className="block text-[11px] font-bold text-[#111111]">
                        Webhook URL
                      </label>
                      <input
                        type="url"
                        value={settings.webhookUrl}
                        onChange={(e) =>
                          setSettings((s) => ({ ...s, webhookUrl: e.target.value }))
                        }
                        placeholder="https://open.feishu.cn/open-apis/bot/v2/hook/..."
                        className="mt-1 h-9 w-full rounded-xl border border-black/15 bg-white px-3 text-xs text-[#111111]"
                      />
                    </div>
                  </div>

                  {/* 3. Resend Email */}
                  <div className="rounded-2xl border border-black/[0.08] bg-[#FAFAFA] p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#111111]">
                          3. Resend 邮件提醒
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#5C5C57]">
                          填入 Resend API Key 与收件邮箱（如 Gmail），新单直达收件箱。
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                        <input
                          type="checkbox"
                          checked={settings.resendEnabled}
                          onChange={(e) =>
                            setSettings((s) => ({ ...s, resendEnabled: e.target.checked }))
                          }
                          className="size-4 accent-[#26C150]"
                        />
                        启用
                      </label>
                    </div>
                    {envHints.resend ? (
                      <p className="mt-2 text-[11px] font-medium text-[#2A4EC2]">
                        已检测到环境变量 RESEND_API_KEY / RESEND_TO 兜底
                      </p>
                    ) : null}
                    <div className="mt-3.5 space-y-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-[#111111]">
                          Resend API Key
                        </label>
                        <input
                          type="password"
                          value={settings.resendApiKey}
                          onChange={(e) =>
                            setSettings((s) => ({ ...s, resendApiKey: e.target.value }))
                          }
                          placeholder="re_xxxxxxxx..."
                          className="mt-1 h-9 w-full rounded-xl border border-black/15 bg-white px-3 text-xs text-[#111111]"
                        />
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <div>
                          <label className="block text-[11px] font-bold text-[#111111]">
                            收件邮箱
                          </label>
                          <input
                            type="email"
                            value={settings.resendTo}
                            onChange={(e) =>
                              setSettings((s) => ({ ...s, resendTo: e.target.value }))
                            }
                            placeholder="3516878176mjmjmj@gmail.com"
                            className="mt-1 h-9 w-full rounded-xl border border-black/15 bg-white px-3 text-xs text-[#111111]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#111111]">
                            发件人地址
                          </label>
                          <input
                            type="text"
                            value={settings.resendFrom}
                            onChange={(e) =>
                              setSettings((s) => ({ ...s, resendFrom: e.target.value }))
                            }
                            placeholder="onboarding@resend.dev"
                            className="mt-1 h-9 w-full rounded-xl border border-black/15 bg-white px-3 text-xs text-[#111111]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4. Telegram Bot */}
                  <div className="rounded-2xl border border-black/[0.08] bg-[#FAFAFA] p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#111111]">
                          4. Telegram Bot 提醒
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#5C5C57]">
                          通过 @BotFather 机器人实时推送新预约到私聊或群组。
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                        <input
                          type="checkbox"
                          checked={settings.telegramEnabled}
                          onChange={(e) =>
                            setSettings((s) => ({
                              ...s,
                              telegramEnabled: e.target.checked,
                            }))
                          }
                          className="size-4 accent-[#26C150]"
                        />
                        启用
                      </label>
                    </div>
                    {envHints.telegram ? (
                      <p className="mt-2 text-[11px] font-medium text-[#2A4EC2]">
                        已检测到环境变量 TELEGRAM_BOT_TOKEN / CHAT_ID 兜底
                      </p>
                    ) : null}
                    <div className="mt-3.5 space-y-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-[#111111]">
                          Bot Token
                        </label>
                        <input
                          type="password"
                          value={settings.telegramBotToken}
                          onChange={(e) =>
                            setSettings((s) => ({
                              ...s,
                              telegramBotToken: e.target.value,
                            }))
                          }
                          placeholder="123456:ABC-DEF..."
                          className="mt-1 h-9 w-full rounded-xl border border-black/15 bg-white px-3 text-xs text-[#111111]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#111111]">
                          Chat ID
                        </label>
                        <input
                          type="text"
                          value={settings.telegramChatId}
                          onChange={(e) =>
                            setSettings((s) => ({
                              ...s,
                              telegramChatId: e.target.value,
                            }))
                          }
                          placeholder="例如：123456789"
                          className="mt-1 h-9 w-full rounded-xl border border-black/15 bg-white px-3 text-xs text-[#111111]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </form>

            {/* Recent Notification Delivery Logs */}
            <div className="rounded-[24px] border border-black/[0.08] bg-white p-6">
              <div className="flex items-center justify-between">
                <h3 className="br-serif text-lg font-bold text-[#111111]">
                  最近推送状态日志
                </h3>
                <span className="text-xs text-[#8E8E88]">
                  最近 {logs.length} 条记录
                </span>
              </div>

              {logs.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-dashed border-black/10 bg-[#FAFAFA] px-4 py-6 text-center text-xs text-[#6B6B66]">
                  暂无推送记录。开启任意通道并点击上方「一键发送测试提醒」即可验证链路。
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto rounded-2xl border border-black/[0.06]">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-black/[0.06] bg-[#F7F7F5] text-[#6B6B66]">
                        <th className="px-3.5 py-2.5 font-semibold">时间</th>
                        <th className="px-3.5 py-2.5 font-semibold">单号</th>
                        <th className="px-3.5 py-2.5 font-semibold">通道</th>
                        <th className="px-3.5 py-2.5 font-semibold">状态</th>
                        <th className="px-3.5 py-2.5 font-semibold">详情</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.05] text-[#111111]">
                      {logs.map((log) => (
                        <tr key={log.id}>
                          <td className="whitespace-nowrap px-3.5 py-2.5 text-[#6B6B66] tabular-nums">
                            {formatDateTime(log.createdAt)}
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-2.5 font-mono font-bold">
                            {log.bookingCode || "TEST"}
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-2.5 font-medium">
                            {CHANNEL_LABELS[log.channel] ?? log.channel}
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-2.5">
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[11px] font-bold",
                                log.status === "ok"
                                  ? "bg-[#EFFAF2] text-[#177E33]"
                                  : "bg-[#FFF0F6] text-[#B83268]",
                              )}
                            >
                              {log.status === "ok" ? "成功" : "失败"}
                            </span>
                          </td>
                          <td className="max-w-md truncate px-3.5 py-2.5 text-[#5C5C57]">
                            {log.detail}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
