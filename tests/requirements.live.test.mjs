/**
 * Kiểm tra backend thật theo yêu cầu trong slide đề bài (bảng 4.2 của plan.md).
 *
 * Chạy: npm run test:requirements (cần .env, xem tests/helpers.mjs)
 * - Tạo dữ liệu có tiền tố [TEST] bằng tài khoản SV1, SV2 và tự dọn khi xong.
 * - Test hỏng nghĩa là backend khác đề: giữ nguyên kết quả, không sửa test cho đạt.
 * - Dự đoán minigame không rút lại được, nên chỉ gửi khi đặt TEST_GAMES=1.
 * - Duyệt phiên, tạo đề không hoàn tác được, nên chỉ chạy khi có GV_USER, GV_PASS và đặt TEST_LECTURER=1.
 * - Chạy riêng vài test case: TEST_ONLY=NO-01,QB-08 npm run test:requirements (không ghi đè báo cáo).
 *
 * Kết quả: tests/reports/requirements-report.live.md
 */
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, before } from 'node:test';
import { crc32, deflateSync } from 'node:zlib';
import { Client } from '@stomp/stompjs';
import { accepted, API, call, createSuite, env, rejected, show, signIn, Skip, sleep, waitFor } from './helpers.mjs';
import { createLecturerCases } from './lecturer-cases.mjs';

const { tc, onCleanup, cleanup, writeReport } = createSuite();
const TAG = '[TEST]';
const RUN = Date.now().toString(36);
const text = (s) => `${TAG} ${s} ${RUN}`;
const words = (n) => [TAG, ...Array(n - 1).fill('từ')].join(' ');

let A; // SV1
let B; // SV2
let GV;
let initial; // quan hệ SV1–SV2 trước khi test
const needA = () => (!A ? 'Thiếu SV_1_USER, SV_1_PASS trong .env' : undefined);
const needAB = () => needA() ?? (!B ? 'Thiếu SV_2_USER, SV_2_PASS trong .env' : undefined);
const needGV = () => needAB() ?? (!GV ? 'Chưa có tài khoản giảng viên (GV_USER, GV_PASS)'
  : env.TEST_LECTURER !== '1' ? 'Duyệt phiên và tạo đề không hoàn tác được, chỉ chạy khi đặt TEST_LECTURER=1' : undefined);
const needGames = () => needAB() ?? (env.TEST_GAMES !== '1' ? 'Dự đoán không rút lại được, chỉ chạy khi đặt TEST_GAMES=1' : undefined);
/** Test của giảng viên và minigame nằm ở lecturer-cases.mjs. */
const lecturer = createLecturerCases({ get A() { return A; }, get B() { return B; }, get GV() { return GV; }, text: (t) => text(t), onCleanup, patience: 30_000 });

// ───────── Tạo và xoá dữ liệu test ─────────
const newPost = (body) => ({ visibility: 'PUBLIC', post_type: 'SOCIAL_POST', media_urls: [], ...body });
async function createPost(user, body) {
  const r = await user.api('POST', '/posts', newPost(body));
  const id = r.data?.post_id;
  if (r.ok && id) {
    onCleanup(`Bài viết ${id}`, async () => {
      const del = await user.api('DELETE', `/posts/${id}`);
      assert.ok(del.ok || del.status === 404, show(del));
    });
  }
  return { r, id };
}
async function mustPost(user, body) {
  const { r, id } = await createPost(user, body);
  accepted(r);
  assert.ok(id, 'Không có post_id trong phản hồi');
  return id;
}
async function comment(user, postId, content) {
  const r = await user.api('POST', '/comments', { target_type: 'POST', target_id: postId, content });
  return { r, id: r.data?.comment_id };
}
const react = (user, targetId, reaction = 'LIKE', type = 'POST') =>
  user.api('POST', '/react', { target_type: type, target_id: targetId, reaction_type: reaction });
async function commentsOf(user, postId) {
  const r = await user.api('GET', `/comments?target_type=POST&target_id=${postId}&sort=newest&limit=50`);
  accepted(r);
  return r.data.items ?? [];
}

// ───────── Quan hệ giữa SV1 và SV2 ─────────
const relation = async (me, other) => {
  const r = await me.api('GET', `/users/${other.id}/relationship-stats`);
  accepted(r);
  return r.data.relationship_with_me;
};
/** Đưa quan hệ về "không có gì"; lỗi 404 (vốn không có) là bình thường. */
async function resetPair() {
  for (const [x, y] of [[A, B], [B, A]]) {
    await x.api('DELETE', `/blocks/${y.id}`);
    await x.api('DELETE', `/friendships/${y.id}`);
    await x.api('DELETE', `/friendships/requests/sent/${y.id}`);
  }
  await A.api('DELETE', `/follows/${B.id}`);
  await B.api('DELETE', `/follows/${A.id}`);
}
async function befriend() {
  accepted(await A.api('POST', '/friendships/request', { addressee_id: B.id }));
  accepted(await B.api('POST', '/friendships/accept', { requester_id: A.id }));
}
async function restorePair() {
  const [a, b] = [await relation(A, B), await relation(B, A)];
  const same = (now, was) => ['friend', 'following', 'blocked'].every((key) => now[key] === was[key]);
  if (same(a, initial.a) && same(b, initial.b)) return; // không test nào đụng tới quan hệ
  await resetPair();
  if (initial.a.friend) await befriend();
  for (const [me, other, was] of [[A, B, initial.a], [B, A, initial.b]]) {
    const now = await relation(me, other);
    if (was.following !== now.following) await me.api(was.following ? 'POST' : 'DELETE', `/follows/${other.id}`);
    if (was.blocked) await me.api('POST', `/blocks/${other.id}`);
  }
  for (const [me, other, was] of [[A, B, initial.a], [B, A, initial.b]]) {
    const now = await relation(me, other);
    for (const key of ['friend', 'following', 'blocked']) {
      assert.equal(now[key], was[key], `${me.name}: ${key} đang là ${now[key]}, ban đầu là ${was[key]}`);
    }
  }
}
/** Chạy `fn` khi SV1 đang chặn SV2, xong luôn bỏ chặn. */
async function whileBlocked(fn) {
  accepted(await A.api('POST', `/blocks/${B.id}`));
  try { await fn(); } finally { await A.api('DELETE', `/blocks/${B.id}`); }
}

