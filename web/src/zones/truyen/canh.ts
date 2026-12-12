/**
 * Dựng khung thoại cảnh truyện từ **nhịp** (R-TRUYEN-2/4/5, V-363): lời Việt, câu tiếng Trung (chữ Hán · pinyin — "nghĩa"), câu chọn (sai →
 * nhắc → "Chọn lại", không lưu sai — V-206), nói theo (không chấm), ba kiểu đáp; trò Nghe thanh bản tạm (R-TRO-21). Bản tạm trên khung
 * thoại có sẵn (R-NPC-2) tới khi có thiết kế `thoai-tieng-trung` / `tro-nghe-thanh`. Thuần — `truyen.ts` mở khung, chấm, ghi sự kiện.
 */
import type { Dialog, DialogChoice, DialogLine } from '../dialogs';
import { coDau, luaChon, maAmThanh, type Luot, type Thanh } from './ngheThanh';

/** Một câu tiếng Trung: chữ Hán (rỗng = chỉ âm tiết), pinyin, nghĩa Việt, mã âm (R-AM-11). */
export interface CauTrung {
  han: string;
  py: string;
  nghia: string;
  am: string;
}

/** Đáp án: câu tiếng Trung hoặc chữ Việt (hỏi nghĩa). */
export type DapAn = CauTrung | string;

/** Một kiểu đáp (R-TRUYEN-4): lời mình nói → lời NPC đáp lại. */
export interface Dap {
  noi: string;
  dap: string;
}

export type Nhip =
  /** lời Việt (NPC của khung; `ai` = người khác trong cảnh, `''` = lời kể); `the` = mã tranh → thẻ cảnh chuyển (R-TRUYEN-3, `theCanh.ts`) */
  | { k: 'noi'; viet: string; ai?: string; nut?: string; the?: string }
  /** NPC nói câu tiếng Trung (kèm lời Việt dẫn) */
  | { k: 'trung'; cau: CauTrung; viet?: string; ai?: string; nut?: string }
  /** người chơi chọn câu đúng; sai → nhắc ([nhac] câu tiếng Trung hoặc lời riêng) → chọn lại */
  | { k: 'chon'; hoi: string; dung: DapAn; sai: readonly DapAn[]; nhac: CauTrung | string; ai?: string; tag?: string }
  /** người chơi nói theo (không chấm — "Tớ nói rồi") */
  | { k: 'noi-theo'; cau: CauTrung; viet?: string; tag?: string }
  /** ba kiểu đáp Hài · Ngầu · Thật thà (chỉ đổi lời NPC) */
  | { k: 'dap3'; viet: string; ai?: string; hai: Dap; ngau: Dap; that: Dap };

/** Khung thoại đã dựng + mã âm của từng câu (câu hiện → tự phát một lần). */
export interface ThoaiTruyen {
  dialog: Dialog;
  am: Readonly<Record<string, string>>;
}

/** Câu tiếng Trung trong lời: `你好！ · nǐ hǎo! — "xin chào"`. */
export const hienCau = (c: CauTrung): string => `${c.han ? `${c.han} · ` : ''}${c.py} — "${c.nghia}"`;
/** Chữ trên nút: `你好！ · nǐ hǎo!`. */
export const nutCau = (c: CauTrung): string => (c.han ? `${c.han} · ${c.py}` : c.py);
const nhan = (d: DapAn): string => (typeof d === 'string' ? d : nutCau(d));
const dau = (ai: string | undefined): string => (ai ? `${ai}: ` : '');

const TIEP = 'Tiếp';
const BO_QUA = 'Bỏ qua';
const CHON_LAI = 'Chọn lại';
export const DA_NOI = 'Tớ nói rồi';

const laHoi = (n: Nhip): boolean => n.k === 'chon' || n.k === 'noi-theo' || n.k === 'dap3';

/** Lựa chọn sang [next]; hết phần (`null`) → hành động truyện `het`. */
function sang(text: string, next: string | null, tr: DialogChoice['tr'] = {}): DialogChoice {
  return next === null ? { text, next: null, action: 'truyen', tr: { ...tr, het: true } } : { text, next, ...(Object.keys(tr).length ? { action: 'truyen' as const, tr } : {}) };
}

/**
 * Dựng khung thoại của một phần cảnh [ma] cho NPC [npc] (tên [name]). Mã câu `<ma>-<i>`; câu nhắc `<ma>-<i>-n`; câu đáp `<ma>-<i>-h|g|t`.
 * "Bỏ qua" ở lời kể nhảy tới câu hỏi kế (không bỏ câu hỏi — R-TRUYEN-5).
 */
