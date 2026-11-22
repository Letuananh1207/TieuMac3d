/**
 * Canvas 3D `?dang=buoi-giang&buoc=giang|tam-dung|hoi|sai|het|thi[&buoi=6][&may]` (V-243 — so với 12 ảnh `design/screens/BuoiGiang-*`):
 * dựng đúng code app (`BuoiGiang` + `ThayGiang`), ngồi sẵn ở án, tua tới bước cần xem, camera nghe giảng. Khoá học = ví rỗng (chưa
 * đăng ký) — không ghi gì. Ghép ở `designPreview.ts`: chỉ gọi `buoiGiangPreview` rồi `update` mỗi khung (sau OrbitControls).
 */
import * as THREE from 'three';
import { BuoiGiang } from './buoiGiang';
import { ThayGiang } from './buoiGiangThay';
import { LopHoc } from './lopHoc';
import type { MovingNpc, Npc } from './player/npc';
import { lectureSpots } from './scene/kien_truc/hoc_duong';
import type { Room } from './scene/rooms';
import type { SceneSpec } from './scene/spec';
import { hinhTuUrl } from './ui/hinh';
import { BAI_HOC } from './zones/tuVung/bai';

export function buoiGiangPreview(
  q: URLSearchParams,
  scene: THREE.Scene,
  spec: SceneSpec,
  world: { rooms: readonly Room[]; surface: { heightAt(x: number, z: number, fromY?: number): number } },
  colliders: ConstructorParameters<typeof ThayGiang>[3]['colliders'],
  npcs: readonly Npc[],
  camera: THREE.PerspectiveCamera,
): { update(dt: number): void } | null {
  if (q.get('dang') !== 'buoi-giang') return null;
  const b = spec.buildings.find((x) => x.kind === 'hoc-duong');
  const room = b ? world.rooms.find((r) => r.zoneId === b.id) : undefined;
  if (!b || room?.base === undefined) return null;
  const frame = { b, y0: room.base };
  const spots = lectureSpots(b, spec.buildingStyle, spec.camera.lecture.board);
  const npc = npcs.find((n): n is MovingNpc => n.id === 'su-phu' && 'character' in n && 'motion' in n);
  const thay = npc ? new ThayGiang(npc, frame, spots, { heightAt: (x, z, y) => world.surface.heightAt(x, z, y), colliders }) : null;
  const bg = new BuoiGiang({
    scene,
    frame,
    spots,
    lecture: spec.camera.lecture,
    thay,
    player: { position: new THREE.Vector3(), moveTarget: null, isSitting: true },
    sit: () => {},
    stand: () => {},
    lop: new LopHoc(null),
    anh: hinhTuUrl,
    may: () => q.has('may'),
    fov: spec.camera.fov,
  });
  const buoc = q.get('buoc') ?? 'giang';
  const n = Math.min(25, Math.max(1, Number(q.get('buoi')) || 6));
  bg.thu(buoc === 'thi' ? { k: 'thi', cap: 1, vuot: true } : { k: 'buoi', lesson: BAI_HOC[n - 1], index: n, total: 25 }, buoc);
  return {
    update(dt) {
      thay?.update(dt);
      bg.update(dt);
      bg.camera(camera);
    },
  };
}
