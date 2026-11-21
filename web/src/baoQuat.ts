/**
 * Chế độ nhìn bao quát (V-147): Trang trí (R-NHA-6) và Kho nông trại (R-NONG-12) cùng dùng — ẩn nhân vật người chơi
 * (thân + đĩa bóng + nhãn tên) và nâng camera như trang trí (`OrbitCamera.decorView`). Nhiều nguồn cùng bật thì chỉ
 * vào / ra một lần; thoát nguồn cuối → hiện lại đúng chỗ cũ, camera trả như trước. Cùng tầng với `main.ts` (ghép lớp).
 */
export interface OverviewTarget {
  /** gốc nhân vật người chơi (thân + đĩa bóng giả là con của nó) */
  root: { visible: boolean };
}
export interface OverviewCamera {
  decorView(on: boolean): void;
}

export class BaoQuat {
  private readonly on = new Set<string>();

  constructor(
    private readonly who: OverviewTarget,
    private readonly cam: OverviewCamera,
  ) {}

  /** có nguồn nào đang bật (nhãn tên người chơi cũng ẩn theo) */
  get active(): boolean {
    return this.on.size > 0;
  }

  /** Bật / tắt theo nguồn (`'trang-tri'`, `'kho-nong'`); gọi lặp cùng giá trị không sao. */
  set(source: string, on: boolean): void {
    const was = this.active;
    if (on) this.on.add(source);
    else this.on.delete(source);
    if (this.active === was) return;
    this.who.root.visible = !this.active;
    this.cam.decorView(this.active);
  }
}
