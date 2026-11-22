/**
 * Mặc Ông trong buổi giảng (R-LOP-9, R-LOP-8 — V-243): đứng ở hiên trước cửa Học Đường (đặc tả `npcs` `su-phu`); vào lớp → đi qua
 * cửa giữa theo lối giữa lên bục (`lectureSpots` `teacherIn`), đứng trái bảng; **viết** = bước tới trước nửa trái bảng, quay vào bảng
 * (dáng `viet-bang`); **chỉ** = về chỗ giảng, tay chỉ bảng (`chi-bang`); hết buổi → đi ngược ra hiên. Lái như tiểu nhị (`tieuNhi.ts`):
 * vị trí theo quãng đường trên đường gấp khúc, độ cao đúng tầng (`heightAt(x, z, yTrước)`), xoay mặt mượt; rời hiên gỡ vật cản, về hiên
 * gắn lại. Đang không ở hiên → không có nút "Nói chuyện" (`ban`).
 */
import type { Circle } from './collision/colliders';
import type { XZ } from './collision/gridPath';
import { CHI_BANG, VIET_BANG } from './player/lamVuonDang';
import { NPC_RADIUS, type MovingNpc } from './player/npc';
import type { LectureSpots, Spot } from './scene/kien_truc/hoc_duong';
import { rotateXZ, type BuildingSpec } from './scene/spec';
import { polyline, polylineAt, type Polyline } from './scene/teaPath';
import type { DongThay } from './zones/lopHocGiang';

/** Tốc độ đi (m/s): vào / ra lớp · bước giữa chỗ giảng và chỗ viết. */
const DI = 2;
const BUOC = 2.2;
const TURN_RATE = 6;
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** Toạ độ nhà → cảnh (Học Đường quay `rotY` độ, chân nhà `y0`). */
export interface HallFrame {
  b: Pick<BuildingSpec, 'x' | 'z' | 'rotY'>;
  y0: number;
}

export const toWorldXZ = (f: HallFrame, x: number, z: number): XZ => {
  const [dx, dz] = rotateXZ(x, z, f.b.rotY ?? 0);
  return [f.b.x + dx, f.b.z + dz];
};
export const hallYaw = (f: HallFrame): number => ((f.b.rotY ?? 0) * Math.PI) / 180;

export interface ThayHost {
  heightAt(x: number, z: number, fromY?: number): number;
  colliders: { remove(o: Circle): void; addCircle(x: number, z: number, r: number): Circle };
}

type Cho = 'nha' | 'buc';

export class ThayGiang {
  private readonly home: XZ;
  private readonly homeYaw: number;
  private yaw: number;
  private line: Polyline | null = null;
  private s = 0;
  private toc = DI;
  private toi: Cho | 'viet' | 'giang' = 'nha';
  private o: Cho | 'viet' | 'giang' = 'nha';
  private dong: DongThay = 'dung';
  private t = 0;
  private readonly teach: { at: XZ; yaw: number };
  private readonly write: { at: XZ; yaw: number };
  private readonly inPath: XZ[];

  constructor(
    readonly npc: MovingNpc,
    private readonly frame: HallFrame,
    spots: LectureSpots,
    private readonly host: ThayHost,
  ) {
    this.home = [npc.spec.x, npc.spec.z];
    this.homeYaw = ((npc.spec.rotY ?? 0) * Math.PI) / 180;
    this.yaw = this.homeYaw;
    const at = (s: Spot) => ({ at: toWorldXZ(frame, s.x, s.z), yaw: s.rotY + hallYaw(frame) });
    this.teach = at(spots.teach);
    this.write = at(spots.write);
    this.inPath = spots.teacherIn.map(([x, z]) => toWorldXZ(frame, x, z));
    this.fixY();
  }

  /** Không đứng ở hiên (đang đi / trong lớp) → không nói chuyện được. */
  get ban(): boolean {
    return this.o !== 'nha' || this.toi !== 'nha';
  }

