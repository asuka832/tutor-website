import {
  LAB_CARD_IDS,
  NOTE_INDICES,
  type AdminBookingCounts,
  type AdminBookingRecord,
  type AdminUpdateBookingInput,
  type BookingReceipt,
  type BookingRole,
  type BookingStatus,
  type CreateBookingInput,
  type GradeOption,
  type LabCardId,
  type LabMetric,
  type LessonModeOption,
  type NoteIndex,
  type NoteMetric,
  type NotifyChannel,
  type NotifyLogItem,
  type NotifySettings,
  type SlotOption,
  type SubjectOption,
  type TutoringOverview,
} from "@/lib/tutoring-schema";

type BookingRow = {
  id?: number;
  booking_code: string;
  role: BookingRole;
  student_name: string;
  grade: GradeOption;
  subject: SubjectOption;
  lesson_mode: LessonModeOption;
  preferred_slot: SlotOption;
  contact: string;
  note?: string;
  teacher_notes?: string;
  status: BookingStatus;
  created_at: string | Date;
  updated_at?: string | Date | null;
};

type NoteMetricRow = {
  note_index: NoteIndex;
  view_count: number;
  download_count: number;
};

type LabMetricRow = {
  card_id: LabCardId;
  open_count: number;
  solve_count: number;
};

type NotifySettingsRow = {
  ntfy_enabled: boolean | number;
  ntfy_server: string;
  ntfy_topic: string;
  webhook_enabled: boolean | number;
  webhook_url: string;
  resend_enabled: boolean | number;
  resend_api_key: string;
  resend_to: string;
  resend_from: string;
  telegram_enabled: boolean | number;
  telegram_bot_token: string;
  telegram_chat_id: string;
};

type NotifyLogRow = {
  id: number;
  booking_code: string;
  channel: NotifyChannel;
  status: "ok" | "error";
  detail: string;
  created_at: string | Date;
};

/** Minimal structural type for Cloudflare D1Database binding (no extra npm dep). */
interface D1Prepared {
  bind(...values: unknown[]): D1Prepared;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}

interface D1Like {
  prepare(query: string): D1Prepared;
  batch(statements: D1Prepared[]): Promise<unknown>;
}

