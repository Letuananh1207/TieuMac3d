/**
 * Tư thế Tiểu Mặc trong màn trò 2D (V-268, R-TRO-17): **chờ** mặc định · **làm** khi người chơi chọn (kéo cần / dẫn đèn / xâu ngọc
 * / cúi mò) · **đúng** → vui · **sai** → buồn · rồi về chờ. Thuần: lịch tư thế theo **giây màn** (đồng hồ màn đóng băng khi tab ẩn /
 * thẻ kết quả hiện — R-TRO-15 — nên lịch cũng dừng theo); mỗi ván một đối tượng mới (không lọt sang ván sau).
 */

export type TuTheMa = 'cho' | 'dung' | 'sai' | 'lam';

/** Nhịp (giây): làm trước kết quả, giữ vui / buồn rồi về chờ. */
export const NHIP_TU_THE = { lam: 0.35, dung: 1.1, sai: 1.0 } as const;

interface Doan {
  ma: TuTheMa;
  tu: number;
  den: number;
}

export class TuThe {
  private lich: Doan[] = [];
  /** tư thế cuối giữ mãi (hết ván) */
  private giuMai: TuTheMa | null = null;

  /** Người chơi bắt đầu làm lúc [t] (nhấc cá, nhặt ngọc): giữ tư thế làm tới khi có kết quả / thả. */
  batDau(t: number): void {
    if (this.giuMai) return;
    this.lich = [{ ma: 'lam', tu: t, den: Infinity }];
  }

  /** Thả không vào đâu (giữa nước, ngoài dây): về chờ. */
  thoi(): void {
    if (this.giuMai) return;
    this.lich = [];
  }

  /** Kết quả lúc [t]; [lam] = có nhịp làm trước (chạm chọn ngay — câu cá, mò ngọc), `false` = đang làm sẵn / hết giờ. */
  ketQua(t: number, dung: boolean, lam = true): void {
    if (this.giuMai) return;
    const t0 = lam ? t + NHIP_TU_THE.lam : t;
    const kq: Doan = { ma: dung ? 'dung' : 'sai', tu: t0, den: t0 + (dung ? NHIP_TU_THE.dung : NHIP_TU_THE.sai) };
    this.lich = lam ? [{ ma: 'lam', tu: t, den: t0 }, kq] : [kq];
  }

  /** Hết ván: giữ vui (thắng) / buồn (thua) sau nhịp đang chạy. */
  hetVan(thang: boolean): void {
    this.giuMai = thang ? 'dung' : 'sai';
  }

  /** Tư thế lúc [t]. */
  ma(t: number): TuTheMa {
    for (const d of this.lich) if (t >= d.tu && t < d.den) return d.ma;
    if (this.giuMai) return this.giuMai;
    return 'cho';
  }
}