  /** Vào lớp: đi hiên → cửa → lối giữa → chỗ giảng. */
  vao(): void {
    this.di([this.cur(), ...this.inPath], 'giang', DI);
    this.dong = 'dung';
  }

  /** Ra hiên: từ chỗ đang đứng đi ngược đường vào, về chỗ cũ. */
  ra(): void {
    const back = [...this.inPath].reverse();
    this.di([this.cur(), ...back, this.home], 'nha', DI);
    this.dong = 'dung';
  }

  /** "Chạm để bỏ qua": tới nơi ngay. */
  toiNgay(): void {
    if (!this.line) return;
    this.s = this.line.length;
  }

  /** Động tác theo bước giảng: viết → bước tới trước bảng; chỉ / đứng → về chỗ giảng. */
  datDong(d: DongThay): void {
    this.dong = d;
    if (this.toi === 'nha' || this.toi === 'buc') return;
    const muon = d === 'viet' ? 'viet' : 'giang';
    if (muon === this.toi) return;
    const dich = muon === 'viet' ? this.write.at : this.teach.at;
    this.di([this.cur(), dich], muon, BUOC);
  }

  update(dt: number): void {
    const n = this.npc;
    const p = n.root.position;
    let x = p.x;
    let z = p.z;
    let want = this.yaw;
    let walking = false;
    if (this.line) {
      this.s = Math.min(this.line.length, this.s + this.toc * dt);
      const q = polylineAt(this.line, this.s);
      x = q.x;
      z = q.z;
      want = q.yaw;
      walking = this.s < this.line.length;
      if (!walking) {
        this.line = null;
        this.o = this.toi;
        this.t = 0;
        if (this.o === 'nha') this.syncBlock(true);
      }
    }
    if (!walking) want = this.o === 'nha' ? this.homeYaw : this.o === 'viet' ? this.write.yaw : this.teach.yaw;
    const turn = wrap(want - this.yaw);
    this.yaw = wrap(this.yaw + Math.sign(turn) * Math.min(Math.abs(turn), TURN_RATE * dt));
    const y = this.host.heightAt(x, z, p.y);
    p.set(x, Number.isFinite(y) ? y : p.y, z);
    n.character.facing.rotation.y = this.yaw;
    n.motion.mps = walking ? this.toc : 0;
    this.t += dt;
    const work = !walking && this.o !== 'nha' ? (this.dong === 'viet' && this.o === 'viet' ? VIET_BANG : this.dong === 'chi' && this.o === 'giang' ? CHI_BANG : null) : null;
    n.motion.work = work ? { id: work, t: this.t, len: 3600 } : undefined;
    n.motion.watch = this.o === 'nha' && !walking;
  }

  private cur(): XZ {
    return [this.npc.root.position.x, this.npc.root.position.z];
  }

  private di(pts: XZ[], toi: ThayGiang['toi'], toc: number): void {
    this.line = polyline(pts);
    this.s = 0;
    this.toc = toc;
    this.toi = toi;
    this.o = toi === 'nha' ? 'buc' : this.o; // đang đi: không còn "ở hiên"
    this.t = 0;
    this.syncBlock(false);
  }

  /** Vật cản tròn chỉ khi đứng ở hiên (R-NPC-1). */
  private syncBlock(atHome: boolean): void {
    const n = this.npc;
    if (!atHome && n.block) {
      this.host.colliders.remove(n.block);
      n.block = undefined;
    } else if (atHome && !n.block) n.block = this.host.colliders.addCircle(this.home[0], this.home[1], NPC_RADIUS);
  }

  /** Hiên nằm trên nền nhà (tầng trên mái hốc Truyền Tống Đài cũng vậy): đặt chân theo mặt cao nhất với tới từ chân nhà. */
  private fixY(): void {
    const p = this.npc.root.position;
    const y = this.host.heightAt(p.x, p.z, this.frame.y0 + 2);
    if (Number.isFinite(y)) p.y = y;
  }
}
