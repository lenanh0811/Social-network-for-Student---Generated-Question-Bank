/**
 * API tài khoản bổ sung theo Swagger: huy hiệu, cửa hàng vật phẩm, lịch xoá tài khoản, cài đặt thông báo đẩy.
 * Gọi qua api() chung (tự gắn token, tự làm mới khi 401); có dữ liệu mock để chạy `npm run demo`.
 */
import { api } from '@/api/backend';
import { tierColors, rarityColors } from '@/theme';

type Obj = Record<string, unknown>;
const num = (v: unknown) => (typeof v === 'number' ? v : Number(v ?? 0) || 0);
const str = (v: unknown) => (v === null || v === undefined || v === '' ? undefined : String(v));
const list = (v: unknown): Obj[] => (Array.isArray(v) ? (v as Obj[]) : []);

// ───────── Huy hiệu ─────────
export type BadgeTier = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
export const TIER: Record<BadgeTier, { label: string; color: string }> = {
  BRONZE: { label: 'Đồng', color: tierColors.bronze },
  SILVER: { label: 'Bạc', color: tierColors.silver },
  GOLD: { label: 'Vàng', color: tierColors.gold },
  PLATINUM: { label: 'Bạch kim', color: tierColors.platinum },
};
export const TRIGGER: Record<string, string> = {
  APPROVED_QUESTIONS: 'Số câu hỏi được duyệt', PROPOSED_QUESTIONS: 'Số câu hỏi đề xuất', REVIEWED_SESSIONS: 'Số phiên đã duyệt',
  ACCEPTED_FRIENDS: 'Số bạn bè', PUBLIC_POINTS: 'Điểm tích luỹ', STUDY_STREAK: 'Chuỗi ngày học liên tiếp',
  LEADERBOARD_RANK: 'Thứ hạng bảng xếp hạng', MANUAL_GRANT: 'Do quản trị viên trao',
};
export interface Badge {
  id: string; name: string; description?: string; tier?: BadgeTier; iconUrl?: string; active: boolean;
  /** Chỉ có ở huy hiệu của một người. */
  earnedAt?: string;
  /** Chỉ có ở danh mục / chi tiết. */
  trigger?: string; criteriaType?: string; totalEarned?: number;
}
const toBadge = (b: Obj): Badge => ({
  id: String(b.badge_id ?? ''), name: String(b.name ?? ''), description: str(b.description),
  tier: (['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'] as const).find((t) => t === b.badge_tier), iconUrl: str(b.icon_url),
  active: b.active !== false, earnedAt: str(b.earned_at), trigger: str(b.badge_trigger_event),
  criteriaType: str((b.criteria as Obj | undefined)?.type), totalEarned: b.total_earned_users === undefined ? undefined : num(b.total_earned_users),
});
const MOCK_BADGES = [
  { badge_id: 1, name: 'Người đóng góp', description: 'Có 10 câu hỏi được duyệt', badge_tier: 'BRONZE', badge_trigger_event: 'APPROVED_QUESTIONS', active: true, total_earned_users: 42, earned_at: '2026-11-02T08:00:00Z' },
  { badge_id: 2, name: 'Chăm chỉ', description: 'Điểm danh 7 ngày liên tiếp', badge_tier: 'SILVER', badge_trigger_event: 'STUDY_STREAK', active: true, total_earned_users: 18 },
  { badge_id: 3, name: 'Top 3 học kỳ', description: 'Lọt top 3 bảng xếp hạng học kỳ', badge_tier: 'GOLD', badge_trigger_event: 'LEADERBOARD_RANK', active: true, total_earned_users: 3 },
];

/** GET /badges — danh mục mọi huy hiệu (kể cả đã ngừng trao). */
export const listAllBadges = () => api<Obj[]>('GET', '/badges', { mock: () => MOCK_BADGES }).then((r) => list(r).map(toBadge));
/** GET /badges/me */
export const listMyBadges = () => api<Obj[]>('GET', '/badges/me', { mock: () => MOCK_BADGES.slice(0, 1) }).then((r) => list(r).map(toBadge));
/** GET /badges/users/{userId} */
export const listUserBadges = (userId: string) =>
  api<Obj[]>('GET', `/badges/users/${userId}`, { mock: () => MOCK_BADGES.slice(0, 1) }).then((r) => list(r).map(toBadge));