// ───────── Tệp ảnh ─────────
function png(size, noise = false) {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4); head.set([8, 2], 8); // RGB 8 bit
  const row = 1 + size * 3;
  const raw = noise ? randomBytes(row * size) : Buffer.alloc(row * size, 120);
  for (let y = 0; y < size; y++) raw[y * row] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]);
}
/** Ảnh động 1×1, 2 khung hình. */
function animatedGif() {
  const frame = [0x21, 0xf9, 4, 0, 10, 0, 0, 0, 0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x44, 1, 0];
  return Buffer.from([...Buffer.from('GIF89a'), 1, 0, 1, 0, 0x80, 0, 0, 0, 0, 0, 255, 255, 255,
    0x21, 0xff, 11, ...Buffer.from('NETSCAPE2.0'), 3, 1, 0, 0, 0, ...frame, ...frame, 0x3b]);
}
function upload(user, buffer, name, type) {
  const form = new FormData();
  form.append('file', new Blob([buffer], { type }), name);
  form.append('purpose', 'POST');
  return user.api('POST', '/medias/upload?purpose=POST', form);
}
const mediaItem = (r) => {
  const m = Array.isArray(r.data) ? r.data[0] : r.data;
  return { key: m.key, url: m.url, type: 'IMAGE' };
};

// ───────── Realtime ─────────
async function connect(user) {
  const events = [];
  const errors = [];
  const client = new Client({
    webSocketFactory: () => new WebSocket(`${env.EXPO_PUBLIC_WS_URL.replace(/\/$/, '').replace(/^http/, 'ws')}/websocket`),
    connectHeaders: { Authorization: `Bearer ${user.token}` },
    reconnectDelay: 0,
  });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Hết giờ kết nối WebSocket')), 15_000);
    client.onConnect = () => { clearTimeout(timer); resolve(); };
    client.onStompError = (f) => { errors.push(f.headers.message ?? f.body); clearTimeout(timer); reject(new Error(errors.at(-1))); };
    client.onWebSocketError = () => { clearTimeout(timer); reject(new Error('Không mở được WebSocket')); };
    client.activate();
  });
  client.subscribe('/user/queue/messages', (f) => { try { events.push(JSON.parse(f.body)); } catch { /* bỏ qua */ } });
  await sleep(1000); // chờ server nhận SUBSCRIBE
  return {
    events, errors,
    send: (destination, body) => client.publish({ destination, body: JSON.stringify(body), headers: { 'content-type': 'application/json' } }),
    close: () => client.deactivate(),
  };
}
const has = (events, needle) => events.find((e) => JSON.stringify(e).includes(needle));
const kind = (events, type) => events.find((e) => String(e.event_type ?? '').toUpperCase().replace('-', '_') === type);
const chatMessage = (conversationId, content) =>
  ({ conversation_id: conversationId, content, message_type: 'TEXT', media_urls: [], reply_to_message_id: null });
async function messagesOf(user, conversationId) {
  const r = await user.api('GET', `/conversations/${conversationId}/messages?limit=30`);
  accepted(r);
  assert.ok(Array.isArray(r.data?.messages), 'Phản hồi không có danh sách messages');
  return r.data.messages;
}
/** Thu hồi mọi tin [TEST] mà `user` đã gửi. */
async function recallMessages(user, conversationId) {
  for (const m of await messagesOf(user, conversationId)) {
    if (Number(m.sender_id) === user.id && !m.revoked && m.content?.startsWith(TAG)) {
      accepted(await user.api('DELETE', `/messages/${m.message_id}`, { scope: 'EVERYONE' }));
    }
  }
}

// ───────── Dữ liệu [TEST] sót lại từ lần chạy bị ngắt giữa chừng ─────────
async function sweep(user) {
  const posts = (await user.api('GET', '/posts/me?limit=50')).data?.items ?? [];
  for (const p of posts) if (p.content?.startsWith(TAG)) await user.api('DELETE', `/posts/${p.post_id}`);
  const sessions = (await user.api('GET', '/sessions/my-submissions?limit=50')).data?.contents ?? [];
  for (const s of sessions) if (s.title?.startsWith(TAG)) await user.api('DELETE', `/sessions/my-submissions/${s.session_id}`);
}

before(async () => {
  assert.ok(API, 'Thiếu EXPO_PUBLIC_API_URL trong .env');
  A = await signIn('SV1', env.SV_1_USER, env.SV_1_PASS);
  B = await signIn('SV2', env.SV_2_USER, env.SV_2_PASS);
  GV = await signIn('GV', env.GV_USER, env.GV_PASS);
  for (const user of [A, B, GV].filter(Boolean)) {
    onCleanup(`Đăng xuất ${user.name}`, async () => accepted(await user.api('POST', '/auth/logout')));
  }
  for (const user of [A, B].filter(Boolean)) await sweep(user);
  if (A && B) {
    initial = { a: await relation(A, B), b: await relation(B, A) };
    onCleanup('Quan hệ SV1–SV2', restorePair);
  }
});

