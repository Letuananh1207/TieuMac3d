/**
 * Bố cục bảng đen của **khoá Bộ thủ** (R-LOP-8 — thiết kế 2026-11-24.1 `LopBoThu-giang-*`, `-cau-hoi-*`, `-het-buoi-*`, `-kiem-tra-*`):
 * cùng hệ 356 × 240 đơn vị bảng với `bangGiang.ts`, số đo chép từ artboard `design/source/LopBoThu-*.dc.html`. Bảng giảng một bộ:
 * dạng gốc 70 · biến thể 40 phấn vàng + "khi đứng trong chữ" · tên Hán Việt 28 · "— nghĩa" 19 · tên gọi Trung + pinyin · số nét ·
 * góc phải các bộ đã giảng mờ · vạch phấn · 3 chữ ví dụ (Hán 40, **phần bộ tô vàng**, pinyin, nghĩa) · dòng giảng. Thuần.
 */
import { PHAN, type BangView, type Doan, type Net } from './bangGiang';
import { dangTrongChu, tenHanViet, VUNG_TO, type TuBo } from './boThu/boThu';
import type { CauHoi } from './tuVung/cauHoi';

type ViewTu = Extract<BangView, { k: 'tu' }>;

/** Bảng giảng bộ [t] (bước [v]); [vach] = vạch phấn ngang của bảng chung. */
export function bangBo(v: ViewTu, t: TuBo, vach: (y: number, moi?: boolean) => Net): Net[] {
  const b = t.bo;
  const mTu = v.viet && v.hien === 'tu';
  const mCau = v.viet && v.hien === 'cau';
  const out: Net[] = [{ k: 'dong', x: 12, y: 4, doan: [{ s: b.goc, kieu: 'han', co: 70, dam: 700, gach: v.chi === 'han' }], moi: mTu }];
  const bien = b.bien.join(' ');
  if (bien) {
    out.push(
      { k: 'dong', x: 92, y: 10, doan: [{ s: bien, kieu: 'han', co: 40, dam: 700, mau: PHAN.vang }], maxW: 62, moi: mTu },
      { k: 'dong', x: 90, y: 56, doan: [{ s: 'khi đứng', kieu: 'viet', co: 9.5, dam: 600, mau: PHAN.vang, alpha: 0.85 }], moi: mTu },
      { k: 'dong', x: 90, y: 67, doan: [{ s: 'trong chữ', kieu: 'viet', co: 9.5, dam: 600, mau: PHAN.vang, alpha: 0.85 }], moi: mTu },
    );
  }
  const x = bien ? 158 : 96;
  const prev = v.daGiang.slice(-2);
  const wTen = 276 - x; // chừa góc phải cho bộ đã giảng
  out.push(
    { k: 'dong', x, y: 12, doan: [{ s: tenHanViet(b), kieu: 'lora', co: 28, dam: 700, mau: PHAN.vang }], maxW: prev.length ? wTen : 346 - x, moi: mTu },
    { k: 'dong', x: x + 2, y: 46, doan: [{ s: `— ${b.nghia}`, kieu: 'loraI', co: 19, dam: 600, gach: v.chi === 'nghia' }], maxW: 344 - x, moi: mTu },
    {
      k: 'dong',
      x: x + 2,
      y: 74,
      doan: [
        { s: b.ten.han, kieu: 'han', co: 12.5, dam: 500, alpha: 0.85 },
        { s: `· ${b.ten.pinyin}`, kieu: 'lora', co: 12.5, dam: 500, alpha: 0.85, cach: 4 },
      ],
      maxW: 344 - x,
      moi: mTu,
    },
    { k: 'dong', x: x + 2, y: 92, doan: [{ s: `${b.net} nét`, kieu: 'viet', co: 11, dam: 600, alpha: 0.7 }], moi: mTu },
  );
  prev.forEach((p, j) => {
    if (!('bo' in p)) return;
    const px = 346 - 30 - (prev.length - 1 - j) * 34;
    out.push({ k: 'dong', x: px + 2, y: 8, doan: [{ s: (p as TuBo).bo.goc, kieu: 'han', co: 17, dam: 700, alpha: 0.45 }], maxW: 30 });
    out.push({ k: 'dong', x: px, y: 28, doan: [{ s: tenHanViet((p as TuBo).bo), kieu: 'lora', co: 9, dam: 600, alpha: 0.45 }], maxW: 32 });
  });
  out.push(vach(114, mTu));
  if (v.hien !== 'cau') return out;
  const trong = dangTrongChu(b);
  if (!b.viDu.length) {
    out.push({ k: 'dong', x: 10, y: 140, doan: [{ s: 'Bộ này ít gặp trong chữ thường dùng.', kieu: 'loraI', co: 16, dam: 600 }], maxW: 336, muiTen: v.chi === 'cau', moi: mCau });
  } else {
    out.push({ k: 'dong', x: 10, y: 122, doan: [{ s: 'Chữ ví dụ — bộ tô phấn vàng', kieu: 'viet', co: 11, dam: 700, mau: PHAN.vang, alpha: 0.9 }], muiTen: v.chi === 'cau', moi: mCau });
    b.viDu.slice(0, 3).forEach((d, j) => {
      const ex = 14 + j * 114;
      out.push(
        { k: 'dong', x: ex, y: 142, doan: [{ s: d.han, kieu: 'han', co: 40, dam: 700, to: VUNG_TO[d.vi] }], moi: mCau },
        { k: 'dong', x: ex + 48, y: 148, doan: [{ s: d.pinyin, kieu: 'lora', co: 16, dam: 600, mau: PHAN.vang }], maxW: 62, moi: mCau },
        { k: 'dong', x: ex + 48, y: 168, doan: [{ s: d.nghia, kieu: 'loraI', co: 13, dam: 600 }], maxW: 62, moi: mCau },
      );
    });
  }
  const ghi: Doan[] = [
    { s: trong, kieu: 'han', co: 12.5, dam: 700, alpha: 0.8 },
    { s: `= bộ ${tenHanViet(b)}: chữ có`, kieu: 'loraI', co: 12.5, dam: 600, alpha: 0.8, cach: 5 },
    { s: trong, kieu: 'han', co: 12.5, dam: 700, alpha: 0.8, cach: 4 },
    { s: `thường dính tới ${b.nghia.split(/[,;]/)[0].trim()}.`, kieu: 'loraI', co: 12.5, dam: 600, alpha: 0.8, cach: 4 },
  ];
  out.push({ k: 'dong', x: 10, y: 204, doan: ghi, maxW: 312, muiTen: v.chi === 'nghiaCau', moi: mCau });
  return out;
}

