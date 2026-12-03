/**
 * Một ván trò từ vựng (R-TRO-4, V-262 → V-324): câu lần lượt, **không mạng** — sai thì bỏ phương án sai (gợi ý), lượt hỏi tiếp tới khi
 * đúng; ván luôn chạy hết lượt; sao theo % đúng lần đầu (`saoTheoTiLe`). Dùng chung Câu chữ ghép từ, Cua về vỏ, Lặn theo tiếng tù và.
 * Thuần, không DOM.
 */
import { saoTheoTiLe } from './bai';
import type { CauTro } from './de';

export type KetQuaChon = 'dung' | 'sai' | 'bo-qua';

export interface KetQuaVan {
  /** sao 0…3 theo % đúng lần đầu (R-TRO-4) */
  sao: number;
  /** số câu đúng ngay lần đầu */
  dungLanDau: number;
  /** số câu đã xong */
  xong: number;
  tong: number;
  /** mã từ đã trả lời sai (theo thứ tự gặp) — chỉ để đánh dấu trên thẻ kết quả, không ôn lại */
  sai: string[];
}

export class Van {
  private i = 0;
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

  /** Số lượt đã sai ít nhất một lần (gợi ý kéo chỉ hiện khi chưa sai lần nào). */
  get soSai(): number {
    return this.saiIds.length;
  }

  /** Phương án đã bị loại ở câu đang hỏi (cá sai đã bơi đi — R-TRO-6). */
  get daBo(): ReadonlySet<number> {
    return this.boCau;
  }

  get ketThuc(): boolean {
    return this.i >= this.cau.length;
  }

  /** Chạm phương án [k] của câu đang hỏi. Đúng → sang câu sau; sai → lượt tính sai, phương án bị loại; đã loại / hết ván → bỏ qua. */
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
    this.boCau.add(k);
    this.ghiSai(c);
    return 'sai';
  }

  /**
   * Lỡ câu đang hỏi (Cua về vỏ: cá bơi hết làn chưa vào hang — R-TRO-10; Lặn: hết giờ — R-TRO-16): lượt tính sai, không loại phương án
   * nào; câu vẫn hỏi tiếp trong cùng lượt (không đưa lại ở lượt sau).
   */
  lo(): KetQuaChon {
    const c = this.hienTai;
    if (!c) return 'bo-qua';
    this.ghiSai(c);
    return 'sai';
  }

  private ghiSai(c: CauTro): void {
    this.saiCauNay = true;
    if (!this.saiIds.includes(c.tu.id)) this.saiIds.push(c.tu.id);
  }

  /** Kết quả (gọi khi `ketThuc`): sao theo % đúng lần đầu (R-TRO-4). */
  ketQua(): KetQuaVan {
    return { sao: saoTheoTiLe(this.dung1, this.cau.length), dungLanDau: this.dung1, xong: this.i, tong: this.cau.length, sai: [...this.saiIds] };
  }
}
