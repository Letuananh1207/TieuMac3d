import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { soToAnh } from './gopCung';
import { TrangPhucRig, type DoMac, type MonNap } from './trangPhucRig';

/** Bộ xương giả kiểu Mixamo: Hips → Spine2 → (Head, LeftArm), Hips → LeftLeg → LeftFoot; toạ độ khung model (cao ~1). */
function xuong(prefix = 'mixamorig'): THREE.Bone[] {
  const mk = (n: string, y: number, parent?: THREE.Bone): THREE.Bone => {
    const b = new THREE.Bone();
    b.name = `${prefix}${n}`;
    b.position.y = y - (parent ? parent.getWorldPosition(new THREE.Vector3()).y : 0);
    parent?.add(b);
    parent?.updateMatrixWorld(true);
    return b;
  };
  const hips = mk('Hips', 0.3);
  hips.updateMatrixWorld(true);
  const spine = mk('Spine2', 0.5, hips);
  const head = mk('Head', 0.65, spine);
  const arm = mk('LeftArm', 0.52, spine);
  const leg = mk('LeftLeg', 0.15, hips);
  const foot = mk('LeftFoot', 0.05, leg);
  return [hips, spine, head, arm, leg, foot];
}

/** Lưới có xương: mỗi tam giác [bone, y] (3 đỉnh riêng quanh x 0). */
function luoi(bones: THREE.Bone[], tris: [number, number][]): THREE.SkinnedMesh {
  const pos: number[] = [];
  const si: number[] = [];
  const sw: number[] = [];
  tris.forEach(([b, y]) => {
    pos.push(-0.05, y, 0, 0.05, y, 0, 0, y + 0.02, 0.01);
    for (let c = 0; c < 3; c++) si.push(b, 0, 0, 0), sw.push(1, 0, 0, 0);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(tris.flatMap((_, t) => [t * 3, t * 3 + 1, t * 3 + 2]));
  const m = new THREE.SkinnedMesh(g, new THREE.MeshBasicMaterial());
  m.add(bones[0]);
  m.updateMatrixWorld(true);
  m.bind(new THREE.Skeleton(bones));
  return m;
}

const [HIPS, SPINE, HEAD, ARM, , FOOT] = [0, 1, 2, 3, 4, 5];

function nhanVat(): { model: THREE.Group; skin: THREE.SkinnedMesh } {
  const model = new THREE.Group();
  const skin = luoi(xuong(), [[HEAD, 0.8], [SPINE, 0.5], [ARM, 0.45], [FOOT, 0.03], [HIPS, 0.3], [HEAD, 0.7]]);
  model.add(skin);
  return { model, skin };
}

const AO: DoMac = { id: 'ao', kieu: 'luoi', url: 'ao.glb', che: ['than', 'tay'] };
const NON: DoMac = { id: 'non', kieu: 'cung', url: 'non.glb', gan: { xuong: 'Head', vung: 'dau', cao: 0.5, rong: 2 } };
const QUAT: DoMac = { id: 'quat', kieu: 'cung', url: 'quat.glb', gan: { xuong: 'LeftArm', vung: 'tay', cao: 0, rong: 1 } };

/** Khung bao các đỉnh lưới có xương ở dáng hiện tại (khung thế giới), chỉ tam giác [from, to). */
function hopDinh(m: THREE.SkinnedMesh, from = 0, to = Infinity): THREE.Box3 {
  let root: THREE.Object3D = m;
  while (root.parent) root = root.parent;
  root.updateMatrixWorld(true); // cả xương (con của lưới gốc)
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  const idx = m.geometry.index!;
  for (let i = from * 3; i < Math.min(to * 3, idx.count); i++) box.expandByPoint(m.getVertexPosition(idx.getX(i), v).applyMatrix4(m.matrixWorld));
  return box;
}

function napGia(): { nap: (url: string) => Promise<MonNap>; dem: Record<string, number> } {
  const dem: Record<string, number> = {};
  const files: Record<string, () => THREE.Object3D> = {
    'ao.glb': () => {
      const s = new THREE.Group();
      s.add(luoi(xuong('mixamorig'), [[SPINE, 0.5], [ARM, 0.45]]));
      return s;
    },
    'non.glb': () => {
      const s = new THREE.Group();
      s.add(new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.3), new THREE.MeshBasicMaterial()));
      return s;
    },
    'quat.glb': () => {
      const s = new THREE.Group();
      s.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.05), new THREE.MeshBasicMaterial({ color: 0xff0000 })));
      return s;
    },
  };
  return {
    dem,
    nap: async (url) => {
      dem[url] = (dem[url] ?? 0) + 1;
      const f = files[url];
      if (!f) throw new Error(`không có ${url}`);
      return { scene: f() };
    },
  };
}

