import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from '../collision/colliders';
import { addPlasterWalls } from './kien_truc/tuong';
import { arrivalFor, buttonPortalAt, checkPortals, portalRect } from './portals';
import { DEFAULT_SCENE, PORTAL_RING, type PortalSpec } from './spec';
import { resolveSceneSpec } from './specCheck';
import { addPortalMarkers, LABEL_PX, markerRadius } from './vongCong';
import townRaw from '../../../design/scene/scene.json';
import rungRaw from '../../../design/scene/rung-truc.json';

// nhãn / đĩa vẽ bằng canvas 2D: Node không có — canvas giả, mọi lệnh vẽ trả lại chính nó
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });

const HOME: PortalSpec = { scene: 'nha-ta', area: { from: [-1.8, 52.8], to: [1.8, 55.2] }, arrive: { at: [0, 48], rotY: 180 }, label: 'Về nhà' };

describe('vòng cổng "Về nhà" (V-39)', () => {
  it('R-HANH-4: cổng có nhãn → vòng sáng nhỏ ở tâm vùng chạm (cỡ chung 1 m — V-208, nhỏ hơn vòng trận 4 m) + nhãn nổi phía trên', () => {
    expect(markerRadius(HOME)).toBe(PORTAL_RING); // cỡ chung mọi vòng cổng (V-208)
    expect(markerRadius({ area: { from: [0, 0], to: [1.6, 3] } })).toBeCloseTo(0.8);
    const scene = new THREE.Scene();
    const tick = addPortalMarkers(scene, [HOME], DEFAULT_SCENE.teleport.colors, () => 0);
    const sprite = scene.children.find((o) => o instanceof THREE.Sprite)!;
    expect(sprite.position.x).toBe(0);
    expect(sprite.position.z).toBe(54);
    expect(sprite.position.y).toBeGreaterThan(2);
    const disc = scene.children.find((o) => o instanceof THREE.Mesh && o.geometry.type === 'PlaneGeometry') as THREE.Mesh;
    expect(disc.position.z).toBe(54);
    tick(0.5); // thở sáng, hạt bay — không lỗi
    expect(scene.children.length).toBe(4);
  });

  it('R-HANH-4 (V-81): đứng trong vùng cổng → chữ nổi ẩn (nút "Về nhà" thay); bước ra → chữ hiện lại', () => {
    const scene = new THREE.Scene();
    const tick = addPortalMarkers(scene, [HOME], DEFAULT_SCENE.teleport.colors, () => 0);
    const sprite = scene.children.find((o) => o instanceof THREE.Sprite)!;
    tick(0.1, { x: 0, z: 48 });
    expect(sprite.visible).toBe(true);
    tick(0.1, { x: 0, z: 54 });
    expect(sprite.visible).toBe(false);
    tick(0.1, { x: 0, z: 48 });
    expect(sprite.visible).toBe(true);
  });

  it('R-HANH-4 (V-150): chữ nổi cỡ cố định trên màn như nhãn tên — không phình khi camera sát, không teo khi xa', () => {
    const scene = new THREE.Scene();
    addPortalMarkers(scene, [HOME], DEFAULT_SCENE.teleport.colors, () => 0);
    const sprite = scene.children.find((o) => o instanceof THREE.Sprite) as THREE.Sprite;
    expect(sprite.material.sizeAttenuation).toBe(false);
    const px = (h: number, cam: THREE.PerspectiveCamera): number => {
      const renderer = { getSize: (v: THREE.Vector2) => v.set(h * 1.5, h) } as unknown as THREE.WebGLRenderer;
      sprite.onBeforeRender(renderer, scene, cam, new THREE.BufferGeometry(), sprite.material, null as never);
      return (sprite.scale.y * cam.projectionMatrix.elements[5] * h) / 2;
    };
    for (const h of [390, 844])
      for (const fov of [45, 55, 70]) {
        const cam = new THREE.PerspectiveCamera(fov, 1.5, 0.1, 500);
        expect(px(h, cam)).toBeCloseTo(LABEL_PX, 6); // cùng số điểm ảnh ở mọi màn / góc nhìn
      }
    expect(LABEL_PX).toBeLessThanOrEqual(32); // cỡ nhãn tên (dải nền ≈ 20 px)
  });

  it('R-HANH-4: cổng không nhãn (cảnh cũ) → không dựng gì, cổng chỉ là vùng chạm', () => {
    const scene = new THREE.Scene();
    addPortalMarkers(scene, [{ ...HOME, label: undefined }], DEFAULT_SCENE.teleport.colors);
    expect(scene.children).toEqual([]);
  });

  it('R-HANH-4: cửa nhà chính ↔ gian trong (`marker: false`, V-68) → không vòng sáng, không chữ nổi', () => {
    const scene = new THREE.Scene();
    addPortalMarkers(scene, [{ ...HOME, scene: 'nha-ta-trong', label: 'Vào nhà', marker: false }], DEFAULT_SCENE.teleport.colors);
    expect(scene.children).toEqual([]);
  });

  it('R-NHA-1 (V-96): cửa nhà chính có `ring` → vòng sáng nhỏ bán kính `ring` (nhỏ hơn vòng cổng), không chữ nổi', () => {
    const scene = new THREE.Scene();
    const door: PortalSpec = { scene: 'nha-ta-trong', area: { from: [-15.75, -4.15], to: [-14.25, -2.65] }, arrive: { at: [-15, -2.6], rotY: 0 }, label: 'Vào nhà', marker: false, via: 'nut', ring: 0.75 };
    const tick = addPortalMarkers(scene, [door], DEFAULT_SCENE.teleport.colors, () => 0);
    expect(scene.children.some((o) => o instanceof THREE.Sprite)).toBe(false);
    const disc = scene.children.find((o) => o instanceof THREE.Mesh && o.geometry.type === 'PlaneGeometry') as THREE.Mesh;
    expect(disc.position.x).toBeCloseTo(-15, 6);
    expect(disc.position.z).toBeCloseTo(-3.4, 6);
    expect((disc.geometry as THREE.PlaneGeometry).parameters.width).toBeCloseTo(1.5);
    expect(0.75).toBeLessThan(markerRadius(HOME));
    tick(0.5);
    expect(scene.children.length).toBe(3); // đĩa + màn sáng + hạt
  });

  it('R-HUD-4: nhãn cổng dài quá 20 ký tự → scene:check báo; nhãn có chữ Hán → báo', () => {
    const long = resolveSceneSpec({ portals: [{ ...HOME, label: 'Về nhà của ta ở dưới chân núi' }] }).problems.join('\n');
    expect(long).toContain('portals[0].label');
    const han = resolveSceneSpec({ portals: [{ ...HOME, label: '歸家' }] }).problems.join('\n');
    expect(han).toContain('R-HUD-4');
  });
});

