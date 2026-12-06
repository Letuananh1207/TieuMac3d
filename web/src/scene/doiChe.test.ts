import { readFileSync, statSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Colliders } from '../collision/colliders';
import { addTeaGarden, mistSheets } from './doiChe';
import { BUSH_TRIS, fallbackBush, teaBushMatrices, teaCore } from './luongChe';
import { butterfliesOut, checkTea, insideTea, mistLevel, TEA_OVERLAP, teaBox, teaBushes, teaSegments } from './luongCheLayout';
import { windChunk } from './materials';
import { DEFAULT_MOC } from './ngayDem';
import { addPlateauRails, railRuns } from './cung_dien';
import { DEFAULT_SCENE } from './spec';
import { resolveSceneSpec } from './specCheck';
import { mistGeometry } from './suongSom';
import { buildHeightfield, stairEnds } from './terrainHeight';

const KNT = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../../design/scene/scene.json', import.meta.url), 'utf8'))).spec;
const st = DEFAULT_SCENE.teaStyle;

describe('luống chè Đồi Chè (V-46)', () => {
  it('cảnh mặc định không có luống (giữ cảnh cũ); Khởi Nguyên Trấn: 10 luống — bậc dưới 3 hàng, bậc giữa 2 hàng, mỗi hàng 2 nửa; bậc trên cùng là lối lát (V-291); không còn bụi ở Đồi Chè', () => {
    expect(DEFAULT_SCENE.teaRows).toEqual([]);
    expect(KNT.teaRows).toHaveLength(10);
    const zs = new Set(KNT.teaRows.map((r) => r.from[1]));
    expect(zs.size).toBe(5);
    expect(KNT.teaRows.every((r) => r.from[1] > -46.5)).toBe(true); // bậc trên cùng (z −49 … −46,5) không còn luống
    const inHill = KNT.trees.yard.filter((t) => t.x > 9 && t.x < 29 && t.z > -52 && t.z < -36);
    expect(inHill).toEqual([]);
    // mỗi luống ≤ một đoạn (bướm / sương / chỗ học từ)
    expect(KNT.teaRows.flatMap((r) => teaSegments(r, KNT.teaStyle))).toHaveLength(10);
  });

  it('chia đoạn: phủ đúng from → to, chồng mép TEA_OVERLAP, không đoạn nào dài quá segment', () => {
    const segs = teaSegments({ from: [0, 5], to: [14, 5] }, st);
    expect(segs).toHaveLength(3);
    for (const s of segs) expect(s.length).toBeLessThanOrEqual(st.segment);
    expect(segs[0].x - segs[0].length / 2).toBeCloseTo(0);
    expect(segs[2].x + segs[2].length / 2).toBeCloseTo(14);
    expect(segs[0].x + segs[0].length / 2 - (segs[1].x - segs[1].length / 2)).toBeCloseTo(TEA_OVERLAP);
    const alongZ = teaSegments({ from: [3, 0], to: [3, -5] }, st);
    expect(alongZ).toHaveLength(1);
    expect(alongZ[0]).toMatchObject({ x: 3, z: -2.5, alongX: false });
    expect(teaBox({ from: [3, 0], to: [3, -5], width: 1 }, st)).toEqual({ x: 3, z: -2.5, w: 1, d: 5 });
  });

  it('cỏ / hoa / đá không mọc trong luống (nới 0,2 m), ngoài luống vẫn có', () => {
    expect(insideTea(KNT.teaRows, KNT.teaStyle, 14, -38.25, 0.2)).toBe(true);
    expect(insideTea(KNT.teaRows, KNT.teaStyle, 14, -41, 0.2)).toBe(false); // sườn giữa hai bậc
    expect(insideTea(KNT.teaRows, KNT.teaStyle, 18.1, -43, 0.2)).toBe(false); // lối cắt ngang giữa bậc
  });

  it('R-VA-1: luống chặn như hàng rào thấp (không che camera); lối lát bậc trên cùng (V-291), lối cắt ngang giữa và hai đầu luống đi được', () => {
    const c = new Colliders();
    addTeaGarden(new THREE.Scene(), c, KNT, undefined, 1);
    expect(c.boxes).toHaveLength(10);
    expect(c.boxes.every((b) => b.h === 0)).toBe(true);
    // lối lát bậc trên cùng (z −49 … −47) từ khe lan can (x 10) tới đầu bậc đá (x 27,5): không vướng luống
    for (const x of [10.5, 14, 18.1, 22, 27]) {
      const q = { x, z: -48 };
      c.resolve(q, 0.5);
      expect(q).toEqual({ x, z: -48 });
    }
    // sát mép luống bậc giữa (z −43,8, mép z −44,2): bị đẩy ra ngoài, không lọt vào luống
    const p = { x: 14, z: -44.5 };
    c.resolve(p, 0.5);
    expect(p.z).toBeCloseTo(-44.7, 2);
    // lối cắt ngang x 17,5 … 18,7 và đầu luống tây (x 11) / đông (x 25,5): không vật cản
    for (const [x, z] of [[18.1, -37.25], [18.1, -43.25], [18.1, -47.5], [11, -47.5], [25.5, -43.25]]) {
      const q = { x, z };
      c.resolve(q, 0.5);
      expect(q).toEqual({ x, z });
    }
  });

  it('V-341: luống là chuỗi bụi chè chồng nhau — chạm hai đầu luống, võng nhẹ giữa luống, nằm trong hộp va chạm', () => {
    const row = KNT.teaRows[0];
    const bs = teaBushes(row, KNT.teaStyle);
    const b = KNT.teaStyle.bush;
    expect(bs.length).toBe(4); // bụi to, kéo dài theo luống (V-341 phương án a; V-347 cách 1,35 m)
    expect(bs[0].x - b.length / 2).toBeCloseTo(row.from[0]);
    expect(bs[bs.length - 1].x + b.length / 2).toBeCloseTo(row.to[0]);
    for (let i = 1; i < bs.length; i++) expect(bs[i].x - bs[i - 1].x).toBeLessThan(b.length); // chồng nhau, không hở
    const mid = bs[Math.floor(bs.length / 2)];
    expect(Math.abs(mid.z - row.from[1])).toBeGreaterThan(b.bow * 0.8); // võng theo đường đồng mức
    const box = teaBox(row, KNT.teaStyle);
    for (const p of bs) expect(Math.abs(p.z - box.z)).toBeLessThanOrEqual(b.bow + 1e-9);
    expect(checkTea({ teaRows: KNT.teaRows, teaStyle: { ...KNT.teaStyle, bush: { ...b, length: 0.3, spacing: 0.5 } } }).join()).toContain('bush.length');
  });

  it('V-341 ngân sách: bụi chè bui-che.glb (biến thể nhẹ của cay-tra.glb) — một InstancedMesh (1 draw call), cả đồi ≤ 60k tam giác; V-347 bụi cao ngang thắt lưng nhân vật (≥ 1 m, không ép dẹt), có lõi tán, kéo dài theo luống, cỡ ±10 %', () => {
    const file = new URL('../../../design/models/thuc-vat/bui-che.glb', import.meta.url);
    expect(statSync(file).size).toBeLessThan(20 * 1024);
    const n = KNT.teaRows.reduce((a, r) => a + teaBushes(r, KNT.teaStyle).length, 0);
    expect(n * BUSH_TRIS).toBeLessThanOrEqual(60000);
    const g = addTeaGarden(new THREE.Scene(), new Colliders(), KNT, undefined, 1)!;
    expect(g.parts.rows.count).toBe(n);
    const { matrices } = teaBushMatrices(KNT.teaRows, KNT.teaStyle);
    const p = new THREE.Vector3();
    const q = new THREE.Quaternion();
    const sc = new THREE.Vector3();
    for (const m of matrices) {
      m.decompose(p, q, sc);
      expect(sc.y).toBeLessThanOrEqual(KNT.teaStyle.height * 1.06 + 0.05); // không cao quá ngực
      expect(sc.y).toBeGreaterThanOrEqual(1); // V-347: ngang thắt lưng Tiểu Mặc (GLB_HEIGHT 2,1 m) trở lên
      expect(sc.x).toBeGreaterThan(sc.z); // dài theo luống (luống KNT chạy theo x)
    }
    // hình chuẩn hoá: cao 1, chân y 0; mặt trên có đọt non
    const geo = fallbackBush(KNT.teaStyle);
    geo.computeBoundingBox();
    expect(geo.boundingBox!.min.y).toBeCloseTo(0);
    expect(geo.boundingBox!.max.y).toBeCloseTo(1);
    expect(geo.getAttribute('color').count).toBe(geo.getAttribute('position').count);
    // lõi tán vòm (V-347): nằm trong hình chuẩn, mặt hái phẳng dưới ngọn lá
    const core = teaCore(KNT.teaStyle);
    core.computeBoundingBox();
    expect(core.boundingBox!.max.y).toBeLessThan(0.95);
    expect(core.boundingBox!.min.y).toBeGreaterThan(0.1);
    expect(core.getAttribute('position').count / 3).toBeLessThanOrEqual(BUSH_TRIS - 1189);
  });

  it('gió luống: pha theo toạ độ thế giới của đỉnh (đoạn nối không lệch pha)', () => {
    expect(windChunk({ amp: 0.024, tip: 0.8, world: true })).toContain('modelMatrix * instanceMatrix * vec4(position, 1.0)');
    expect(windChunk({ amp: 0.024, tip: 0.8 })).not.toContain('vec4(position, 1.0)');
  });

  it('kiểm đặc tả: luống cao quá hông bị báo', () => {
    expect(checkTea({ teaRows: KNT.teaRows, teaStyle: KNT.teaStyle })).toEqual([]);
    expect(checkTea({ teaRows: [{ from: [0, 0], to: [4, 0], height: 1.6 }], teaStyle: st }).join()).toContain('teaRows[0].height');
    expect(checkTea({ teaRows: [], teaStyle: { ...st, height: 9 } })).toEqual([]);
  });
});

