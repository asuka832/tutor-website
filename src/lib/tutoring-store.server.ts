import {
  LAB_CARD_IDS,
  NOTE_INDICES,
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
  type SlotOption,
  type SubjectOption,
  type TutoringOverview,
} from "@/lib/tutoring-schema";

type BookingRow = {
  booking_code: string;
  role: BookingRole;
  student_name: string;
  grade: GradeOption;
  subject: SubjectOption;
  lesson_mode: LessonModeOption;
  preferred_slot: SlotOption;
  contact: string;
  status: BookingStatus;
  created_at: string | Date;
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
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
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

function toReceipt(row: BookingRow): BookingReceipt {
  const createdAt =
    row.created_at instanceof Date
      ? row.created_at.toISOString()
      : new Date(row.created_at).toISOString();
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

export async function createTutoringBooking(
  input: CreateBookingInput,
  request?: Request,
): Promise<BookingReceipt> {
  const d1 = await getD1FromRequest(request);
  if (d1) {
    await ensureD1Schema(d1);
    for (let attempt = 0; attempt < 3; attempt++) {
      const code = generateBookingCode();
      const createdAt = new Date().toISOString();
      try {
        await d1
          .prepare(
            `INSERT INTO tutoring_bookings (
              booking_code, role, student_name, grade, subject,
              lesson_mode, preferred_slot, contact, note, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
            createdAt,
          )
          .run();

        const row = await d1
          .prepare(
            `SELECT booking_code, role, student_name, grade, subject,
                    lesson_mode, preferred_slot, contact, status, created_at
             FROM tutoring_bookings WHERE booking_code = ? LIMIT 1`,
          )
          .bind(code)
          .first<BookingRow>();
        if (row) return toReceipt(row);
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
      `;
      if (rows[0]) return toReceipt(rows[0]);
    } catch (err) {
      const pgCode = (err as { code?: string })?.code;
      if (pgCode === "23505" && attempt < 2) continue;
      throw err;
    }
  }

  throw new Error("无法生成唯一预约码，请稍后重试");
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
