/**
 * Phần chung của màn lớp học (thiết kế 2026-11-22.19): hộp xác nhận (thi / "Thi ngay") + kiểu dữ liệu màn. Buổi học, bài kiểm
 * tra, kết quả **không còn là bảng giữa màn** — V-243 (thiết kế 2026-11-22.25): ngồi án, chữ trên bảng đen 3D (`web/src/buoiGiang.ts`).
 * DOM: createElement / textContent.
 */
import { tenCap, type CapView, type KhoaLuu } from '../zones/lopHoc';
import { bangThi, cuoi } from '../zones/lopHocView';
import type { OBuoi } from '../zones/lopHocView';
import type { OBaiVung } from '../zones/lopVungView';
import { h } from './chatText';
import { nut } from './lopHocTrang';

export interface KetQua {
  correct: number;
  passed: boolean;
  /** ngày thi lại (mã ngày VN) khi chưa đạt */
  retakeDay: number;
}

export interface Hop {
  title: string;
  body: string;
  rows?: [string, string][];
  thay?: boolean;
  huy: string;
  ok: string;
}

/** Hộp xác nhận (giấy viền gỗ, phủ tối): ảnh thầy (tuỳ) + tiêu đề + lời + bảng; "huỷ" giấy (Esc) / "đồng ý" son (Enter). */
export function hopXacNhan(o: Hop, k: { huy(): void; ok(): void }, mat?: HTMLElement): HTMLElement {
  const box = h('div', 'lh-hop');
  box.setAttribute('role', 'alertdialog');
  box.setAttribute('aria-label', o.title);
  const dau = h('div', 'lh-hop-dau');
  if (o.thay && mat) dau.append(mat);
  const t = h('div', 'lh-hop-t');
  t.append(h('b', '', o.title), h('span', '', o.body));
  dau.append(t);
  box.append(dau);
  if (o.rows?.length) {
    const bang = h('div', 'lh-hop-bang');
    for (const [a, b] of o.rows) {
      const r = h('div', 'lh-hop-row');
      r.append(h('span', '', a), h('b', '', b));
      bang.append(r);
    }
    box.append(bang);
  }
  const nuts = h('div', 'lh-nuts-ngang lh-hop-nuts');
  nuts.append(nut('giay', o.huy, k.huy, { phim: 'huy' }), nut('son', o.ok, k.ok, { phim: 'xacNhan' }));
  box.append(nuts);
  return box;
}

/** Hộp đang mở: bắt đầu thi ("Thi ngay" / thường). */
export type HopMo = { kind: 'thi'; cap: number; vuot: boolean };

/** Nội dung hộp (chuỗi `courseSkipConfirm*`): "Thi ngay" / thi thường → vào lớp làm bài trên bảng. */
export function noiDungHop(hp: HopMo): Hop {
  return hp.vuot
    ? { title: `Thi ngay ${tenCap(hp.cap)}?`, body: `Vào lớp làm ngay bài kiểm tra ${cuoi(hp.cap)} trên bảng, không cần học đủ buổi.`, rows: bangThi(hp.cap), thay: true, huy: 'Để sau', ok: 'Bắt đầu thi' }
    : { title: `Làm bài kiểm tra ${tenCap(hp.cap)}?`, body: 'Vào lớp làm bài trên bảng — điểm hiện khi nộp bài.', rows: bangThi(hp.cap), thay: true, huy: 'Để sau', ok: 'Bắt đầu thi' };
}

/** Khoá học như màn cần (đọc mới mỗi lần vẽ). */
export interface LopHocData {
  views: CapView[];
  lessons: ReadonlySet<string>;
  khoa: KhoaLuu;
  today: number;
}

export interface LopHocHooks {
  data(): LopHocData;
  /** tên người học trên giấy chứng nhận */
  name(): string;
  /** đăng ký cấp (R-LOP-2); `false` = không được */
  dangKy(cap: number): Promise<boolean>;
  /** chạm ô buổi trên lộ trình → đóng màn, vào lớp nghe giảng buổi đó (R-LOP-3, R-LOP-9) */
  vaoBuoi(o: OBuoi): void;
  /** "Bắt đầu thi" → đóng màn, vào lớp làm bài trên bảng (R-LOP-4) */
  vaoThi(cap: number, vuot: boolean): void;
  closed(): void;
  /** màn lớp thầy vùng (V-353 — thiết kế 2026-12-06.4); thiếu = chỉ lớp Mặc Ông */
  vung?: LopVungHooks;
}

/** Màn lớp thầy vùng: dữ liệu (cấp của thầy + từ đã gặp) + bước của bài. Trò / thử thách thiếu = chưa có màn → "Sắp có". */
export interface LopVungHooks {
  /** cấp của thầy (HSK 1, HSK 2 — `courseState`) + từ đã gặp (R-VONG-4) */
  data(): { views: CapView[]; daGap: ReadonlySet<string> };
  /** "Nghe giảng" bài [o] → đóng màn, vào buổi giảng */
  ngheGiang(o: OBaiVung): void;
  choiTro?(o: OBaiVung, tro: string): void;
  thuThach?(o: OBaiVung): void;
}