describe('bướm + sương sớm Đồi Chè (V-46)', () => {
  it('R-NGAY-6: bướm bay ban ngày 6:30–17:00, không có lúc bình minh / hoàng hôn / đêm', () => {
    expect(butterfliesOut(12, DEFAULT_MOC)).toBe(true);
    expect(butterfliesOut(6.5, DEFAULT_MOC)).toBe(true);
    expect(butterfliesOut(16.9, DEFAULT_MOC)).toBe(true);
    for (const g of [5.5, 17, 21, 0, 3]) expect(butterfliesOut(g, DEFAULT_MOC)).toBe(false);
  });

  it('R-NGAY-6: sương sớm chỉ 5–9 giờ: dày dần 5–6, đặc nhất 6–7, tan dần tới 9', () => {
    const m = { from: 5, to: 9 };
    for (const g of [4.9, 9, 9.5, 12, 18, 23]) expect(mistLevel(g, m)).toBe(0);
    expect(mistLevel(5.5, m)).toBeGreaterThan(0);
    expect(mistLevel(5.5, m)).toBeLessThan(1);
    expect(mistLevel(6.5, m)).toBe(1);
    expect(mistLevel(7, m)).toBe(1);
    expect(mistLevel(8, m)).toBeGreaterThan(0);
    expect(mistLevel(8, m)).toBeLessThan(mistLevel(7.5, m));
  });

  it('R-NGAY-6: theo giờ — 7 giờ có sương lẫn bướm; 12 giờ bướm, không sương; 21 giờ không bướm, không sương', () => {
    const scene = new THREE.Scene();
    const g = addTeaGarden(scene, new Colliders(), KNT, undefined, 1)!;
    const { butterflies, mist } = g.parts;
    expect(butterflies?.count).toBe(KNT.teaStyle.butterflies * 2);
    g.hour(7);
    expect(mist?.visible).toBe(true);
    expect(butterflies?.visible).toBe(true);
    g.hour(12);
    expect(mist?.visible).toBe(false);
    expect(butterflies?.visible).toBe(true);
    g.hour(21);
    expect(mist?.visible).toBe(false);
    expect(butterflies?.visible).toBe(false);
    g.update(0.5); // chạy được khi ẩn
  });

  it('R-HIEU-1: mức Thấp (detail 0,5) chỉ có luống — không bướm, không sương', () => {
    const scene = new THREE.Scene();
    const g = addTeaGarden(scene, new Colliders(), KNT, undefined, 0.5)!;
    expect(g.parts.butterflies).toBeNull();
    expect(g.parts.mist).toBeNull();
    expect(g.parts.rows.name).toBe('doi-che');
    expect(scene.children).toHaveLength(1);
  });

  it('ngân sách: sương 2 tấm (mỗi bậc có chè một tấm — V-291), mép trong suốt; mỗi bướm 4 tam giác', () => {
    const sheets = mistSheets(KNT.teaRows.flatMap((r) => teaSegments(r, KNT.teaStyle)).map((s, i) => ({ ...s, y: [0.9, 0.9, 0.9, 2.7, 2.7][Math.floor(i / 2)] })));
    expect(sheets).toHaveLength(2);
    const geo = mistGeometry();
    expect(geo.index!.count / 3).toBeLessThanOrEqual(24);
    const a = geo.getAttribute('color');
    expect(a.itemSize).toBe(4);
    expect(a.getW(0)).toBe(0);
    const g = addTeaGarden(new THREE.Scene(), new Colliders(), KNT, undefined, 1)!;
    expect(g.parts.butterflies!.geometry.index!.count / 3).toBe(2); // 2 tam giác / cánh, 2 cánh / con
  });
});