export function dungThoai(ma: string, npc: string, name: string, nhip: readonly Nhip[]): ThoaiTruyen {
  const id = (i: number): string => `${ma}-${i}`;
  const ke = (i: number): string | null => (i + 1 < nhip.length ? id(i + 1) : null);
  const hoiKe = (i: number): string | null => {
    for (let j = i + 1; j < nhip.length; j++) if (laHoi(nhip[j])) return id(j);
    return null;
  };
  const lines: DialogLine[] = [];
  const am: Record<string, string> = {};
  const loiThuong = (i: number, text: string, nut?: string): DialogLine => {
    const choices = [sang(nut ?? TIEP, ke(i))];
    const bq = hoiKe(i);
    // "Bỏ qua" chỉ khi nhảy được xa hơn câu kế (tới câu hỏi kế, hoặc hết phần khi không còn câu hỏi)
    if (bq !== ke(i) && ke(i) !== null) choices.push(sang(BO_QUA, bq));
    return { id: id(i), text, choices };
  };
  nhip.forEach((n, i) => {
    switch (n.k) {
      case 'noi':
        lines.push(loiThuong(i, `${dau(n.ai)}${n.viet}`, n.nut));
        return;
      case 'trung':
        am[id(i)] = n.cau.am;
        lines.push(loiThuong(i, `${dau(n.ai)}${n.viet ? `${n.viet} ` : ''}${hienCau(n.cau)}`, n.nut));
        return;
      case 'chon': {
        const nhac = `${id(i)}-n`;
        const tat = [...n.sai];
        // chỗ đáp án đúng đổi theo câu (không luôn nút đầu), cố định khi dựng lại
        tat.splice(i % (n.sai.length + 1), 0, n.dung);
        const choices = tat.map((d) =>
          d === n.dung ? sang(nhan(d), ke(i), { q: id(i), dung: true, ...(n.tag ? { tag: n.tag } : {}) }) : { text: nhan(d), next: nhac, action: 'truyen' as const, tr: { q: id(i), dung: false, ...(n.tag ? { tag: n.tag } : {}) } },
        );
        lines.push({ id: id(i), text: `${dau(n.ai)}${n.hoi}`, choices });
        const loiNhac = typeof n.nhac === 'string' ? n.nhac : `Chưa đúng. ${hienCau(n.nhac)}.`;
        if (typeof n.nhac !== 'string') am[nhac] = n.nhac.am;
        lines.push({ id: nhac, text: loiNhac, choices: [{ text: CHON_LAI, next: id(i) }] });
        return;
      }
      case 'noi-theo':
        am[id(i)] = n.cau.am;
        lines.push({ id: id(i), text: `${n.viet ?? 'Nói to theo:'} ${hienCau(n.cau)}`, choices: [sang(DA_NOI, ke(i), { q: id(i), dung: true, ...(n.tag ? { tag: n.tag } : {}) })] });
        return;
      case 'dap3': {
        const k: readonly ['h' | 'g' | 't', Dap][] = [
          ['h', n.hai],
          ['g', n.ngau],
          ['t', n.that],
        ];
        lines.push({ id: id(i), text: `${dau(n.ai)}${n.viet}`, choices: k.map(([m, d]) => ({ text: d.noi, next: `${id(i)}-${m}` })) });
        for (const [m, d] of k) lines.push({ id: `${id(i)}-${m}`, text: d.dap, choices: [sang(TIEP, ke(i))] });
        return;
      }
    }
  });
  return { dialog: { npc, name, start: id(0), lines }, am };
}

/**
 * Trò Nghe thanh bản tạm trên khung thoại (R-TRO-21): mỗi lượt một câu, 3 lựa chọn thanh; đúng → lượt sau; sai → "Chưa đúng — đó là mǎ
 * (thanh 3)." → lượt sau; lượt cuối → hết phần (`truyen.ts` chấm). [coAm] = có âm đóng gói thì không hiện âm tiết (nghe), chưa có → hiện
 * âm tiết có dấu (đọc dấu).
 */
export function dungNgheThanh(ma: string, npc: string, name: string, luot: readonly Luot[], rand: () => number, coAm: (m: string) => boolean, tag?: string): ThoaiTruyen {
  const id = (i: number): string => `${ma}-${i}`;
  const ke = (i: number): string | null => (i + 1 < luot.length ? id(i + 1) : null);
  const lines: DialogLine[] = [];
  const am: Record<string, string> = {};
  const chuThanh = (t: Thanh, l: Luot): string => `Thanh ${t} · ${coDau(l.am, t)}`;
  luot.forEach((l, i) => {
    const maAm = maAmThanh(l.am, l.thanh);
    const nghe = coAm(maAm);
    am[id(i)] = maAm;
    const de = nghe ? 'Nghe kỹ âm này.' : `Âm: ${coDau(l.am, l.thanh)}.`;
    const tg = tag ? { tag } : {};
    const choices = luaChon(l.thanh, rand).map((t) =>
      t === l.thanh ? sang(chuThanh(t, l), ke(i), { q: id(i), dung: true, ...tg }) : { text: chuThanh(t, l), next: `${id(i)}-n`, action: 'truyen' as const, tr: { q: id(i), dung: false, ...tg } },
    );
    lines.push({ id: id(i), text: `Lượt ${i + 1} / ${luot.length} — ${de} Thanh mấy?`, choices });
    lines.push({ id: `${id(i)}-n`, text: `Chưa đúng — đó là ${coDau(l.am, l.thanh)}, thanh ${l.thanh}.`, choices: [sang(TIEP, ke(i))] });
  });
  return { dialog: { npc, name, start: id(0), lines }, am };
}

/** Mọi câu tiếng Trung trong các nhịp (kiểm từ HSK 1, danh sách âm — R-TRUYEN-2, R-AM-11). */
export function cauTrongNhip(nhip: readonly Nhip[]): CauTrung[] {
  const out: CauTrung[] = [];
  const them = (d: DapAn | undefined): void => {
    if (d && typeof d !== 'string') out.push(d);
  };
  for (const n of nhip) {
    if (n.k === 'trung' || n.k === 'noi-theo') them(n.cau);
    if (n.k === 'chon') {
      them(n.dung);
      n.sai.forEach(them);
      them(typeof n.nhac === 'string' ? undefined : n.nhac);
    }
  }
  return out;
}
