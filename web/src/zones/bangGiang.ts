/**
 * Bố cục chữ phấn trên bảng đen buổi giảng (R-LOP-8, R-LOP-4 — thiết kế 2026-11-22.25 `BuoiGiang-*`): hệ **356 × 240 đơn vị bảng**,
 * số đo chép từ artboard `design/source/BuoiGiang-*.dc.html`. Trả danh sách nét (dòng chữ, vạch, ô đáp án, hình, mũi tên) để
 * `scene/bangDen.ts` vẽ vào canvas + ô chạm được (`oTai`). Nét `moi` = vừa viết ở bước này (hiện dần). Chữ Việt theo chuỗi `board*`
 * (`design/l10n/vi.arb`); chữ Hán chỉ là nội dung học (R-HUD-4). Thuần — không three, không DOM.
 */
import { DIEM_DAT, SO_CAU_THI, tenCap } from './lopHoc';
import type { PhanTu } from './lopHocGiang';
import { ngayNgan } from './lopHocView';
import { laCauNghe, type CauHoi, type DangCau } from './tuVung/cauHoi';
import type { Tu } from './tuVung/tu';
import { bangBo, deBo, hetBo } from './bangGiangBo';
import { laBo } from './boThu/boThu';

export const BANG_W = 356;
export const BANG_H = 240;

/** Màu phấn (thiết kế): trắng · vàng (pinyin, nhãn) · xanh (đúng) · hồng (sai). */
export const PHAN = { trang: '#F6F3EA', vang: '#EBD38A', xanh: '#A8E0B8', hong: '#F4A6A0' } as const;

/** Kiểu chữ: Hán (Han Serif) · Lora · Lora nghiêng · Be Vietnam Pro. */
export type KieuChu = 'han' | 'lora' | 'loraI' | 'viet';

/** Một đoạn trong dòng chữ (đặt nối nhau theo chiều ngang, chung đường chân chữ). */
export interface Doan {
  s: string;
  kieu: KieuChu;
  co: number;
  dam?: number;
  mau?: string;
  alpha?: number;
  /** gạch chân phấn vàng */
  gach?: boolean;
  /** tô phấn vàng phần bộ trong chữ: các hình [x0, y0, x1, y1] theo phần ô chữ (bộ thủ — `boThu.ts` `VUNG_TO`) */
  to?: readonly (readonly [number, number, number, number])[];
  /** khoảng trống trước đoạn (đơn vị bảng) */
  cach?: number;
}

export type Net =
  /** dòng chữ: (x, y) = góc trên trái (căn giữa: x = tâm); `maxW` = co chữ cho vừa; `muiTen` = mũi tên phấn chỉ vào cuối dòng */
  | { k: 'dong'; x: number; y: number; doan: Doan[]; giua?: boolean; phai?: boolean; maxW?: number; muiTen?: boolean; moi?: boolean }
  | { k: 'vach'; x: number; y: number; w: number; h: number; mau: string; alpha: number; xoay?: number; moi?: boolean }
  | { k: 'o'; id: string; x: number; y: number; w: number; h: number; so: string; nhan: string; kieu: KieuChu; co: number; mau: 'phan' | 'chon' | 'dung' | 'sai'; dau?: 'dung' | 'sai'; moi?: boolean; phu?: string }
  | { k: 'hinh'; x: number; y: number; s: number; tu: string; moi?: boolean }
  | { k: 'khoanh'; x: number; y: number; r: number; mau: string; moi?: boolean }
  /**
   * loa phấn (câu nghe — thiết kế 2026-12-02.3): khung viewBox 57 × 30 cao [h]; `doc` = thầy đang đọc (sóng phấn vàng + 3 chấm);
   * `tat` = không có âm (mờ + gạch hồng — chỉ phòng lỗi tải). Chạm được (ô `loa`) = đọc lại.
   */
  | { k: 'loa'; x: number; y: number; h: number; doc: boolean; tat?: boolean; moi?: boolean };

export type O = Extract<Net, { k: 'o' }>;