// ═════════ Tài khoản ═════════
tc('AU-01', 'Đăng nhập đúng thì nhận token, sai thì bị từ chối', async (step) => {
  const login = (body) => call('POST', '/auth/login', { body: { device_id: A.deviceId, platform: 'WEB', ...body } });
  await step('Đăng nhập đúng email, mật khẩu', 'Nhận access token', async () => {
    const r = await login({ email: env.SV_1_USER, password: env.SV_1_PASS });
    accepted(r);
    assert.ok(r.data.access_token, 'Không có access_token');
    A.token = r.data.access_token;
    A.api = (method, path, body) => call(method, path, { token: A.token, body });
    return `${show(r)}, có access token`;
  });
  await step('Đăng nhập sai mật khẩu', 'Bị từ chối', async () => rejected(await login({ email: env.SV_1_USER, password: 'SaiMatKhau1' })));
  await step('Đăng nhập thiếu mật khẩu', 'Bị từ chối', async () => rejected(await login({ email: env.SV_1_USER })));
}, needA);
tc('AU-02', 'Chưa đăng nhập thì không dùng được API', async (step) => {
  await step('Gọi GET /users/me không có token', 'HTTP 401', async () => rejected(await call('GET', '/users/me'), [401]));
  await step('Gọi GET /users/me với token giả', 'HTTP 401', async () => rejected(await call('GET', '/users/me', { token: 'abc.def.ghi' }), [401]));
  await step('Đăng bài không có token', 'HTTP 401', async () => rejected(await call('POST', '/posts', { body: newPost({ content: text('Không token') }) }), [401]));
});
tc('AC-01', 'Người dùng không tự xoá được tài khoản', async (step) => {
  await step('Tìm DELETE /users/me trong Swagger (không gọi thử)', 'Không có API này', async () => {
    const spec = await (await fetch(`${API}/docs/openapi.json`)).json();
    const found = Object.entries(spec.paths).some(([p, ops]) => p.endsWith('/users/me') && ops.delete);
    assert.ok(!found, 'Swagger có DELETE /users/me');
  });
});

// ═════════ Bài viết ═════════
tc('PO-01', 'Đăng, sửa, xoá bài của mình; không sửa, xoá được bài người khác', async (step) => {
  const id = await mustPost(A, { content: text('Bài gốc') });
  await step('SV2 xem bài của SV1', 'Xem được', async () => accepted(await B.api('GET', `/posts/${id}`)));
  await step('SV1 sửa bài', 'Nội dung đổi', async () => {
    accepted(await A.api('PUT', `/posts/${id}`, { content: text('Bài đã sửa'), media_urls: [], visibility: 'PUBLIC' }));
    const r = await A.api('GET', `/posts/${id}`);
    assert.equal(r.data?.content, text('Bài đã sửa'), 'Nội dung chưa đổi');
  });
  await step('SV2 sửa bài của SV1', 'Bị từ chối', async () =>
    rejected(await B.api('PUT', `/posts/${id}`, { content: text('Sửa trộm'), media_urls: [], visibility: 'PUBLIC' })));
  await step('SV2 xoá bài của SV1', 'Bị từ chối', async () => rejected(await B.api('DELETE', `/posts/${id}`)));
  await step('SV1 xoá bài', 'Không xem được nữa', async () => {
    accepted(await A.api('DELETE', `/posts/${id}`));
    return rejected(await A.api('GET', `/posts/${id}`));
  });
}, needAB);
tc('PO-02', 'Bài viết tối đa 500 từ', async (step) => {
  await step('Đăng bài 500 từ', 'Được nhận', async () => accepted((await createPost(A, { content: words(500) })).r));
  await step('Đăng bài 501 từ', 'Bị từ chối', async () => rejected((await createPost(A, { content: words(501) })).r));
}, needA);
tc('PO-03', 'Tối đa 4 ảnh, mỗi ảnh tối đa 4 MB, không nhận ảnh động', async (step) => {
  const images = [];
  for (let i = 0; i < 5; i++) {
    const r = await upload(A, png(8 + i), `test-${i}.png`, 'image/png');
    accepted(r);
    images.push(mediaItem(r));
  }
  await step('Đăng bài 4 ảnh', 'Được nhận, đủ 4 ảnh', async () => {
    const id = await mustPost(A, { content: text('Bốn ảnh'), media_urls: images.slice(0, 4) });
    const n = (await A.api('GET', `/posts/${id}`)).data?.media_urls?.length;
    assert.equal(n, 4, `Bài có ${n} ảnh`);
  });
  await step('Đăng bài 5 ảnh', 'Bị từ chối', async () =>
    rejected((await createPost(A, { content: text('Năm ảnh'), media_urls: images })).r));
  // Server có thể chặn lúc tải lên hoặc lúc đăng bài, chỗ nào cũng được.
  const blockedSomewhere = async (buffer, name, type) => {
    const up = await upload(A, buffer, name, type);
    if (!up.ok) return `Chặn khi tải lên: ${rejected(up)}`;
    const { r } = await createPost(A, { content: text(name), media_urls: [mediaItem(up)] });
    return `Chặn khi đăng bài: ${rejected(r)}`;
  };
  const big = png(1250, true);
  await step(`Đăng ảnh ${(big.length / 1024 / 1024).toFixed(1)} MB`, 'Bị từ chối', () => blockedSomewhere(big, 'test-lon.png', 'image/png'));
  await step('Đăng ảnh động GIF', 'Bị từ chối', () => blockedSomewhere(animatedGif(), 'test-dong.gif', 'image/gif'));
}, needA);
tc('PO-04', 'Bài viết chỉ có chế độ công khai', async (step) => {
  for (const visibility of ['FRIENDS', 'ONLY_ME']) {
    await step(`Đăng bài với visibility ${visibility}`, 'Bị từ chối', async () =>
      rejected((await createPost(A, { content: text(visibility), visibility })).r));
  }
}, needA);

// ═════════ Bình luận ═════════
tc('CM-01', 'Bình luận tối đa 500 từ', async (step) => {
  const post = await mustPost(A, { content: text('Bài để bình luận') });
  await step('Bình luận 500 từ', 'Được nhận', async () => accepted((await comment(A, post, words(500))).r));
  await step('Bình luận 501 từ', 'Bị từ chối', async () => rejected((await comment(A, post, words(501))).r));
}, needA);
tc('CM-02', 'Chủ bài viết không xoá được bình luận của người khác', async (step) => {
  const post = await mustPost(A, { content: text('Bài có bình luận') });
  const c = await comment(B, post, text('Bình luận của SV2'));
  accepted(c.r);
  await step('SV1 (chủ bài) xoá bình luận của SV2', 'Bị từ chối', async () => rejected(await A.api('DELETE', `/comments/${c.id}`)));
  await step('SV2 xoá bình luận của mình', 'Xoá được, không còn trong danh sách', async () => {
    accepted(await B.api('DELETE', `/comments/${c.id}`));
    const left = (await commentsOf(A, post)).find((x) => x.comment_id === c.id);
    assert.ok(!left?.content?.includes('Bình luận của SV2'), 'Nội dung bình luận vẫn còn');
  });
}, needAB);
tc('CM-03', 'Chủ bình luận không sửa được bình luận', async (step) => {
  const post = await mustPost(A, { content: text('Bài thử sửa bình luận') });
  const c = await comment(A, post, text('Bình luận gốc'));
  accepted(c.r);
  await step('SV1 gọi PUT /comments/{id} với bình luận của mình', 'Bị từ chối', async () =>
    rejected(await A.api('PUT', `/comments/${c.id}`, { content: text('Bình luận đã sửa') })));
}, needA);

