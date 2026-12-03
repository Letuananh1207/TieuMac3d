/**
 * Ghép "Cho cá ăn" ở Mặc Trì Thuỷ Tạ (R-AO-1, V-317): đàn cá chép trên ao có thuỷ tạ (`scene/caAo.ts`), nút nổi "Cho cá ăn" trên khe
 * bậc (`ui/choCaButton.ts`, phím E — R-DIEU-10), bấm → nhân vật tự bước lên bậc trên, quay ra ao, rắc mồi 2 lần (dáng gieo hạt
 * R-VUON-13) → hạt rơi + gợn, cả đàn cá tụ lại 8 giây. Luật thuần `zones/choCa.ts`. Mồi miễn phí, không đụng ví. Cảnh không có chỗ cho
 * cá (`world.feeds` rỗng) → không dựng gì.
 */
import * as THREE from 'three';
import type { PlayerController } from './player/controller';
import { WORK_FX, WORK_LEN } from './player/lamVuonDang';
import type { FeedSpot } from './scene/buildings';
import { addKoi, type KoiPond } from './scene/caAo';
import type { WaterSpec } from './scene/spec';
import type { GroundY } from './scene/terrainHeight';
import { waterSurfaceAt } from './scene/water';
import { ChoCaButton } from './ui/choCaButton';
import { batDauRac, caDangTu, choCaGan, choCaMoi, nutChoCa, racXong, roiMoi, SO_CA, SO_LAN_RAC, troiGio, vongCa, type ChoCaState } from './zones/choCa';

interface Ao {
  feed: FeedSpot;
  koi: KoiPond;
}

export class ChoCa {
  private readonly aos: Ao[] = [];
  private readonly button: ChoCaButton<FeedSpot>;
  private s: ChoCaState = choCaMoi();
  private dang: Ao | null = null;
  /** giây còn lại tới các nắm mồi của lần rắc đang diễn */
  private hen: number[] = [];

  constructor(
    scene: THREE.Scene,
    feeds: readonly FeedSpot[],
    water: readonly WaterSpec[],
    groundY: GroundY,
    private readonly player: PlayerController,
  ) {
    for (const feed of feeds) {
      const ao = water.find((w) => w.w !== undefined && w.d !== undefined && Math.abs(feed.lure.x - w.x) < w.w / 2 && Math.abs(feed.lure.z - w.z) < w.d / 2);
      const y = waterSurfaceAt(water, feed.lure.x, feed.lure.z, groundY);
      if (!ao || y === null) continue;
      const vao = { x: Math.sin(feed.rotY), z: Math.cos(feed.rotY) };
      this.aos.push({ feed, koi: addKoi(scene, vongCa({ x: ao.x, z: ao.z, w: ao.w!, d: ao.d! }, feed.lure, vao), y, SO_CA) });
    }
    this.button = new ChoCaButton<FeedSpot>((f) => this.feed(f));
  }

  get active(): boolean {
    return this.aos.length > 0;
  }

  /** ô phím E của nút (R-DIEU-10) */
  get phim(): HTMLElement {
    return this.button.phim;
  }

  /** Chỗ cho cá của nút đang hiện (phím E). */
  get current(): FeedSpot | null {
    return this.button.current;
  }

  /** Phím E / bấm nút: rắc ở chỗ đang nhắm. */
  bam(): boolean {
    const f = this.button.current;
    return !!f && this.feed(f);
  }

  private feed(f: FeedSpot): boolean {
    const next = batDauRac(this.s);
    const ao = this.aos.find((a) => a.feed === f);
    if (!next || !ao) return false;
    const ok = this.player.walkTo(f.x, f.z, f.lure.x, f.lure.z, () => this.rac(ao, 1), () => (this.s = racXong(this.s)));
    if (!ok) return false;
    this.s = next;
    this.dang = ao;
    this.button.set(null);
    return true;
  }

  private rac(ao: Ao, lan: number): void {
    let huy = false; // điều khiển đi giữa chừng: diễn nốt lần này rồi thôi (R-AO-1)
    const ok = this.player.work(
      'gieo',
      WORK_LEN.gieo,
      () => (lan < SO_LAN_RAC && !huy ? this.rac(ao, lan + 1) : (this.s = racXong(this.s))),
      () => (huy = true),
    );
    if (!ok) {
      this.s = racXong(this.s);
      return;
    }
    this.dang = ao;
    this.hen = [...WORK_FX.gieo.at];
  }

  /** Mỗi khung: `ranh` = không ngồi / thoại / bay / bảng / màn tải (như nút "Ngồi"). */
  update(dt: number, camera: THREE.Camera, ranh: boolean): void {
    if (!this.aos.length) return;
    const p = this.player.position;
    if (this.hen.length && this.dang) {
      const ao = this.dang;
      this.hen = this.hen.map((t) => t - dt);
      while (this.hen.length && this.hen[0] <= 0) {
        this.hen.shift();
        const f = ao.feed;
        const hand = new THREE.Vector3(p.x + Math.sin(f.rotY) * 0.45, p.y + 0.75, p.z + Math.cos(f.rotY) * 0.45);
        ao.koi.rac(hand, f.lure);
        this.s = roiMoi(this.s);
      }
    }
    this.s = troiGio(this.s, dt);
    for (const ao of this.aos) ao.koi.update(dt, ao === this.dang && caDangTu(this.s) ? ao.feed.lure : null);
    const gan = choCaGan(this.aos.map((a) => a.feed), p.x, p.z, p.y);
    this.button.set(nutChoCa(this.s, !!gan, !ranh) ? gan : null);
    this.button.follow(camera);
  }
}
