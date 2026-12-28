/** Bài viết: /posts */
import assert from 'node:assert/strict';
import { accepted, call, feature, NONE, postTools, rejected, student1, student2, T } from './common.mjs';

const [A, B] = [await student1(), await student2()];
const { test, onCleanup } = feature('post', 'Bài viết', { users: [A, B] });
const { createPost, newPost } = postTools(A, onCleanup);
const contentOf = async (id) => (await A.api('GET', `/posts/${id}`)).data?.content;

test('BV-01', 'Đăng bài chỉ có chữ', 'Thành công, nội dung đúng', async () => assert.equal(await contentOf(await newPost('chỉ chữ')), `${T} chỉ chữ`));
test('BV-02', 'Bài có tiếng Việt, xuống dòng và biểu tượng', 'Lưu nguyên vẹn', async () => {
  const content = `${T} Đề cương ôn tập\nChương 1: Ngữ nghĩa 📚`;
  const r = await createPost({ content });
  accepted(r);
  assert.equal(await contentOf(r.data.post_id), content);
});
test('BV-03', 'Bài trống, không chữ không ảnh', 'HTTP 400', async () => rejected(await createPost({ content: '' }), [400]));
test('BV-04', 'Bài chỉ có khoảng trắng', 'HTTP 400', async () => rejected(await createPost({ content: '     ' }), [400]));
test('BV-05', 'Không chọn chế độ hiển thị', 'HTTP 400', async () => rejected(await createPost({ content: T, visibility: undefined }), [400]));
test('BV-06', 'Chế độ hiển thị không hợp lệ', 'HTTP 400', async () => rejected(await createPost({ content: T, visibility: 'ABC' }), [400]));
test('BV-07', 'Chưa đăng nhập mà đăng bài', 'HTTP 401', async () => rejected(await call('POST', '/posts', { body: { content: T, visibility: 'PUBLIC' } }), [401]));
test('BV-08', 'Sinh viên đăng video bài giảng', 'HTTP 403 (chỉ giảng viên)', async () => rejected(await createPost({ content: T, post_type: 'LEARNING_VIDEO', subject_id: 1 }), [403]));
test('BV-09', 'Sửa nội dung bài của mình', 'Hiện nội dung mới', async () => {
  const id = await newPost('trước khi sửa');
  accepted(await A.api('PUT', `/posts/${id}`, { content: `${T} đã sửa`, visibility: 'PUBLIC' }));
  assert.equal(await contentOf(id), `${T} đã sửa`);
});
test('BV-10', 'Sửa bài thành nội dung trống', 'HTTP 400', async () => rejected(await A.api('PUT', `/posts/${await newPost('sửa thành trống')}`, { content: '', visibility: 'PUBLIC' }), [400]));
test('BV-11', 'Sửa bài của người khác', 'HTTP 403', async () => rejected(await B.api('PUT', `/posts/${await newPost('của SV1')}`, { content: T, visibility: 'PUBLIC' }), [403]));
test('BV-12', 'Xoá bài của người khác', 'HTTP 403', async () => rejected(await B.api('DELETE', `/posts/${await newPost('của SV1')}`), [403]));
test('BV-13', 'Xoá bài của mình rồi mở lại', 'HTTP 404', async () => {
  const id = await newPost('sẽ xoá');
  accepted(await A.api('DELETE', `/posts/${id}`));
  return rejected(await A.api('GET', `/posts/${id}`), [404]);
});
test('BV-14', 'Xem bài không tồn tại', 'HTTP 404', async () => rejected(await A.api('GET', `/posts/${NONE}`), [404]));