// ═════════ Thích ═════════
tc('RE-01', 'Thích, bỏ thích, đếm đúng; chỉ có một cảm xúc là thích', async (step) => {
  const post = await mustPost(A, { content: text('Bài để thích') });
  const count = async () => (await A.api('GET', `/posts/${post}`)).data?.react_count;
  await step('SV1 và SV2 cùng thích', 'Số lượt thích là 2', async () => {
    accepted(await react(A, post));
    accepted(await react(B, post));
    const n = await waitFor(async () => (await count()) === 2 && 2, 5000);
    assert.equal(n ?? (await count()), 2, `Số lượt thích là ${await count()}`);
  });
  await step('SV2 bấm thích lần nữa', 'Bỏ thích, còn 1', async () => {
    accepted(await react(B, post));
    const n = await waitFor(async () => (await count()) === 1 && 1, 5000);
    assert.equal(n ?? (await count()), 1, `Số lượt thích là ${await count()}`);
  });
  for (const type of ['LOVE', 'WOW']) {
    await step(`SV2 gửi cảm xúc ${type}`, 'Bị từ chối', async () => rejected(await react(B, post, type)));
  }
}, needAB);
tc('RE-02', 'Không bày tỏ cảm xúc cho bình luận được', async (step) => {
  const post = await mustPost(A, { content: text('Bài thử thích bình luận') });
  const c = await comment(A, post, text('Bình luận'));
  accepted(c.r);
  await step('Gửi LIKE vào bình luận', 'Bị từ chối', async () => rejected(await react(A, c.id, 'LIKE', 'COMMENT')));
}, needA);

// ═════════ Bảng tin & tìm kiếm (SV1 và SV2 đang là bạn) ═════════
/** Đọc bảng tin, trả các bài của người dùng (bỏ thông báo hệ thống). */
async function readFeed(user, pages) {
  const items = [];
  let after = '';
  for (let i = 0; i < pages; i++) {
    const r = await user.api('GET', `/activity-feeds?limit=20${after && `&after=${encodeURIComponent(after)}`}`);
    accepted(r);
    items.push(...r.data.items);
    after = r.data.pagination?.after;
    if (!after || r.data.pagination?.has_next === false) break;
  }
  return items;
}
const actorId = (item) => Number(item.actor?.user_id ?? 0);
tc('FE-01', 'Bảng tin hiện bài của bạn bè trước, rồi đến người khác, theo thời gian', async (step) => {
  await resetPair();
  const strangerPost = await mustPost(B, { content: text('Bài của người lạ') });
  await step('SV2 chưa là bạn, đăng bài công khai; SV1 đọc hết bảng tin', 'Có bài của SV2 (ở phần sau)', async () => {
    const found = await waitFor(async () => (await readFeed(A, 10)).some((x) => Number(x.target_id) === strangerPost), 20_000, 3000);
    assert.ok(found, 'Không thấy bài của người chưa kết bạn sau 20 giây');
  });
  await befriend();
  const post = await mustPost(B, { content: text('Bài của bạn bè') });
  const friends = new Set(((await A.api('GET', '/friendships?limit=50')).data?.items ?? []).map((f) => Number(f.user_id)));
  let feed = [];
  await step('SV2 đăng bài, SV1 mở bảng tin', 'Có bài của SV2', async () => {
    const found = await waitFor(async () => {
      feed = (await readFeed(A, 10)).filter((x) => actorId(x) && actorId(x) !== A.id);
      return feed.some((x) => Number(x.target_id) === post);
    }, 20_000, 3000);
    assert.ok(found, 'Không thấy bài của SV2');
    return `Bài của SV2 ở vị trí ${feed.findIndex((x) => Number(x.target_id) === post) + 1} trong ${feed.length} bài của người dùng`;
  });
  await step('So thứ tự bài của bạn bè và người khác', 'Mọi bài của bạn bè nằm trước', () => {
    const firstOther = feed.findIndex((x) => !friends.has(actorId(x)));
    const nFriend = feed.filter((x) => friends.has(actorId(x))).length;
    assert.ok(firstOther >= 0 && nFriend > 0, `Không đủ dữ liệu để so: ${nFriend} bài bạn bè, ${feed.length - nFriend} bài người khác`);
    const late = feed.slice(firstOther).filter((x) => friends.has(actorId(x))).length;
    assert.equal(late, 0, `${late}/${nFriend} bài của bạn bè nằm sau bài của người khác`);
    return `${nFriend} bài bạn bè, ${feed.length - nFriend} bài người khác`;
  });
  await step('So thời gian trong từng nhóm', 'Mới trước, cũ sau', () => {
    for (const isFriend of [true, false]) {
      const times = feed.filter((x) => friends.has(actorId(x)) === isFriend).map((x) => Date.parse(x.created_at));
      const wrong = times.filter((t, i) => i && t > times[i - 1]).length;
      assert.equal(wrong, 0, `${wrong} bài của ${isFriend ? 'bạn bè' : 'người khác'} sai thứ tự thời gian`);
    }
  });
}, needAB);
tc('SE-01', 'Tìm "đội bóng Nam Việt đá" ra bài có "đội bóng Việt Nam đá"', async (step) => {
  const post = await mustPost(A, { content: text('đội bóng Việt Nam đá') });
  await step('Tìm bằng từ khoá đảo thứ tự', 'Có bài vừa đăng', async () => {
    let r;
    const start = Date.now();
    const found = await waitFor(async () => {
      r = await A.api('GET', `/search?query=${encodeURIComponent('đội bóng Nam Việt đá')}&type=POST&limit=50`);
      accepted(r);
      return JSON.stringify(r.data).match(new RegExp(`"(post_id|id|target_id)":"?${post}\\b`));
    }, 30_000, 2000);
    assert.ok(found, 'Không thấy bài vừa đăng sau 30 giây');
    return `Thấy sau ${Math.round((Date.now() - start) / 1000)} giây`;
  });
}, needA);

