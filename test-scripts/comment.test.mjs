/** Bình luận: /comments */
import assert from 'node:assert/strict';
import { accepted, call, feature, NONE, postTools, rejected, rows, student1, student2, T } from './common.mjs';

const [A, B] = [await student1(), await student2()];
const { test, onCleanup } = feature('comment', 'Bình luận', { users: [A, B] });
const { newPost } = postTools(A, onCleanup);
const comment = (post_id, body, user = A) => user.api('POST', '/comments', { target_type: 'POST', target_id: post_id, ...body });
const idOf = (r) => { accepted(r); return r.data.comment_id ?? r.data.id; };
const commentsOf = async (id, parent) => rows(await A.api('GET', `/comments?target_type=POST&target_id=${id}&limit=20${parent ? `&parent_comment_id=${parent}` : ''}`));

test('BL-01', 'SV2 bình luận bài của SV1', 'SV1 thấy bình luận', async () => {
  const post_id = await newPost('bình luận');
  const id = idOf(await comment(post_id, { content: `${T} hay quá` }, B));
  assert.ok((await commentsOf(post_id)).some((c) => c.comment_id === id), 'Không thấy bình luận');
});
test('BL-02', 'Trả lời một bình luận', 'Nằm trong phần trả lời của bình luận đó', async () => {
  const post_id = await newPost('trả lời');
  const parent = idOf(await comment(post_id, { content: `${T} gốc` }, B));
  const id = idOf(await comment(post_id, { content: `${T} trả lời`, parent_comment_id: parent }));
  assert.ok((await commentsOf(post_id, parent)).some((c) => c.comment_id === id), 'Không thấy câu trả lời');
});
test('BL-03', 'Bình luận trống', 'HTTP 400', async () => rejected(await comment(await newPost('trống'), { content: '' }), [400]));
test('BL-04', 'Bình luận chỉ có khoảng trắng', 'HTTP 400', async () => rejected(await comment(await newPost('khoảng trắng'), { content: '    ' }), [400]));
test('BL-05', 'Không gửi trường nội dung', 'HTTP 400', async () => rejected(await comment(await newPost('thiếu nội dung'), {}), [400]));
test('BL-06', 'Bình luận vào bài không tồn tại', 'HTTP 404', async () => rejected(await comment(NONE, { content: T }), [404]));
test('BL-07', 'Bình luận vào bài đã xoá', 'HTTP 404', async () => {
  const id = await newPost('đã xoá');
  accepted(await A.api('DELETE', `/posts/${id}`));
  return rejected(await comment(id, { content: T }), [404]);
});
test('BL-08', 'Trả lời bình luận không tồn tại', 'HTTP 404', async () => rejected(await comment(await newPost('cha sai'), { content: T, parent_comment_id: NONE }), [404]));
test('BL-09', 'Trả lời bình luận của bài khác', 'HTTP 400', async () => {
  const parent = idOf(await comment(await newPost('bài 1'), { content: T }));
  return rejected(await comment(await newPost('bài 2'), { content: T, parent_comment_id: parent }), [400]);
});
test('BL-10', 'Chưa đăng nhập mà bình luận', 'HTTP 401', async () => rejected(await call('POST', '/comments', { body: { target_type: 'POST', target_id: NONE, content: T } }), [401]));
test('BL-11', 'Xoá bình luận của mình', 'Không còn trong danh sách', async () => {
  const post_id = await newPost('xoá bình luận');
  const id = idOf(await comment(post_id, { content: `${T} sẽ xoá` }));
  accepted(await A.api('DELETE', `/comments/${id}`));
  assert.ok(!(await commentsOf(post_id)).some((c) => c.comment_id === id && c.content?.includes('sẽ xoá')), 'Vẫn còn');
});
test('BL-12', 'Xoá bình luận của người khác', 'HTTP 403', async () => {
  const id = idOf(await comment(await newPost('xoá của người khác'), { content: T }));
  return rejected(await B.api('DELETE', `/comments/${id}`), [403]);
});
