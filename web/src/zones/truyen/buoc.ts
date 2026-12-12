/**
 * Bước của **khung thoại tiếng Trung** (thiết kế 2026-12-12.3, R-TRUYEN-2/4/5, V-363): dựng từ nhịp cảnh (`canh.ts`) thành các bước giao
 * diện `ui/thoaiTrung.ts` vẽ — lời (Việt, có thể kèm câu tiếng Trung), chọn câu đáp, nói theo, ba kiểu đáp. NPC nói câu tiếng Trung ngay
 * trước câu chọn → gộp vào bước chọn (câu NPC + các câu đáp cùng một khung, như artboard `ThoaiTrung-cau`). "Bỏ qua" trên lời nhảy tới câu
 * hỏi kế (không bỏ câu hỏi / nói theo — R-TRUYEN-5). Thứ tự câu đáp xáo trộn. "我叫 [Tên]" ghép tên người chơi chữ Việt. Thuần.
 */
import type { CauTrung, DapAn, Nhip } from './canh';
import { CAU } from './cau';

/** Ba kiểu đáp (R-TRUYEN-4): hài · ngầu · thật thà — chỉ hình phân giọng, không ghi chữ. */
export type KieuDap = 'hai' | 'ngau' | 'that';

export type Buoc =
  /** lời (Việt; [cau] = NPC nói câu tiếng Trung, [viet] thành dòng dẫn); [ai] `undefined` = NPC của khung, `''` = lời kể */
  | { k: 'loi'; i: number; ai?: string; viet: string; cau?: CauTrung; nut?: string }
  /** chọn câu đáp; [cau] = câu NPC vừa nói (gộp), [anNghia] = đáp là nghĩa Việt → không lộ nghĩa câu NPC */
  | { k: 'chon'; i: number; ai?: string; dan: string; cau?: CauTrung; anNghia: boolean; dap: readonly { d: DapAn; dung: boolean }[]; nhac: CauTrung | string; tag?: string }
  /** nói theo (không chấm) */
  | { k: 'noi-theo'; i: number; dan: string; cau: CauTrung; tag?: string }
  /** ba kiểu đáp — chọn → lời NPC đáp lại ([dap] đã bỏ "Tên: " đầu lời) */
  | { k: 'dap3'; i: number; ai?: string; viet: string; dap: readonly { kieu: KieuDap; noi: string; dap: string }[] };

/** Bước là câu hỏi (Bỏ qua không vượt). */
export const laHoi = (b: Buoc): boolean => b.k !== 'loi';

/** Xáo [ds] (Fisher–Yates, [rand] 0…1) — trả mảng mới. */
export function xao<T>(ds: readonly T[], rand: () => number): T[] {
  const a = [...ds];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rand() * (i + 1)));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const boTen = (text: string, ai: string | undefined): string => (ai && text.startsWith(`${ai}: `) ? text.slice(ai.length + 2) : text);

/** Dựng các bước từ [nhip]; [rand] xáo câu đáp (cố định khi chọn lại). */
export function dungBuoc(nhip: readonly Nhip[], rand: () => number): Buoc[] {
  const out: Buoc[] = [];
  nhip.forEach((n, i) => {
    const sau = nhip[i + 1];
    switch (n.k) {
      case 'noi':
        out.push({ k: 'loi', i, ...(n.ai !== undefined ? { ai: n.ai } : {}), viet: n.viet, ...(n.nut ? { nut: n.nut } : {}) });
        return;
      case 'trung':
        // câu NPC ngay trước câu chọn → gộp vào bước chọn
        if (sau?.k === 'chon' && !n.nut) return;
        out.push({ k: 'loi', i, ...(n.ai !== undefined ? { ai: n.ai } : {}), viet: n.viet ?? '', cau: n.cau, ...(n.nut ? { nut: n.nut } : {}) });
        return;
      case 'chon': {
        const truoc = nhip[i - 1];
        const gop = truoc?.k === 'trung' && !truoc.nut ? truoc : undefined;
        const ai = gop?.ai ?? n.ai;
        const dan = [gop?.viet, n.hoi].filter(Boolean).join(' ');
        const dap = xao([{ d: n.dung, dung: true }, ...n.sai.map((d) => ({ d, dung: false }))], rand);
        out.push({
          k: 'chon',
          i,
          ...(ai !== undefined ? { ai } : {}),
          dan,
          ...(gop ? { cau: gop.cau } : {}),
          anNghia: typeof n.dung === 'string',
          dap,
          nhac: n.nhac,
          ...(n.tag ? { tag: n.tag } : {}),
        });
        return;
      }
      case 'noi-theo':
        out.push({ k: 'noi-theo', i, dan: n.viet ?? 'Nói to theo:', cau: n.cau, ...(n.tag ? { tag: n.tag } : {}) });
        return;
      case 'dap3':
        out.push({
          k: 'dap3',
          i,
          ...(n.ai !== undefined ? { ai: n.ai } : {}),
          viet: n.viet,
          dap: (
            [
              ['hai', n.hai],
              ['ngau', n.ngau],
              ['that', n.that],
            ] as const
          ).map(([kieu, d]) => ({ kieu, noi: d.noi, dap: boTen(d.dap, n.ai) })),
        });
        return;
    }
  });
  return out;
}

/**
 * "Bỏ qua" ở bước [j]: lời → chỉ số câu hỏi kế (`'het'` = không còn câu hỏi → hết phần); đang ở câu hỏi → `'dong'` (đóng giữa chừng — cảnh
 * chưa xong, lần sau mở lại từ đầu — R-TRUYEN-5).
 */
export function boQua(buoc: readonly Buoc[], j: number): number | 'het' | 'dong' {
  const b = buoc[j];
  if (!b || laHoi(b)) return 'dong';
  for (let k = j + 1; k < buoc.length; k++) if (laHoi(buoc[k])) return k;
  return 'het';
}

/** Câu "我叫……" (tên người chơi) — ghép tên chữ Việt khi có. */
export const laCauTen = (c: CauTrung): boolean => c.am === CAU.toiTen.am;

/** Phần chữ của câu tên: chữ Hán trước tên · tên (chữ Việt) · dấu cuối; nghĩa có tên. Chưa có tên → nguyên câu. */
export function cauTen(c: CauTrung, ten: string | null): { han: string; ten: string | null; cuoi: string; py: string; nghia: string } {
  if (!laCauTen(c) || !ten) return { han: c.han, ten: null, cuoi: '', py: c.py, nghia: c.nghia };
  return { han: '我叫', ten, cuoi: '。', py: 'wǒ jiào …', nghia: `tôi tên là ${ten}` };
}

/** Lời chọn có "我叫……" (vd. "我叫…… Nhớ lấy tên đó." — Tạ Lăng Ba, cảnh cổng) → "我叫 [Tên]. …" khi có tên (R-NV-7); chưa có → nguyên lời. */
export function loiCoTen(noi: string, ten: string | null): string {
  return ten ? noi.replace('我叫……', `我叫 ${ten}.`) : noi;
}

/** Số chữ Hán trong câu — câu dài (≥ 12) dùng chữ nhỏ hơn, xuống dòng. */
export const soChuHan = (s: string): number => (s.match(/\p{Script=Han}/gu) ?? []).length;
export const CAU_DAI = 12;