/** Bảng cần vẽ (một trạng thái buổi giảng / bài kiểm tra). */
export type BangView =
  | { k: 'trong' }
  | { k: 'mo'; buoi: number; ten: string; soTu: number; bo?: boolean }
  | { k: 'tu'; tu: Tu; hien: 'tu' | 'cau'; chi: PhanTu | null; daGiang: readonly Tu[]; hinh: boolean; viet: boolean }
  | { k: 'hoi'; q: number; n: number; cau: CauHoi; tu: Tu; chon: number; lai: boolean; may: boolean; viet: boolean; doc?: boolean }
  | { k: 'het'; buoi: number; ten: string; tu: readonly Tu[]; xu: number; dung: number; n: number; tiep: { buoi: number; ten: string } | null; thi: string | null }
  | { k: 'dung' }
  | { k: 'thi'; cap: number; at: number; cau: CauHoi; tu: Tu; answers: readonly number[]; doc?: boolean }
  | { k: 'nop'; lam: number }
  | { k: 'kq'; cap: number; correct: number; passed: boolean; retakeDay: number; sai: readonly Tu[] };

const O_W = 164;
const O_H = 44;
/** 4 ô đáp án 2 × 2 (góc trên trái) — câu hỏi từ y 98, bài kiểm tra từ y 82. */
const oViTri = (y0: number): [number, number][] => [
  [10, y0],
  [182, y0],
  [10, y0 + 52],
  [182, y0 + 52],
];

const chuHan = (k: DangCau): boolean => k === 'nghia-chu' || k === 'nghe-chu' || k === 'chu-bo' || k === 'nghe-bo';

function oDapAn(cau: CauHoi, y0: number, mau: (i: number) => { mau: O['mau']; dau?: O['dau'] }, moi?: boolean): O[] {
  const han = chuHan(cau.kind);
  return oViTri(y0).slice(0, cau.options.length).map(([x, y], i) => ({
    k: 'o',
    id: `o${i}`,
    x,
    y,
    w: O_W,
    h: O_H,
    so: String(i + 1),
    nhan: cau.options[i],
    kieu: han ? 'han' : 'viet',
    co: han ? (cau.phu ? 24 : 22) : 15,
    ...(cau.phu ? { phu: cau.phu[i] } : {}),
    ...mau(i),
    moi,
  }));
}

/** Ô hai lựa chọn hàng dưới ("1 Học tiếp" · "2 Đứng dậy"…). */
function haiO(y: number, a: [string, string] | null, b: [string, string] | null): O[] {
  const out: O[] = [];
  const mk = (x: number, so: string, [id, nhan]: [string, string]): O => ({ k: 'o', id, x, y, w: O_W, h: O_H, so, nhan, kieu: 'viet', co: 15, mau: 'phan', moi: true });
  if (a) out.push(mk(10, '1', a));
  if (b) out.push(mk(a ? 182 : 10, a ? '2' : '1', b));
  return out;
}

const vach = (y: number, moi?: boolean): Net => ({ k: 'vach', x: 10, y, w: 336, h: 2, mau: PHAN.trang, alpha: 0.35, xoay: 0.3, moi });

/** Cỡ chữ Hán to của từ đang giảng: 1–2 chữ 60, 3 chữ 50, dài hơn 40 (vừa bảng). */
const coHanTo = (han: string): number => {
  const n = [...han].length;
  return n <= 2 ? 60 : n === 3 ? 50 : 40;
};

/** Dòng câu ví dụ, gạch chân từ đang học (lần xuất hiện đầu). */
function cauViDu(t: Tu): Doan[] {
  const s = t.example.han;
  const at = s.indexOf(t.han);
  const d = (x: string, gach?: boolean): Doan => ({ s: x, kieu: 'han', co: 22, dam: 500, gach });
  if (at < 0 || !t.han) return [d(s)];
  return [d(s.slice(0, at)), d(t.han, true), d(s.slice(at + t.han.length))].filter((x) => x.s);
}

