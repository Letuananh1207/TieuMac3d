/**
 * Từ vựng — đơn vị học (R-TU-1). **Một nguồn**: sổ từ HSK 3.0 (`zones/sach/hsk30-<cấp>.ts` — nghĩa Việt + câu ví dụ
 * tự soạn; cấp 1–2 + `napSan.ts` nạp sẵn, cấp 3+ nạp khi cần bằng `napCap` — `import()` động, mỗi cấp một tệp) + giáo
 * trình bài (`bai.ts`, 50 bài cũ); ở đây chỉ ghép thêm mã, thanh, cấp, bài, có âm hay không.
 * Thuần, không three, không DOM. Dạng gửi Flutter: `openWordLesson` (docs/bridge.md).
 */
import { HSK30_1 } from '../sach/hsk30-1';
import { HSK30_2 } from '../sach/hsk30-2';
import { NAP_SAN } from '../sach/napSan';
import { hanCuaMa, type WordRow } from '../sach/word';
import { coAmCau, coAmTu } from './am';
import { BAI_HOC, type BaiHoc } from './bai';
import { thanhCua } from './thanh';
import { QUANH_TA } from './tuNgoai';

export interface Tu {
  /** mã từ = chữ giản thể ('朋友'); mục trùng mặt chữ thêm hậu tố ('长#zhang3', '多#2' — R-TU-4) */
  id: string;
  han: string;
  /** pinyin dấu thanh, thanh gốc như sổ ('bú kèqi') */
  pinyin: string;
  /** thanh từng âm tiết 1–4, 0 = nhẹ (sinh từ pinyin) */
  thanh: number[];
  meaning: string;
  example: { han: string; pinyin: string; meaning: string };
  /** cấp HSK 3.0 (1–6, 7 = "7–9"); `0` = sổ "Quanh ta" (từ ngoài HSK gắn vật — `tuNgoai.ts`, R-VAT-1) */
  cap: Cap;
  /** mã bài (`BAI_HOC`) */
  bai: string;
  /** có file âm từ / âm câu ví dụ (R-AM-5) */
  am: boolean;
  amCau: boolean;
}

export type Cap = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
/** Cấp của sổ "Quanh ta" (R-VAT-6 — tab cuối Sổ từ). */
export const CAP_QUANH_TA = 0;

/** Nhãn cấp tiếng Việt ("HSK 1", "Quanh ta") — tab Sổ từ, nhãn ô / thẻ từ (R-VAT-6). */
export const tenCap = (cap: number): string => (cap === CAP_QUANH_TA ? 'Quanh ta' : `HSK ${cap}`);

const baiCua = new Map<string, string>();
for (const b of BAI_HOC) for (const id of b.tu) baiCua.set(id, b.id);

const tuTuHang = ([id, pinyin, meaning, exHan, exPinyin, exMeaning]: WordRow, cap: Cap): Tu => ({
  id,
  han: hanCuaMa(id),
  pinyin,
  thanh: thanhCua(pinyin) ?? [],
  meaning,
  example: { han: exHan, pinyin: exPinyin, meaning: exMeaning },
  cap,
  bai: baiCua.get(id) ?? '',
  am: coAmTu(id),
  amCau: coAmCau(id),
});

const ALL: Tu[] = [
  ...HSK30_1.map((r) => tuTuHang(r, 1)),
  ...HSK30_2.map((r) => tuTuHang(r, 2)),
  ...NAP_SAN.map(([cap, ...r]) => tuTuHang(r, cap as Cap)),
  ...QUANH_TA.map((r) => tuTuHang(r, CAP_QUANH_TA)),
];
const BY_ID = new Map(ALL.map((t) => [t.id, t]));