// ═════════ Chat 1-1 ═════════
let conversationId;
tc('CH-01', 'Chat 1-1 theo thời gian thực, có báo đang nhập và đã đọc', async (step) => {
  await resetPair();
  await befriend();
  const conv = await A.api('POST', '/conversations/direct', { target_user_id: B.id });
  accepted(conv);
  conversationId = Number(conv.data.conversation_id);
  onCleanup('Tin nhắn [TEST]', async () => { await recallMessages(A, conversationId); await recallMessages(B, conversationId); });
  const a = await connect(A);
  const b = await connect(B).catch(async (e) => { await a.close(); throw e; });
  try {
    const content = text('Chào SV2');
    await step('SV1 gửi tin', 'SV2 nhận ngay qua WebSocket', async () => {
      const start = Date.now();
      a.send('/app/chat.send', chatMessage(conversationId, content));
      assert.ok(await waitFor(() => has(b.events, content), 10_000, 50), 'SV2 không nhận được tin sau 10 giây');
      return `Nhận sau ${Date.now() - start} ms`;
    });
    await step('SV2 mở lịch sử chat', 'Có tin vừa gửi', async () => {
      assert.ok((await messagesOf(B, conversationId)).some((m) => m.content === content), 'Không thấy tin trong lịch sử');
    });
    await step('SV1 báo đang nhập', 'SV2 nhận sự kiện', async () => {
      a.send('/app/chat.typing', { conversation_id: conversationId, typing: true });
      assert.ok(await waitFor(() => kind(b.events, 'TYPING_STATUS'), 10_000, 50), 'SV2 không nhận được');
    });
    await step('SV2 báo đã đọc', 'SV1 nhận sự kiện', async () => {
      const m = (await messagesOf(B, conversationId)).find((x) => x.content === content);
      assert.ok(m, 'Không có tin để đọc');
      b.send('/app/chat.read', { conversation_id: conversationId, message_id: m.message_id });
      assert.ok(await waitFor(() => kind(a.events, 'MESSAGE_READ'), 10_000, 50), 'SV1 không nhận được');
    });
  } finally {
    await Promise.all([a.close(), b.close()]);
  }
}, needAB);
tc('CH-02', 'Chưa cho phép lập nhóm nhiều người cùng chat', async (step) => {
  await step('Tìm POST /conversations/group trong Swagger (không gọi thử)', 'Không có API này', async () => {
    const spec = await (await fetch(`${API}/docs/openapi.json`)).json();
    assert.ok(!Object.entries(spec.paths).some(([p, ops]) => p.endsWith('/conversations/group') && ops.post), 'Swagger có POST /conversations/group');
  });
});

// ═════════ Bạn bè ═════════
tc('FR-01', 'Gửi, rút, từ chối, nhận lời mời kết bạn; huỷ kết bạn', async (step) => {
  await resetPair();
  const pending = async () => (await relation(A, B)).friend_request_status === 'PENDING';
  const invite = () => A.api('POST', '/friendships/request', { addressee_id: B.id });
  await step('SV1 tự kết bạn với mình', 'Bị từ chối', async () => rejected(await A.api('POST', '/friendships/request', { addressee_id: A.id })));
  await step('SV1 gửi lời mời', 'Lời mời đang chờ', async () => { accepted(await invite()); assert.ok(await pending(), 'Không ở trạng thái chờ'); });
  await step('SV1 rút lời mời', 'Hết lời mời', async () => {
    accepted(await A.api('DELETE', `/friendships/requests/sent/${B.id}`));
    assert.ok(!(await pending()), 'Lời mời vẫn còn');
  });
  await step('SV1 gửi lại, SV2 từ chối', 'Không thành bạn', async () => {
    accepted(await invite());
    accepted(await B.api('POST', '/friendships/decline', { requester_id: A.id }));
    assert.equal((await relation(A, B)).friend, false, 'Vẫn thành bạn');
  });
  await step('SV1 gửi lại, SV2 nhận', 'Thành bạn cả hai phía', async () => {
    await befriend();
    assert.ok((await relation(A, B)).friend && (await relation(B, A)).friend, 'Chưa thành bạn');
  });
  await step('SV1 huỷ kết bạn', 'Hết là bạn cả hai phía', async () => {
    accepted(await A.api('DELETE', `/friendships/${B.id}`));
    assert.ok(!(await relation(A, B)).friend && !(await relation(B, A)).friend, 'Vẫn là bạn');
  });
}, needAB);