describe('cổng mái ngói bỏ mái (`roof: false`, V-39)', () => {
  const topOf = (roof?: boolean): number => {
    const scene = new THREE.Scene();
    const walls = { ...DEFAULT_SCENE.walls, enabled: true, style: 'voi' as const, gates: [{ side: 'nam' as const, at: 0, width: 9.6, kind: 'lau' as const, clearHeight: 4, roof }] };
    addPlasterWalls(scene, new Colliders(), walls, [], DEFAULT_SCENE.buildingStyle);
    // chỉ phần quanh cổng nam (|x| < 6, z ≈ half)
    const box = new THREE.Box3();
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const b = new THREE.Box3().setFromObject(m);
      const c = b.getCenter(new THREE.Vector3());
      if (Math.abs(c.x) < 6 && Math.abs(c.z - walls.half) < 2) box.union(b);
    });
    return box.max.y;
  };

  it('R-VA-1: cổng nam bỏ mái ngói → đỉnh cổng thấp hơn (chỉ chụp mái tường nhỏ), lối đi giữ nguyên; thiếu `roof` = có mái như cũ', () => {
    const withRoof = topOf();
    expect(topOf(true)).toBeCloseTo(withRoof);
    expect(topOf(false)).toBeLessThan(withRoof - 0.3);
  });

  it('R-VA-1: `roof: false` chỉ dùng với cổng mái ngói `lau`', () => {
    const { problems } = resolveSceneSpec({ walls: { gates: [{ side: 'nam', at: 0, width: 6.4, kind: 'trang', roof: false }] } });
    expect(problems.join('\n')).toContain('roof: chỉ dùng với kind "lau"');
  });
});