export const DEFAULT_NOTIFY_SETTINGS: NotifySettings = {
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

async function getD1FromRequest(request?: Request): Promise<D1Like | null> {
  const cfEnv = (
    request as
      | (Request & {
          runtime?: { cloudflare?: { env?: { DB?: D1Like } } };
        })
      | undefined
  )?.runtime?.cloudflare?.env;
  if (cfEnv?.DB && typeof cfEnv.DB.prepare === "function") {
    return cfEnv.DB;
  }
  const globalEnv = (
    globalThis as typeof globalThis & { __env__?: { DB?: D1Like } }
  ).__env__;
  if (globalEnv?.DB && typeof globalEnv.DB.prepare === "function") {
    return globalEnv.DB;
  }
  try {
    const cfWorkersId = "cloudflare:" + "workers";
    const mod = (await import(/* @vite-ignore */ cfWorkersId)) as {
      env?: { DB?: D1Like };
    };
    if (mod?.env?.DB && typeof mod.env.DB.prepare === "function") {
      return mod.env.DB;
    }
  } catch {
    /* not running inside Cloudflare Workers runtime */
  }
  return null;
}

const d1Initialized = new WeakSet<D1Like>();

async function ensureD1Schema(db: D1Like): Promise<void> {
  if (d1Initialized.has(db)) return;
  const stmts: D1Prepared[] = [
    db.prepare(`
      CREATE TABLE IF NOT EXISTS tutoring_bookings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        booking_code TEXT NOT NULL UNIQUE,
        role TEXT NOT NULL CHECK (role IN ('student', 'parent')),
        student_name TEXT NOT NULL,
        grade TEXT NOT NULL,
        subject TEXT NOT NULL,
        lesson_mode TEXT NOT NULL,
        preferred_slot TEXT NOT NULL,
        contact TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        teacher_notes TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
        updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      )
    `),
    db.prepare(`
      CREATE INDEX IF NOT EXISTS idx_tutoring_bookings_created_at
        ON tutoring_bookings (created_at DESC)
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS tutoring_note_metrics (
        note_index TEXT PRIMARY KEY,
        view_count INTEGER NOT NULL DEFAULT 0,
        download_count INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS tutoring_lab_metrics (
        card_id TEXT PRIMARY KEY,
        open_count INTEGER NOT NULL DEFAULT 0,
        solve_count INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS tutoring_notify_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        ntfy_enabled INTEGER NOT NULL DEFAULT 0,
        ntfy_server TEXT NOT NULL DEFAULT 'https://ntfy.sh',
        ntfy_topic TEXT NOT NULL DEFAULT '',
        webhook_enabled INTEGER NOT NULL DEFAULT 0,
        webhook_url TEXT NOT NULL DEFAULT '',
        resend_enabled INTEGER NOT NULL DEFAULT 0,
        resend_api_key TEXT NOT NULL DEFAULT '',
        resend_to TEXT NOT NULL DEFAULT '',
        resend_from TEXT NOT NULL DEFAULT 'onboarding@resend.dev',
        telegram_enabled INTEGER NOT NULL DEFAULT 0,
        telegram_bot_token TEXT NOT NULL DEFAULT '',
        telegram_chat_id TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      )
    `),
    db.prepare("INSERT OR IGNORE INTO tutoring_notify_settings (id) VALUES (1)"),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS tutoring_notify_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        booking_code TEXT NOT NULL DEFAULT '',
        channel TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('ok', 'error')),
        detail TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      )
    `),
    db.prepare(`
      CREATE INDEX IF NOT EXISTS idx_tutoring_notify_logs_created_at
        ON tutoring_notify_logs (created_at DESC)
    `),
    ...NOTE_INDICES.map((idx) =>
      db
        .prepare("INSERT OR IGNORE INTO tutoring_note_metrics (note_index) VALUES (?)")
        .bind(idx),
    ),
    ...LAB_CARD_IDS.map((id) =>
      db
        .prepare("INSERT OR IGNORE INTO tutoring_lab_metrics (card_id) VALUES (?)")
        .bind(id),
    ),
  ];

  await db.batch(stmts);

  // Backfill new columns for existing D1 tutoring_bookings table cleanly
  const colsRes = await db
    .prepare("PRAGMA table_info(tutoring_bookings)")
    .all<{ name: string }>();
  const colNames = new Set((colsRes.results ?? []).map((c) => c.name));
  if (!colNames.has("teacher_notes")) {
    await db
      .prepare("ALTER TABLE tutoring_bookings ADD COLUMN teacher_notes TEXT NOT NULL DEFAULT ''")
      .run();
  }
  if (!colNames.has("updated_at")) {
    await db
      .prepare("ALTER TABLE tutoring_bookings ADD COLUMN updated_at TEXT NOT NULL DEFAULT ''")
      .run();
  }

  d1Initialized.add(db);
}

export function maskContact(raw: string): string {
  const clean = raw.trim();
  if (clean.length <= 4) {
    return `${clean.slice(0, 1)}***`;
  }
  if (/^\d{11}$/.test(clean)) {
    return `${clean.slice(0, 3)}****${clean.slice(-4)}`;
  }
  const head = clean.slice(0, 2);
  const tail = clean.slice(-2);
  return `${head}${"*".repeat(Math.min(5, Math.max(2, clean.length - 4)))}${tail}`;
}

export function maskName(raw: string): string {
  const clean = raw.trim();
  if (clean.length <= 1) return clean;
  if (clean.length === 2) return `${clean[0]}*`;
  return `${clean[0]}${"*".repeat(Math.min(3, clean.length - 2))}${clean[clean.length - 1]}`;
}

function generateBookingCode(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(4);
  globalThis.crypto.getRandomValues(bytes);
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `MJ-${yy}${mm}${dd}-${suffix}`;
}

function toIso(value: string | Date | null | undefined, fallback?: string): string {
  if (!value) return fallback ?? new Date().toISOString();
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toISOString();
}

function toReceipt(row: BookingRow): BookingReceipt {
  const createdAt = toIso(row.created_at);
  return {
    bookingCode: row.booking_code,
    role: row.role,
    studentNameMasked: maskName(row.student_name),
    grade: row.grade,
    subject: row.subject,
    lessonMode: row.lesson_mode,
    preferredSlot: row.preferred_slot,
    contactMasked: maskContact(row.contact),
    status: row.status,
    createdAt,
  };
}

function toAdminRecord(row: BookingRow): AdminBookingRecord {
  const createdAt = toIso(row.created_at);
  const updatedAt = row.updated_at ? toIso(row.updated_at, createdAt) : createdAt;
  return {
    id: Number(row.id ?? 0),
    bookingCode: row.booking_code,
    role: row.role,
    studentName: row.student_name,
    grade: row.grade,
    subject: row.subject,
    lessonMode: row.lesson_mode,
    preferredSlot: row.preferred_slot,
    contact: row.contact,
    note: row.note ?? "",
    teacherNotes: row.teacher_notes ?? "",
    status: row.status,
    createdAt,
    updatedAt,
  };
}

function toNotifySettings(row: NotifySettingsRow | null | undefined): NotifySettings {
  if (!row) return { ...DEFAULT_NOTIFY_SETTINGS };
  return {
    ntfyEnabled: Boolean(row.ntfy_enabled),
    ntfyServer: (row.ntfy_server || "https://ntfy.sh").trim(),
    ntfyTopic: (row.ntfy_topic || "").trim(),
    webhookEnabled: Boolean(row.webhook_enabled),
    webhookUrl: (row.webhook_url || "").trim(),
    resendEnabled: Boolean(row.resend_enabled),
    resendApiKey: (row.resend_api_key || "").trim(),
    resendTo: (row.resend_to || "").trim(),
    resendFrom: (row.resend_from || "onboarding@resend.dev").trim(),
    telegramEnabled: Boolean(row.telegram_enabled),
    telegramBotToken: (row.telegram_bot_token || "").trim(),
    telegramChatId: (row.telegram_chat_id || "").trim(),
  };
}

function toNotifyLog(row: NotifyLogRow): NotifyLogItem {
  return {
    id: Number(row.id),
    bookingCode: row.booking_code,
    channel: row.channel,
    status: row.status,
    detail: row.detail,
    createdAt: toIso(row.created_at),
  };
}

function buildOverviewMaps(
  totalBookings: number,
  noteRows: NoteMetricRow[],
  labRows: LabMetricRow[],
  source: "neon" | "pglite" | "d1",
): TutoringOverview {
  const notes = {} as Record<NoteIndex, NoteMetric>;
  for (const idx of NOTE_INDICES) {
    notes[idx] = { noteIndex: idx, viewCount: 0, downloadCount: 0 };
  }
  for (const row of noteRows) {
    if (row.note_index in notes) {
      notes[row.note_index] = {
        noteIndex: row.note_index,
        viewCount: Number(row.view_count),
        downloadCount: Number(row.download_count),
      };
    }
  }

  const labs = {} as Record<LabCardId, LabMetric>;
  for (const id of LAB_CARD_IDS) {
    labs[id] = { cardId: id, openCount: 0, solveCount: 0 };
  }
  for (const row of labRows) {
    if (row.card_id in labs) {
      labs[row.card_id] = {
        cardId: row.card_id,
        openCount: Number(row.open_count),
        solveCount: Number(row.solve_count),
      };
    }
  }

  return {
    totalBookings,
    notes,
    labs,
    dbSource: source,
  };
}

export async function getTutoringOverview(
  request?: Request,
): Promise<TutoringOverview> {
  const d1 = await getD1FromRequest(request);
  if (d1) {
    await ensureD1Schema(d1);
    const [countRow, noteRes, labRes] = await Promise.all([
      d1.prepare("SELECT count(*) AS count FROM tutoring_bookings").first<{ count: number }>(),
      d1
        .prepare("SELECT note_index, view_count, download_count FROM tutoring_note_metrics")
        .all<NoteMetricRow>(),
      d1
        .prepare("SELECT card_id, open_count, solve_count FROM tutoring_lab_metrics")
        .all<LabMetricRow>(),
    ]);
    return buildOverviewMaps(
      Number(countRow?.count ?? 0),
      noteRes.results ?? [],
      labRes.results ?? [],
      "d1",
    );
  }

  const { dbSource, getSql } = await import("@/lib/db");
  const sql = await getSql();
  const [countRows, noteRows, labRows] = await Promise.all([
    sql<{ count: number }>`SELECT count(*) AS count FROM tutoring_bookings`,
    sql<NoteMetricRow>`SELECT note_index, view_count, download_count FROM tutoring_note_metrics`,
    sql<LabMetricRow>`SELECT card_id, open_count, solve_count FROM tutoring_lab_metrics`,
  ]);

  return buildOverviewMaps(
    Number(countRows[0]?.count ?? 0),
    noteRows,
    labRows,
    dbSource,
  );
}

export async function createTutoringBookingWithRecord(
  input: CreateBookingInput,
  request?: Request,
): Promise<{ receipt: BookingReceipt; record: AdminBookingRecord }> {
  const d1 = await getD1FromRequest(request);
  if (d1) {
    await ensureD1Schema(d1);
    for (let attempt = 0; attempt < 3; attempt++) {
      const code = generateBookingCode();
      const nowIso = new Date().toISOString();
      try {
        await d1
          .prepare(
            `INSERT INTO tutoring_bookings (
              booking_code, role, student_name, grade, subject,
              lesson_mode, preferred_slot, contact, note, teacher_notes,
              created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?)`,
          )
          .bind(
            code,
            input.role,
            input.studentName,
            input.grade,
            input.subject,
            input.lessonMode,
            input.preferredSlot,
            input.contact,
            input.note,
            nowIso,
            nowIso,
          )
          .run();

        const row = await d1
          .prepare(
            `SELECT id, booking_code, role, student_name, grade, subject,
                    lesson_mode, preferred_slot, contact, note, teacher_notes,
                    status, created_at, updated_at
             FROM tutoring_bookings WHERE booking_code = ? LIMIT 1`,
          )
          .bind(code)
          .first<BookingRow>();
        if (row) {
          return { receipt: toReceipt(row), record: toAdminRecord(row) };
        }
      } catch (err) {
        const msg = String((err as Error)?.message ?? "");
        if (msg.includes("UNIQUE") && attempt < 2) continue;
        throw err;
      }
    }
    throw new Error("无法生成唯一预约码，请稍后重试");
  }

  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  for (let attempt = 0; attempt < 3; attempt++) {
    const code = generateBookingCode();
    try {
      const rows = await sql<BookingRow>`
        INSERT INTO tutoring_bookings (
          booking_code,
          role,
          student_name,
          grade,
          subject,
          lesson_mode,
          preferred_slot,
          contact,
          note
        )
        VALUES (
          ${code},
          ${input.role},
          ${input.studentName},
          ${input.grade},
          ${input.subject},
          ${input.lessonMode},
          ${input.preferredSlot},
          ${input.contact},
          ${input.note}
        )
        RETURNING
          id,
          booking_code,
          role,
          student_name,
          grade,
          subject,
          lesson_mode,
          preferred_slot,
          contact,
          note,
          teacher_notes,
          status,
          created_at,
          updated_at
      `;
      if (rows[0]) {
        return { receipt: toReceipt(rows[0]), record: toAdminRecord(rows[0]) };
      }
    } catch (err) {
      const pgCode = (err as { code?: string })?.code;
      if (pgCode === "23505" && attempt < 2) continue;
      throw err;
    }
  }

  throw new Error("无法生成唯一预约码，请稍后重试");
}

export async function createTutoringBooking(
  input: CreateBookingInput,
  request?: Request,
): Promise<BookingReceipt> {
  const { receipt } = await createTutoringBookingWithRecord(input, request);
  return receipt;
}

export async function getTutoringBookingByCode(
  code: string,
  request?: Request,
): Promise<BookingReceipt | null> {
  const d1 = await getD1FromRequest(request);
  if (d1) {
    await ensureD1Schema(d1);
    const row = await d1
      .prepare(
        `SELECT booking_code, role, student_name, grade, subject,
                lesson_mode, preferred_slot, contact, status, created_at
         FROM tutoring_bookings WHERE booking_code = ? LIMIT 1`,
      )
      .bind(code)
      .first<BookingRow>();
    return row ? toReceipt(row) : null;
  }

  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<BookingRow>`
    SELECT
      booking_code,
      role,
      student_name,
      grade,
      subject,
      lesson_mode,
      preferred_slot,
      contact,
      status,
      created_at
    FROM tutoring_bookings
    WHERE booking_code = ${code}
    LIMIT 1
  `;
  return rows[0] ? toReceipt(rows[0]) : null;
}

export async function listAdminBookings(
  filters: { status?: string; q?: string },
  request?: Request,
): Promise<{
  counts: AdminBookingCounts;
  bookings: AdminBookingRecord[];
  latestCreatedAt: string | null;
}> {
  const d1 = await getD1FromRequest(request);
  let allRows: BookingRow[];

  if (d1) {
    await ensureD1Schema(d1);
    const res = await d1
      .prepare(
        `SELECT id, booking_code, role, student_name, grade, subject,
                lesson_mode, preferred_slot, contact, note, teacher_notes,
                status, created_at, updated_at
         FROM tutoring_bookings
         ORDER BY created_at DESC, id DESC`,
      )
      .all<BookingRow>();
    allRows = res.results ?? [];
  } else {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    allRows = await sql<BookingRow>`
      SELECT
        id,
        booking_code,
        role,
        student_name,
        grade,
        subject,
        lesson_mode,
        preferred_slot,
        contact,
        note,
        teacher_notes,
        status,
        created_at,
        updated_at
      FROM tutoring_bookings
      ORDER BY created_at DESC, id DESC
    `;
  }

  const allRecords = allRows.map(toAdminRecord);
  const counts: AdminBookingCounts = {
    total: allRecords.length,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  };
  for (const r of allRecords) {
    counts[r.status] += 1;
  }

  const statusFilter =
    filters.status && filters.status !== "all" ? filters.status : null;
  const q = (filters.q ?? "").trim().toLowerCase();

  const bookings = allRecords.filter((item) => {
    if (statusFilter && item.status !== statusFilter) return false;
    if (!q) return true;
    const haystack = [
      item.bookingCode,
      item.studentName,
      item.contact,
      item.subject,
      item.grade,
      item.lessonMode,
      item.preferredSlot,
      item.note,
      item.teacherNotes,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });

  return {
    counts,
    bookings,
    latestCreatedAt: allRecords[0]?.createdAt ?? null,
  };
}

export async function updateAdminBooking(
  bookingCode: string,
  input: AdminUpdateBookingInput,
  request?: Request,
): Promise<AdminBookingRecord | null> {
  const d1 = await getD1FromRequest(request);
  const nowIso = new Date().toISOString();

  if (d1) {
    await ensureD1Schema(d1);
    const existing = await d1
      .prepare(
        `SELECT id, booking_code, role, student_name, grade, subject,
                lesson_mode, preferred_slot, contact, note, teacher_notes,
                status, created_at, updated_at
         FROM tutoring_bookings WHERE booking_code = ? LIMIT 1`,
      )
      .bind(bookingCode)
      .first<BookingRow>();
    if (!existing) return null;

    const nextStatus = input.status ?? existing.status;
    const nextNotes =
      input.teacherNotes !== undefined
        ? input.teacherNotes
        : (existing.teacher_notes ?? "");

    await d1
      .prepare(
        `UPDATE tutoring_bookings
         SET status = ?, teacher_notes = ?, updated_at = ?
         WHERE booking_code = ?`,
      )
      .bind(nextStatus, nextNotes, nowIso, bookingCode)
      .run();

    const updated = await d1
      .prepare(
        `SELECT id, booking_code, role, student_name, grade, subject,
                lesson_mode, preferred_slot, contact, note, teacher_notes,
                status, created_at, updated_at
         FROM tutoring_bookings WHERE booking_code = ? LIMIT 1`,
      )
      .bind(bookingCode)
      .first<BookingRow>();
    return updated ? toAdminRecord(updated) : null;
  }

  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const existingRows = await sql<BookingRow>`
    SELECT id, status, teacher_notes
    FROM tutoring_bookings
    WHERE booking_code = ${bookingCode}
    LIMIT 1
  `;
  const existing = existingRows[0];
  if (!existing) return null;

  const nextStatus = input.status ?? existing.status;
  const nextNotes =
    input.teacherNotes !== undefined
      ? input.teacherNotes
      : (existing.teacher_notes ?? "");

  const updatedRows = await sql<BookingRow>`
    UPDATE tutoring_bookings
    SET
      status = ${nextStatus},
      teacher_notes = ${nextNotes},
      updated_at = now()
    WHERE booking_code = ${bookingCode}
    RETURNING
      id,
      booking_code,
      role,
      student_name,
      grade,
      subject,
      lesson_mode,
      preferred_slot,
      contact,
      note,
      teacher_notes,
      status,
      created_at,
      updated_at
  `;
  return updatedRows[0] ? toAdminRecord(updatedRows[0]) : null;
}

export async function getNotifySettings(
  request?: Request,
): Promise<NotifySettings> {
  const d1 = await getD1FromRequest(request);
  if (d1) {
    await ensureD1Schema(d1);
    const row = await d1
      .prepare(
        `SELECT ntfy_enabled, ntfy_server, ntfy_topic,
                webhook_enabled, webhook_url,
                resend_enabled, resend_api_key, resend_to, resend_from,
                telegram_enabled, telegram_bot_token, telegram_chat_id
         FROM tutoring_notify_settings WHERE id = 1 LIMIT 1`,
      )
      .first<NotifySettingsRow>();
    return toNotifySettings(row);
  }

  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<NotifySettingsRow>`
    SELECT
      ntfy_enabled,
      ntfy_server,
      ntfy_topic,
      webhook_enabled,
      webhook_url,
      resend_enabled,
      resend_api_key,
      resend_to,
      resend_from,
      telegram_enabled,
      telegram_bot_token,
      telegram_chat_id
    FROM tutoring_notify_settings
    WHERE id = 1
    LIMIT 1
  `;
  return toNotifySettings(rows[0]);
}

export async function saveNotifySettings(
  settings: NotifySettings,
  request?: Request,
): Promise<NotifySettings> {
  const d1 = await getD1FromRequest(request);
  const nowIso = new Date().toISOString();

  if (d1) {
    await ensureD1Schema(d1);
    await d1
      .prepare(
        `INSERT INTO tutoring_notify_settings (
          id, ntfy_enabled, ntfy_server, ntfy_topic,
          webhook_enabled, webhook_url,
          resend_enabled, resend_api_key, resend_to, resend_from,
          telegram_enabled, telegram_bot_token, telegram_chat_id,
          updated_at
        ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          ntfy_enabled = excluded.ntfy_enabled,
          ntfy_server = excluded.ntfy_server,
          ntfy_topic = excluded.ntfy_topic,
          webhook_enabled = excluded.webhook_enabled,
          webhook_url = excluded.webhook_url,
          resend_enabled = excluded.resend_enabled,
          resend_api_key = excluded.resend_api_key,
          resend_to = excluded.resend_to,
          resend_from = excluded.resend_from,
          telegram_enabled = excluded.telegram_enabled,
          telegram_bot_token = excluded.telegram_bot_token,
          telegram_chat_id = excluded.telegram_chat_id,
          updated_at = excluded.updated_at`,
      )
      .bind(
        settings.ntfyEnabled ? 1 : 0,
        settings.ntfyServer || "https://ntfy.sh",
        settings.ntfyTopic,
        settings.webhookEnabled ? 1 : 0,
        settings.webhookUrl,
        settings.resendEnabled ? 1 : 0,
        settings.resendApiKey,
        settings.resendTo,
        settings.resendFrom || "onboarding@resend.dev",
        settings.telegramEnabled ? 1 : 0,
        settings.telegramBotToken,
        settings.telegramChatId,
        nowIso,
      )
      .run();
    return getNotifySettings(request);
  }

  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  await sql`
    INSERT INTO tutoring_notify_settings (
      id,
      ntfy_enabled,
      ntfy_server,
      ntfy_topic,
      webhook_enabled,
      webhook_url,
      resend_enabled,
      resend_api_key,
      resend_to,
      resend_from,
      telegram_enabled,
      telegram_bot_token,
      telegram_chat_id,
      updated_at
    ) VALUES (
      1,
      ${settings.ntfyEnabled},
      ${settings.ntfyServer || "https://ntfy.sh"},
      ${settings.ntfyTopic},
      ${settings.webhookEnabled},
      ${settings.webhookUrl},
      ${settings.resendEnabled},
      ${settings.resendApiKey},
      ${settings.resendTo},
      ${settings.resendFrom || "onboarding@resend.dev"},
      ${settings.telegramEnabled},
      ${settings.telegramBotToken},
      ${settings.telegramChatId},
      now()
    )
    ON CONFLICT (id) DO UPDATE SET
      ntfy_enabled = EXCLUDED.ntfy_enabled,
      ntfy_server = EXCLUDED.ntfy_server,
      ntfy_topic = EXCLUDED.ntfy_topic,
      webhook_enabled = EXCLUDED.webhook_enabled,
      webhook_url = EXCLUDED.webhook_url,
      resend_enabled = EXCLUDED.resend_enabled,
      resend_api_key = EXCLUDED.resend_api_key,
      resend_to = EXCLUDED.resend_to,
      resend_from = EXCLUDED.resend_from,
      telegram_enabled = EXCLUDED.telegram_enabled,
      telegram_bot_token = EXCLUDED.telegram_bot_token,
      telegram_chat_id = EXCLUDED.telegram_chat_id,
      updated_at = now()
  `;
  return getNotifySettings(request);
}

export async function recordNotifyLog(
  entry: {
    bookingCode: string;
    channel: NotifyChannel;
    status: "ok" | "error";
    detail: string;
  },
  request?: Request,
): Promise<void> {
  const safeDetail = entry.detail.slice(0, 400);
  const d1 = await getD1FromRequest(request);
  if (d1) {
    await ensureD1Schema(d1);
    await d1
      .prepare(
        `INSERT INTO tutoring_notify_logs (booking_code, channel, status, detail, created_at)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .bind(
        entry.bookingCode,
        entry.channel,
        entry.status,
        safeDetail,
        new Date().toISOString(),
      )
      .run();
    return;
  }

  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  await sql`
    INSERT INTO tutoring_notify_logs (booking_code, channel, status, detail)
    VALUES (${entry.bookingCode}, ${entry.channel}, ${entry.status}, ${safeDetail})
  `;
}

