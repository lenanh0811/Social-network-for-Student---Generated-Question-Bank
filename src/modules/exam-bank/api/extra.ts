/**
 * Các API còn lại của Ngân hàng câu hỏi theo Swagger (bổ sung sau client.ts):
 * chủ đề môn học, thống kê ngân hàng, lớp học phần, dò trùng khi duyệt, Game 5 báo lỗi,
 * tìm trong bảng xếp hạng, kho luyện tập, AI tinh chỉnh dạng luồng (SSE).
 * Dữ liệu server (snake_case) được chuyển sang camelCase ngay trong file này.
 */
import { api } from '@/api/backend';
import { getApiBaseUrl } from '@/api/http';
import { getAccessToken } from '@/modules/auth-user/api/client';
import * as A from './adapters';
import type { AiSuggestion, Difficulty } from './types';

type Obj = Record<string, unknown>;
const num = (v: unknown) => (typeof v === 'number' ? v : Number(v ?? 0) || 0);
const str = (v: unknown) => (v === null || v === undefined ? undefined : String(v));
const difficultyOf = (d?: unknown): Difficulty | 'unclassified' | undefined =>
  d === 'EASY' ? 'easy' : d === 'MEDIUM' ? 'medium' : d === 'HARD' ? 'hard' : d === 'UNCLASSIFIED' ? 'unclassified' : undefined;

export interface Stat { easy: number; medium: number; hard: number; unclassified: number }
const toStat = (s?: Obj | null): Stat => ({
  easy: num(s?.easy_count), medium: num(s?.medium_count), hard: num(s?.hard_count), unclassified: num(s?.unclassified_count),
});

/** Phương án của câu hỏi khi xem đáp án (dò trùng, Game 5). */
export interface OptionView { key: string; text: string; correct: boolean; mediaUrl?: string }
const toOptions = (list: unknown): OptionView[] => (Array.isArray(list) ? list : []).map((o: Obj) => ({
  key: String(o.key ?? ''), text: String(o.text ?? ''), correct: !!o.is_correct, mediaUrl: str(o.media_url),
}));

// ───────── Chủ đề môn học ─────────
export interface Topic { id: string; name: string; active: boolean; version?: number }
const toTopic = (r: Obj): Topic => ({ id: String(r.id), name: String(r.name ?? ''), active: r.active !== false, version: r.version === undefined ? undefined : num(r.version) });

/** GET /subjects/{subjectId}/topics — chủ đề đang dùng của môn (ai đăng nhập cũng xem được). */
export const listSubjectTopics = (subjectId: string) =>
  api<Obj[]>('GET', `/subjects/${subjectId}/topics`).then((r) => (r ?? []).map(toTopic));

/** GET /lecturer/subjects/{subjectId}/topics — cả chủ đề đang dùng và đã ngừng, kèm phiên bản (để cập nhật). */
export const listManagedTopics = (subjectId: string) =>
  api<Obj[]>('GET', `/lecturer/subjects/${subjectId}/topics`).then((r) => (r ?? []).map(toTopic));

/** POST /lecturer/subjects/{subjectId}/topics */
export const createTopic = (subjectId: string, name: string, active = true) =>
  api<Obj>('POST', `/lecturer/subjects/${subjectId}/topics`, { body: { name: name.trim(), active } }).then(toTopic);

/** PUT /lecturer/subjects/{subjectId}/topics/{topicId} — cần gửi `version` vừa đọc để tránh ghi đè người khác. */
export const updateTopic = (subjectId: string, topic: Topic, patch: { name?: string; active?: boolean }) =>
  api<Obj>('PUT', `/lecturer/subjects/${subjectId}/topics/${topic.id}`, {
    body: { name: (patch.name ?? topic.name).trim(), active: patch.active ?? topic.active, version: topic.version },
  }).then(toTopic);

// ───────── Thống kê ngân hàng câu hỏi (trước khi sinh đề) ─────────
export interface BankSummary { total: number; statistic: Stat; topics: { id?: string; name: string; total: number; statistic: Stat }[] }

/** GET /lecturer/exams/question-bank/{subjectId}/summary */
export const getQuestionBankSummary = (subjectId: string) =>
  api<Obj>('GET', `/lecturer/exams/question-bank/${subjectId}/summary`).then((r): BankSummary => ({
    total: num(r.total_questions),
    statistic: toStat(r.statistic as Obj),
    topics: (Array.isArray(r.topics) ? r.topics : []).map((t: Obj) => ({
      id: str(t.topic_id), name: String(t.topic_name ?? 'Chưa phân loại chủ đề'), total: num(t.total_questions), statistic: toStat(t.statistic as Obj),
    })),
  }));