describe('chỗ xuất phát luôn ở cổng trấn (`player.arriveAtStart`, V-39)', () => {
  it('R-HANH-2: mặc định tắt (cảnh vùng xuất hiện ở chỗ xuất phát của vùng); Khởi Nguyên Trấn bật, xuất phát (0; 48) ngay trong cổng', () => {
    expect(DEFAULT_SCENE.player.arriveAtStart).toBe(false);
    expect(resolveSceneSpec({ player: { start: [1, 2] } }).spec.player.arriveAtStart).toBe(false);
    const town = resolveSceneSpec(townRaw).spec;
    expect(town.player).toEqual({ start: [0, 48], arriveAtStart: true });
    const gate = town.gates.find((g) => g.id === 'cong-xuong-nui')!;
    expect([gate.z, gate.height]).toEqual([51, 8]);
    // về từ Thôn Hạnh Hoa đi bộ (cổng — R-LANG-1) thì đứng trên bến ván chân bậc cạnh vòng "Thôn Hạnh Hoa", nhìn bắc lên bậc về trấn (V-223)
    expect(town.portals[0]).toMatchObject({ arrive: { at: [0, 49.2], rotY: 180 }, label: 'Thôn Hạnh Hoa', scene: 'lang-que' });
  });
});

describe('cặp cổng trấn ↔ Thung Trúc Gió Hát (V-57)', () => {
  const town = resolveSceneSpec(townRaw).spec;
  const rung = resolveSceneSpec(rungRaw).spec;
  it('R-HANH-4: vòng "Thung Trúc Gió Hát" cuối trục đông – tây (41,2; 4) nối cuối lối lát, ↔ vòng "Khởi Nguyên Trấn" đầu lối tây Thung Trúc Gió Hát (V-66)', () => {
    const toRung = town.portals.find((p) => p.scene === 'rung-truc')!;
    expect(toRung.label).toBe('Thung Trúc Gió Hát');
    expect(markerRadius(toRung)).toBeCloseTo(PORTAL_RING);
    const r = portalRect(toRung);
    expect((r.minX + r.maxX) / 2).toBeCloseTo(41.2);
    expect((r.minZ + r.maxZ) / 2).toBeCloseTo(4);
    // vòng nối ngay cuối lối lát (trục rộng 5 m tới x 39,7 — không kéo lối: lối lát san phẳng sườn núi, mở lối ra ngoài
    // hàng trúc — ranhDong.test.ts), trong khe hàng trúc mép đông (z 0 … 8), không chứa cây nào
    const axis = town.paths.find((p) => p.from[1] === 4 && p.to[1] === 4 && p.width === 5)!;
    expect(r.minX - axis.to[0]).toBeGreaterThanOrEqual(0);
    expect(r.minX - axis.to[0]).toBeLessThan(0.5);
    expect(r.maxX).toBeLessThanOrEqual(42.4);
    for (const t of town.trees.yard) expect(t.x >= r.minX - 1 && t.x <= r.maxX + 1 && t.z >= r.minZ - 1 && t.z <= r.maxZ + 1).toBe(false);
    const back = rung.portals.find((p) => p.scene === 'tong-mon')!;
    expect(back.label).toBe('Khởi Nguyên Trấn');
    expect(checkPortals(town)).toEqual([]);
    expect(checkPortals(rung)).toEqual([]);
  });

  it('R-HANH-4: từ Thung Trúc Gió Hát đi bộ về → đứng (38,6; 4) trước vòng, nhìn tây vào trấn (không phải cổng trấn dù `arriveAtStart`); từ trấn sang → đứng (−44,5; 4) trên lối tây cạnh vòng về, nhìn đông vào lối trúc (V-66)', () => {
    expect(arrivalFor(town.portals, 'rung-truc')).toEqual({ at: [38.6, 4], rotY: (3 * Math.PI) / 2 });
    expect(arrivalFor(rung.portals, 'tong-mon')).toEqual({ at: [-44.5, 4], rotY: Math.PI / 2 });
    // Trúc Lâm không còn vòng trận (V-65); V-66: vòng về trấn ở đầu lối tây (mép tây), xa sân đá trống bãi hạc
    expect(rung.teleport.enabled).toBe(false);
    expect(Math.hypot(-44.5 - rung.stoneYard.center[0], 4 - rung.stoneYard.center[1])).toBeGreaterThan(rung.stoneYard.radius);
  });
});

