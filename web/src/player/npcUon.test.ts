import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { gocUon, hopMau, NPC_UON, phanBo, trongSo, uonModel, type PhanUon } from './npcUon';

const RAU: PhanUon = { goc: [0, 1, 0], hop: [-1, 1, -1, 1, 2, 1], mem: [0.1, 0.5], truc: [0, 0, 1], bienDo: 0.2, nhip: 1 };

describe('Chi tiết cử động model tĩnh Long Cung (R-NPC-12, V-266)', () => {
  it('R-NPC-12: trọng số — ngoài hộp 0; gốc phần đứng yên (0), tăng mềm theo khoảng cách, xa hẳn 1', () => {
    expect(trongSo(RAU, 0, 0.9, 0)).toBe(0); // dưới hộp (thân)
    expect(trongSo(RAU, 0, 1.05, 0)).toBe(0); // sát gốc
    const giua = trongSo(RAU, 0, 1.3, 0);
    expect(giua).toBeGreaterThan(0);
    expect(giua).toBeLessThan(1);
    expect(trongSo(RAU, 0, 1.6, 0)).toBe(1);
    // đơn điệu dọc phần → không gãy khúc
    let truoc = 0;
    for (let y = 1; y <= 1.7; y += 0.05) {
      const w = trongSo(RAU, 0, y, 0);
      expect(w).toBeGreaterThanOrEqual(truoc);
      truoc = w;
    }
  });

  it('R-NPC-12: lọc màu — râu bạc (sáng, không rực) qua, áo lam / da xanh không qua', () => {
    const rau = { ...RAU, mau: { sang: 0.62, ruc: 0.07 } };
    expect(hopMau(rau, [225, 225, 230])).toBe(true);
    expect(hopMau(rau, [60, 100, 170])).toBe(false);
    expect(hopMau(rau, [150, 190, 140])).toBe(false);
    expect(hopMau(rau)).toBe(false); // không đọc được màu → không uốn
    expect(hopMau(RAU)).toBe(true);
    expect(trongSo(rau, 0, 1.6, 0, [60, 100, 170])).toBe(0);
  });

  it('R-NPC-12: góc lắc trong ±biên độ, không đứng yên; râu bạc chỉ rung khi đang nói', () => {
    const gocs = Array.from({ length: 200 }, (_, i) => gocUon(RAU, i * 0.05));
    expect(Math.max(...gocs.map(Math.abs))).toBeLessThanOrEqual(RAU.bienDo + 1e-9);
    expect(Math.max(...gocs) - Math.min(...gocs)).toBeGreaterThan(RAU.bienDo);
    const noi = { ...RAU, khi: 'noi' as const };
    expect(gocUon(noi, 0.3, 0)).toBe(0);
    expect(gocUon(noi, 0.3, 1)).toBeCloseTo(gocUon(RAU, 0.3), 9);
  });

  it('R-MAT-4 (V-272): lông mày bạc Quy Thừa Tướng — yên khi người chơi xa, nhướn theo độ gần (không lắc qua lại)', () => {
    const may = NPC_UON['quy-thua-tuong'].filter((p) => p.khi === 'gan');
    expect(may).toHaveLength(1); // V-274: hai mày một xương (cùng trục x)
    for (const p of may) {
      expect(Math.abs(gocUon(p, 3.7, 0, 0))).toBe(0);
      const g = [0, 0.5, 1, 1.5, 2].map((t) => gocUon(p, t, 0, 1));
      for (const x of g) {
        expect(Math.sign(x)).toBe(Math.sign(p.bienDo)); // luôn một phía (nhướn lên)
        expect(Math.abs(x)).toBeGreaterThan(Math.abs(p.bienDo) * 0.9);
      }
      expect(Math.abs(gocUon(p, 1, 0, 0.5))).toBeLessThan(Math.abs(gocUon(p, 1, 0, 1)));
    }
  });

  it('R-NPC-12: bảng đủ 4 chủ trò + Long Vương (V-332, Tripo không xương); hai râu tôm lệch nhịp', () => {
    expect(Object.keys(NPC_UON).sort()).toEqual(['cua-tuong', 'long-nu', 'long-vuong', 'quy-thua-tuong', 'tom-binh']);
    const [a, b] = NPC_UON['tom-binh'].filter((p) => !p.ten);
    expect(a.nhip !== b.nhip || (a.pha ?? 0) !== (b.pha ?? 0)).toBe(true);
    expect(NPC_UON['quy-thua-tuong'].find((p) => !p.ten && p.khi === 'noi')).toBeDefined();
  });

  it('R-NPC-12: uonModel — một SkinnedMesh thay một Mesh (không thêm draw call), xương uốn phần, thân đứng yên', () => {
    const model = new THREE.Group();
    const geo = new THREE.BufferGeometry();
    // 2 đỉnh thân (y 0,5) + 1 đỉnh ngọn râu (y 1,6)
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0.5, 0, 0.1, 0.5, 0, 0, 1.6, 0]), 3));
    geo.setIndex([0, 1, 2]);
    model.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial()));
    const u = uonModel(model, [RAU])!;
    const luoi: THREE.Mesh[] = [];
    u.group.traverse((o) => (o as THREE.Mesh).isMesh && luoi.push(o as THREE.Mesh));
    expect(luoi).toHaveLength(1);
    const sk = luoi[0] as THREE.SkinnedMesh;
    expect(sk.isSkinnedMesh).toBe(true);
    u.update(0.25, 0); // sin(π/2) → gần biên độ
    u.group.updateMatrixWorld(true);
    sk.skeleton.update();
    const p = (i: number): THREE.Vector3 => sk.applyBoneTransform(i, new THREE.Vector3().fromBufferAttribute(sk.geometry.getAttribute('position') as THREE.BufferAttribute, i));
    expect(p(0).distanceTo(new THREE.Vector3(0, 0.5, 0))).toBeLessThan(1e-6);
    expect(p(2).distanceTo(new THREE.Vector3(0, 1.6, 0))).toBeGreaterThan(0.05);
    expect(uonModel(model, [])).toBeNull();
  });
});