describe('lối lát bậc chè trên cùng (V-296)', () => {
  const hf = buildHeightfield(KNT.terrain, KNT.paths);
  const top = KNT.terrain.plateaus.find((p) => p.from[0] === 10 && p.from[1] === -49)!;

  it('R-VA-2: lối bằng phẳng, cao 5,5 m bằng sân Truyền Tống Đài từ khe lan can tới đầu bậc đá đông', () => {
    for (const x of [9, 10, 10.5, 12, 16, 20, 24, 27.5, 29.5]) {
      for (const z of [-49, -48, -47]) expect(hf.heightAt(x, z)).toBeCloseTo(5.5, 5);
    }
    const east = KNT.terrain.stairs.find((s) => s.from[0] === 27.5 && s.from[1] === -36.5)!;
    expect(stairEnds(KNT.terrain, east)[1]).toBe(5.5);
  });

  it('R-VA-1: lan can đá dọc mép nam (chừa đầu bậc đá), mép đông, đoạn mép bắc hở vực; đầu tây mở', () => {
    expect(top.rail).toBe(true);
    const runs = railRuns(top, KNT.terrain.stairs, KNT.railGaps);
    const south = runs.filter(([a, b]) => a[1] === -47 && b[1] === -47);
    expect(south).toHaveLength(2); // hở ở đầu bậc đá x 27,5
    expect(south[0][0][0]).toBe(10);
    expect(south[1][1][0]).toBe(30);
    expect(south[0][1][0]).toBeLessThan(26.6);
    expect(south[1][0][0]).toBeGreaterThan(28.4);
    expect(runs.some(([a, b]) => a[0] === 30 && b[0] === 30)).toBe(true); // mép đông
    expect(runs.some(([a, b]) => a[0] === 10 && b[0] === 10)).toBe(false); // đầu tây: khe sân
    const north = runs.filter(([a, b]) => a[1] === -49 && b[1] === -49);
    expect(north).toEqual([[[26.5, -49], [30, -49]]]);
    // va chạm: đi về nam ở x 20 → dừng trước lan can, không xuống dốc; đầu bậc đá (27,5) thì qua được
    const c = new Colliders();
    addPlateauRails(new THREE.Scene(), c, KNT.terrain, KNT.railGaps, KNT.alcoves);
    const p = { x: 20, z: -47.3 };
    c.resolve(p, 0.5);
    expect(p.z).toBeLessThan(-47.6);
    const q = { x: 27.5, z: -47.3 };
    c.resolve(q, 0.5);
    expect(q).toEqual({ x: 27.5, z: -47.3 });
  });
});