describe('cỡ chung vòng cổng sang cảnh (V-208)', () => {
  const scenes = import.meta.glob('../../../design/scene/*.json', { eager: true, import: 'default' });

  it('R-HANH-4 (V-208): mọi vòng cổng sang cảnh có chữ ở mọi cảnh cùng một bán kính; vùng hiện nút là chính vòng tròn đó', () => {
    let rings = 0;
    for (const [file, raw] of Object.entries(scenes)) {
      const { spec, problems } = resolveSceneSpec(raw);
      expect(problems.filter((m) => m.includes('portal')), file).toEqual([]);
      expect(spec.portalRing, file).toBe(PORTAL_RING);
      for (const p of spec.portals.filter((q) => q.label && q.marker !== false && !q.ring)) {
        rings++;
        expect(markerRadius(p, spec.portalRing), `${file} → ${p.scene}`).toBe(PORTAL_RING);
      }
    }
    expect(rings).toBeGreaterThan(10);
    expect(PORTAL_RING).toBeGreaterThanOrEqual(0.9); // một người đứng thoải mái
    expect(PORTAL_RING).toBeLessThan(1.2); // nhỏ hơn cỡ cũ bị chê "quá lớn"
  });

  it('R-HANH-4 (V-208): đứng trong ô vùng chạm nhưng ngoài vòng (góc ô) → không nút; trong vòng → có nút', () => {
    expect(buttonPortalAt([HOME], 0, 54, PORTAL_RING)).toBe(HOME);
    expect(buttonPortalAt([HOME], 0.9, 54, PORTAL_RING)).toBe(HOME);
    expect(buttonPortalAt([HOME], 1.6, 55, PORTAL_RING)).toBeUndefined(); // góc ô area, ngoài vòng 1 m
  });

  it('R-NHA-1 (V-208): vòng dưới khung cổng có biển → `labelY` nâng chữ nổi lên trên mái cổng; thiếu = 2,5 m như cũ', () => {
    const scene = new THREE.Scene();
    addPortalMarkers(scene, [{ ...HOME, labelY: 4.6 }, { ...HOME, scene: 'rung-truc', area: { from: [10, 52.8], to: [12.4, 55.2] } }], DEFAULT_SCENE.teleport.colors, () => 0);
    const ys = scene.children.filter((o) => o instanceof THREE.Sprite).map((o) => o.position.y);
    expect(ys).toEqual([4.6, 2.5]);
  });

  it('R-HANH-4 (V-208): đặc tả đặt cỡ riêng / ring cho vòng có chữ / area hẹp hơn vòng → scene:check báo', () => {
    const tp = DEFAULT_SCENE.teleport;
    expect(checkPortals({ portals: [HOME], teleport: tp, portalRing: 1.4 }).join()).toContain('portalRing');
    expect(checkPortals({ portals: [{ ...HOME, ring: 0.8 }], teleport: tp }).join()).toContain('cỡ chung');
    expect(checkPortals({ portals: [{ ...HOME, area: { from: [-0.8, 53], to: [0.8, 55] } }], teleport: tp }).join()).toContain('hẹp hơn vòng');
    expect(checkPortals({ portals: [HOME], teleport: tp })).toEqual([]);
  });
});