// ───────── Lớp học phần (giảng viên) ─────────
export interface CourseClassDetail {
  id: string; classCode: string; subjectCode?: string; subjectName: string; semesterName?: string; activeSemester?: boolean;
  lecturerName?: string; totalStudents: number; createdAt?: string;
}
export interface ClassStudent {
  userId: string; code: string; name: string; email?: string; className?: string; faculty?: string; major?: string; dateOfBirth?: string; enrolledAt?: string;
}
export interface AssignResult { enrolled: number; alreadyEnrolled: number; notFound: number; notFoundCodes: string[] }
export interface ActiveLecturer { id: string; name: string; email?: string; code?: string; faculty?: string }

/** GET /lecturer/course-classes/{courseClassId} */
export const getCourseClass = (id: string) =>
  api<Obj>('GET', `/lecturer/course-classes/${id}`).then((r): CourseClassDetail => ({
    id: String(r.course_class_id ?? id), classCode: String(r.class_code ?? ''), subjectCode: str(r.subject_code), subjectName: String(r.subject_name ?? ''),
    semesterName: str(r.semester_name), activeSemester: r.active_semester === undefined ? undefined : !!r.active_semester,
    lecturerName: str(r.lecturer_name), totalStudents: num(r.total_students), createdAt: str(r.created_at),
  }));

/** GET /lecturer/course-classes/{courseClassId}/students */
export const listClassStudents = (id: string) =>
  api<Obj[]>('GET', `/lecturer/course-classes/${id}/students`).then((r) => (r ?? []).map((s): ClassStudent => ({
    userId: String(s.user_id), code: String(s.student_code ?? ''), name: String(s.full_name ?? ''), email: str(s.email),
    className: str(s.class_name), faculty: str(s.school_faculty), major: str(s.major), dateOfBirth: str(s.date_of_birth), enrolledAt: str(s.enrolled_at),
  })));

/** POST /lecturer/course-classes/{courseClassId}/students — thêm bằng danh sách MSSV. */
export const assignStudents = (id: string, studentCodes: string[]) =>
  api<Obj>('POST', `/lecturer/course-classes/${id}/students`, { body: { student_codes: studentCodes } }).then((r): AssignResult => ({
    enrolled: num(r.total_enrolled), alreadyEnrolled: num(r.already_enrolled_count), notFound: num(r.not_found_count),
    notFoundCodes: Array.isArray(r.not_found_codes) ? r.not_found_codes.map(String) : [],
  }));

/** GET /lecturer/course-classes/lecturers — giảng viên đang hoạt động. */
export const listActiveLecturers = () =>
  api<Obj[]>('GET', '/lecturer/course-classes/lecturers').then((r) => (r ?? []).map((l): ActiveLecturer => ({
    id: String(l.id), name: String(l.full_name ?? ''), email: str(l.email), code: str(l.student_lecturer_code), faculty: str(l.school_faculty),
  })));

// ───────── Dò trùng khi duyệt (giảng viên) ─────────
export interface DuplicateMatch {
  questionId: string; content: string; imageUrls: string[]; options: OptionView[]; explanation?: string;
  /** Thao tác được phép trên câu trong ngân hàng: thu hồi hoặc đề nghị người có quyền xem xét. */
  bankAction?: 'WITHDRAW' | 'REQUEST_REVIEW'; reviewRequested: boolean; withdrawn: boolean;
}

/** GET /lecturer/sessions/{sessionId}/questions/{questionId}/duplicate-matches */
export const listDuplicateMatches = (sessionId: string, questionId: string) =>
  api<Obj[]>('GET', `/lecturer/sessions/${sessionId}/questions/${questionId}/duplicate-matches`).then((r) => (r ?? []).map((m): DuplicateMatch => ({
    questionId: String(m.question_id), content: String(m.content ?? ''), imageUrls: Array.isArray(m.image_urls) ? m.image_urls.map(String) : [],
    options: toOptions(m.options), explanation: str(m.explanation),
    bankAction: m.bank_action === 'WITHDRAW' || m.bank_action === 'REQUEST_REVIEW' ? m.bank_action : undefined,
    reviewRequested: !!m.review_requested, withdrawn: !!m.withdrawn,
  })));

/** POST …/duplicate-matches/{matchId}/resolve — thu hồi câu trong ngân hàng hoặc đề nghị xem xét lại. */
export const resolveDuplicateMatch = (sessionId: string, questionId: string, matchId: string, action: 'WITHDRAW' | 'REQUEST_REVIEW', reason?: string) =>
  api<unknown>('POST', `/lecturer/sessions/${sessionId}/questions/${questionId}/duplicate-matches/${matchId}/resolve`, {
    body: { action, reason: reason?.trim() || undefined },
  }).then(() => undefined);

