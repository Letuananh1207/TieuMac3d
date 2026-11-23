/**
 * Một ván trò từ vựng (R-TRO-4, V-262): câu lần lượt, 3 mạng, sai mất mạng + bỏ phương án sai (gợi ý), sao = mạng còn lại.
 * Dùng chung cho trò chọn đáp án (Câu cá; sau: Đưa cá, Mò ngọc). Thuần, không DOM.
 */
import type { CauTro } from './de';

/** Số mạng mỗi ván (R-TRO-4). */
export const MANG_VAN = 3;

export type KetQuaChon = 'dung' | 'sai' | 'bo-qua';

export interface KetQuaVan {
  /** sao 0…3 (0 = thua) */
  sao: number;
  thua: boolean;
  /** số câu đúng ngay lần đầu */
  dungLanDau: number;
  /** số câu đã xong */
  xong: number;
  tong: number;
  /** mã từ đã trả lời sai (theo thứ tự gặp) */
  sai: string[];
}

export class Van {
  private i = 0;
  private mangCon = MANG_VAN;
  private readonly boCau = new Set<number>();
  private readonly saiIds: string[] = [];
  private saiCauNay = false;
  private dung1 = 0;

  constructor(readonly cau: readonly CauTro[]) {}

  /** Câu đang hỏi; hết ván → `null`. */
  get hienTai(): CauTro | null {
    return this.ketThuc ? null : (this.cau[this.i] ?? null);
  }

  /** Số câu đã xong (ô điểm — R-TRO-4). */
  get daXong(): number {
    return this.i;
  }

  get tong(): number {
    return this.cau.length;
  }

  get mang(): number {
    return this.mangCon;
  }

  /** Phương án đã bị loại ở câu đang hỏi (cá sai đã bơi đi — R-TRO-6). */
  get daBo(): ReadonlySet<number> {
    return this.boCau;
  }

  get thua(): boolean {
    return this.mangCon <= 0;
  }

  get ketThuc(): boolean {
    return this.thua || this.i >= this.cau.length;
  }

  /** Chạm phương án [k] của câu đang hỏi. Đúng → sang câu sau; sai → −1 mạng, phương án bị loại; đã loại / hết ván → bỏ qua. */
  chon(k: number): KetQuaChon {
    const c = this.hienTai;
    if (!c || this.boCau.has(k) || k < 0 || k >= c.phuongAn.length) return 'bo-qua';
    if (k === c.dung) {
      if (!this.saiCauNay) this.dung1++;
      this.i++;
      this.boCau.clear();
      this.saiCauNay = false;
      return 'dung';
    }
    this.mangCon--;
    this.boCau.add(k);
    this.saiCauNay = true;
    if (!this.saiIds.includes(c.tu.id)) this.saiIds.push(c.tu.id);
    return 'sai';
  }

  /**
   * Lỡ câu đang hỏi (Đưa cá: cá bơi hết làn chưa vào hang — R-TRO-10): −1 mạng, từ ghi sai, không loại phương án nào; câu vẫn
   * hỏi tiếp.
   */
  lo(): KetQuaChon {
    const c = this.hienTai;
    if (!c) return 'bo-qua';
    this.mangCon--;
    this.saiCauNay = true;
    if (!this.saiIds.includes(c.tu.id)) this.saiIds.push(c.tu.id);
    return 'sai';
  }

  /** Kết quả (gọi khi `ketThuc`): sao = mạng còn lại, thua = 0 (R-TRO-4). */
  ketQua(): KetQuaVan {
    const thua = this.thua;
    return { sao: thua ? 0 : Math.min(3, this.mangCon), thua, dungLanDau: this.dung1, xong: this.i, tong: this.cau.length, sai: [...this.saiIds] };
  }
}
