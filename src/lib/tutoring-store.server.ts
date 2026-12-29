import { randomBytes } from "node:crypto";
import { dbSource, getSql } from "@/lib/db";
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
  const bytes = randomBytes(4);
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

export async function getTutoringOverview(): Promise<TutoringOverview> {
  const sql = await getSql();

  const [countRows, noteRows, labRows] = await Promise.all([
    sql<{ count: number }>`SELECT count(*) AS count FROM tutoring_bookings`,
    sql<NoteMetricRow>`SELECT note_index, view_count, download_count FROM tutoring_note_metrics`,
    sql<LabMetricRow>`SELECT card_id, open_count, solve_count FROM tutoring_lab_metrics`,
  ]);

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
    totalBookings: Number(countRows[0]?.count ?? 0),
    notes,
    labs,
    dbSource,
  };
}

export async function createTutoringBooking(
  input: CreateBookingInput,
): Promise<BookingReceipt> {
  const sql = await getSql();

  // Retry once on rare booking_code collision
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
): Promise<BookingReceipt | null> {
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
): Promise<NoteMetric> {
  const sql = await getSql();
  const viewDelta = action === "view" ? 1 : 0;
  const downloadDelta = action === "download" ? 1 : 0;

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
): Promise<LabMetric> {
  const sql = await getSql();
  const openDelta = action === "open" ? 1 : 0;
  const solveDelta = action === "solve" ? 1 : 0;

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
