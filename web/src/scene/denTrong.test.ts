import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SCENE } from './spec';
import { setLampMode } from './materials';
import { addRoomPools } from './quangDen';
import { hangingLantern, LAMP_CLEAR, roomWash, type LocalLight } from './kien_truc/den_trong';
import { loadScene } from './loadSpec';
import { ROOM_MAX_DIST } from '../input/orbitCamera';
import { DEFAULT_OCCLUSION, liftedPitch } from '../input/tranhCan';
import { buildWalkIn, worldLights, WALK_IN } from './rooms';

// ảnh quầng vẽ bằng canvas 2D: Node không có — canvas giả
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'createRadialGradient' ? () => ({ addColorStop: () => undefined }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });

const style = DEFAULT_SCENE.buildingStyle;
const b = (kind: NonNullable<(typeof DEFAULT_SCENE.buildings)[number]['kind']>, w: number, d: number) =>
  ({ id: kind, kind, x: 10, z: -4, w, d, rotY: 90, title: 'Thử', roofColor: '#333333' }) as (typeof DEFAULT_SCENE.buildings)[number];

describe('R-NGAY-3: đèn trong gian (V-307)', () => {
  it('mọi gian vào được có đèn: lòng đèn + vũng sáng sàn; Tàng Thư Các không đèn lồng treo (kỵ lửa)', () => {
    setLampMode(true);
    for (const [kind, w, d] of [['tra-lau', 19.2, 11.2], ['lau-sach', 18, 9], ['hoc-duong', 17, 9], ['cua-hang', 8, 6], ['tiem-may', 10, 8], ['gian-trong', 14, 10]] as const) {
      const { group, shell } = buildWalkIn(b(kind, w, d), style, WALK_IN[kind]!);
      expect(shell.lights?.some((l) => l.y >= 0 && l.pool), kind).toBe(true);
      // lòng đèn sáng theo giờ (`userData.lamp`) — apGio bật ban đêm, ngày tắt
      let lamps = 0;
      group.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | undefined;
        if (m && !Array.isArray(m) && m.userData.lamp === 'den') lamps++;
      });
      expect(lamps, kind).toBeGreaterThan(0);
    }
    setLampMode(false);
  });

  it('đổi sang toạ độ cảnh theo hướng nhà; ánh phủ sàn không có quầng giả', () => {
    const lights: LocalLight[] = [];
    hangingLantern(new THREE.Group(), lights, 1, 4, 0, 0.3, style);
    roomWash(lights, 0, 0, 0.3, 8, 4);
    const w = worldLights({ ...b('cua-hang', 8, 4), rotY: 90 }, lights, 2);
    expect(w.glow).toHaveLength(1); // chỉ đèn lồng
    expect(w.pools).toHaveLength(3); // đèn + 2 đĩa phủ dọc cạnh dài
    expect(w.glow[0].x).toBeCloseTo(10);
    expect(w.glow[0].z).toBeCloseTo(-5); // rotY 90: x nhà +1 → z cảnh −1
    expect(w.pools[0].y).toBeCloseTo(2.3);
  });

  it('vũng sáng sàn: 1 draw call cộng màu; ngày đêm → ẩn ban ngày, độ đậm theo giờ (apGio); cảnh không ngày đêm, đèn tắt → không dựng', () => {
    const scene = new THREE.Scene();
    const pools = [
      { x: 0, y: 0, z: 0, r: 2 },
      { x: 3, y: 0, z: 1, r: 5, k: 0.3 },
    ];
    const mesh = addRoomPools(scene, pools, '#ff9e48', 0.6, true);
    expect(mesh?.count).toBe(2);
    const mat = mesh?.material as THREE.MeshBasicMaterial;
    expect(mat.blending).toBe(THREE.AdditiveBlending);
    expect(mat.userData.lampOpacity).toBe(0.6);
    expect(mat.visible).toBe(false);
    const c = new THREE.Color();
    mesh?.getColorAt(1, c);
    expect(c.r).toBeCloseTo(0.3);
    expect(addRoomPools(new THREE.Scene(), pools, '#ff9e48', 0.6, false, 0)).toBeNull();
    expect(addRoomPools(new THREE.Scene(), pools, '#ff9e48', 0, true)).toBeNull();
  });

  it('V-312: đèn treo trong lòng gian không ở giữa gian và đáy (cả tua) trên tầm camera; ngoài lòng sàn (hiên) thì tự do', () => {
    const tm = loadScene('tong-mon').spec;
    // tầm camera lúc đi trong gian: đầu 1,2 + khoảng × sin(ngẩng) — khoảng gần mặc định tới xa nhất trong nhà, cả khi tránh
    // tường kéo gần + nâng góc (R-DIEU-4)
    const o = tm.camera.occlusion ?? DEFAULT_OCCLUSION;
    let eye = 0;
    for (const dist of [tm.camera.near.dist, ROOM_MAX_DIST]) {
      for (let shown = o.minDist; shown <= dist + 1e-9; shown += 0.05) eye = Math.max(eye, 1.2 + shown * Math.sin(liftedPitch(o, tm.camera.near.pitch, dist, shown)));
    }
    // V-334: camera trong nhà kiểu nhà búp bê (`camera.room`, R-HUD-2) ở trên cao nhìn xuống — đèn thấp hơn camera, chỉ cần sát tường / cột
    // (kiểm dưới); camera cũ (không `room`) đi dưới đèn
    if (!tm.camera.room.enabled) expect(eye).toBeLessThan(LAMP_CLEAR);
    const kinds = ['tra-lau', 'lau-sach', 'hoc-duong', 'cua-hang', 'tiem-may', 'gian-trong'];
    let checked = 0;
    for (const bd of tm.buildings.filter((x) => x.kind && kinds.includes(x.kind))) {
      const { shell } = buildWalkIn(bd, tm.buildingStyle, WALK_IN[bd.kind!]!);
      const f = shell.floor;
      for (const l of shell.lights ?? []) {
        if (l.hang === undefined || !l.pool) continue;
        const dx = f.w / 2 - Math.abs(l.x - f.x);
        const dz = f.d / 2 - Math.abs(l.z - f.z);
        if (dx < 0 || dz < 0) continue; // ngoài lòng sàn: hiên, dưới mái
        checked++;
        const at = `${bd.id} (${l.x.toFixed(1)}, ${l.z.toFixed(1)})`;
        expect(l.hang - l.pool.y, at).toBeGreaterThanOrEqual(LAMP_CLEAR - 1e-6);
        expect(Math.min(dx, dz), `${at} — sát tường / cột, không giữa gian`).toBeLessThanOrEqual(2);
      }
    }
    expect(checked).toBeGreaterThan(5);
  });
});
