import { create } from 'zustand';
import type { post } from '@/modules/social-score/api/types';

type Edit = Pick<post, 'content' | 'mediaUrls'>;

/** Các bài vừa xoá hoặc vừa sửa trong phiên này, để danh sách đang mở (hoặc bản lưu tạm) đổi ngay, không chờ tải lại. */
export const useChangedPosts = create<{
  deleted: string[];
  edited: Record<string, Edit>;
  markDeleted: (id: string) => void;
  markEdited: (next: post) => void;
}>((set) => ({
  deleted: [],
  edited: {},
  markDeleted: (id) => set((s) => ({ deleted: [...s.deleted, id] })),
  markEdited: ({ id, content, mediaUrls }) => set((s) => ({ edited: { ...s.edited, [id]: { content, mediaUrls } } })),
}));
