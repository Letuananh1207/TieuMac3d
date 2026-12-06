/**
 * Lối vào nhà vào được (L-48 — R-VA-3): mọi nhà `WALK_IN` trong mọi đặc tả cảnh — đứng trước bậc chính (dốc bậc mặt
 * trước), chạm để đi thẳng vào giữa sàn thì tới được, không cột / vật cản nào đứng chắn giữa lối cửa. Nhà kín (cửa đóng,
 * vào bằng cổng sang cảnh) và gian trong (cảnh trong nhà) không kiểm.
 */
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { LayeredGround } from './collision/ground';
import { PlayerController } from './player/controller';
import { HOME_SCENE, loadScene, REGION_SCENES } from './scene/loadSpec';
import { addWalkIn, WALK_IN } from './scene/rooms';
import type { BuildingSpec } from './scene/spec';

// biển hiệu vẽ bằng canvas 2D: Node không có — canvas giả, mọi lệnh vẽ bỏ qua
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : () => {}) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });

/** Mỗi nhà vào được (kiểu + cỡ khác nhau một lần), đặt ở gốc toạ độ, mặt trước nhìn +z. */
const cases: { scene: string; b: BuildingSpec; style: ReturnType<typeof loadScene>['spec']['buildingStyle'] }[] = [];
const seen = new Set<string>();
for (const id of [HOME_SCENE, ...REGION_SCENES]) {
  const { spec } = loadScene(id);
  for (const b of spec.buildings) {
    // nhà kín (`closed`, V-68): cửa đóng, vào bằng cổng sang cảnh; gian trong (`gian-trong`): cảnh trong nhà, không bậc
    if (!b.kind || !WALK_IN[b.kind] || b.closed || b.kind === 'gian-trong') continue;
    const key = `${b.kind}:${b.w}x${b.d}:${spec.buildingStyle.heightScale ?? 1}`;
    if (seen.has(key)) continue;
    seen.add(key);
    cases.push({ scene: id, b: { ...b, x: 0, z: 0, rotY: 0 }, style: spec.buildingStyle });
  }
}

describe('R-VA-3 (L-48): lối vào nhà vào được không bị chắn', () => {
  it('có nhà vào được để kiểm (có Thư viện — lau-sach)', () => {
    expect(cases.some((c) => c.b.kind === 'lau-sach')).toBe(true);
  });

  it.each(cases.map((c) => [`${c.scene} · ${c.b.id} (${c.b.kind} ${c.b.w}×${c.b.d})`, c] as const))(
    'R-VA-3 (L-48): %s — từ trước bậc chính đi thẳng vào giữa sàn',
    (_name, { b, style }) => {
      const scene = new THREE.Scene();
      const colliders = new Colliders();
      const room = addWalkIn(scene, colliders, b, style, WALK_IN[b.kind!]!);
      // bậc chính = dốc trục z ra phía trước xa nhất
      const ramps = room.pads.filter((p) => p.ramp && p.ramp.axis === 'z' && p.ramp.at1 > p.ramp.at0);
      expect(ramps.length).toBeGreaterThan(0);
      const step = ramps.reduce((a, p) => (p.ramp!.at1 > a.ramp!.at1 ? p : a));
      const x = (step.minX + step.maxX) / 2;
      const root = new THREE.Object3D();
      const facing = new THREE.Object3D();
      root.add(facing);
      const player = new PlayerController({ root, facing, animate: () => {} }, colliders, new LayeredGround(null, room.pads));
      player.position.set(x, 0, step.ramp!.at1 + 1);
      player.snapToGround();
      const f = room.floor;
      const tz = (f.minZ + f.maxZ) / 2;
      player.moveTarget = new THREE.Vector3(x, 0, tz);
      for (let i = 0; i < 60 * 20 && player.moveTarget; i++) player.update(1 / 60, { x: 0, y: 0 }, 0, false);
      // qua được ngưỡng cửa: vào trong sàn, gần giữa (lệch ngang do va cột ≤ 0,3 m)
      expect(player.position.z).toBeLessThan(f.maxZ - 1);
      expect(Math.abs(player.position.x - x)).toBeLessThan(0.3);
    },
  );
});
