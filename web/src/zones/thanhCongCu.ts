/**
 * Thanh công cụ đáy màn (R-THANH-1/2, R-HANH-6/7 — kế hoạch docs/tasks/2026-11-15-thanh-cong-cu.md): 5 nút, trạng thái
 * từng nút theo ngữ cảnh + việc phải làm khi chạm. Thuần (không three, không DOM) — test `thanhCongCu.test.ts`.
 * HUD: `ui/toolbar.ts` (thiết kế 2026-11-15.35 `ThanhCongCu-*`); máy tính dùng phím M / H / G / B / J. Ô cuối là **Sổ từ** (V-153,
 * người dùng 2026-11-21 — thay Nhiệm vụ).
 */

export type ToolId = 'banDo' | 'veNha' | 'bieuCam' | 'tuiDo' | 'soTu';

/** Thứ tự trên thanh, trái → phải (R-THANH-1). */
export const TOOL_ORDER: readonly ToolId[] = ['banDo', 'veNha', 'soTu', 'bieuCam', 'tuiDo']; // V-344: Bản đồ · Về nhà · Sổ từ · Biểu cảm · Túi đồ (· Trò chuyện cuối — bản máy tính)

/** Tên nút (chỉ tiếng Việt — R-HUD-4). */
export const TOOL_NAMES: Record<ToolId, string> = {
  banDo: 'Bản đồ',
  veNha: 'Về nhà',
  bieuCam: 'Biểu cảm',
  tuiDo: 'Túi đồ',
  soTu: 'Sổ từ',
};

/**
 * Phím máy tính (R-THANH-1, V-20261116-76) — theo quy ước game PC tiếng Anh: M = Map, H = Home, G = Gesture (emote),
 * B = Bag, J = Journal (sổ — nay là Sổ từ, V-153). Bản đồ lớn của cảnh chuyển sang N (R-BANDO-5).
 */
export const TOOL_KEYS: Record<ToolId, string> = { banDo: 'm', veNha: 'h', bieuCam: 'g', tuiDo: 'b', soTu: 'j' };

/** Dòng thông tin khi bấm Về nhà lúc đang ở làng / khu nhà (R-HANH-7 — V-335: Về nhà về Thôn Hạnh Hoa; hệ thông báo chung V-201). */
export const HOME_HERE_TEXT = 'Bạn đang ở Thôn Hạnh Hoa';

/** Bảng đang mở từ thanh: bảng Biểu cảm (nổi trên thanh) hay tấm Túi đồ (che thanh — R-THANH-1). */
export type ToolPanel = 'bieuCam' | 'tuiDo';

/** Ngữ cảnh cho thanh — mỗi khung `main.ts` / `thanhCongCu.ts` gom từ các cờ đang có. */
export interface ToolContext {
  /** màn tải, hoặc đang đổi cảnh */
  loading: boolean;
  /** đang cưỡi hạc (cất / hạ cánh) */
  crane: boolean;
  /** bài học / màn bài từ / màn Flutter / bảng HTML phủ cảnh */
  covered: boolean;
  /** bản đồ truyền tống mở */
  travelMap: boolean;
  /** bản đồ lớn mở */
  areaMap: boolean;
  /** hội thoại NPC */
  talking: boolean;
  /** ngồi bàn chơi */
  gameTable: boolean;
  /** chế độ trang trí */
  decorating: boolean;
  /** bảng vườn rau mở */
  garden: boolean;
  /** ô nhập trò chuyện mở */
  chatTyping: boolean;
  /** bản máy tính màn ngang: Trò chuyện là hình trên thanh, ô nhập nổi ngay trên → đang gõ thanh vẫn hiện (R-THANH-1, R-CHAT-3) */
  chatDocked?: boolean;
  /** bảng đang mở từ thanh (Túi đồ mở → thanh ẩn — R-THANH-1, R-TUI-1) */
  panel: ToolPanel | null;
  /** đang ngồi (Tĩnh toạ, chỗ ngồi, bồ đoàn, đôn trà) — không tính bàn chơi (đã ẩn) */
  sitting: boolean;
  /** đang nhảy (trên không) */
  air: boolean;
  /** đang ở Thôn Hạnh Hoa hoặc khu nhà (R-HANH-7 — V-335) */
  atHome: boolean;
  /** Sổ từ đang mở (che thanh như Túi đồ — R-VAT-6) */
  soTuOpen?: boolean;
  /** số từ mới nhặt chưa xem ở Sổ từ (`soTuMoi`); null = chưa biết */
  soTuMoi: number | null;
}

export interface ToolbarView {
  /** thanh hiện (R-THANH-1: ẩn khi có màn phủ / thoại / bàn chơi…) */
  visible: boolean;
  /** nút sáng (true) hay mờ (false) */
  on: Record<ToolId, boolean>;
  /** chấm son trên nút Sổ từ: số từ mới nhặt chưa xem, 0 = không chấm */
  badge: number;
  /** nút "đang mở" (bảng Biểu cảm mở → đĩa ngọc, nhãn ngọc) */
  active: ToolId | null;
}