describe('Khớp lớn cả thân model tĩnh Long Cung (R-NPC-12, V-274)', () => {
  const THAN: PhanUon = { goc: [0, 0, 0], hop: [-9, -9, -9, 9, 9, 9], doc: [0, 1, 0], mem: [0.2, 0.6], truc: [1, 0, 0], bienDo: 0, nhip: 0, ten: 'than' };
  const DAU: PhanUon = { goc: [0, 1, 0], hop: [-1, 0.9, -1, 1, 2, 1], doc: [0, 1, 0], mem: [0, 0.1], truc: [1, 0, 0], bienDo: 0, nhip: 0, ten: 'dau', cha: 0, mat: true };
  const tong = (b: [number, number][]): number => b.reduce((s, [, w]) => s + w, 0);

  it('R-NPC-12: trọng số dọc trục — chân dưới đứng yên, thân trên theo trọn, giữa mềm dần đơn điệu', () => {
    expect(trongSo(THAN, 0.3, 0.1, 0.2)).toBe(0);
    expect(trongSo(THAN, -0.3, 0.8, -0.2)).toBe(1);
    let truoc = 0;
    for (let y = 0; y <= 0.8; y += 0.05) {
      const w = trongSo(THAN, 0, y, 0);
      expect(w).toBeGreaterThanOrEqual(truoc);
      truoc = w;
    }
  });

  it('R-NPC-12: hộp loại trừ (mai rùa sau gáy) → 0; vùng thêm (râu theo đầu) → trọn trên, giảm dần xuống đáy', () => {
    const p: PhanUon = { ...DAU, bo: [[-1, 0.9, -1, 1, 1.5, -0.1]], them: [{ hop: [-0.2, 0.4, 0, 0.2, 1, 1], day: 0.4 }] };
    expect(trongSo(p, 0, 1.4, -0.3)).toBe(0);
    expect(trongSo(p, 0, 1.4, 0.2)).toBe(1);
    expect(trongSo(p, 0, 1, 0.2)).toBeCloseTo(1, 6);
    expect(trongSo(p, 0, 0.4, 0.2)).toBeCloseTo(0.4, 6);
    expect(trongSo(p, 0, 0.7, 0.2)).toBeCloseTo(0.7, 6);
  });

  it('R-NPC-12: phanBo — cây khớp: tổng 1, ≤ 4 xương; đầu chia từ thân (không nhảy về gốc)', () => {
    const phan = [THAN, DAU];
    for (const y of [0, 0.3, 0.5, 0.95, 1.05, 1.5]) {
      const b = phanBo(phan, 0, y, 0);
      expect(tong(b)).toBeCloseTo(1, 9);
      expect(b.length).toBeLessThanOrEqual(4);
    }
    expect(phanBo(phan, 0, 0.1, 0)).toEqual([[0, 1]]); // chân: gốc
    expect(phanBo(phan, 0, 1.5, 0)).toEqual([[2, 1]]); // đầu trọn
    const giua = new Map(phanBo(phan, 0, 1.05, 0)); // cổ: thân + đầu
    expect(giua.get(1)! + giua.get(2)!).toBeCloseTo(1, 9);
    // hai con chồng nhau tổng > 1 → chia tỉ lệ, vẫn tổng 1
    const hai = phanBo([{ ...THAN, ten: 'tayP' }, { ...THAN, ten: 'tayT' }], 0, 1, 0);
    expect(hai.map(([, w]) => w)).toEqual([0.5, 0.5]);
  });

  it('R-NPC-12: bảng 4 chủ trò ≤ 6 xương mỗi con, khớp cha hợp lệ, mỗi con có thân', () => {
    for (const [id, phan] of Object.entries(NPC_UON)) {
      expect(phan.length, id).toBeLessThanOrEqual(6);
      expect(phan.some((p) => p.ten === 'than'), id).toBe(true);
      phan.forEach((p, i) => {
        if (p.cha !== undefined) expect(p.cha, id).toBeLessThan(i);
      });
      expect(phan.filter((p) => p.mat).length, id).toBeLessThanOrEqual(1);
    }
  });

  it('R-NPC-12: uonModel — khớp lớn theo góc `dong`, con theo cha, khung mắt theo khớp đầu; vẫn một lưới', () => {
    const model = new THREE.Group();
    const geo = new THREE.BufferGeometry();
    // chân (y 0), cổ trên (y 1,5), đỉnh đầu (y 1,9)
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0, 1.5, 0.3, 0, 1.9, 0]), 3));
    geo.setIndex([0, 1, 2]);
    model.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial()));
    const u = uonModel(model, [THAN, DAU])!;
    const sk = u.group.children.find((o) => (o as THREE.SkinnedMesh).isSkinnedMesh) as THREE.SkinnedMesh;
    const p = (i: number): THREE.Vector3 => {
      u.group.updateMatrixWorld(true);
      sk.skeleton.update();
      return sk.applyBoneTransform(i, new THREE.Vector3().fromBufferAttribute(sk.geometry.getAttribute('position') as THREE.BufferAttribute, i));
    };
    const mat0 = u.khung.getWorldPosition(new THREE.Vector3());
    u.update(0, 0, 0, { dau: { x: 0.3, y: 0, z: 0 } });
    expect(p(0).length()).toBeLessThan(1e-6); // chân đứng yên
    expect(p(1).z).toBeGreaterThan(0.3 + 0.1); // gật: mặt trước nhô ra trước
    const mat1 = u.khung.getWorldPosition(new THREE.Vector3());
    expect(mat1.distanceTo(mat0)).toBeGreaterThan(0.05); // khung mắt đi cùng đầu
    u.update(0, 0, 0, { than: { x: 0, y: 0, z: 0, ty: -0.05 } });
    expect(p(2).y).toBeCloseTo(1.85, 3); // nhún: đầu theo thân xuống
    expect(p(0).y).toBeCloseTo(0, 6);
    u.update(0, 0, 0, {});
    expect(p(1).distanceTo(new THREE.Vector3(0, 1.5, 0.3))).toBeLessThan(1e-6); // không góc → về nghỉ
  });
});