/** POST /lecturer/questions/{questionId}/retry-duplicate-check */
export const retryDuplicateCheck = (questionId: string) =>
  api<unknown>('POST', `/lecturer/questions/${questionId}/retry-duplicate-check`).then(() => undefined);

// ───────── Game 5: Thợ săn lỗi ─────────
export type ReportStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED';
export interface ErrorReportItem {
  questionId: string; subjectName?: string; classCode?: string; content: string; reportCount: number; lastActivity?: string; confirmedError: boolean;
}
export interface ErrorReportDetail {
  questionId: string; subjectName?: string; classCode?: string; content: string; imageUrls: string[]; options: OptionView[]; explanation?: string; confirmedError: boolean;
  reports: { key: string; description?: string; createdAt?: string; status: ReportStatus; reviewedAt?: string; reviewNote?: string; staffRequest: boolean }[];
}
export interface MyErrorReport { questionId: string; sessionId?: string; subjectName?: string; content: string; description?: string; submittedAt?: string; reviewed: boolean }

/** GET /games/error-reports — câu hỏi bị báo lỗi (gom theo câu), trang tính từ 0. */
export const listErrorReports = (p: { status?: ReportStatus; classId?: string; q?: string; page?: number } = {}) =>
  api<Obj>('GET', '/games/error-reports', { query: { status: p.status, class_id: p.classId, q: p.q?.trim(), page: p.page ?? 0 } }).then((r) => ({
    items: (Array.isArray(r.items) ? r.items : []).map((x: Obj): ErrorReportItem => ({
      questionId: String(x.question_id), subjectName: str(x.subject_name), classCode: str(x.class_code), content: String(x.content ?? ''),
      reportCount: num(x.report_count), lastActivity: str(x.last_activity), confirmedError: !!x.confirmed_error,
    })),
    hasMore: !!r.has_more,
  }));

/** GET /games/error-reports/counts */
export const countErrorReports = () =>
  api<Obj>('GET', '/games/error-reports/counts').then((r) => ({ pending: num(r.pending), confirmed: num(r.confirmed), rejected: num(r.rejected) }));

/** GET /games/error-reports/mine — phiếu báo lỗi của tôi (không tiết lộ kết quả, chỉ biết đã xử lý hay chưa). */
export const listMyErrorReports = (page = 0) =>
  api<Obj>('GET', '/games/error-reports/mine', { query: { page } }).then((r) => ({
    items: (Array.isArray(r.items) ? r.items : []).map((x: Obj): MyErrorReport => ({
      questionId: String(x.question_id), sessionId: str(x.session_id), subjectName: str(x.subject_name), content: String(x.content ?? ''),
      description: str(x.description), submittedAt: str(x.submitted_at), reviewed: !!x.reviewed,
    })),
    hasMore: !!r.has_more,
  }));

/** GET /games/error-reports/{questionId} */
export const getErrorReport = (questionId: string) =>
  api<Obj>('GET', `/games/error-reports/${questionId}`).then((r): ErrorReportDetail => ({
    questionId: String(r.question_id ?? questionId), subjectName: str(r.subject_name), classCode: str(r.class_code), content: String(r.content ?? ''),
    imageUrls: Array.isArray(r.image_urls) ? r.image_urls.map(String) : [], options: toOptions(r.options), explanation: str(r.explanation),
    confirmedError: !!r.confirmed_error,
    reports: (Array.isArray(r.reports) ? r.reports : []).map((x: Obj) => ({
      key: String(x.report_key), description: str(x.description), createdAt: str(x.created_at),
      status: (x.status === 'CONFIRMED' || x.status === 'REJECTED' ? x.status : 'PENDING') as ReportStatus,
      reviewedAt: str(x.reviewed_at), reviewNote: str(x.review_note), staffRequest: !!x.staff_request,
    })),
  }));

/** POST /games/error-reports/{questionId}/review — xác nhận (có sai sót) hoặc bác bỏ một phiếu. */
export const reviewErrorReport = (questionId: string, reportKey: string, confirmed: boolean, notes?: string) =>
  api<unknown>('POST', `/games/error-reports/${questionId}/review`, { body: { report_key: reportKey, confirmed, notes: notes?.trim() || undefined } }).then(() => undefined);

// ───────── Bảng xếp hạng: tìm người ─────────
export interface RankEntry { rank: number; userId: string; userCode?: string; name: string; avatarUrl?: string; points: number; isMe: boolean }

