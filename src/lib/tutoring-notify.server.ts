import { getRuntimeEnvVar } from "@/lib/tutoring-admin-auth.server";
import type {
  AdminBookingRecord,
  NotifyChannel,
  NotifyEnvHints,
  NotifySettings,
} from "@/lib/tutoring-schema";
import {
  getNotifySettings,
  recordNotifyLog,
} from "@/lib/tutoring-store.server";

export type NotifyDispatchResult = {
  channel: NotifyChannel;
  status: "ok" | "error";
  detail: string;
};

export function getNotifyEnvHints(request?: Request): NotifyEnvHints {
  return {
    ntfy: Boolean(getRuntimeEnvVar("NTFY_TOPIC", request)),
    webhook: Boolean(getRuntimeEnvVar("TUTORING_WEBHOOK_URL", request)),
    resend: Boolean(
      getRuntimeEnvVar("RESEND_API_KEY", request) &&
        getRuntimeEnvVar("RESEND_TO", request),
    ),
    telegram: Boolean(
      getRuntimeEnvVar("TELEGRAM_BOT_TOKEN", request) &&
        getRuntimeEnvVar("TELEGRAM_CHAT_ID", request),
    ),
  };
}

function resolveEffectiveSettings(
  dbSettings: NotifySettings,
  request?: Request,
): NotifySettings {
  const envNtfyTopic = getRuntimeEnvVar("NTFY_TOPIC", request);
  const envNtfyServer = getRuntimeEnvVar("NTFY_SERVER", request);
  const envWebhookUrl = getRuntimeEnvVar("TUTORING_WEBHOOK_URL", request);
  const envResendKey = getRuntimeEnvVar("RESEND_API_KEY", request);
  const envResendTo = getRuntimeEnvVar("RESEND_TO", request);
  const envResendFrom = getRuntimeEnvVar("RESEND_FROM", request);
  const envTgToken = getRuntimeEnvVar("TELEGRAM_BOT_TOKEN", request);
  const envTgChat = getRuntimeEnvVar("TELEGRAM_CHAT_ID", request);

  const ntfyTopic = dbSettings.ntfyTopic || envNtfyTopic;
  const webhookUrl = dbSettings.webhookUrl || envWebhookUrl;
  const resendApiKey = dbSettings.resendApiKey || envResendKey;
  const resendTo = dbSettings.resendTo || envResendTo;
  const telegramBotToken = dbSettings.telegramBotToken || envTgToken;
  const telegramChatId = dbSettings.telegramChatId || envTgChat;

  return {
    ntfyEnabled: dbSettings.ntfyEnabled || (!dbSettings.ntfyTopic && Boolean(envNtfyTopic)),
    ntfyServer: dbSettings.ntfyServer || envNtfyServer || "https://ntfy.sh",
    ntfyTopic,
    webhookEnabled:
      dbSettings.webhookEnabled || (!dbSettings.webhookUrl && Boolean(envWebhookUrl)),
    webhookUrl,
    resendEnabled:
      dbSettings.resendEnabled ||
      (!dbSettings.resendApiKey && Boolean(envResendKey && envResendTo)),
    resendApiKey,
    resendTo,
    resendFrom: dbSettings.resendFrom || envResendFrom || "onboarding@resend.dev",
    telegramEnabled:
      dbSettings.telegramEnabled ||
      (!dbSettings.telegramBotToken && Boolean(envTgToken && envTgChat)),
    telegramBotToken,
    telegramChatId,
  };
}

function getAdminUrl(request?: Request): string {
  if (request) {
    try {
      const origin = new URL(request.url).origin;
      return `${origin}/tutoring/admin`;
    } catch {
      /* fallback */
    }
  }
  return "https://major-tutor.pages.dev/tutoring/admin";
}

