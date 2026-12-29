import { z } from "zod";

export const BOOKING_ROLES = ["student", "parent"] as const;
export type BookingRole = (typeof BOOKING_ROLES)[number];

export const GRADE_OPTIONS = ["高一", "高二", "高三"] as const;
export type GradeOption = (typeof GRADE_OPTIONS)[number];

export const SUBJECT_OPTIONS = [
  "高中数学",
  "高中物理",
  "高中化学",
  "数理化综合",
] as const;
export type SubjectOption = (typeof SUBJECT_OPTIONS)[number];

export const LESSON_MODE_OPTIONS = [
  "线上 1 对 1",
  "武汉面授",
  "贵州福泉面授",
  "精品小班",
] as const;
export type LessonModeOption = (typeof LESSON_MODE_OPTIONS)[number];

export const SLOT_OPTIONS = [
  "工作日晚上",
  "周六上午",
  "周六下午",
  "周日全天",
  "寒暑假集中",
] as const;
export type SlotOption = (typeof SLOT_OPTIONS)[number];

export const NOTE_INDICES = ["01", "02", "03", "04"] as const;
export type NoteIndex = (typeof NOTE_INDICES)[number];

export const LAB_CARD_IDS = [
  "nested-roots",
  "tangent-bound",
  "conic-eccentricity",
  "em-induction-rod",
  "magnetic-circle",
  "acid-delta-ph",
  "chem-equilibrium-vt",
  "circumscribed-sphere",
  "normal-three-sigma",
  "orbital-transfer",
  "ideal-transformer",
  "electrochem-ions",
] as const;
export type LabCardId = (typeof LAB_CARD_IDS)[number];

export const BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const createBookingSchema = z.object({
  role: z.enum(BOOKING_ROLES, {
    error: "请选择身份（学生或家长）",
  }),
  studentName: z
    .string()
    .trim()
    .min(1, "请填写学生称呼")
    .max(30, "称呼请控制在 30 字以内"),
  grade: z.enum(GRADE_OPTIONS, {
    error: "请选择所在年级",
  }),
  subject: z.enum(SUBJECT_OPTIONS, {
    error: "请选择辅导学科",
  }),
  lessonMode: z.enum(LESSON_MODE_OPTIONS, {
    error: "请选择上课方式",
  }),
  preferredSlot: z.enum(SLOT_OPTIONS, {
    error: "请选择方便试听的时段",
  }),
  contact: z
    .string()
    .trim()
    .min(3, "请填写微信号或手机号（至少 3 位）")
    .max(60, "联系方式请控制在 60 字以内"),
  note: z
    .string()
    .trim()
    .max(300, "补充说明请控制在 300 字以内")
    .optional()
    .default(""),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const bookingCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^MJ-[0-9]{6}-[A-Z0-9]{4}$/, "预约码格式应为 MJ-YYMMDD-XXXX");

export const noteIndexSchema = z.enum(NOTE_INDICES);
export const labCardIdSchema = z.enum(LAB_CARD_IDS);

export const trackNoteSchema = z.object({
  action: z.enum(["view", "download"]),
});

export const trackLabSchema = z.object({
  action: z.enum(["open", "solve"]),
});

export type BookingReceipt = {
  bookingCode: string;
  role: BookingRole;
  studentNameMasked: string;
  grade: GradeOption;
  subject: SubjectOption;
  lessonMode: LessonModeOption;
  preferredSlot: SlotOption;
  contactMasked: string;
  status: BookingStatus;
  createdAt: string;
};

export type NoteMetric = {
  noteIndex: NoteIndex;
  viewCount: number;
  downloadCount: number;
};

export type LabMetric = {
  cardId: LabCardId;
  openCount: number;
  solveCount: number;
};

export type TutoringOverview = {
  totalBookings: number;
  notes: Record<NoteIndex, NoteMetric>;
  labs: Record<LabCardId, LabMetric>;
  dbSource: "neon" | "pglite" | "d1";
};

export const adminLoginSchema = z.object({
  password: z.string().min(1, "请输入管理员口令").max(128),
});

export const adminUpdateBookingSchema = z
  .object({
    status: z.enum(BOOKING_STATUSES).optional(),
    teacherNotes: z.string().max(1000, "老师备注请控制在 1000 字以内").optional(),
  })
  .refine(
    (data) => data.status !== undefined || data.teacherNotes !== undefined,
    { message: "至少需要更新状态或备注中的一项" },
  );

export type AdminUpdateBookingInput = z.infer<typeof adminUpdateBookingSchema>;

export type AdminBookingRecord = {
  id: number;
  bookingCode: string;
  role: BookingRole;
  studentName: string;
  grade: GradeOption;
  subject: SubjectOption;
  lessonMode: LessonModeOption;
  preferredSlot: SlotOption;
  contact: string;
  note: string;
  teacherNotes: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
};

export type AdminBookingCounts = {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
};

export const NOTIFY_CHANNELS = ["ntfy", "webhook", "resend", "telegram"] as const;
export type NotifyChannel = (typeof NOTIFY_CHANNELS)[number];

export const notifySettingsSchema = z.object({
  ntfyEnabled: z.boolean(),
  ntfyServer: z.string().trim().max(200).default("https://ntfy.sh"),
  ntfyTopic: z.string().trim().max(120).default(""),
  webhookEnabled: z.boolean(),
  webhookUrl: z.string().trim().max(500).default(""),
  resendEnabled: z.boolean(),
  resendApiKey: z.string().trim().max(200).default(""),
  resendTo: z.string().trim().max(200).default(""),
  resendFrom: z.string().trim().max(200).default("onboarding@resend.dev"),
  telegramEnabled: z.boolean(),
  telegramBotToken: z.string().trim().max(200).default(""),
  telegramChatId: z.string().trim().max(100).default(""),
});

export type NotifySettings = z.infer<typeof notifySettingsSchema>;

export type NotifyLogItem = {
  id: number;
  bookingCode: string;
  channel: NotifyChannel;
  status: "ok" | "error";
  detail: string;
  createdAt: string;
};

export type NotifyEnvHints = {
  ntfy: boolean;
  webhook: boolean;
  resend: boolean;
  telegram: boolean;
};

export const adminTestNotifySchema = z.object({
  channel: z.enum(NOTIFY_CHANNELS).optional(),
});