function bangTu(v: Extract<BangView, { k: 'tu' }>): Net[] {
  if (laBo(v.tu)) return bangBo(v, v.tu, vach);
  const t = v.tu;
  const out: Net[] = [];
  const mTu = v.viet && v.hien === 'tu';
  const mCau = v.viet && v.hien === 'cau';
  const x0 = v.hinh ? 84 : 10;
  if (v.hinh) out.push({ k: 'hinh', x: 10, y: 12, s: 62, tu: t.id, moi: mTu });
  const co = coHanTo(t.han);
  out.push({ k: 'dong', x: x0, y: 8 + (60 - co) / 2, doan: [{ s: t.han, kieu: 'han', co, dam: 700, gach: v.chi === 'han' }], moi: mTu });
  out.push({
    k: 'dong',
    x: x0 + 4,
    y: 76,
    doan: [
      { s: t.pinyin, kieu: 'lora', co: 22, dam: 600, mau: PHAN.vang },
      { s: `—  ${t.meaning}`, kieu: 'loraI', co: 19, dam: 600, cach: 14, gach: v.chi === 'nghia' },
    ],
    maxW: 346 - x0 - 4,
    moi: mTu,
  });
  // từ đã giảng mờ 45 % góc trên phải (khi còn chỗ)
  const hanW = co * [...t.han].length;
  const prev = x0 + hanW + 12 < 262 ? v.daGiang.slice(-2) : [];
  prev.forEach((p, j) => {
    const x = 346 - 40 - (prev.length - 1 - j) * 44;
    out.push({ k: 'dong', x, y: 10, doan: [{ s: p.han, kieu: 'han', co: 15, dam: 700, alpha: 0.45 }], maxW: 42 });
    out.push({ k: 'dong', x, y: 28, doan: [{ s: p.pinyin, kieu: 'lora', co: 10, dam: 600, alpha: 0.45 }], maxW: 42 });
  });
  out.push(vach(122, mTu));
  if (v.hien === 'cau') {
    out.push({ k: 'dong', x: 10, y: 132, doan: [{ s: 'Ví dụ', kieu: 'viet', co: 11, dam: 700, mau: PHAN.vang, alpha: 0.9 }], moi: mCau });
    out.push({ k: 'dong', x: 10, y: 148, doan: cauViDu(t), maxW: 300, muiTen: v.chi === 'cau', moi: mCau });
    out.push({ k: 'dong', x: 10, y: 180, doan: [{ s: t.example.pinyin, kieu: 'loraI', co: 14, dam: 600, mau: PHAN.vang }], maxW: 336, moi: mCau });
    out.push({ k: 'dong', x: 10, y: 202, doan: [{ s: t.example.meaning, kieu: 'loraI', co: 14, dam: 600 }], maxW: 300, muiTen: v.chi === 'nghiaCau', moi: mCau });
  }
  return out;
}

/** Bề ngang loa phấn cao [h] (viewBox 57 × 30). */
export const loaW = (h: number): number => (h * 57) / 30;

/** Đề câu nghe chưa trả lời: "Nghe — nghĩa là gì?" (b) / "Nghe — chữ nào?" (e) — không chữ Hán. */
const deNghe = (k: DangCau): string => (k === 'nghe-chu' ? 'Nghe — chữ nào?' : 'Nghe — nghĩa là gì?');

/**
 * Đề câu nghe (thiết kế 2026-12-02.3 `CauNghe-*`): câu hỏi xen loa 34 tại (12; 30) + đề tại (86; 34) + dòng mờ "thầy đang đọc…" /
 * "chạm loa trên bảng để nghe lại"; bài kiểm tra loa 30 tại (12; 42) + đề tại (78; 46), không dòng mờ.
 */
function deCauNghe(k: DangCau, doc: boolean, thi: boolean): Net[] {
  if (thi)
    return [
      { k: 'loa', x: 12, y: 42, h: 30, doc },
      { k: 'dong', x: 78, y: 46, doan: [{ s: deNghe(k), kieu: 'loraI', co: 21, dam: 600 }], maxW: 268 },
    ];
  return [
    { k: 'loa', x: 12, y: 30, h: 34, doc },
    { k: 'dong', x: 86, y: 34, doan: [{ s: deNghe(k), kieu: 'loraI', co: 21, dam: 600 }], maxW: 260 },
    { k: 'dong', x: 86, y: 62, doan: [{ s: doc ? 'thầy đang đọc…' : 'chạm loa trên bảng để nghe lại', kieu: 'viet', co: 11, dam: 600, alpha: 0.6 }], maxW: 260 },
  ];
}

/**
 * Câu nghe đã trả lời (câu hỏi xen): chữ Hán 34 hiện ở chỗ đề (đúng = phấn xanh) + "nghĩa là gì?" / "— chữ nào?" mờ + loa phấn nhỏ 26
 * tại (250; 34).
 */
function deNgheDaTraLoi(k: DangCau, t: Tu, dung: boolean, doc: boolean): Net[] {
  return [
    {
      k: 'dong',
      x: 10,
      y: 30,
      doan: [
        { s: t.han, kieu: 'han', co: 34, dam: 700, mau: dung ? PHAN.xanh : PHAN.trang },
        { s: k === 'nghe-chu' ? '— chữ nào?' : 'nghĩa là gì?', kieu: 'loraI', co: 19, dam: 600, alpha: 0.8, cach: 10 },
      ],
      maxW: 230,
    },
    { k: 'loa', x: 250, y: 34, h: 26, doc },
  ];
}