/** Sổ cấp nạp khi cần (mỗi cấp một tệp — Vite tách chunk riêng, app offline vẫn đóng gói sẵn). */
const NAP_CAP: Partial<Record<Cap, () => Promise<readonly WordRow[]>>> = {
  3: () => import('../sach/hsk30-3').then((m) => m.HSK30_3),
  4: () => import('../sach/hsk30-4').then((m) => m.HSK30_4),
};
/** Cấp HSK có dữ liệu (cấp 1–2 nạp sẵn + cấp nạp khi cần). */
export const CAP_CO_DU_LIEU: readonly Cap[] = [1, 2, ...(Object.keys(NAP_CAP).map(Number) as Cap[])];
const dangNap = new Map<Cap, Promise<void>>();
const daNap = new Set<number>();
let phienBan = 0;

/** Tăng mỗi lần sổ nạp thêm một cấp — nơi giữ danh sách dẫn xuất (Sổ từ) so để tính lại. */
export const phienBanSo = (): number => phienBan;

/** Cấp [cap] đã có trong sổ chưa (cấp 1–2, Quanh ta luôn có). */
export const daNapCap = (cap: number): boolean => !(cap in NAP_CAP) || daNap.has(cap);

/**
 * Nạp sổ cấp [cap] (3, 4…) vào sổ chung (một lần; gọi lại trả cùng promise). Từ nạp sẵn (`napSan.ts`) đã có thì giữ, không
 * lặp. Cấp không có tệp → xong ngay.
 */
export function napCap(cap: number): Promise<void> {
  const nap = NAP_CAP[cap as Cap];
  if (!nap) return Promise.resolve();
  let p = dangNap.get(cap as Cap);
  if (!p) {
    p = nap().then((rows) => {
      for (const r of rows) {
        if (BY_ID.has(r[0])) continue;
        const t = tuTuHang(r, cap as Cap);
        ALL.push(t);
        BY_ID.set(t.id, t);
      }
      daNap.add(cap);
      phienBan++;
    });
    dangNap.set(cap as Cap, p);
  }
  return p;
}

/** Nạp mọi cấp còn lại (nền, sau khi cảnh chạy — Sổ từ có đủ cấp). */
export const napMoiCap = (): Promise<void> => Promise.all(Object.keys(NAP_CAP).map((c) => napCap(Number(c)))).then(() => undefined);

/** Mọi từ theo **thứ tự giáo trình** (bài 1 → 50, trong bài theo trang) (R-TU-1). */
export const TU_VUNG: readonly Tu[] = BAI_HOC.flatMap((b) => b.tu.map((id) => BY_ID.get(id)).filter((t): t is Tu => !!t));

/** Tổng số từ của giáo trình (cuộn "n / 303 từ" — R-ON-8; Flutter `tuVungWordCount`). */
export const TONG_TU = TU_VUNG.length;

export const tuTheoMa = (id: string): Tu | undefined => BY_ID.get(id);

/** Từ của một bài theo thứ tự trang. */
export const tuCuaBai = (b: BaiHoc): Tu[] => b.tu.map((id) => BY_ID.get(id)).filter((t): t is Tu => !!t);

/** Bài chưa học đầu tiên theo giáo trình (R-HANH-3); học hết → `null`. */
export function baiKeTiep(daHoc: Iterable<string>, pool: readonly BaiHoc[] = BAI_HOC): BaiHoc | null {
  const known = new Set(daHoc);
  return pool.find((b) => !known.has(b.id)) ?? null;
}

/** Các từ đã học (mã) theo thứ tự giáo trình, từ danh sách mã từ bất kỳ thứ tự; mã lạ bỏ qua. */
export function tuDaHoc(ids: Iterable<string>): Tu[] {
  const known = new Set(ids);
  return TU_VUNG.filter((t) => known.has(t.id));
}

/** Mọi từ của sổ **đã nạp** (cấp 1–2, nạp sẵn, Quanh ta + cấp đã `napCap`), theo thứ tự sổ; mảng lớn dần khi nạp thêm cấp. */
export const TU_SO: readonly Tu[] = ALL;