function formatMessage(
  booking: AdminBookingRecord,
  adminUrl: string,
  isTest: boolean,
): { title: string; asciiTitle: string; text: string; html: string } {
  const roleText = booking.role === "parent" ? "家长代约" : "学生本人";
  const prefix = isTest ? "【测试提醒】" : "【新试听预约】";
  const title = `${prefix}${booking.grade} ${booking.subject} - ${booking.studentName}`;
  const asciiTitle = isTest
    ? `Test Tutoring Alert (${booking.bookingCode})`
    : `New Trial Booking (${booking.bookingCode})`;

  const lines = [
    `${prefix} Major 家教预约`,
    `预约码：${booking.bookingCode}`,
    `学生/身份：${booking.studentName}（${roleText}）`,
    `年级学科：${booking.grade} · ${booking.subject}`,
    `上课方式：${booking.lessonMode}`,
    `期望时段：${booking.preferredSlot}`,
    `联系方式：${booking.contact}`,
    booking.note ? `补充诉求：${booking.note}` : "补充诉求：无",
    `接单后台：${adminUrl}`,
  ];
  const text = lines.join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif; line-height: 1.7; color: #111; max-width: 520px;">
      <h2 style="margin: 0 0 12px;">${title}</h2>
      <table style="border-collapse: collapse; width: 100%; font-size: 14px;">
        <tr><td style="padding: 6px 8px; color: #666;">预约码</td><td style="padding: 6px 8px; font-weight: 700;">${booking.bookingCode}</td></tr>
        <tr><td style="padding: 6px 8px; color: #666;">学生 / 身份</td><td style="padding: 6px 8px;">${booking.studentName}（${roleText}）</td></tr>
        <tr><td style="padding: 6px 8px; color: #666;">年级 / 学科</td><td style="padding: 6px 8px;">${booking.grade} · ${booking.subject}</td></tr>
        <tr><td style="padding: 6px 8px; color: #666;">上课方式</td><td style="padding: 6px 8px;">${booking.lessonMode}</td></tr>
        <tr><td style="padding: 6px 8px; color: #666;">期望时段</td><td style="padding: 6px 8px;">${booking.preferredSlot}</td></tr>
        <tr><td style="padding: 6px 8px; color: #666;">联系方式</td><td style="padding: 6px 8px; font-weight: 700;">${booking.contact}</td></tr>
        <tr><td style="padding: 6px 8px; color: #666;">补充诉求</td><td style="padding: 6px 8px;">${booking.note || "无"}</td></tr>
      </table>
      <p style="margin-top: 16px;">
        <a href="${adminUrl}" style="display: inline-block; background: #26C150; color: #fff; text-decoration: none; padding: 10px 20px; border-radius: 999px; font-weight: 700;">打开老师接单后台</a>
      </p>
    </div>
  `;

  return { title, asciiTitle, text, html };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 6000,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function sendNtfy(
  settings: NotifySettings,
  msg: ReturnType<typeof formatMessage>,
  adminUrl: string,
): Promise<NotifyDispatchResult> {
  const base = (settings.ntfyServer || "https://ntfy.sh").replace(/\/+$/, "");
  const topic = settings.ntfyTopic.replace(/^\/+/, "");
  if (!topic) {
    return { channel: "ntfy", status: "error", detail: "未填写 ntfy Topic" };
  }
  const url = `${base}/${encodeURIComponent(topic)}`;
  const res = await fetchWithTimeout(url, {
    method: "POST",
    headers: {
      Title: msg.asciiTitle,
      Priority: "high",
      Tags: "bell,books",
      Click: adminUrl,
      "Content-Type": "text/plain; charset=utf-8",
    },
    body: msg.text,
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    return {
      channel: "ntfy",
      status: "error",
      detail: `HTTP ${res.status}${body ? `: ${body.slice(0, 140)}` : ""}`,
    };
  }
  return { channel: "ntfy", status: "ok", detail: `已推送至 ${base}/${topic}` };
}

async function sendWebhook(
  settings: NotifySettings,
  msg: ReturnType<typeof formatMessage>,
  booking: AdminBookingRecord,
  adminUrl: string,
): Promise<NotifyDispatchResult> {
  const url = settings.webhookUrl.trim();
  if (!url) {
    return { channel: "webhook", status: "error", detail: "未填写 Webhook URL" };
  }

  const lower = url.toLowerCase();
  let body: Record<string, unknown>;
  if (lower.includes("open.feishu.cn") || lower.includes("open.larksuite.com")) {
    body = { msg_type: "text", content: { text: msg.text } };
  } else if (lower.includes("qyapi.weixin.qq.com")) {
    body = { msgtype: "text", text: { content: msg.text } };
  } else if (lower.includes("oapi.dingtalk.com")) {
    body = { msgtype: "text", text: { content: msg.text } };
  } else if (lower.includes("sctapi.ftqq.com")) {
    body = { title: msg.title, desp: msg.text };
  } else if (lower.includes("api.day.app")) {
    body = { title: msg.title, body: msg.text, url: adminUrl };
  } else {
    body = {
      event: "tutoring.booking.created",
      title: msg.title,
      text: msg.text,
      adminUrl,
      booking,
    };
  }

  const res = await fetchWithTimeout(url, {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return {
      channel: "webhook",
      status: "error",
      detail: `HTTP ${res.status}${text ? `: ${text.slice(0, 140)}` : ""}`,
    };
  }
  return { channel: "webhook", status: "ok", detail: `Webhook HTTP ${res.status}` };
}

async function sendResend(
  settings: NotifySettings,
  msg: ReturnType<typeof formatMessage>,
): Promise<NotifyDispatchResult> {
  if (!settings.resendApiKey || !settings.resendTo) {
    return {
      channel: "resend",
      status: "error",
      detail: "请填写 Resend API Key 与收件邮箱",
    };
  }
  const res = await fetchWithTimeout("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${settings.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: settings.resendFrom || "onboarding@resend.dev",
      to: [settings.resendTo],
      subject: msg.title,
      text: msg.text,
      html: msg.html,
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return {
      channel: "resend",
      status: "error",
      detail: `HTTP ${res.status}${text ? `: ${text.slice(0, 140)}` : ""}`,
    };
  }
  return {
    channel: "resend",
    status: "ok",
    detail: `邮件已发送至 ${settings.resendTo}`,
  };
}

async function sendTelegram(
  settings: NotifySettings,
  msg: ReturnType<typeof formatMessage>,
): Promise<NotifyDispatchResult> {
  if (!settings.telegramBotToken || !settings.telegramChatId) {
    return {
      channel: "telegram",
      status: "error",
      detail: "请填写 Telegram Bot Token 与 Chat ID",
    };
  }
  const url = `https://api.telegram.org/bot${settings.telegramBotToken}/sendMessage`;
  const res = await fetchWithTimeout(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: settings.telegramChatId,
      text: msg.text,
      disable_web_page_preview: true,
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return {
      channel: "telegram",
      status: "error",
      detail: `HTTP ${res.status}${text ? `: ${text.slice(0, 140)}` : ""}`,
    };
  }
  return {
    channel: "telegram",
    status: "ok",
    detail: `已发送至 Chat ${settings.telegramChatId}`,
  };
}