export async function listNotifyLogs(
  limit = 20,
  request?: Request,
): Promise<NotifyLogItem[]> {
  const safeLimit = Math.max(1, Math.min(50, limit));
  const d1 = await getD1FromRequest(request);
  if (d1) {
    await ensureD1Schema(d1);
    const res = await d1
      .prepare(
        `SELECT id, booking_code, channel, status, detail, created_at
         FROM tutoring_notify_logs
         ORDER BY id DESC
         LIMIT ?`,
      )
      .bind(safeLimit)
      .all<NotifyLogRow>();
    return (res.results ?? []).map(toNotifyLog);
  }

  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<NotifyLogRow>`
    SELECT id, booking_code, channel, status, detail, created_at
    FROM tutoring_notify_logs
    ORDER BY id DESC
    LIMIT ${safeLimit}
  `;
  return rows.map(toNotifyLog);
}

export async function trackNoteMetric(
  noteIndex: NoteIndex,
  action: "view" | "download",
  request?: Request,
): Promise<NoteMetric> {
  const viewDelta = action === "view" ? 1 : 0;
  const downloadDelta = action === "download" ? 1 : 0;

  const d1 = await getD1FromRequest(request);
  if (d1) {
    await ensureD1Schema(d1);
    const nowIso = new Date().toISOString();
    await d1
      .prepare(
        `INSERT INTO tutoring_note_metrics (note_index, view_count, download_count, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(note_index) DO UPDATE SET
           view_count = view_count + excluded.view_count,
           download_count = download_count + excluded.download_count,
           updated_at = excluded.updated_at`,
      )
      .bind(noteIndex, viewDelta, downloadDelta, nowIso)
      .run();

    const row = await d1
      .prepare(
        "SELECT note_index, view_count, download_count FROM tutoring_note_metrics WHERE note_index = ?",
      )
      .bind(noteIndex)
      .first<NoteMetricRow>();

    return {
      noteIndex,
      viewCount: Number(row?.view_count ?? viewDelta),
      downloadCount: Number(row?.download_count ?? downloadDelta),
    };
  }

  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<NoteMetricRow>`
    INSERT INTO tutoring_note_metrics (note_index, view_count, download_count, updated_at)
    VALUES (${noteIndex}, ${viewDelta}, ${downloadDelta}, now())
    ON CONFLICT (note_index) DO UPDATE
    SET
      view_count = tutoring_note_metrics.view_count + ${viewDelta},
      download_count = tutoring_note_metrics.download_count + ${downloadDelta},
      updated_at = now()
    RETURNING note_index, view_count, download_count
  `;

  return {
    noteIndex,
    viewCount: Number(rows[0]?.view_count ?? viewDelta),
    downloadCount: Number(rows[0]?.download_count ?? downloadDelta),
  };
}