// ═════════ Chặn ═════════
tc('BL-01', 'Chặn một người thì hết là bạn bè', async (step) => {
  await resetPair();
  await befriend();
  await whileBlocked(() => step('SV1 chặn SV2 khi đang là bạn', 'Hết là bạn', async () => {
    const now = await relation(A, B);
    assert.equal(now.blocked, true, 'Chưa ghi nhận chặn');
    assert.equal(now.friend, false, 'Vẫn là bạn');
  }));
  await step('SV1 bỏ chặn', 'Không tự thành bạn lại', async () => {
    const now = await relation(A, B);
    assert.ok(!now.blocked && !now.friend, `blocked=${now.blocked}, friend=${now.friend}`);
  });
}, needAB);
tc('BL-02', 'Chặn thì hai người không nhắn tin và không xem trang cá nhân của nhau', async (step) => {
  if (!conversationId) {
    const conv = await A.api('POST', '/conversations/direct', { target_user_id: B.id });
    accepted(conv);
    conversationId = Number(conv.data.conversation_id);
    onCleanup('Tin nhắn [TEST]', async () => { await recallMessages(A, conversationId); await recallMessages(B, conversationId); });
  }
  await whileBlocked(async () => {
    for (const [me, other] of [[A, B], [B, A]]) {
      const who = me === A ? 'người chặn' : 'người bị chặn';
      await step(`${me.name} (${who}) xem hồ sơ ${other.name}`, 'Bị từ chối', async () => rejected(await me.api('GET', `/users/${other.id}`)));
      await step(`${me.name} (${who}) xem bài trên trang ${other.name}`, 'Bị từ chối hoặc trống', async () => {
        const r = await me.api('GET', `/users/${other.id}/posts?limit=20`);
        if (!r.ok) return rejected(r);
        assert.equal(r.data?.items?.length ?? 0, 0, `Thấy ${r.data?.items?.length} bài`);
        return `${show(r)}, danh sách trống`;
      });
    }
    const sockets = await Promise.all([connect(A), connect(B)]);
    try {
      for (const [from, to] of [[0, 1], [1, 0]]) {
        const [me, other] = from ? [B, A] : [A, B];
        await step(`${me.name} nhắn cho ${other.name}`, `${other.name} không nhận được`, async () => {
          const content = text(`Tin khi bị chặn từ ${me.name}`);
          sockets[from].send('/app/chat.send', chatMessage(conversationId, content));
          await sleep(4000);
          assert.ok(!has(sockets[to].events, content), `${other.name} vẫn nhận được tin qua WebSocket`);
          assert.ok(!(await messagesOf(other, conversationId)).some((m) => m.content === content), `${other.name} thấy tin trong lịch sử`);
        });
      }
    } finally {
      await Promise.all(sockets.map((s) => s.close()));
    }
  });
}, needAB);
tc('BL-03', 'Người chặn không thấy bình luận cũ của người bị chặn, nhưng bình luận không bị xoá', async (step) => {
  const post = await mustPost(A, { content: text('Bài có bình luận cũ') });
  const content = text('Bình luận cũ của SV2');
  accepted((await comment(B, post, content)).r);
  accepted(await react(B, post));
  const visible = async () => (await commentsOf(A, post)).some((c) => c.content === content);
  await step('SV1 xem bình luận trước khi chặn', 'Thấy bình luận của SV2', async () => assert.ok(await visible(), 'Không thấy'));
  await whileBlocked(() => step('SV1 chặn SV2 rồi xem lại', 'Không thấy bình luận của SV2', async () => assert.ok(!(await visible()), 'Vẫn thấy')));
  await step('SV1 bỏ chặn rồi xem lại', 'Thấy lại bình luận và lượt thích', async () => {
    assert.ok(await visible(), 'Bình luận đã mất');
    const n = (await A.api('GET', `/posts/${post}`)).data?.react_count;
    assert.equal(n, 1, `Số lượt thích là ${n}`);
  });
}, needAB);
tc('BL-04', 'Bảng tin không có bài của người bị chặn; bỏ chặn rồi chặn lại được ngay', async (step) => {
  await resetPair();
  await befriend();
  const post = await mustPost(B, { content: text('Bài của người bị chặn') });
  const inFeed = async () => (await readFeed(A, 3)).some((x) => Number(x.target_id) === post);
  await step('SV1 mở bảng tin trước khi chặn', 'Có bài của SV2', async () => assert.ok(await waitFor(inFeed, 20_000, 3000), 'Không thấy bài'));
  await whileBlocked(async () => {
    await step('SV1 chặn SV2 rồi mở bảng tin', 'Không còn bài của SV2', async () => {
      const gone = await waitFor(async () => !(await inFeed()), 10_000, 2000);
      assert.ok(gone, 'Vẫn thấy bài của SV2');
      assert.ok(!(await readFeed(A, 10)).some((x) => actorId(x) === B.id), 'Vẫn còn bài khác của SV2');
    });
    await step('SV1 mở thẳng bài của SV2', 'Bị từ chối', async () => rejected(await A.api('GET', `/posts/${post}`)));
    await step('SV1 bỏ chặn rồi chặn lại ngay', 'Chặn được', async () => {
      accepted(await A.api('DELETE', `/blocks/${B.id}`));
      return accepted(await A.api('POST', `/blocks/${B.id}`));
    });
  });
}, needAB);

// ═════════ Thông báo và lịch sử tìm kiếm ═════════
tc('NO-01', 'Có thông báo khi người khác bình luận, thích bài của mình; đánh dấu được đã đọc', async (step) => {
  const inbox = async () => { const r = await A.api('GET', '/notifications?limit=30'); accepted(r); return r.data; };
  const seen = new Set((await inbox()).items.map((n) => n.notification_id));
  const id = await mustPost(A, { content: text('Bài để thử thông báo') });
  const about = async (type) => (await inbox()).items.find((n) => !seen.has(n.notification_id) && n.target?.target_id === id && (!type || n.type === type));
  let note;
  await step('SV2 bình luận bài của SV1', 'SV1 có thông báo chưa đọc', async () => {
    accepted((await comment(B, id, text('Bình luận'))).r);
    note = await waitFor(() => about('NEW_COMMENT'), 20_000);
    assert.ok(note, 'Sau 20 giây không thấy thông báo');
    assert.equal(note.read_at, null, 'Thông báo mới mà đã đọc');
  });
  await step('SV1 đánh dấu đã đọc', 'Thông báo đã đọc, số chưa đọc giảm', async () => {
    assert.ok(note, 'Không có thông báo để thử');
    const before = (await inbox()).unread_count;
    accepted(await A.api('POST', `/notifications/${note.notification_id}/read`));
    const now = await inbox();
    assert.ok(now.items.find((n) => n.notification_id === note.notification_id)?.read_at, 'Vẫn là chưa đọc');
    assert.equal(now.unread_count, before - 1, `Số chưa đọc: ${before} → ${now.unread_count}`);
  });
  await step('SV2 thích bài của SV1', 'SV1 có thông báo mới', async () => {
    accepted(await react(B, id));
    const like = await waitFor(async () => {
      const n = await about();
      return n && (n.type !== 'NEW_COMMENT' || !n.read_at) ? n : undefined;
    }, 20_000);
    assert.ok(like, 'Sau 20 giây không thấy thông báo');
  });
}, needAB);
tc('NO-02', 'Bật, tắt được thông báo đẩy theo loại', async (step) => {
  const settings = async () => { const r = await A.api('GET', '/settings/push'); accepted(r); return r.data; };
  const { social_trial: _, ...initialPush } = await settings();
  onCleanup('Cài đặt thông báo', async () => accepted(await A.api('PUT', '/settings/push', initialPush)));
  await step('SV1 đổi mục "lời mời kết bạn"', 'Lưu đúng, các mục khác giữ nguyên', async () => {
    const want = { ...initialPush, invitations: !initialPush.invitations };
    accepted(await A.api('PUT', '/settings/push', want));
    const { social_trial: __, ...now } = await settings();
    assert.deepEqual(now, want, 'Cài đặt sau khi lưu không khớp');
  });
}, needA);
tc('SE-02', 'Lưu và xoá được lịch sử tìm kiếm', async (step) => {
  const query = text('tìm kiếm');
  const saved = async () => (await A.api('GET', '/search/saved')).data.saved_searches.find((x) => x.query_text === query);
  onCleanup('Lịch sử tìm kiếm', async () => { const x = await saved(); if (x) accepted(await A.api('DELETE', `/search/saved/${x.saved_search_id}`)); });
  await step('SV1 tìm một từ khoá', 'Có trong lịch sử', async () => {
    accepted(await A.api('POST', '/search/saved', { query }));
    assert.ok(await waitFor(saved, 10_000), 'Không thấy trong lịch sử');
  });
  await step('SV1 xoá từ khoá đó', 'Không còn trong lịch sử', async () => {
    const x = await saved();
    accepted(await A.api('DELETE', `/search/saved/${x.saved_search_id}`));
    assert.ok(!(await saved()), 'Vẫn còn');
  });
}, needA);