/** Thanh có bị ẩn không (R-THANH-1) — mọi lý do ẩn đều là tạm: đóng / xong là hiện lại. */
export function toolbarHidden(c: ToolContext): boolean {
  return c.loading || c.crane || c.covered || c.travelMap || c.areaMap || c.talking || c.gameTable || c.decorating || c.garden || (c.chatTyping && !c.chatDocked) || c.panel === 'tuiDo' || !!c.soTuOpen;
}

/** Trạng thái các nút (R-THANH-1/2, R-HANH-7, R-BIEU-1). */
export function toolbarView(c: ToolContext): ToolbarView {
  const visible = !toolbarHidden(c);
  return {
    visible,
    on: {
      banDo: visible,
      veNha: visible && !c.atHome, // ở nhà: mờ, chạm → thẻ (R-HANH-7)
      bieuCam: visible && !c.sitting && !c.air, // ngồi / nhảy: mờ (R-BIEU-1, R-THANH-2)
      tuiDo: visible,
      soTu: visible,
    },
    badge: Math.max(0, c.soTuMoi ?? 0),
    active: visible ? c.panel : null,
  };
}

/** Tên đọc cho trợ năng: Sổ từ có từ mới → "Sổ từ, n từ mới". */
export function toolAria(id: ToolId, badge: number): string {
  return id === 'soTu' && badge > 0 ? `${TOOL_NAMES.soTu}, ${badge} từ mới` : TOOL_NAMES[id];
}

/** Chấm son Sổ từ: [nhat] từ đã nhặt trừ [xem] từ đã nhặt lúc mở Sổ từ lần cuối (chưa biết → 0). */
export function soTuMoi(nhat: number, xem: number | null): number {
  return xem === null ? 0 : Math.max(0, nhat - xem);
}

/**
 * Việc khi chạm một nút (R-THANH-2):
 * - `none`: không làm gì (thanh ẩn, hoặc nút Biểu cảm mờ);
 * - `homeHere`: đang ở nhà bấm Về nhà → thẻ "Bạn đang ở Thôn Hạnh Hoa" (R-HANH-7);
 * - `standThen`: đang ngồi → đứng dậy rồi làm;
 * - `afterLand`: đang nhảy → làm ngay khi chạm đất;
 * - `now`: làm luôn (đang đi / chào / biểu cảm thì nơi gọi dừng lại trước).
 */
export type ToolStep = 'none' | 'homeHere' | 'standThen' | 'afterLand' | 'now';

export function toolStep(id: ToolId, c: ToolContext): ToolStep {
  if (toolbarHidden(c)) return 'none';
  if (id === 'veNha' && c.atHome) return 'homeHere';
  if (id === 'bieuCam' && (c.sitting || c.air)) return 'none';
  if (c.sitting) return 'standThen';
  if (c.air) return 'afterLand';
  return 'now';
}

/**
 * Thu gọn thanh (V-186, người dùng 2026-11-21: "cho phép ẩn thanh công cụ vào trái"): tai nhỏ ở mép phải thanh → thanh trượt sang trái
 * khỏi màn, chỉ còn tai › sát mép trái. Chỉ là việc hiển thị — phím M / H / G / B / J, Enter vẫn chạy (luật nút không đổi). Phím bật / tắt:
 * dấu huyền ngược (`) — Tab đã dùng cho bong bóng từ (R-DIEU-9), T cho xoay khi trang trí (R-NHA-6); ` chẳng đụng phím nào.
 */
export const THANH_AN_KEY = '`';
/** Khoá `localStorage` (tiện ích riêng người xem, không phải dữ liệu luật). */
export const THANH_AN_LUU = 'hocxa.thanhCongCu.an';

/** Nhãn gợi ý khi rê chuột lên tai (R-THANH-4, V-20261122-199 — chỉ bản máy tính): dấu ` lạ với nhiều người → kèm "cạnh số 1". */
export const THANH_AN_GOI_Y = 'Phím ` (cạnh số 1)';

/** Giá trị đã lưu → thu gọn hay không (không có / hỏng → mở). */
export function docThanhAn(raw: string | null | undefined): boolean {
  return raw === '1';
}

/** Trạng thái thu gọn → chuỗi lưu. */
export function luuThanhAn(an: boolean): string {
  return an ? '1' : '0';
}

/** Tên đọc của tai (trợ năng) + mũi tên: mở → ‹ "Thu gọn thanh công cụ"; đang thu → › "Mở thanh công cụ" (+ số từ mới khi có chấm). */
export function taiThanh(an: boolean, badge: number): { mui: string; aria: string; cham: boolean } {
  const cham = an && badge > 0;
  return an
    ? { mui: '›', aria: cham ? `Mở thanh công cụ, ${badge} từ mới` : 'Mở thanh công cụ', cham }
    : { mui: '‹', aria: 'Thu gọn thanh công cụ', cham: false };
}

/** Phím → nút (không phân biệt hoa thường); không phải phím của thanh → null. */
export function toolForKey(key: string): ToolId | null {
  const k = key.toLowerCase();
  return TOOL_ORDER.find((id) => TOOL_KEYS[id] === k) ?? null;
}