/**
 * Đề câu hỏi / kiểm tra về bộ: bộ → nghĩa "氵 nghĩa là gì?" · bộ → Hán Việt "氵 tên Hán Việt là gì?" · chữ → bộ "河 có bộ nào?" ·
 * nghĩa → bộ "Bộ nào nghĩa là “nước”?" · nghe tên → bộ "Bộ nào tên là “Thuỷ”?".
 */
export function deBo(cau: CauHoi, t: TuBo, y: number): Net {
  if (cau.kind === 'nghia-chu' || cau.kind === 'nghe-bo') {
    const s = cau.kind === 'nghia-chu' ? `Bộ nào nghĩa là “${t.meaning}”?` : `Bộ nào tên là “${tenHanViet(t.bo)}”?`;
    return { k: 'dong', x: 10, y: y + 14, doan: [{ s, kieu: 'loraI', co: 21, dam: 600 }], maxW: 336 };
  }
  if (cau.kind === 'chu-bo') {
    return { k: 'dong', x: 10, y: y + 2, doan: [{ s: cau.chu ?? '', kieu: 'han', co: 34, dam: 700 }, { s: 'có bộ nào?', kieu: 'loraI', co: 21, dam: 600, cach: 8 }], maxW: 336 };
  }
  const hoi = cau.kind === 'bo-hanviet' ? 'tên Hán Việt là gì?' : 'nghĩa là gì?';
  return { k: 'dong', x: 10, y: y - 4, doan: [{ s: dangTrongChu(t.bo), kieu: 'han', co: 50, dam: 700 }, { s: hoi, kieu: 'loraI', co: 21, dam: 600, cach: 8 }], maxW: 336 };
}

/** "6 bộ mới:" lưới 3 × 2 trên bảng hết buổi: Hán 22 + biến thể vàng + Hán Việt. */
export function hetBo(ds: readonly TuBo[]): Net[] {
  return ds.slice(0, 6).map((t, i): Net => {
    const doan: Doan[] = [{ s: t.bo.goc, kieu: 'han', co: 22, dam: 700 }];
    if (t.bo.bien.length) doan.push({ s: t.bo.bien[0], kieu: 'han', co: 22, dam: 700, mau: PHAN.vang, cach: 2 });
    doan.push({ s: tenHanViet(t.bo), kieu: 'lora', co: 11, dam: 600, cach: 6 });
    return { k: 'dong', x: 10 + (i % 3) * 70, y: 64 + Math.floor(i / 3) * 34, doan, maxW: 68, moi: true };
  });
}
