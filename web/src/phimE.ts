/**
 * Phím E = tương tác chung (R-DIEU-10, V-316): mỗi khung `chon` nhận các nút nổi đang hiện (Nói chuyện, vào trò, Ngồi, Cách chơi,
 * cổng / cửa) kèm khoảng cách, chọn MỘT nút theo luật `zones/nutE.ts`; chỉ nút được chọn hiện ô phím "E" (ô của nút khác tắt), bấm E
 * = bấm nút đó. Ô phím là component chung `ui/phimNho.ts` (chỉ bản máy tính).
 */
import { chonNutE, type NutEId, type UngVienE } from './zones/nutE';

export class PhimE {
  private dang: NutEId | null = null;

  /** `o`: ô phím E của từng nút (đã gắn bằng `ganPhim`); `bam`: bấm nút đó (trả false nếu nút không còn). */
  constructor(
    private readonly o: Readonly<Record<NutEId, () => readonly HTMLElement[]>>,
    private readonly bam: Readonly<Record<NutEId, () => boolean>>,
  ) {}

  /** Mỗi khung: các nút đang hiện → nút E sẽ bấm; ô E chỉ hiện trên nút đó. */
  chon(ds: readonly (UngVienE | null | undefined)[]): void {
    this.dang = chonNutE(ds);
    for (const id of Object.keys(this.o) as NutEId[]) for (const e of this.o[id]()) e.classList.toggle('phim-tat', id !== this.dang);
  }

  get current(): NutEId | null {
    return this.dang;
  }

  /** Phím E: bấm nút đang chọn; không có → false. */
  bamE(): boolean {
    return !!this.dang && this.bam[this.dang]();
  }
}