// ═════════ Ngân hàng câu hỏi ═════════
const question = (i, note = '') => ({
  content: text(`Câu ${i}${note}`), llm_generated: false, confidence: 3, explanation: 'Dữ liệu test tự động',
  options: ['A', 'B', 'C', 'D'].map((key, k) => ({ key, text: `Lựa chọn ${key} của câu ${i}`, is_correct: k === 0 })),
});
tc('QB-01', 'Sinh viên đề xuất, sửa, xoá phiên khi chưa được duyệt', async (step) => {
  const classes = await B.api('GET', '/sessions/my-enrolled-course-classes');
  accepted(classes);
  const cls = classes.data.find((c) => c.can_propose);
  assert.ok(cls, 'SV2 không có lớp nào được đề xuất');
  const body = { title: text('Phiên'), content: 'Dữ liệu test tự động, sẽ xoá ngay', course_class_id: cls.course_class_id, questions: [1, 2, 3].map((i) => question(i)) };
  let id;
  const path = () => `/sessions/my-submissions/${id}`;
  await step('SV2 đề xuất phiên chỉ có 2 câu', 'Bị từ chối (tối thiểu 3 câu)', async () => {
    const r = await B.api('POST', '/sessions/propose', { ...body, questions: body.questions.slice(0, 2) });
    if (r.data?.session_id) await B.api('DELETE', `/sessions/my-submissions/${r.data.session_id}`);
    return rejected(r);
  });
  await step('SV2 đề xuất phiên 3 câu', 'Phiên ở trạng thái chờ duyệt', async () => {
    const r = await B.api('POST', '/sessions/propose', body);
    accepted(r);
    id = r.data.session_id;
    onCleanup(`Phiên đề xuất ${id}`, async () => {
      const del = await B.api('DELETE', path());
      assert.ok(del.ok || del.status === 404, show(del));
    });
    const status = (await B.api('GET', path())).data?.status;
    assert.equal(status, 'PENDING', `Trạng thái là ${status}`);
  });
  if (!id) return;
  await step('SV1 xoá phiên của SV2', 'Bị từ chối', async () => rejected(await A.api('DELETE', path())));
  await step('SV2 sửa tiêu đề và câu hỏi', 'Nội dung đổi', async () => {
    const current = (await B.api('GET', path())).data;
    const questions = current.questions.map((q, i) => ({ question_id: q.question_id, ...question(i + 1, ' đã sửa'), llm_generated: undefined, source: 'HOMO_SAPIENS' }));
    accepted(await B.api('PUT', path(), { ...body, title: text('Phiên đã sửa'), questions }));
    const next = (await B.api('GET', path())).data;
    assert.equal(next.title, text('Phiên đã sửa'), 'Tiêu đề chưa đổi');
    assert.ok(next.questions.length === 3 && next.questions.every((q) => q.content.includes('đã sửa')), 'Câu hỏi chưa đổi');
  });
  await step('SV2 xoá phiên', 'Không xem được nữa', async () => {
    accepted(await B.api('DELETE', path()));
    return rejected(await B.api('GET', path()));
  });
}, needAB);
tc('QB-02', 'Sinh viên không dùng được chức năng của giảng viên', async (step) => {
  for (const path of ['/lecturer/sessions/reviewable', '/lecturer/exams/my-exams', '/lecturer/course-classes/my-classes', '/lecturer/questions/export']) {
    await step(`SV2 gọi GET ${path}`, 'HTTP 403', async () => rejected(await B.api('GET', path), [403]));
  }
}, needAB);