/** GET /games/leaderboard/search */
export const searchLeaderboard = (q: string, period: 'SEMESTER' | 'SUBJECT' = 'SEMESTER', subjectId?: string, after?: string) =>
  api<Obj>('GET', '/games/leaderboard/search', {
    query: { q: q.trim(), period, subject_id: period === 'SUBJECT' ? subjectId : undefined, after },
  }).then((r) => ({
    entries: (Array.isArray(r.entries) ? r.entries : []).map((e: Obj): RankEntry => ({
      rank: num(e.rank), userId: String(e.user_id), userCode: str(e.user_code), name: String(e.full_name ?? ''), avatarUrl: str(e.avatar_url),
      points: num(e.total_points), isMe: !!e.is_current_user,
    })),
    after: str(r.after),
  }));

// ───────── Kho luyện tập ─────────
export interface PracticeSet {
  sessionId: string; code?: string; title: string; content?: string; subjectName?: string; subjectCode?: string;
  questionCount: number; createdAt?: string; reactCount: number; commentCount: number;
}

/** GET /sessions/practice-catalog — các bộ câu hỏi đã chốt, lọc theo môn / tiêu đề / mã phiên. */
export const listPracticeCatalog = (p: { subjectId?: string; q?: string; after?: string; limit?: number } = {}) =>
  api<Obj>('GET', '/sessions/practice-catalog', {
    query: { subject_id: p.subjectId, q: p.q?.trim().slice(0, 120), after: p.after, limit: p.limit ?? 20 },
  }).then((r) => {
    const pg = (r.pagination ?? {}) as Obj;
    return {
      items: (Array.isArray(r.contents) ? r.contents : []).filter((x: Obj) => x.session_id !== null && x.session_id !== undefined).map((x: Obj): PracticeSet => ({
        sessionId: String(x.session_id), code: str(x.session_code), title: String(x.title ?? x.session_code ?? 'Bộ câu hỏi'), content: str(x.content),
        subjectName: str(x.subject_name), subjectCode: str(x.subject_code), questionCount: num(x.question_counts), createdAt: str(x.created_at),
        reactCount: num(x.react_count), commentCount: num(x.comment_count),
      })),
      after: str(pg.after),
      hasNext: !!pg.has_next,
    };
  });

// ───────── AI tinh chỉnh dạng luồng (SSE) ─────────
/**
 * POST /questions/{id}/ai-refine/stream — nhận bản xem trước (`proposal`) rồi kết quả cuối (`complete`).
 * Dùng fetch trực tiếp vì api() không đọc được luồng sự kiện (ngoại lệ có chủ đích với QUY_UOC mục 2).
 * Trả về false nếu môi trường không hỗ trợ đọc luồng (vd. một số bản React Native) để màn hình dùng API thường.
 */
export async function aiRefineStream(
  questionId: string,
  prompt: string,
  handlers: { onProposal?: (s: AiSuggestion) => void; onComplete: (s: AiSuggestion) => void; onError: (message: string) => void },
  opts: { chatSessionId?: string; previousEditLogId?: string } = {},
): Promise<boolean> {
  const token = await getAccessToken();
  const res = await fetch(`${getApiBaseUrl('api/v1')}/questions/${questionId}/ai-refine/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({
      prompt: prompt.trim(), chat_session_id: opts.chatSessionId,
      previous_edit_log_id: opts.previousEditLogId ? Number(opts.previousEditLogId) : undefined,
    }),
  });
  if (!res.ok) {
    let message = `Lỗi máy chủ (HTTP ${res.status})`;
    try { message = (JSON.parse(await res.text()) as { message?: string }).message || message; } catch { /* không phải JSON */ }
    throw new Error(message);
  }
  const reader = res.body?.getReader?.();
  if (!reader) return false;
  const decoder = new TextDecoder();
  let buffer = '';
  const handle = (line: string) => {
    if (!line.startsWith('data:')) return;
    let event: { type?: string; data?: unknown };
    try { event = JSON.parse(line.slice(5).trim()); } catch { return; }
    if (event.type === 'proposal') handlers.onProposal?.(A.toAiSuggestion(event.data as A.RawAiRefine));
    else if (event.type === 'complete') handlers.onComplete(A.toAiSuggestion(event.data as A.RawAiRefine));
    else if (event.type === 'error') handlers.onError(String((event.data as Obj | undefined)?.message ?? 'AI gặp lỗi khi tinh chỉnh.'));
  };
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    lines.forEach((l) => handle(l.trim()));
  }
  if (buffer.trim()) handle(buffer.trim());
  return true;
}

export { difficultyOf };