/** Đề câu hỏi: dạng a "<Hán> nghĩa là gì?" · c "<Hán> đọc là gì?" · d "Chữ nào nghĩa là “…”?". */
function deCau(cau: CauHoi, t: Tu, y: number): Net {
  if (laBo(t)) return deBo(cau, t, y);
  if (chuHan(cau.kind)) return { k: 'dong', x: 10, y: y + 14, doan: [{ s: `Chữ nào nghĩa là “${t.meaning}”?`, kieu: 'loraI', co: 21, dam: 600 }], maxW: 336 };
  const hoi = cau.kind === 'chu-pinyin' ? 'đọc là gì?' : 'nghĩa là gì?';
  return { k: 'dong', x: 10, y, doan: [{ s: t.han, kieu: 'han', co: 40, dam: 700 }, { s: hoi, kieu: 'loraI', co: 21, dam: 600, cach: 10 }], maxW: 336 };
}

function bangHoi(v: Extract<BangView, { k: 'hoi' }>): Net[] {
  const da = v.chon >= 0;
  const m = v.viet && !da;
  const nghe = laCauNghe(v.cau.kind) && !laBo(v.tu);
  const dungRoi = da && v.chon === v.cau.answer;
  const de: Net[] = !nghe
    ? [{ ...deCau(v.cau, v.tu, 30), moi: m }]
    : da
      ? deNgheDaTraLoi(v.cau.kind, v.tu, dungRoi, !!v.doc).map((n) => ({ ...n, moi: v.viet }))
      : deCauNghe(v.cau.kind, !!v.doc, false).map((n) => ({ ...n, moi: m }));
  const out: Net[] = [
    { k: 'dong', x: 10, y: 8, doan: [{ s: `Câu hỏi ${v.q} / ${v.n}`, kieu: 'viet', co: 12, dam: 700, mau: PHAN.vang }], moi: m },
    ...de,
    ...oDapAn(
      v.cau,
      98,
      (i) => (!da ? { mau: 'phan' } : i === v.cau.answer ? { mau: 'dung', dau: 'dung' } : i === v.chon ? { mau: 'sai', dau: 'sai' } : { mau: 'phan' }),
      m,
    ),
  ];
  if (!da) out.push({ k: 'dong', x: 10, y: 208, doan: [{ s: v.may ? 'Bấm phím 1 – 4 hoặc nhấp vào đáp án' : 'Chạm vào đáp án trên bảng', kieu: 'viet', co: 11, dam: 600, alpha: 0.6 }], moi: m });
  if (nghe && dungRoi) out.push({ k: 'dong', x: 10, y: 210, doan: [{ s: `${v.tu.pinyin} · ${v.tu.meaning}`, kieu: 'loraI', co: 16, dam: 600, mau: PHAN.xanh }], maxW: 336, moi: v.viet });
  if (da && v.lai) {
    const ml = v.viet;
    const bo = laBo(v.tu) ? v.tu.bo : null;
    out.push({
      k: 'dong',
      x: 10,
      y: 206,
      doan: [
        { s: bo ? (bo.bien[0] ?? bo.goc) : v.tu.han, kieu: 'han', co: 20, dam: 700, mau: PHAN.vang },
        { s: `${bo ? bo.hv.charAt(0).toUpperCase() + bo.hv.slice(1) : v.tu.pinyin}  =  ${v.tu.meaning}`, kieu: 'loraI', co: 16, dam: 600, mau: PHAN.vang, cach: 12 },
      ],
      maxW: 336,
      moi: ml,
    });
    out.push({ k: 'vach', x: 10, y: 232, w: 190, h: 2, mau: PHAN.vang, alpha: 0.7, xoay: -0.6, moi: ml });
  }
  return out;
}