/** GET /badges/{badgeId} */
export const getBadge = (badgeId: string) =>
  api<Obj>('GET', `/badges/${badgeId}`, { mock: () => MOCK_BADGES.find((b) => String(b.badge_id) === badgeId) ?? MOCK_BADGES[0] }).then(toBadge);

// ───────── Cửa hàng vật phẩm ─────────
export type CosmeticType = 'AVATAR_FRAME' | 'CHAT_BUBBLE';
export type Rarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
export const RARITY: Record<Rarity, { label: string; color: string }> = {
  COMMON: { label: 'Thường', color: rarityColors.common }, RARE: { label: 'Hiếm', color: rarityColors.rare },
  EPIC: { label: 'Sử thi', color: rarityColors.epic }, LEGENDARY: { label: 'Huyền thoại', color: rarityColors.legendary },
};
export const COSMETIC_TYPE: Record<CosmeticType, string> = { AVATAR_FRAME: 'Khung ảnh đại diện', CHAT_BUBBLE: 'Bong bóng chat' };
export interface Cosmetic {
  id: string; name: string; description?: string; type?: CosmeticType; rarity?: Rarity; assetUrl?: string;
  price?: number; originalPrice?: number; availableUntil?: string; owned?: boolean;
  unlockedAt?: string; acquireMethod?: string;
}
const toCosmetic = (c: Obj): Cosmetic => ({
  id: String(c.cosmetic_id ?? ''), name: String(c.name ?? ''), description: str(c.description),
  type: c.type === 'AVATAR_FRAME' || c.type === 'CHAT_BUBBLE' ? c.type : undefined,
  rarity: (['COMMON', 'RARE', 'EPIC', 'LEGENDARY'] as const).find((r) => r === c.rarity), assetUrl: str(c.asset_url),
  price: c.price === undefined ? undefined : num(c.price), originalPrice: c.original_price === undefined || c.original_price === null ? undefined : num(c.original_price),
  availableUntil: str(c.available_until), owned: c.owned === undefined ? undefined : !!c.owned,
  unlockedAt: str(c.unlocked_at), acquireMethod: str(c.acquire_method),
});
const mockShop = {
  user_points: 35,
  items: [
    { cosmetic_id: 1, name: 'Khung Bách khoa', description: 'Khung đỏ truyền thống', type: 'AVATAR_FRAME', rarity: 'COMMON', price: 10, owned: true },
    { cosmetic_id: 2, name: 'Khung Thủ khoa', description: 'Dành cho người dẫn đầu', type: 'AVATAR_FRAME', rarity: 'EPIC', price: 50, original_price: 80, owned: false },
    { cosmetic_id: 3, name: 'Bong bóng xanh', type: 'CHAT_BUBBLE', rarity: 'RARE', price: 20, owned: false },
  ],
  pagination: { has_next: false },
};

/** GET /cosmetics/shop — vật phẩm đang bán + số dư SQB Coins. */
export const getShop = (p: { type?: CosmeticType; sortBy?: 'NEWEST' | 'PRICE_ASC' | 'PRICE_DESC' | 'RARITY'; after?: string } = {}) =>
  api<Obj>('GET', '/cosmetics/shop', { query: { type: p.type, sort_by: p.sortBy, after: p.after, limit: 30 }, mock: () => mockShop }).then((r) => ({
    points: num(r.user_points),
    items: list(r.items).map(toCosmetic),
    after: str((r.pagination as Obj | undefined)?.after), hasNext: !!(r.pagination as Obj | undefined)?.has_next,
  }));

/** POST /cosmetics/{id}/buy — trừ SQB Coins, thêm vào túi đồ. */
export const buyCosmetic = (id: string) => api<Obj>('POST', `/cosmetics/${id}/buy`, { mock: () => ({ ...mockShop.items.find((i) => String(i.cosmetic_id) === id), owned: true }) }).then(toCosmetic);

