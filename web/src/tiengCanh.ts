/**
 * Ghép tiếng cảnh (V-354): nền theo vùng (R-AM-10) + tiếng con vật kêu thỉnh thoảng (R-AM-9). Luật thuần ở `zones/tiengCanh.ts`,
 * phát bằng `ui/canhAm.ts` (bản thu đóng gói). `main.ts` dựng một lần + gọi `update` mỗi khung.
 */
import * as THREE from 'three';
import { canhAm } from './ui/canhAm';
import { ramp } from './ui/lamSound';
import { moPan } from './zones/moGo';
import { henDau, henKe, laDemCanh, NEN_RAMP, nenCuaCanh, nenDich, thuVolume, tiengKeu, TIENG_THU, type LoaiThu, type NenId } from './zones/tiengCanh';

/** Một con vật đang kêu được (vị trí lúc này). */
export interface ConThu {
  loai: LoaiThu;
  x: number;
  z: number;
}

export interface TiengCanhKhung {
  dt: number;
  /** giờ VN (ngày / đêm — `NgayDem.hour`) */
  gio: number;
  player: { x: number; z: number };
  camera: THREE.Camera;
  /** màn che / tải / đổi cảnh / trò chơi 2D */
  im: boolean;
  trongNha: boolean;
}

export class TiengCanh {
  private readonly nen: NenId[];
  private readonly muc = new Map<NenId, number>();
  /** hẹn kêu từng con (s), theo thứ tự `con()` */
  private hen: number[] = [];
  private readonly right = new THREE.Vector3();
  /** danh sách con lấy lại mỗi giây (con đi lại chậm — không dựng mảng mỗi khung) */
  private ds: readonly ConThu[] = [];
  private lamMoi = 0;

  constructor(
    private readonly canh: string,
    /** các con vật trong cảnh (gọi mỗi lần cần — con đi lại) */
    private readonly con: () => readonly ConThu[],
  ) {
    this.nen = nenCuaCanh(canh);
  }

  update(f: TiengCanhKhung): void {
    const am = canhAm();
    if (!am) return;
    const dich = nenDich({ canh: this.canh, gio: f.gio, im: f.im, trongNha: f.trongNha });
    for (const id of this.nen) {
      const v = ramp(this.muc.get(id) ?? 0, dich[id] ?? 0, f.dt, NEN_RAMP);
      this.muc.set(id, v);
      am.nen(id, v);
    }
    this.thu(f);
  }

  private thu(f: TiengCanhKhung): void {
    this.lamMoi -= f.dt;
    if (this.lamMoi <= 0) {
      this.ds = this.con();
      this.lamMoi = 1;
    }
    const ds = this.ds;
    if (!ds.length) return;
    while (this.hen.length < ds.length) this.hen.push(henDau(ds[this.hen.length].loai, Math.random()));
    const dem = laDemCanh(f.gio);
    let rightDone = false;
    for (let i = 0; i < ds.length; i++) {
      this.hen[i] -= f.dt;
      if (this.hen[i] > 0) continue;
      const c = ds[i];
      this.hen[i] = henKe(c.loai, Math.random());
      // đêm con vật ngủ; màn che / trong nhà / trò chơi → bỏ lượt (không phát bù)
      if (dem || f.im || f.trongNha) continue;
      const dx = c.x - f.player.x;
      const dz = c.z - f.player.z;
      const vol = thuVolume(Math.hypot(dx, dz), TIENG_THU[c.loai].xa);
      if (!(vol > 0)) continue;
      if (!rightDone) {
        this.right.setFromMatrixColumn(f.camera.matrixWorld, 0);
        rightDone = true;
      }
      const k = tiengKeu(c.loai, f.gio, Math.random(), Math.random());
      canhAm()?.phat(k.file, vol * k.vol, moPan(this.right.x, this.right.z, dx, dz), k.rate * (0.96 + Math.random() * 0.08));
    }
  }
}