export async function dispatchBookingNotifications(
  booking: AdminBookingRecord,
  options: {
    request?: Request;
    isTest?: boolean;
    onlyChannel?: NotifyChannel;
  } = {},
): Promise<NotifyDispatchResult[]> {
  const { request, isTest = false, onlyChannel } = options;
  const dbSettings = await getNotifySettings(request);
  const effective = resolveEffectiveSettings(dbSettings, request);
  const adminUrl = getAdminUrl(request);
  const msg = formatMessage(booking, adminUrl, isTest);

  const tasks: Array<Promise<NotifyDispatchResult>> = [];

  const shouldSend = (ch: NotifyChannel, enabled: boolean) =>
    onlyChannel ? onlyChannel === ch : enabled;

  if (shouldSend("ntfy", effective.ntfyEnabled && Boolean(effective.ntfyTopic))) {
    tasks.push(
      sendNtfy(effective, msg, adminUrl).catch((err) => ({
        channel: "ntfy" as const,
        status: "error" as const,
        detail: String((err as Error)?.message ?? err),
      })),
    );
  }

  if (shouldSend("webhook", effective.webhookEnabled && Boolean(effective.webhookUrl))) {
    tasks.push(
      sendWebhook(effective, msg, booking, adminUrl).catch((err) => ({
        channel: "webhook" as const,
        status: "error" as const,
        detail: String((err as Error)?.message ?? err),
      })),
    );
  }

  if (
    shouldSend(
      "resend",
      effective.resendEnabled && Boolean(effective.resendApiKey && effective.resendTo),
    )
  ) {
    tasks.push(
      sendResend(effective, msg).catch((err) => ({
        channel: "resend" as const,
        status: "error" as const,
        detail: String((err as Error)?.message ?? err),
      })),
    );
  }

  if (
    shouldSend(
      "telegram",
      effective.telegramEnabled &&
        Boolean(effective.telegramBotToken && effective.telegramChatId),
    )
  ) {
    tasks.push(
      sendTelegram(effective, msg).catch((err) => ({
        channel: "telegram" as const,
        status: "error" as const,
        detail: String((err as Error)?.message ?? err),
      })),
    );
  }

  if (tasks.length === 0) {
    return [];
  }

  const results = await Promise.all(tasks);
  await Promise.all(
    results.map((r) =>
      recordNotifyLog(
        {
          bookingCode: isTest ? "TEST" : booking.bookingCode,
          channel: r.channel,
          status: r.status,
          detail: r.detail,
        },
        request,
      ).catch(() => undefined),
    ),
  );

  return results;
}

export function scheduleBackgroundNotify(
  booking: AdminBookingRecord,
  request: Request,
): void {
  const work = dispatchBookingNotifications(booking, { request }).catch((err) => {
    console.error("[tutoring-notify] async dispatch error:", err);
  });

  const waitUntil = (
    request as Request & {
      waitUntil?: (promise: Promise<unknown>) => void;
      runtime?: { cloudflare?: { context?: { waitUntil?: (p: Promise<unknown>) => void } } };
    }
  ).waitUntil ??
    (
      request as Request & {
        runtime?: { cloudflare?: { context?: { waitUntil?: (p: Promise<unknown>) => void } } };
      }
    ).runtime?.cloudflare?.context?.waitUntil;

  if (typeof waitUntil === "function") {
    try {
      waitUntil(work);
      return;
    } catch {
      /* fall through to detached promise */
    }
  }
  void work;
}
