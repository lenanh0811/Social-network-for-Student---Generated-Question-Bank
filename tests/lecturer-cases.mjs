/**
 * Test case cần tài khoản giảng viên và minigame. Tách riêng để chạy được ở hai nơi:
 * - requirements.live.test.mjs: backend thật.
 * - lecturer-cases.mock.test.mjs: server giả lập, để biết test viết đúng Swagger khi chưa có tài khoản giảng viên.
 *
 * Duyệt phiên, tạo đề và dự đoán không hoàn tác được, nên với backend thật chỉ chạy khi đặt TEST_LECTURER=1 / TEST_GAMES=1.
 */
import assert from 'node:assert/strict';
import { accepted, rejected, show, Skip, waitFor } from './helpers.mjs';

const get = async (user, path) => {
  const r = await user.api('GET', path);
  accepted(r);
  return r.data;
};
const option = (i) => (key, k) => ({ key, text: `Lựa chọn ${key} của câu ${i}`, is_correct: k === 0 });
const points = async (user) => (await get(user, '/games/leaderboard?period=SEMESTER&limit=1')).my_rank?.total_points ?? 0;

/** Tên trường hoặc giá trị làm lộ câu hỏi do ai tạo (sinh viên hay AI). */
function leaks(value, at = '') {
  if (Array.isArray(value)) return value.flatMap((v, i) => leaks(v, `${at}[${i}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) =>
      (/^(source|origin|llm_generated|ai_generated|is_llm|is_ai)$/i.test(k) && v != null ? [`${at}.${k}`] : leaks(v, `${at}.${k}`)));
  }
  return value === 'LLM' || value === 'HOMO_SAPIENS' ? [at] : [];
}

/** `ctx`: { A, B, GV, text, onCleanup }. A, B là sinh viên; GV phụ trách ít nhất một lớp mà B đang học. */
export function createLecturerCases(ctx) {
  const { text, onCleanup } = ctx;
  /** Phiên dùng chung cho QB-03 đến QB-07 và GA-03: mở, sửa bằng AI, duyệt, tạo đề rồi báo lỗi. */
  let shared;
  let approved = false;

  const propose = async (cls, sources) => {
    const r = await ctx.B.api('POST', '/sessions/propose', {
      title: text('Phiên'), content: 'Dữ liệu test tự động', course_class_id: cls.course_class_id,
      questions: sources.map((llm, i) => ({
        content: text(`Câu ${i + 1}`), llm_generated: llm, confidence: 3, explanation: 'Dữ liệu test tự động', options: ['A', 'B', 'C', 'D'].map(option(i + 1)),
      })),
    });
    accepted(r);
    const id = r.data.session_id;
    const mine = await get(ctx.B, `/sessions/my-submissions/${id}`);
    return { id, path: `/sessions/my-submissions/${id}`, subjectId: mine.subject_id ?? cls.subject_id, classId: cls.course_class_id, q: mine.questions.map((x) => x.question_id) };
  };
  const enrolled = async () => (await get(ctx.B, '/sessions/my-enrolled-course-classes')).filter((c) => c.can_propose);

  const session = async () => {
    if (shared) return shared;
    const teaching = new Set((await get(ctx.GV, '/lecturer/course-classes/my-classes')).map((c) => c.course_class_id));
    const cls = (await enrolled()).find((c) => teaching.has(c.course_class_id));
    if (!cls) throw new Skip('Giảng viên không phụ trách lớp nào mà SV2 đang học');
    shared = await propose(cls, [false, true, false, true]);
    onCleanup(`Phiên ${shared.id}`, async () => {
      if ((await ctx.B.api('DELETE', shared.path)).ok) return;
      const r = await ctx.GV.api('POST', `/lecturer/sessions/${shared.id}/complete-review`); // không xoá được nữa thì chốt, câu còn chờ bị từ chối
      assert.ok(r.ok, show(r));
    });
    return shared;
  };
  const review = async (s) => get(ctx.GV, `/lecturer/sessions/${s.id}`);
  const inReview = async (s, i) => (await review(s)).items.find((x) => x.question_id === s.q[i]);

  return {
    'QB-03': async (step) => {
      const s = await session();
      await step('GV xem danh sách phiên chờ duyệt', 'Có phiên của SV2, không lộ nguồn gốc câu hỏi', async () => {
        const item = (await get(ctx.GV, `/lecturer/sessions/reviewable?limit=50&course_class_id=${s.classId}`)).items.find((x) => x.session_id === s.id);
        assert.ok(item, 'Không thấy phiên của SV2');
        assert.deepEqual(leaks(item), [], `Lộ ở ${leaks(item)}`);
      });
      await step('GV mở phiên có cả câu tự làm và câu AI', 'Đủ 4 câu, không lộ nguồn gốc câu hỏi', async () => {
        const data = await review(s);
        assert.equal(data.items.length, 4, `Có ${data.items.length} câu`);
        assert.deepEqual(leaks(data), [], `Lộ ở ${leaks(data)}`);
      });
    },

    'QB-04': async (step) => {
      const s = await session();
      await review(s);
      await step('SV2 xem lại phiên', 'Phiên đang duyệt (REVIEWING)', async () => {
        const { status } = await get(ctx.B, s.path);
        assert.equal(status, 'REVIEWING', `Trạng thái là ${status}`);
      });
      await step('SV2 sửa tiêu đề', 'Bị từ chối, tiêu đề giữ nguyên', async () => {
        const r = await ctx.B.api('PUT', s.path, { title: text('Sửa trộm') });
        assert.equal((await get(ctx.B, s.path)).title, text('Phiên'), 'Tiêu đề đã bị đổi');
        return rejected(r);
      });
      await step('SV2 xoá phiên', 'Bị từ chối', async () => rejected(await ctx.B.api('DELETE', s.path)));
    },

    'QB-06': async (step) => {
      const s = await session();
      const before = await inReview(s, 0);
      const ask = async (prompt, previous) => {
        const r = await ctx.GV.api('POST', `/questions/${s.q[0]}/ai-refine`, { prompt, ...(previous ? { previous_edit_log_id: previous } : {}) });
        accepted(r);
        return r.data;
      };
      const start = await ctx.GV.api('POST', `/questions/${s.q[0]}/ai-refine`, { prompt: 'Viết lại câu hỏi cho rõ ràng hơn, giữ nguyên đáp án đúng' });
      // Hết lượt gọi AI là do hạn mức của server lúc chạy, không nói lên backend đúng hay sai đề. Lỗi khác vẫn tính là không đạt.
      if (start.status === 503 && start.code === '2101') throw new Skip(`Dịch vụ AI của backend hết lượt, cần chạy lại sau: ${show(start)}`);
      let first;
      let second;
      await step('GV nhờ AI viết lại câu hỏi', 'Có bản đề xuất đủ nội dung và một đáp án đúng', async () => {
        accepted(start);
        first = start.data;
        const q = first.suggested_question;
        assert.ok(q?.content, `Không có nội dung: ${q?.refusal_reason ?? ''}`);
        assert.equal(q.options?.filter((o) => o.is_correct).length, 1, 'Không có đúng một đáp án đúng');
      });
      await step('Xem kết quả kiểm định ảo giác', 'Có kết luận và độ tin cậy', async () => {
        const audit = first?.hallucination_audit;
        assert.equal(typeof audit?.is_hallucinated, 'boolean', 'Không có is_hallucinated');
        assert.equal(typeof audit.confidence_score, 'number', 'Không có confidence_score');
      });
      await step('Chưa bấm áp dụng', 'Câu hỏi gốc không đổi', async () => assert.equal((await inReview(s, 0)).content, before.content));
      await step('GV chat tiếp dựa trên bản trước', 'Có bản đề xuất mới', async () => {
        second = await ask('Viết lời giải thích chi tiết hơn', first?.edit_log_id);
        assert.notEqual(second.edit_log_id, first?.edit_log_id, 'Vẫn là bản cũ');
      });
      await step('GV áp dụng bản mới', 'Câu hỏi đổi theo bản AI đề xuất', async () => {
        assert.ok(second, 'Không có bản đề xuất');
        accepted(await ctx.GV.api('POST', `/questions/${s.q[0]}/ai-apply`, { edit_log_id: second.edit_log_id, approve: true, audit_acknowledged: true }));
        assert.equal((await inReview(s, 0)).content, second.suggested_question.content, 'Nội dung chưa đổi');
      });
      await step('GV bỏ một bản đề xuất', 'Câu hỏi giữ nguyên', async () => {
        const now = (await inReview(s, 0)).content;
        const third = await ask('Đổi câu hỏi sang tiếng Anh');
        accepted(await ctx.GV.api('POST', `/questions/${s.q[0]}/ai-apply`, { edit_log_id: third.edit_log_id, approve: false }));
        assert.equal((await inReview(s, 0)).content, now, 'Nội dung đã bị đổi');
      });
    },

    'QB-05': async (step) => {
      const s = await session();
      await review(s);
      const [q1, q2, q3, q4] = s.q;
      const before = await points(ctx.B);
      const reason = 'Lý do từ chối của test';
      await step('SV2 tự duyệt câu của mình', 'HTTP 403', async () => rejected(await ctx.B.api('POST', '/lecturer/sessions/approve', { question_ids: [q1] }), [403]));
      await step('GV sửa lời giải của câu 2', 'Lời giải đổi', async () => {
        accepted(await ctx.GV.api('PUT', `/lecturer/questions/${q2}`, { explanation: text('GV đã sửa') }));
        assert.equal((await inReview(s, 1)).explanation, text('GV đã sửa'));
      });
      await step('GV duyệt câu 1, 2, 3', 'Được nhận', async () => accepted(await ctx.GV.api('POST', '/lecturer/sessions/approve', { question_ids: [q1, q2, q3] })));
      await step('GV đổi ý, từ chối câu 3 kèm lý do', 'Được nhận vì chưa chốt', async () =>
        accepted(await ctx.GV.api('POST', '/lecturer/sessions/reject', { question_ids: [q3], rejection_code: 'OTHER', reason })));
      await step('GV chốt phiên khi câu 4 chưa xét', 'Được nhận', async () => accepted(await ctx.GV.api('POST', `/lecturer/sessions/${s.id}/complete-review`)));
      await step('SV2 xem kết quả', 'Câu 1, 2 được duyệt; câu 3, 4 bị từ chối; câu 3 có lý do', async () => {
        const data = await get(ctx.B, s.path);
        const of = (id) => data.questions.find((x) => x.question_id === id);
        assert.equal(data.status, 'RESOLVED', `Trạng thái phiên là ${data.status}`);
        assert.deepEqual([q1, q2, q3, q4].map((id) => of(id)?.status), ['APPROVED', 'APPROVED', 'REJECTED', 'REJECTED']);
        assert.equal(of(q3).rejection_reason, reason, 'Không thấy lý do từ chối');
        approved = true;
      });
      await step('Xem điểm của SV2', 'Điểm tăng', async () => {
        const now = await waitFor(async () => { const p = await points(ctx.B); return p > before ? p : undefined; }, ctx.patience);
        assert.ok(now, `Điểm vẫn là ${before}`);
        return `${before} → ${now}`;
      });
      await step('GV từ chối câu 1 sau khi đã chốt', 'Bị từ chối', async () =>
        rejected(await ctx.GV.api('POST', '/lecturer/sessions/reject', { question_ids: [q1], rejection_code: 'OTHER', reason })));
    },

    'QB-07': async (step) => {
      const s = await session();
      if (!approved) throw new Skip('Cần QB-05 duyệt được câu hỏi trước');
      const bank = await get(ctx.GV, `/lecturer/exams/question-bank/${s.subjectId}/summary`);
      const make = (user, count, extra = {}) => user.api('POST', '/lecturer/exams/generate', {
        subject_id: s.subjectId, title: text('Đề'), question_count: count, class_ids: [s.classId], ...extra,
      });
      const ids = (r) => r.data.questions.map((q) => q.question_id);
      await step('SV2 tạo đề', 'HTTP 403', async () => rejected(await make(ctx.B, 1), [403]));
      await step('GV tạo đề ngẫu nhiên', 'Đủ số câu, không lặp câu', async () => {
        const n = Math.min(5, bank.total_questions);
        const r = await make(ctx.GV, n);
        accepted(r);
        assert.equal(new Set(ids(r)).size, n, `Có ${new Set(ids(r)).size} câu khác nhau, cần ${n}`);
      });
      await step('GV tạo đề lấy hết ngân hàng', 'Có câu vừa duyệt, không có câu bị từ chối', async () => {
        const r = await make(ctx.GV, bank.total_questions);
        accepted(r);
        const all = new Set(ids(r));
        assert.ok(all.has(s.q[0]) && all.has(s.q[1]), 'Thiếu câu vừa duyệt');
        assert.ok(!all.has(s.q[2]) && !all.has(s.q[3]), 'Có câu đã bị từ chối');
      });
      await step('GV tạo đề theo độ khó', 'Mọi câu đúng độ khó đã chọn', async () => {
        const [level, count] = Object.entries(bank.statistic).map(([k, v]) => [k.replace('_count', ''), v]).sort((x, y) => y[1] - x[1])[0];
        const difficulty = { easy: 0, medium: 0, hard: 0, unclassified: 0, [level]: 1 };
        const r = await make(ctx.GV, Math.min(3, count), { difficulty_distribution: difficulty });
        accepted(r);
        const wrong = r.data.questions.filter((q) => q.difficulty !== level.toUpperCase());
        assert.equal(wrong.length, 0, `${wrong.length} câu sai độ khó ${level}`);
        return `Độ khó ${level}, ${r.data.questions.length} câu`;
      });
    },

    'GA-02': async (step) => {
      const cls = (await enrolled())[0];
      assert.ok(cls, 'SV2 không có lớp nào được đề xuất');
      const s = await propose(cls, [false, false, true]);
      onCleanup(`Phiên ${s.id}`, async () => accepted(await ctx.B.api('DELETE', s.path)));
      const guess = (user) => user.api('POST', '/games/prediction/approved-questions', { session_id: s.id, predicted_llm_count: 1, predicted_human_count: 2 });
      await step('MG2: SV1 đoán phiên của SV2', 'Bị từ chối (chỉ đoán câu của chính mình)', async () => rejected(await guess(ctx.A)));
      await step('MG2: SV2 đoán phiên của mình', 'Được nhận', async () => accepted(await guess(ctx.B)));
      await step('MG2: SV2 đoán lại', 'Bị từ chối', async () => rejected(await guess(ctx.B)));

      const history = (await get(ctx.B, '/games/my-predictions?limit=50')).contents;
      const guessed = new Set(history.filter((p) => p.game_type === 'GAME_4_SUBJECT_BANK_SIZE').map((p) => p.target_id));
      const subjects = await get(ctx.B, '/subjects');
      const subject = subjects.find((x) => !guessed.has(x.subject_id));
      const bank = (id) => ctx.B.api('POST', '/games/prediction/bank-size', { subject_id: id, predicted_bank_size: 100 });
      if (subject) await step('MG4: SV2 đoán số câu trong ngân hàng của một môn', 'Được nhận', async () => accepted(await bank(subject.subject_id)));
      await step('MG4: SV2 đoán lại môn đã đoán', 'Bị từ chối (mỗi người một lần)', async () => rejected(await bank((subject ?? subjects[0]).subject_id)));
    },

    'GA-03': async (step) => {
      const s = await session();
      if (!approved) throw new Skip('Cần QB-05 duyệt được câu hỏi trước');
      const before = await points(ctx.B);
      const description = text('Câu này sai đáp án');
      const report = async (id) => (await get(ctx.GV, `/games/error-reports/${id}`)).reports.find((x) => x.description === description);
      await step('SV1 báo lỗi 2 câu đã vào ngân hàng', 'Được nhận', async () => {
        for (const id of s.q.slice(0, 2)) accepted(await ctx.A.api('PUT', `/questions/${id}/report`, { description }));
      });
      await step('GV xem phiếu báo lỗi', 'Thấy phiếu đang chờ', async () => {
        const found = await report(s.q[0]);
        assert.equal(found?.status, 'PENDING', found ? `Trạng thái là ${found.status}` : 'Không thấy phiếu');
      });
      await step('SV2 tự xử lý phiếu về câu của mình', 'Bị từ chối', async () =>
        rejected(await ctx.B.api('POST', `/games/error-reports/${s.q[0]}/review`, { report_key: (await report(s.q[0])).report_key, confirmed: false })));
      await step('GV xác nhận câu bị lỗi', 'Phiếu chuyển sang đã xác nhận', async () => {
        for (const id of s.q.slice(0, 2)) {
          accepted(await ctx.GV.api('POST', `/games/error-reports/${id}/review`, { report_key: (await report(id)).report_key, confirmed: true, notes: 'Test tự động' }));
        }
        assert.equal((await report(s.q[0])).status, 'CONFIRMED');
      });
      await step('Xem điểm của SV2 (chủ câu hỏi)', 'Điểm giảm', async () => {
        const now = await waitFor(async () => { const p = await points(ctx.B); return p < before ? { p } : undefined; }, ctx.patience);
        assert.ok(now, `Điểm vẫn là ${before}`);
        return `${before} → ${now.p}`;
      });
    },

    'GA-04': async (step) => {
      const r = await ctx.B.api('GET', '/games/prediction/active-session');
      if (!r.data?.questions) throw new Skip('Phiên Minigame 6 chỉ mở thứ Bảy, hôm nay chưa mở');
      const { session_id: id, questions } = r.data;
      await step('Xem các câu hỏi trong phiên', 'Ít nhất 7 câu, không lộ câu nào do AI tạo', async () => {
        assert.ok(questions.length >= 7, `Chỉ có ${questions.length} câu`);
        assert.deepEqual(leaks(questions), [], `Lộ ở ${leaks(questions)}`);
      });
      const submit = () => ctx.B.api('POST', '/games/prediction/submit', { minigame_session_id: id, selected_llm_question_ids: [questions[0].question_id] });
      await step('SV2 nộp dự đoán', 'Được nhận', async () => accepted(await submit()));
      await step('SV2 nộp lại', 'Bị từ chối (mỗi phiên một lần)', async () => rejected(await submit()));
    },
  };
}