export async function trackLabMetric(
  cardId: LabCardId,
  action: "open" | "solve",
  request?: Request,
): Promise<LabMetric> {
  const openDelta = action === "open" ? 1 : 0;
  const solveDelta = action === "solve" ? 1 : 0;

  const d1 = await getD1FromRequest(request);
  if (d1) {
    await ensureD1Schema(d1);
    const nowIso = new Date().toISOString();
    await d1
      .prepare(
        `INSERT INTO tutoring_lab_metrics (card_id, open_count, solve_count, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(card_id) DO UPDATE SET
           open_count = open_count + excluded.open_count,
           solve_count = solve_count + excluded.solve_count,
           updated_at = excluded.updated_at`,
      )
      .bind(cardId, openDelta, solveDelta, nowIso)
      .run();

    const row = await d1
      .prepare(
        "SELECT card_id, open_count, solve_count FROM tutoring_lab_metrics WHERE card_id = ?",
      )
      .bind(cardId)
      .first<LabMetricRow>();

    return {
      cardId,
      openCount: Number(row?.open_count ?? openDelta),
      solveCount: Number(row?.solve_count ?? solveDelta),
    };
  }

  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<LabMetricRow>`
    INSERT INTO tutoring_lab_metrics (card_id, open_count, solve_count, updated_at)
    VALUES (${cardId}, ${openDelta}, ${solveDelta}, now())
    ON CONFLICT (card_id) DO UPDATE
    SET
      open_count = tutoring_lab_metrics.open_count + ${openDelta},
      solve_count = tutoring_lab_metrics.solve_count + ${solveDelta},
      updated_at = now()
    RETURNING card_id, open_count, solve_count
  `;

  return {
    cardId,
    openCount: Number(rows[0]?.open_count ?? openDelta),
    solveCount: Number(rows[0]?.solve_count ?? solveDelta),
  };
}
