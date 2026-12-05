/**
 * Ghép **dắt đi dạo** con vật nông trại (R-NONG-20 — thiết kế 2026-11-22.14, V-196 / V-225): nút trên thẻ con (`vatNuoiThe.ts`) →
 * con rời đàn, tự đi theo sau nhân vật (`player/theoSau.ts` chọn đích + tốc độ, tránh chuồng / thùng / biển / ao), dấu chân trên đầu,
 * chỉ báo tròn trên nút Cửa hàng (bóng "Đang dắt {Tên}" + Thả về, chạm → camera quay về con). Chỉ một con. Tự thôi dắt lúc chạng vạng
 * (17:30 — R-NONG-18) / con không còn; rời map → [leaving] ghi tên, nơi đến hiện chữ nổi trên đầu nhân vật ([chaoVe]). Phím T ([key]).
 * Không lưu qua lần mở app. `nongTrai.ts` tạo và gọi.
 */
import * as THREE from 'three';
import type { PlayerController } from './player/controller';
import { buocTheo, type VatCan } from './player/theoSau';
import type { AnimalKind, Farm3D } from './scene/nongTrai';
import { ChiBaoDat, DauChan, NutDatThe } from './ui/datDiDaoHud';
import { goodImg } from './ui/khoNongArt';
import { baoTin } from './ui/thongBao';
import type { AnimalPick, VatNuoiThe } from './vatNuoiThe';
import { bamNutDat, nutTrenThe, phimDat, tuThoiDat, veChuongText, type NutDat } from './zones/datDiDao';
import type { FarmGood, NongState } from './zones/nong';
import { settleNong } from './zones/nongNo';
import { animalName } from './zones/thungThucAn';

/** Tốc độ đi thường từng loài khi theo người (m/s) — chậm hơn chạy, nhanh dần khi bị bỏ xa (`theoSau.ts`). */
const BASE: Readonly<Record<AnimalKind, number>> = { ga: 1.1, vit: 0.95, ngong: 0.95, tho: 1.3, bo: 0.9 };
/** Neo dấu chân trên đầu con (m trên nền). */
const HEAD: Readonly<Record<AnimalKind, number>> = { ga: 0.62, vit: 0.56, ngong: 0.76, tho: 0.56, bo: 1.35 };
/** Camera quay về con: lệch khỏi đường thẳng người — con (rad) để thân nhân vật không che con. */
const CAM_SIDE = -0.5;
/** Rời map khi đang dắt → tên con (phiên trình duyệt, không lưu lâu — chữ nổi ở nơi đến). */
const VE_KEY = 'hocxa.datDiDao.ve';

export interface DatDiDaoDeps {
  farm: Farm3D;
  the: VatNuoiThe;
  player: PlayerController;
  state(): NongState;
  /** cột nút phải (nút Cửa hàng nông trại) — chỉ báo đứng ngay trên */
  column(): HTMLElement | null;
  /** camera quay về con (yaw của camera bám nhân vật) */
  cam?: { yaw: number };
}

const itemOf = (s: NongState, p: AnimalPick): FarmGood => (p.k === 'ga' ? (s.ga[p.i] === 'nau' ? 'ga-nau' : 'ga-trang') : p.k === 'bo' ? 'bo-con' : p.k);

export class DatDiDao {
  private dang: AnimalPick | null = null;
  private moving = false;
  private readonly nut: NutDatThe;
  private readonly chiBao: ChiBaoDat;
  private readonly dau = new DauChan();
  private readonly v = new THREE.Vector3();
  private readonly obstacles: VatCan[];
  /** camera đang quay về con: yaw đích */
  private camTo: number | null = null;

  constructor(private readonly d: DatDiDaoDeps) {
    this.nut = new NutDatThe((n) => this.press(n));
    this.nut.set(null);
    d.the.addRow(this.nut.el);
    this.chiBao = new ChiBaoDat({ open: () => this.lookAtPet(), release: () => this.set(null) });
    const f = d.farm;
    this.obstacles = [...(f.coop ? [f.coop.rect] : []), ...(f.pen ? [f.pen.rect] : []), ...(f.feeder ? [f.feeder.rect] : []), ...(f.pondSign ? [f.pondSign.rect] : []), ...(f.pond ? [f.pond] : [])];
  }

  /** Con đang dắt (thử trên Console — `__hocXaNong.dat()`). */
  get walking(): AnimalPick | null {
    return this.dang;
  }

  private get hours(): { from: number; to: number } | undefined {
    return this.d.farm.roamHours ?? undefined;
  }

  private nameOf(p: AnimalPick): string {
    return animalName(settleNong(this.d.state(), Date.now()), p.k, p.i);
  }

  /** Bấm nút trên thẻ con đang hiện. */
  private press(n: NutDat): void {
    const p = this.d.the.shown;
    if (p) this.set(bamNutDat(n, p, this.dang));
  }