function bangHet(v: Extract<BangView, { k: 'het' }>): Net[] {
  const out: Net[] = [
    { k: 'dong', x: BANG_W / 2, y: 10, giua: true, doan: [{ s: `Hết buổi ${v.buoi} · ${v.ten}`, kieu: 'loraI', co: 22, dam: 600, mau: PHAN.vang }], maxW: 336, moi: true },
    { k: 'dong', x: 10, y: 48, doan: [{ s: `${v.tu.length} ${v.tu.some(laBo) ? 'bộ' : 'từ'} mới:`, kieu: 'viet', co: 12, dam: 700, alpha: 0.85 }], moi: true },
  ];
  if (v.tu.some(laBo)) out.push(...hetBo(v.tu.filter(laBo)));
  else for (let r = 0; r * 4 < v.tu.length; r++) {
    const doan = v.tu.slice(r * 4, r * 4 + 4).map((t, j): Doan => ({ s: t.han, kieu: 'han', co: 22, dam: 700, cach: j ? 10 : 0 }));
    out.push({ k: 'dong', x: 10, y: 66 + r * 30, doan, maxW: 222, moi: true });
  }
  if (v.xu > 0) {
    out.push({ k: 'dong', x: 240, y: 62, doan: [{ s: `+${v.xu} Văn tiền`, kieu: 'loraI', co: 16, dam: 600, mau: PHAN.vang }], moi: true });
    out.push({ k: 'dong', x: 240, y: 82, doan: [{ s: 'buổi mới', kieu: 'viet', co: 11, dam: 600, alpha: 0.7 }], moi: true });
  }
  if (v.n > 0) out.push({ k: 'dong', x: 240, y: 102, doan: [{ s: `Câu hỏi: đúng ${v.dung} / ${v.n}`, kieu: 'viet', co: 11, dam: 600, alpha: 0.85 }], moi: true });
  out.push(vach(132, true));
  const hoi = v.tiep ? `Học tiếp buổi ${v.tiep.buoi} · ${v.tiep.ten}?` : v.thi ? `Làm bài kiểm tra ${v.thi}?` : '';
  if (hoi) out.push({ k: 'dong', x: 10, y: 142, doan: [{ s: hoi, kieu: 'loraI', co: 18, dam: 600 }], maxW: 336, moi: true });
  const a: [string, string] | null = v.tiep ? ['tiep', 'Học tiếp'] : v.thi ? ['thi', 'Làm bài kiểm tra'] : null;
  out.push(...haiO(176, a, ['dung', 'Đứng dậy']));
  return out;
}

function bangThi(v: Extract<BangView, { k: 'thi' }>): Net[] {
  const lam = v.answers.filter((a) => a >= 0).length;
  const out: Net[] = [
    { k: 'dong', x: 10, y: 8, doan: [{ s: `Kiểm tra ${tenCap(v.cap)}`, kieu: 'viet', co: 12, dam: 700, mau: PHAN.vang }] },
    { k: 'dong', x: 346, y: 8, phai: true, doan: [{ s: `Câu ${v.at + 1} / ${v.answers.length} · đã làm ${lam}`, kieu: 'viet', co: 11, dam: 600, alpha: 0.75 }] },
  ];
  const n = v.answers.length;
  const gap = 1.5;
  const w = (336 - gap * (n - 1)) / n;
  v.answers.forEach((a, i) =>
    out.push({ k: 'vach', x: 10 + i * (w + gap), y: 28, w, h: 4, mau: i === v.at ? PHAN.vang : a >= 0 ? PHAN.xanh : PHAN.trang, alpha: i === v.at ? 1 : a >= 0 ? 0.75 : 0.22 }),
  );
  if (laCauNghe(v.cau.kind) && !laBo(v.tu)) out.push(...deCauNghe(v.cau.kind, !!v.doc, true));
  else out.push(deCau(v.cau, v.tu, 40));
  out.push(...oDapAn(v.cau, 82, (i) => ({ mau: i === v.answers[v.at] ? 'chon' : 'phan' })));
  const cuoi = v.at >= n - 1;
  const nho = (id: string, x: number, so: string, nhan: string): O => ({ k: 'o', id, x, y: 192, w: 120, h: 36, so, nhan, kieu: 'viet', co: 13, mau: 'phan' });
  if (v.at > 0) out.push(nho('truoc', 10, '‹', 'Câu trước'));
  out.push(nho('sau', 226, '›', cuoi ? 'Nộp bài' : 'Câu sau'));
  return out;
}

