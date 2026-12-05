import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from '../collision/colliders';

/**
 * Neo bong bóng học từ vật (R-VAT-2, L-?1): bong bóng nằm trên **đúng vật mang nghĩa** — tâm hộp bao thế giới của vật (đã tính
 * xoay / dời / co của model và nhóm cha), trên đỉnh + khoảng nhỏ; không phải toạ độ đặc tả / tâm khu.
 */
// canvas 2D giả (biển vẽ bằng canvas): mọi lệnh vẽ trả lại chính nó
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { HOME_SCENE, loadScene, REGION_SCENES } = await import('./loadSpec');
const { buildWorld } = await import('./world');
const { addProps } = await import('./props');
const { spotNeo, vatNeo, NEO_GAP } = await import('./vatNeo');
const { vatTuSpots } = await import('./vatTu');

const TOL = 0.3;
const flat = (): number => 0;

/** Chỗ gắn đã neo của loại [kind] trong cảnh dựng xong. */
function neoOf(spec: ReturnType<typeof loadScene>['spec'], neo: { get(k: string): ReturnType<typeof vatNeo.get> }, kind: string) {
  return vatTuSpots(spec)
    .filter((s) => s.kind === kind)
    .map((s) => spotNeo(s, s.key ? neo.get(s.key) : null, flat));
}

describe('R-VAT-2 (L-?1): neo bong bóng theo hộp bao thế giới của vật', () => {
  it.each([90, 270])('R-VAT-2 (L-?1): vật con trong nhóm xoay %i° — neo = tâm hộp thế giới, đỉnh + khoảng nhỏ (kể cả sau khi gộp khối)', (deg) => {
    vatNeo.reset();
    const scene = new THREE.Scene();
    const g = new THREE.Group();
    g.position.set(10, 0, -4);
    g.rotation.y = THREE.MathUtils.degToRad(deg);
    const jug = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 0.3));
    jug.position.set(2.5, 0.4, 1.2); // lệch tâm nhóm
    g.add(jug);
    scene.add(g);
    vatNeo.mark('k', jug);
    vatNeo.freeze(scene);
    const want = new THREE.Box3().setFromObject(jug);
    jug.removeFromParent(); // như mergeStatic xoá lưới gốc
    const s = spotNeo({ kind: 'sua', x: 10, z: -4, h: 2.8, r: 3, key: 'k' }, vatNeo.get('k'), flat);
    const c = want.getCenter(new THREE.Vector3());
    expect(Math.hypot(s.x - c.x, s.z - c.z)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(s.y - (want.max.y + NEO_GAP))).toBeLessThanOrEqual(TOL);
  });

  it('R-VAT-2 (L-?1): đồ bày đặt trên bục (y riêng) xoay 90° — neo trên đỉnh hình thật', () => {
    vatNeo.reset();
    const scene = new THREE.Scene();
    const spec = loadScene('tong-mon').spec;
    addProps(scene, new Colliders(), [{ kind: 'gia-sach', x: 6, z: 3, rotY: 90, y: 1.5 }], spec.buildingStyle, spec.trees);
    scene.updateMatrixWorld(true);
    const want = new THREE.Box3().setFromObject(scene.children[0]);
    vatNeo.freeze(scene);
    const s = vatTuSpots({ ...spec, buildings: [], gates: [], water: [], teaRows: [], boats: [], portals: [], props: [{ kind: 'gia-sach', x: 6, z: 3, rotY: 90, y: 1.5 }], farm: { ...spec.farm, enabled: false }, garden: { ...spec.garden, enabled: false }, tuVat: { ...spec.tuVat, extra: [] } })[0];
    const n = spotNeo(s, s.key ? vatNeo.get(s.key) : null, flat);
    const c = want.getCenter(new THREE.Vector3());
    expect(Math.hypot(n.x - c.x, n.z - c.z)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(n.y - (want.max.y + NEO_GAP))).toBeLessThanOrEqual(TOL);
  });

  it('R-VAT-2 (L-?1): khu chuồng Nhà của ta (V-335 — nông trại gộp vào khu nhà) — 鸡蛋 trên ổ trứng (model chuồng gà xoay 270°), 牛奶 trên bình sữa (model chuồng bò xoay 270°)', () => {
    const spec = loadScene('nha-ta').spec;
    const world = buildWorld(new THREE.Scene(), new Colliders(), spec);
    const nest = world.farm!.coop!.nest;
    const [trung] = neoOf(spec, world.vatNeo, 'trung');
    expect(Math.hypot(trung.x - nest.x, trung.z - nest.z)).toBeLessThanOrEqual(TOL);
    expect(trung.y).toBeGreaterThan(nest.y);
    expect(trung.y).toBeLessThan(nest.y + 1);
    const p = spec.farm.cowPen;
    const jug = { x: p.x + (p.model?.jug[0] ?? 0), z: p.z + (p.model?.jug[1] ?? 0) }; // ghế đẩu + bình sữa của model
    const [sua] = neoOf(spec, world.vatNeo, 'sua');
    expect(Math.hypot(sua.x - jug.x, sua.z - jug.z)).toBeLessThanOrEqual(TOL);
  });

  it('R-VAT-2 (L-?1): mọi map có từ (Khởi Nguyên Trấn, Nhà của ta sân + gian trong, Nông trại, Chợ Đêm, Thung Trúc, Thành Cát…) — chỗ gắn có vật dựng (nhà, cổng, đồ bày, thuyền neo) đều có neo hình thật, đỉnh bong bóng trên đỉnh vật', () => {
    for (const id of [HOME_SCENE, ...REGION_SCENES]) {
      const spec = loadScene(id).spec;
      const world = buildWorld(new THREE.Scene(), new Colliders(), spec);
      for (const s of vatTuSpots(spec)) {
        if (!s.key) continue;
        // NPC (V-202): phần lúc chạy đi theo NPC do `tuVat.ts` cấp (NPC dựng sau cảnh) — không ở sổ dấu của cảnh
        if (s.key.startsWith('npc:')) continue;
        if (s.khu) {
          // khu có phần lúc chạy (luống có rau, dưa chín — L-?1 vatKhu.test.ts): khu đã đăng ký phần
          expect(world.vatNeo.parts(s.key), `${id} ${s.key}`).not.toBeNull();
          continue;
        }
        const n = world.vatNeo.get(s.key);
        // cổng model nạp bất đồng bộ (node không nạp được .glb → bản khối thêm sau) — bỏ qua cổng có model
        if (!n && s.key.startsWith('cong:') && spec.gates.find((g) => `cong:${g.id}` === s.key)?.model) continue;
        expect(n, `${id} ${s.key}`).not.toBeNull();
      }
    }
  });
});