// QB-06 chạy trước QB-05 vì chốt phiên rồi thì không sửa bằng AI được nữa.
tc('QB-03', 'Giảng viên không biết câu hỏi do sinh viên tự làm hay do AI', lecturer['QB-03'], needGV);
tc('QB-04', 'Giảng viên mở phiên thì sinh viên không sửa được nữa', lecturer['QB-04'], needGV);
tc('QB-06', 'Giảng viên chat với AI để sửa câu hỏi, có kiểm định ảo giác', lecturer['QB-06'], needGV);
tc('QB-05', 'Duyệt, từ chối, chốt phiên; sinh viên thấy đúng kết quả và điểm', lecturer['QB-05'], needGV);
tc('QB-07', 'Tạo đề ngẫu nhiên và theo độ khó, chỉ lấy câu đã duyệt', lecturer['QB-07'], needGV);
tc('QB-08', 'Luyện tập: chưa trả lời thì không lộ đáp án; xem được thống kê và đánh giá', async (step) => {
  const found = await A.api('GET', '/search?type=SESSION&limit=20&query=web');
  accepted(found);
  let q;
  for (const { session } of found.data.items.filter((x) => x.session?.status === 'RESOLVED')) {
    const r = await A.api('GET', `/sessions/${session.session_id}/questions`);
    q = r.data?.questions?.find((x) => !x.my_interaction?.answered);
    if (q) break;
  }
  if (!q) throw new Skip('Không tìm thấy câu hỏi nào SV1 chưa trả lời');
  await step('SV1 xem câu hỏi chưa trả lời', 'Không có đáp án đúng và lời giải', async () => {
    assert.ok(q.options.length >= 2, 'Không có lựa chọn');
    assert.ok(q.options.every((o) => o.is_correct == null), 'Lộ đáp án ở options');
    assert.equal(q.hidden_fields?.correct_answer ?? null, null, 'Lộ đáp án ở hidden_fields');
    assert.equal(q.explanation ?? q.hidden_fields?.explanation ?? null, null, 'Lộ lời giải');
  });
  await step('SV1 xem thống kê câu hỏi', 'Có số lượt, tỉ lệ đúng, phân bố lựa chọn', async () => {
    const r = await A.api('GET', `/questions/${q.question_id}/statistics`);
    accepted(r);
    const picked = Object.values(r.data.option_distribution ?? {}).reduce((x, y) => x + y, 0);
    assert.ok(picked >= r.data.total_answer, `${r.data.total_answer} lượt trả lời nhưng chỉ có ${picked} lựa chọn`);
    return `${r.data.total_answer} lượt trả lời`;
  });
  await step('SV1 xem các đánh giá', 'Điểm nằm trong 0–4 (1–5 sao)', async () => {
    const r = await A.api('GET', `/questions/${q.question_id}/ratings?limit=50`);
    accepted(r);
    assert.ok(r.data.items.every((x) => x.rating >= 0 && x.rating <= 4), 'Có đánh giá ngoài khoảng');
    return `${r.data.items.length} đánh giá`;
  });
}, needA);

// ═════════ Minigame ═════════
tc('GA-01', 'MG1: đoán số sinh viên tham gia, mỗi lớp một lần', async (step) => {
  const classes = await B.api('GET', '/games/prediction/game-1/classes');
  accepted(classes);
  const cls = classes.data.find((c) => !c.already_predicted);
  assert.ok(cls, 'SV2 đã dự đoán hết các lớp hôm nay');
  const predict = () => B.api('POST', '/games/prediction/participants', { course_class_id: cls.course_class_id, predicted_count: 10 });
  await step('SV2 gửi dự đoán', 'Được nhận', async () => accepted(await predict()));
  await step('SV2 gửi lại cùng lớp', 'Bị từ chối', async () => rejected(await predict()));
}, needGames);
tc('GA-02', 'MG2, MG4: gửi dự đoán, không gửi trùng', lecturer['GA-02'], needGames);
tc('GA-03', 'MG5: báo câu lỗi, giảng viên xác nhận thì chủ câu hỏi bị trừ điểm', lecturer['GA-03'], needGV);
tc('GA-04', 'MG6: xem ít nhất 7 câu, mỗi phiên nộp một lần', lecturer['GA-04'], needGames);
tc('GA-05', 'Bảng xếp hạng đúng thứ tự, tìm được người, xem lại được dự đoán của mình', async (step) => {
  let board;
  await step('SV1 xem bảng xếp hạng học kỳ', 'Điểm giảm dần, có hạng của mình', async () => {
    const r = await A.api('GET', '/games/leaderboard?period=SEMESTER&limit=20');
    accepted(r);
    board = r.data;
    const list = board.entries.map((e) => e.total_points);
    assert.ok(list.length, 'Bảng trống');
    assert.deepEqual(list, [...list].sort((x, y) => y - x), 'Điểm không giảm dần');
    assert.ok(board.my_rank?.rank, 'Không có hạng của mình');
  });
  await step('SV1 tìm người đứng đầu theo tên', 'Tìm thấy', async () => {
    const top = board.entries[0];
    const r = await A.api('GET', `/games/leaderboard/search?period=SEMESTER&q=${encodeURIComponent(top.full_name)}`);
    accepted(r);
    assert.ok(r.data.entries.some((e) => e.user_id === top.user_id), 'Không tìm thấy');
  });
  await step('SV1 xem lịch sử dự đoán', 'Lượt đã chốt có kết quả trúng hoặc trượt', async () => {
    const r = await A.api('GET', '/games/my-predictions?limit=50');
    accepted(r);
    const bad = r.data.contents.filter((p) => p.status === 'RESOLVED' && typeof p.is_correct !== 'boolean');
    assert.equal(bad.length, 0, `${bad.length} lượt đã chốt mà không có kết quả`);
    return `${r.data.contents.length} lượt dự đoán`;
  });
}, needA);

after(async () => {
  const problems = await cleanup();
  writeReport('requirements-report.live.md', {
    title: 'Kết quả kiểm tra backend theo yêu cầu của đề',
    info: [`Tài khoản: ${[A && 'SV1', B && 'SV2', GV && 'GV'].filter(Boolean).join(', ') || 'không có'}`],
    problems,
    notes: [
      'MG1: đoán lệch trong khoảng ±5% thì được điểm. Phải chờ kết quả ngày hôm sau.',
      'MG3: cộng 0,25 điểm. Phải chờ giảng viên duyệt.',
      'MG4: thưởng 3 người đoán gần nhất. Phải chờ hết kỳ dự đoán.',
      'PO-03, bài 5 ảnh: slide 23 ghi "không giới hạn số ảnh", slide 27 ghi "tối đa 4 ảnh". Test theo slide 27.',
      'AC-01 và CH-02 chỉ xem Swagger, không gọi thử API.',
      'Báo cáo người dùng, bài viết: không gửi thử, vì sẽ tạo báo cáo giả cho quản trị viên.',
      'GA-03: người báo lỗi được cộng điểm nhưng chỉ biết gần cuối kỳ (slide 30), nên không kiểm tra tự động.',
      'Ảnh tải lên ở PO-03 không có API xoá riêng; Swagger ghi server dọn ảnh khi xoá bài viết.',
    ],
  });
  if (problems.length) console.error('Chưa dọn được:', problems);
});