describe('gắn trang phục lên bộ xương nhân vật (R-TP-3, R-TP-6 — trangPhucRig)', () => {
  it('lưới gốc xếp theo vùng, vẽ đủ khi chưa mặc gì', () => {
    const { model, skin } = nhanVat();
    const rig = new TrangPhucRig(model, napGia().nap);
    expect(rig.ready).toBe(true);
    expect(skin.geometry.index!.count).toBe(18);
    expect(skin.geometry.drawRange.count).toBe(Infinity);
    expect(rig.drawCalls).toBe(1);
  });

  it('mặc áo lưới: dùng xương nhân vật chính theo tên, giữ boneInverses món, ẩn Thân + Tay gốc (một khoảng vẽ)', async () => {
    const { model, skin } = nhanVat();
    const rig = new TrangPhucRig(model, napGia().nap);
    expect(await rig.wear('than', AO)).toBe(true);
    const ao = model.getObjectByName('do-ao') as THREE.SkinnedMesh;
    expect(ao.isSkinnedMesh).toBe(true);
    expect(ao.skeleton.bones).toContain(skin.skeleton.bones[SPINE]);
    expect(ao.skeleton.bones.every((b) => skin.skeleton.bones.includes(b))).toBe(true);
    // vùng còn vẽ: Đầu (2 tam giác) + Chân (1) liền nhau
    expect(skin.geometry.drawRange.count).toBe(9);
    expect(rig.drawCalls).toBe(2);
    expect(rig.mac.get('than')).toBe('ao');
    // xương nhân vật xoay → món theo
    skin.skeleton.bones[SPINE].rotation.z = 0.5;
    model.updateMatrixWorld(true);
    const v = ao.getVertexPosition(0, new THREE.Vector3());
    expect(Math.abs(v.y - 0.5)).toBeGreaterThan(0.01);
  });

  it('cởi: gỡ món, giải phóng bộ xương riêng, lưới gốc vẽ đủ lại', async () => {
    const { model, skin } = nhanVat();
    const { nap } = napGia();
    const rig = new TrangPhucRig(model, nap);
    await rig.wear('than', AO);
    const ao = model.getObjectByName('do-ao') as THREE.SkinnedMesh;
    let disposed = false;
    ao.skeleton.dispose = () => void (disposed = true);
    expect(await rig.wear('than', null)).toBe(true);
    expect(disposed).toBe(true);
    expect(model.getObjectByName('do-ao')).toBeUndefined();
    expect(skin.geometry.drawRange.count).toBe(18);
    expect(rig.drawCalls).toBe(1);
  });

  it('vật cứng: lưới gộp gắn cứng xương Head, đặt trên vùng đầu; ẩn tạm (cầm nông cụ) rồi hiện lại', async () => {
    const { model, skin } = nhanVat();
    const rig = new TrangPhucRig(model, napGia().nap);
    expect(await rig.wear('dau', NON)).toBe(true);
    const non = model.getObjectByName('do-cung') as THREE.SkinnedMesh;
    expect(non.isSkinnedMesh).toBe(true);
    expect(non.skeleton.bones).toEqual([skin.skeleton.bones[HEAD]]);
    const box = hopDinh(non);
    // đáy nón ở giữa vùng đầu (0,7 → 0,82): 0,7 + 0,5 × 0,12; ngang = 2 × bề ngang vùng (0,1); tâm ngang trên tâm vùng
    expect(box.min.y).toBeCloseTo(0.76, 4);
    expect(box.max.x - box.min.x).toBeCloseTo(0.2, 4);
    expect((box.min.x + box.max.x) / 2).toBeCloseTo(0, 4);
    expect(skin.geometry.drawRange.count).toBe(18); // vật cứng không ẩn lưới gốc
    expect(rig.drawCalls).toBe(2);
    rig.an('dau', true);
    expect(model.getObjectByName('do-cung')).toBeUndefined();
    expect(rig.drawCalls).toBe(1);
    rig.an('dau', false);
    expect(hopDinh(rig.luoiCung!).min.y).toBeCloseTo(0.76, 4);
    expect(rig.drawCalls).toBe(2);
  });

  it('(L-40) vật cứng kéo cao `dai`: chỉ trục y dài ra (nón sâu lòng hơn), đáy + bề ngang giữ như co đều', async () => {
    const { model } = nhanVat();
    const rig = new TrangPhucRig(model, napGia().nap);
    await rig.wear('dau', { ...NON, gan: { ...NON.gan!, dai: 1.5 } });
    const box = hopDinh(rig.luoiCung!);
    // nón giả cao 0,3 ngang 1 → co 0,2: cao 0,06 × 1,5
    expect(box.max.y - box.min.y).toBeCloseTo(0.09, 4);
    expect(box.min.y).toBeCloseTo(0.76, 4);
    expect(box.max.x - box.min.x).toBeCloseTo(0.2, 4);
  });

  it('nhiệm vụ 19: nhiều vật cứng trên nhiều xương → MỘT lưới / một draw call, mỗi món theo đúng xương của nó; cởi → dựng lại; tờ ảnh trả khi tháo', async () => {
    const { model, skin } = nhanVat();
    const anh0 = soToAnh();
    const rig = new TrangPhucRig(model, napGia().nap);
    await rig.wear('than', AO);
    await rig.wear('dau', NON);
    await rig.wear('tay', QUAT);
    expect(model.children.filter((o) => o.name === 'do-cung')).toHaveLength(1);
    expect(rig.drawCalls).toBe(3); // gốc 1 · áo 1 · vật cứng gộp 1
    const gop = rig.luoiCung!;
    const nNon = new THREE.ConeGeometry(0.5, 0.3).index!.count / 3;
    // thứ tự gộp theo tên vị trí: dau (nón) rồi tay (quạt)
    const quat0 = hopDinh(gop, nNon);
    const non0 = hopDinh(gop, 0, nNon);
    skin.skeleton.bones[ARM].rotation.z = 1;
    const quat1 = hopDinh(gop, nNon);
    const non1 = hopDinh(gop, 0, nNon);
    expect(quat1.min.distanceTo(quat0.min)).toBeGreaterThan(0.01); // quạt theo xương tay
    expect(non1.min.distanceTo(non0.min)).toBeLessThan(1e-6); // nón không theo tay
    await rig.wear('tay', null);
    expect(rig.luoiCung).not.toBe(gop);
    expect(rig.luoiCung!.skeleton.bones).toEqual([skin.skeleton.bones[HEAD]]);
    expect(rig.drawCalls).toBe(3);
    rig.dispose();
    expect(model.getObjectByName('do-cung')).toBeUndefined();
    expect(soToAnh()).toBe(anh0);
  });

  it('V-254: chỗ chạm → vị trí món — trúng món gắn (cả con của nó) → vị trí đó; trúng lưới gốc Thân / Tay → than, Chân → chan, Đầu → không', async () => {
    const { model, skin } = nhanVat();
    const rig = new TrangPhucRig(model, napGia().nap);
    const trung = (object: THREE.Object3D, faceIndex?: number): THREE.Intersection => ({ object, faceIndex, distance: 1, point: new THREE.Vector3() });
    // bộ chỉ số đã xếp theo vùng: Tay 1 · Thân 2 · Đầu 2 · Chân 1 tam giác
    expect([0, 1, 2, 3, 4, 5].map((f) => rig.slotAt(trung(skin, f)))).toEqual(['than', 'than', 'than', null, null, 'chan']);
    await rig.wear('dau', NON);
    await rig.wear('than', AO);
    await rig.wear('tay', QUAT);
    const gop = model.getObjectByName('do-cung')!;
    const nNon = new THREE.ConeGeometry(0.5, 0.3).index!.count / 3;
    expect(rig.slotAt(trung(gop, 0))).toBe('dau');
    expect(rig.slotAt(trung(gop, nNon - 1))).toBe('dau');
    expect(rig.slotAt(trung(gop, nNon))).toBe('tay');
    expect(rig.slotAt(trung(gop))).toBeNull();
    expect(rig.slotAt(trung(model.getObjectByName('do-ao')!, 0))).toBe('than');
    expect(rig.slotAt(trung(new THREE.Mesh(), 0))).toBeNull();
  });

  it('lượt sau đè lượt đang nạp; file lỗi / không có lưới gốc → false, không đổi gì', async () => {
    const { model } = nhanVat();
    const rig = new TrangPhucRig(model, napGia().nap);
    const a = rig.wear('than', AO);
    const b = rig.wear('than', null);
    expect(await a).toBe(false);
    expect(await b).toBe(true);
    expect(model.getObjectByName('do-ao')).toBeUndefined();
    expect(await rig.wear('than', { ...AO, id: 'x', url: 'loi.glb' })).toBe(false);
    const empty = new TrangPhucRig(new THREE.Group(), napGia().nap);
    expect(empty.ready).toBe(false);
    expect(await empty.wear('than', AO)).toBe(false);
  });

  it('(L-39): hai nhân vật mặc cùng món (nhân vật chính + thẻ túi đồ) không chung vật liệu — tô đêm (apGio) nhân vật chính không làm sạm thẻ', async () => {
    // file món nạp một lần, dùng chung (như bộ đệm napMon)
    const { nap: nap0 } = napGia();
    const cache = new Map<string, Promise<MonNap>>();
    const nap = (url: string): Promise<MonNap> => cache.get(url) ?? (cache.set(url, nap0(url)), cache.get(url)!);
    const chinh = nhanVat();
    const the = nhanVat();
    const rigChinh = new TrangPhucRig(chinh.model, nap);
    const rigThe = new TrangPhucRig(the.model, nap);
    for (const rig of [rigChinh, rigThe]) {
      await rig.wear('than', AO);
      await rig.wear('dau', NON);
    }
    const mat = (o: THREE.Object3D | null | undefined): THREE.MeshBasicMaterial => (o as THREE.Mesh).material as THREE.MeshBasicMaterial;
    // apGio quét cảnh chính, nhân màu vật không-sáng theo đêm
    mat(rigChinh.luoiCung).color.setRGB(0.4, 0.35, 0.5);
    mat(chinh.model.getObjectByName('do-ao')).color.setRGB(0.4, 0.35, 0.5);
    expect(mat(rigThe.luoiCung).color.getHex()).toBe(0xffffff);
    expect(mat(the.model.getObjectByName('do-ao')).color.getHex()).toBe(0xffffff);
    // dựng lại lưới gộp (cầm nông cụ / mặc thêm) giữ vật liệu của nhân vật đó (màu đêm đã áp còn nguyên, không sinh vật liệu mới mỗi lần)
    const truoc = mat(rigChinh.luoiCung);
    rigChinh.an('dau', true);
    rigChinh.an('dau', false);
    expect(mat(rigChinh.luoiCung)).toBe(truoc);
    rigChinh.dispose();
    rigThe.dispose();
  });

  it('dispose tháo hết món', async () => {
    const { model, skin } = nhanVat();
    const rig = new TrangPhucRig(model, napGia().nap);
    await rig.wear('than', AO);
    await rig.wear('dau', NON);
    rig.dispose();
    expect(model.getObjectByName('do-ao')).toBeUndefined();
    expect(model.getObjectByName('do-cung')).toBeUndefined();
    expect(rig.mac.size).toBe(0);
    expect(skin.geometry.drawRange.count).toBe(18);
  });
});