/** GET /cosmetics/my-inventory — túi đồ, vật phẩm đang đeo và % hoàn thành bộ sưu tập. */
export const getInventory = (p: { type?: CosmeticType; rarity?: Rarity } = {}) =>
  api<Obj>('GET', '/cosmetics/my-inventory', {
    query: { type: p.type, rarity: p.rarity, only_unlocked: true, limit: 50 },
    mock: () => ({ summary: { total_unlocked: 1, collection_completion_percent: 33.3 }, currently_equipped: { AVATAR_FRAME: { cosmetic_id: 1 } }, inventory: [{ ...mockShop.items[0], unlocked_at: '2026-11-01T00:00:00Z', acquire_method: 'SHOP_PURCHASE' }] }),
  }).then((r) => {
    const summary = (r.summary ?? {}) as Obj;
    // currently_equipped: theo loại → vật phẩm (object). Lấy ra danh sách ID đang đeo.
    const equipped = Object.values((r.currently_equipped ?? {}) as Obj).flatMap((v) => {
      const o = v as Obj | null;
      return o && (o.cosmetic_id ?? o.id) !== undefined ? [String(o.cosmetic_id ?? o.id)] : [];
    });
    return {
      totalUnlocked: num(summary.total_unlocked), completion: num(summary.collection_completion_percent),
      equippedIds: equipped, items: list(r.inventory).map(toCosmetic),
    };
  });

/** PUT /cosmetics/equip — đeo vật phẩm (vật phẩm cùng loại đang đeo tự được tháo). */
export const equipCosmetic = (id: string) => api<unknown>('PUT', '/cosmetics/equip', { body: { cosmetic_id: Number(id) }, mock: () => ({}) }).then(() => undefined);
/** PUT /cosmetics/unequip */
export const unequipCosmetic = (id: string) => api<unknown>('PUT', '/cosmetics/unequip', { body: { cosmetic_id: Number(id) }, mock: () => ({}) }).then(() => undefined);

// ───────── Lịch xoá tài khoản ─────────
/** GET /users/me/deletion — ngày dự kiến xoá (trống nếu không có yêu cầu). */
export const getDeletionSchedule = () =>
  api<Obj | null>('GET', '/users/me/deletion', { mock: () => ({ scheduled_for: null, can_cancel: false }) })
    .then((r) => ({ scheduledFor: str(r?.scheduled_for), canCancel: !!r?.can_cancel }));
/** DELETE /users/me/deletion — huỷ yêu cầu xoá tài khoản. */
export const cancelDeletion = () => api<unknown>('DELETE', '/users/me/deletion', { mock: () => null }).then(() => undefined);

// ───────── Cài đặt thông báo đẩy ─────────
export interface PushSettings {
  pushEnabled: boolean; comments: boolean; replies: boolean; invitations: boolean; acceptances: boolean;
  soundEnabled: boolean; vibrationEnabled: boolean;
  quietHours: { enabled: boolean; start: string; end: string };
  categories?: Obj;
}
const toPush = (r: Obj): PushSettings => {
  const q = (r.quiet_hours ?? {}) as Obj;
  return {
    pushEnabled: r.push_enabled !== false, comments: r.comments !== false, replies: r.replies !== false,
    invitations: r.invitations !== false, acceptances: r.acceptances !== false,
    soundEnabled: r.sound_enabled !== false, vibrationEnabled: r.vibration_enabled !== false,
    quietHours: { enabled: !!q.enabled, start: String(q.start_time ?? '22:00'), end: String(q.end_time ?? '07:00') },
    categories: (r.categories as Obj | undefined) ?? undefined,
  };
};
let mockPush: Obj = { push_enabled: true, comments: true, replies: true, invitations: true, acceptances: true, sound_enabled: true, vibration_enabled: true, quiet_hours: { enabled: false, start_time: '22:00', end_time: '07:00' } };

/** GET /settings/push */
export const getPushSettings = () => api<Obj>('GET', '/settings/push', { mock: () => mockPush }).then(toPush);
/** PUT /settings/push */
export const updatePushSettings = (s: PushSettings) => {
  const body = {
    push_enabled: s.pushEnabled, comments: s.comments, replies: s.replies, invitations: s.invitations, acceptances: s.acceptances,
    sound_enabled: s.soundEnabled, vibration_enabled: s.vibrationEnabled,
    quiet_hours: { enabled: s.quietHours.enabled, start_time: s.quietHours.start, end_time: s.quietHours.end },
    categories: s.categories,
  };
  return api<Obj>('PUT', '/settings/push', { body, mock: () => { mockPush = body; return body; } }).then(toPush);
};