function bangKq(v: Extract<BangView, { k: 'kq' }>): Net[] {
  const out: Net[] = [
    { k: 'dong', x: 10, y: 8, doan: [{ s: `Kiểm tra ${tenCap(v.cap)}`, kieu: 'viet', co: 12, dam: 700, mau: PHAN.vang }], moi: true },
    { k: 'dong', x: 14, y: 30, doan: [{ s: String(v.correct), kieu: 'lora', co: 56, dam: 700 }, { s: `/ ${SO_CAU_THI} câu đúng`, kieu: 'loraI', co: 16, dam: 600, cach: 8, alpha: 0.85 }], moi: true },
    { k: 'dong', x: 14, y: 96, doan: [{ s: `cần ${DIEM_DAT} câu để đạt`, kieu: 'viet', co: 11, dam: 600, alpha: 0.6 }], moi: true },
  ];
  if (v.passed) {
    out.push({ k: 'dong', x: 280, y: 44, giua: true, doan: [{ s: 'Đạt', kieu: 'loraI', co: 30, dam: 600, mau: PHAN.xanh }], moi: true });
    out.push({ k: 'khoanh', x: 280, y: 62, r: 34, mau: PHAN.xanh, moi: true });
  } else {
    out.push({ k: 'dong', x: 280, y: 48, giua: true, doan: [{ s: 'Chưa đạt', kieu: 'loraI', co: 24, dam: 600, mau: PHAN.hong }], moi: true });
    out.push({ k: 'dong', x: 10, y: 118, doan: [{ s: `Thi lại từ ngày mai (${ngayNgan(v.retakeDay)})`, kieu: 'viet', co: 12, dam: 700 }], moi: true });
    if (v.sai.length) {
      const doan: Doan[] = [{ s: `${v.sai.some(laBo) ? 'Bộ' : 'Từ'} làm sai (${v.sai.length}):`, kieu: 'viet', co: 11, dam: 600, alpha: 0.8 }, ...v.sai.slice(0, 8).map((t): Doan => ({ s: t.han, kieu: 'han', co: 18, dam: 700, cach: 8 }))];
      out.push({ k: 'dong', x: 10, y: 140, doan, maxW: 336, moi: true });
    }
  }
  out.push(vach(166, true));
  out.push(...haiO(180, v.passed ? ['cert', 'Xem chứng chỉ'] : null, ['ve', 'Về']));
  return out;
}

/** Nét phấn của một trạng thái bảng. */
export function veBang(v: BangView): Net[] {
  switch (v.k) {
    case 'trong':
      return [];
    case 'mo':
      return [
        { k: 'dong', x: BANG_W / 2, y: 84, giua: true, doan: [{ s: `Buổi ${v.buoi} · ${v.ten}`, kieu: 'loraI', co: 28, dam: 600, mau: PHAN.vang }], maxW: 336, moi: true },
        { k: 'dong', x: BANG_W / 2, y: 128, giua: true, doan: [{ s: `${v.soTu} ${v.bo ? 'bộ' : 'từ'} mới`, kieu: 'viet', co: 13, dam: 700, alpha: 0.8 }], moi: true },
      ];
    case 'tu':
      return bangTu(v);
    case 'hoi':
      return bangHoi(v);
    case 'het':
      return bangHet(v);
    case 'dung':
      return [
        { k: 'dong', x: BANG_W / 2, y: 70, giua: true, doan: [{ s: 'Dừng buổi học?', kieu: 'loraI', co: 26, dam: 600, mau: PHAN.vang }], moi: true },
        ...haiO(150, ['tiep', 'Nghe tiếp'], ['dung', 'Đứng dậy']),
      ];
    case 'thi':
      return bangThi(v);
    case 'nop':
      return [
        { k: 'dong', x: BANG_W / 2, y: 70, giua: true, doan: [{ s: `Nộp bài? Đã làm ${v.lam} / ${SO_CAU_THI}`, kieu: 'loraI', co: 24, dam: 600, mau: PHAN.vang }], maxW: 336, moi: true },
        ...haiO(150, ['lai', 'Xem lại'], ['nop', 'Nộp bài']),
      ];
    case 'kq':
      return bangKq(v);
  }
}

/** Ô ở điểm (x, y) đơn vị bảng; không trúng → `null`. */
export function oTai(nets: readonly Net[], x: number, y: number): string | null {
  for (const n of nets) if (n.k === 'o' && x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h) return n.id;
  // loa phấn: vùng chạm nới 6 đơn vị mỗi phía (loa nhỏ trên bảng)
  for (const n of nets) if (n.k === 'loa' && !n.tat && x >= n.x - 6 && x <= n.x + loaW(n.h) + 6 && y >= n.y - 6 && y <= n.y + n.h + 6) return 'loa';
  return null;
}

/** Ô có số [so] ("1"…"4") — phím số trên máy tính (R-DIEU-9); không có → `null`. */
export const oTheoSo = (nets: readonly Net[], so: string): string | null => nets.find((n): n is O => n.k === 'o' && n.so === so)?.id ?? null;