  /** Phím T (R-NONG-20): thẻ hiện → làm đúng nút; không thẻ mà đang dắt → Thả về. `true` = đã dùng phím. */
  key(): boolean {
    const a = phimDat(this.d.the.shown, this.dang, this.d.farm.hour(), this.hours);
    if (!a) return false;
    this.set(bamNutDat(a.nut, a.con, this.dang));
    return true;
  }

  /** Dắt con [p] (`null` = thôi dắt): con cũ về bãi / chuồng. Thử trên Console — `__hocXaNong.dat('vit', 0)`. */
  set(p: AnimalPick | null): void {
    const old = this.dang;
    if (old && (!p || old.k !== p.k || old.i !== p.i)) this.d.farm.lead(old.k, old.i, null);
    this.dang = p ? { k: p.k, i: p.i } : null;
    this.moving = false;
    this.camTo = null;
    if (!p) {
      this.chiBao.hide();
      this.dau.place(null);
      return;
    }
    const col = this.d.column();
    if (col) this.chiBao.mount(col);
    this.chiBao.show(itemOf(this.d.state(), p), this.nameOf(p));
  }

  /** Thôi dắt có lời chào: con quay về phía người, dòng thông tin "{Tên} về chuồng rồi" + hình con (chạng vạng — R-NONG-20, V-201). */
  private sendHome(p: AnimalPick): void {
    const a = this.d.farm.animals()[p.k][p.i];
    const name = this.nameOf(p);
    this.set(null);
    if (!a) return;
    const pl = this.d.player.position;
    this.d.farm.hold(p.k, p.i, 0.8, pl.x, pl.z); // chào rồi đi
    const item = itemOf(this.d.state(), p);
    baoTin(veChuongText(name), () => goodImg(item, '')); // noticePetHome — dòng thông tin + hình con vật (V-201)
  }

  /** Rời map Nông trại khi đang dắt: ghi tên để nơi đến báo "{Tên} về chuồng rồi" ([chaoVe]). */
  leaving(): void {
    const p = this.dang;
    if (!p) return;
    try {
      sessionStorage.setItem(VE_KEY, this.nameOf(p));
    } catch {
      /* không có bộ nhớ phiên → bỏ qua lời báo */
    }
  }

  private lookAtPet(): void {
    const p = this.dang;
    const a = p ? this.d.farm.animals()[p.k][p.i] : null;
    if (!a || !this.d.cam) return;
    const pl = this.d.player.position;
    this.camTo = Math.atan2(pl.x - a.x, pl.z - a.z) + CAM_SIDE; // camera phía bên kia nhân vật, lệch một bên → thấy con cạnh người
  }

  /** Mỗi khung: con theo sau, nút trên thẻ, dấu chân, tự thôi dắt. [hidden] = HUD nông trại ẩn. */
  update(dt: number, camera: THREE.Camera, hidden: boolean): void {
    const f = this.d.farm;
    const hour = f.hour();
    const shown = this.d.the.shown;
    this.nut.set(shown && !hidden ? nutTrenThe(shown, this.dang, hour, this.hours) : null);
    const p = this.dang;
    if (!p) return;
    const a = f.animals()[p.k][p.i];
    const end = tuThoiDat(hour, !!a, this.hours);
    if (end === 'chang-vang') return this.sendHome(p);
    if (end || !a) return this.set(null);
    const pl = this.d.player.position;
    const step = buocTheo(a, { x: pl.x, z: pl.z }, this.moving, BASE[p.k], this.obstacles);
    this.moving = step.moving;
    f.lead(p.k, p.i, { x: step.goal.x, z: step.goal.z, speed: step.speed }, !!step.snap);
    this.turnCam(dt);
    // dấu chân trên đầu con
    this.v.set(a.x, f.baseY(p.k, p.i) + HEAD[p.k], a.z).project(camera);
    const on = !hidden && this.v.z < 1 && Math.abs(this.v.x) < 1.05 && Math.abs(this.v.y) < 1.05;
    this.dau.place(on ? { x: ((this.v.x + 1) / 2) * innerWidth, y: ((1 - this.v.y) / 2) * innerHeight } : null);
  }

  private turnCam(dt: number): void {
    const c = this.d.cam;
    if (!c || this.camTo === null) return;
    const off = Math.atan2(Math.sin(this.camTo - c.yaw), Math.cos(this.camTo - c.yaw));
    if (Math.abs(off) < 0.01) {
      this.camTo = null;
      return;
    }
    c.yaw += off * Math.min(1, dt * 8);
  }
}

/** Nơi đến sau khi rời Nông trại lúc đang dắt: dòng thông tin "{Tên} về chuồng rồi" (một lần — V-201). */
export function chaoVe(float: (text: string) => void): void {
  let name: string | null = null;
  try {
    name = sessionStorage.getItem(VE_KEY);
    sessionStorage.removeItem(VE_KEY);
  } catch {
    return;
  }
  if (name) float(veChuongText(name));
}
