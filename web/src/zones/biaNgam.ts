/**
 * Ngâm đọc bia Vườn Bia (R-AM-8, V-329): lại gần bia → phát bản ghi **giọng người thật, giấy phép mở** của câu trên bia
 * (`design/am/bia/`, nguồn `design/am/bia/NGUON.md`; `npm run am` chép sang `public/am/bia/` + ghi `biaNgam.g.ts`). Bia chưa có
 * bản ghi → im (không giọng máy). Thuần — không three, không DOM: chọn bia gần nhất, tầm nghe, âm lượng theo khoảng cách,
 * "không lặp liền" (phát một lần mỗi lần lại gần).
 */
import { AM_BIA } from "./biaNgam.g";

/** Tầm phát: mép đế bia cách nhân vật ≤ 2,5 m (như tầm vật học — R-VAT-2). */
export const BIA_TAM = 2.5;
/** Ra xa quá tầm thêm chừng này (m) mới tính là "đã đi khỏi" — quay lại thì phát lại. */
export const BIA_ROI = 1.5;
/** Âm lượng đầy trong tầm, nhỏ dần đều, tắt khi mép đế cách ≥ `BIA_TAM + BIA_NHO` (m). */
export const BIA_NHO = 3;

const CO_AM: ReadonlySet<string> = new Set(AM_BIA);

/** Một bia trong cảnh: tâm (x, z), bán kính đế (m — khoảng cách tính tới mép đế), tên tệp âm (`null` = chưa có bản ghi). */
export interface BiaNghe {
  x: number;
  z: number;
  r: number;
  am: string | null;
}

/** Tên tệp âm của bia: mã điểm Unicode từng chữ Hán của câu đầu (phần trước "|", câu cách "/"), nối "-". Rỗng → "". */
export function tenTepBia(text: string | undefined): string {
  const dau = (text ?? "").split("|")[0].split("/")[0];
  return [...dau]
    .filter((c) => /\p{Script=Han}/u.test(c))
    .map((c) => c.codePointAt(0)!.toString(16))
    .join("-");
}

/** Đường dẫn âm (tương đối từ `index.html`) của bia có `text`; chưa có bản ghi → `null`. */
export function amBia(
  text: string | undefined,
  co: ReadonlySet<string> = CO_AM,
): string | null {
  const ten = tenTepBia(text);
  return ten && co.has(ten) ? `am/bia/${ten}.mp3` : null;
}

/** Bia gần nhất (khoảng cách tới mép đế, ≥ 0) quanh (px, pz); không có bia → `null`. */
export function biaGanNhat(
  list: readonly BiaNghe[],
  px: number,
  pz: number,
): { bia: BiaNghe; d: number } | null {
  let best: { bia: BiaNghe; d: number } | null = null;
  for (const b of list) {
    const d = Math.max(0, Math.hypot(b.x - px, b.z - pz) - b.r);
    if (!best || d < best.d) best = { bia: b, d };
  }
  return best;
}

/** Âm lượng theo khoảng cách tới mép đế: ≤ `BIA_TAM` → 1, giảm đều, ≥ `BIA_TAM + BIA_NHO` → 0. */
export function biaVolume(d: number): number {
  if (d <= BIA_TAM) return 1;
  return Math.max(0, 1 - (d - BIA_TAM) / BIA_NHO);
}

/** Lệnh cho bộ phát sau mỗi bước. */
export type BiaLenh = { phat: string } | { dung: true } | null;

/**
 * Theo dõi ngâm bia: vào tầm bia có âm → phát một lần; đứng yên trong tầm → không lặp; ra khỏi tầm + `BIA_ROI` rồi quay
 * lại → phát lại; sang bia khác trong tầm → phát bia đó. Âm đang phát nhỏ dần theo khoảng cách, tới 0 → dừng.
 */
export class NgamBia {
  /** bia đã phát cho lần lại gần này (chưa đi khỏi) */
  private daPhat: BiaNghe | null = null;
  /** bia của âm đang vang (âm lượng theo bia này); `null` = im */
  private dang: BiaNghe | null = null;

  /**
   * Một bước: `che` = màn che / tắt "Tiếng" / đang tải → không phát mới, âm đang vang dừng. Trả lệnh + âm lượng + bia có tiếng
   * đang trong tầm (`gan` — hiện nút loa nghe lại; `null` khi che / không có).
   */
  buoc(
    list: readonly BiaNghe[],
    px: number,
    pz: number,
    che: boolean,
  ): { lenh: BiaLenh; vol: number; gan: BiaNghe | null } {
    const r = this.buocTrong(list, px, pz, che);
    const g = biaGanNhat(list, px, pz);
    return {
      ...r,
      gan: !che && g && g.d <= BIA_TAM && g.bia.am ? g.bia : null,
    };
  }

  /** Nút loa / phím E: nghe lại bia [b] từ đầu (bia không có tiếng → không làm gì). */
  phatLai(b: BiaNghe): BiaLenh {
    if (!b.am) return null;
    this.daPhat = b;
    this.dang = b;
    return { phat: b.am };
  }

  /** Bia đang vang (nút loa "Đang phát"). */
  get dangPhat(): BiaNghe | null {
    return this.dang;
  }

  private buocTrong(
    list: readonly BiaNghe[],
    px: number,
    pz: number,
    che: boolean,
  ): { lenh: BiaLenh; vol: number } {
    const g = biaGanNhat(list, px, pz);
    if (this.daPhat) {
      const d = Math.max(
        0,
        Math.hypot(this.daPhat.x - px, this.daPhat.z - pz) - this.daPhat.r,
      );
      if (d > BIA_TAM + BIA_ROI) this.daPhat = null;
    }
    if (che) return { lenh: this.dung(), vol: 0 };
    if (g && g.d <= BIA_TAM && g.bia.am && g.bia !== this.daPhat) {
      this.daPhat = g.bia;
      this.dang = g.bia;
      return { lenh: { phat: g.bia.am }, vol: 1 };
    }
    if (!this.dang) return { lenh: null, vol: 0 };
    const vol = biaVolume(
      Math.max(0, Math.hypot(this.dang.x - px, this.dang.z - pz) - this.dang.r),
    );
    return vol > 0 ? { lenh: null, vol } : { lenh: this.dung(), vol: 0 };
  }

  /** Bộ phát báo âm đã hết. */
  het(): void {
    this.dang = null;
  }

  private dung(): BiaLenh {
    if (!this.dang) return null;
    this.dang = null;
    return { dung: true };
  }
}
