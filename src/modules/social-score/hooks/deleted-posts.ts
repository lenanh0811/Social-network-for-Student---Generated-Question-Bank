import { create } from 'zustand';

/** Các bài vừa xoá trong phiên này, để danh sách đang mở (hoặc bản lưu tạm) ẩn ngay, không chờ tải lại. */
export const useDeletedPosts = create<{ ids: string[]; add: (id: string) => void }>((set) => ({
  ids: [],
  add: (id) => set((s) => ({ ids: [...s.ids, id] })),
}));
