import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GAME_NPC_IDS, NPC_IDS } from '../scene/spec';
import { GLB_HEIGHT } from './glbCharacter';
import { BLOCK_NPC_COLORS, createBlockNpc, isMovingSpec, NPC_MODEL_TINH, npcInTalkRange, npcModelScale } from './npc';
import { hasLongCungBlock } from './npcLongCung';
import { NHIN_VAO } from './npcSong';

describe('Tiểu nhị đi mang trà (R-TRA-1)', () => {
  it('R-TRA-1: tiểu nhị dựng như NPC biết đi (không cần `route`); NPC đứng khác vẫn đứng', () => {
    expect(isMovingSpec({ id: 'tieu-nhi', x: 42.1, z: -36, rotY: 270 })).toBe(true);
    expect(isMovingSpec({ id: 'thu-thu', x: 0, z: 0 })).toBe(false);
  });
});

describe('NPC trò chơi thế bằng khối', () => {
  it('R-NPC-1: NPC thế khối (Măng bà bà bỏ cùng Thung Trúc — V-360; Tô đại nương Tiệm may — V-240, Phúc đại thúc Tạp hoá — V-253; người Thôn Hạnh Hoa — V-335 chờ model; văn nhân Lưu Thương + Trúc Lão đã bỏ — V-206) có trong NPC_IDS và có bảng màu áo riêng', () => {
    const nguoi = GAME_NPC_IDS.filter((id) => !hasLongCungBlock(id));
    expect(nguoi).toEqual(['tho-may', 'chuong-quy', 'truong-lang', 'ba-ban-hang', 'bac-nong-dan', 'nguoi-thu-mua', 'muc-dong', 'thanh-truc', 'me', 'nguoi-buon', 'to-hu', 'lang-ba', 'lam-yen', 'cang', 'ninh', 'hoc-sinh-1', 'hoc-sinh-2', 'hoc-sinh-3']); // + 10 NPC Hồi 1 (V-363)
    for (const id of GAME_NPC_IDS) expect((NPC_IDS as readonly string[]).includes(id)).toBe(true);
    for (const id of nguoi) expect(BLOCK_NPC_COLORS[id]?.robe).toMatch(/^#/);
    expect(new Set(nguoi.map((id) => BLOCK_NPC_COLORS[id].robe)).size).toBe(nguoi.length); // mỗi người một màu áo
  });

  it('R-NPC-1: thiếu model → dựng khối (không bỏ), gộp còn ≤ 2 khối vẽ; ngồi thì thân hạ xuống', () => {
    const stand = createBlockNpc({ id: 'tho-may', x: 0, z: 0 });
    const sit = createBlockNpc({ id: 'tho-may', x: 1, z: 1, pose: 'ngoi', rotY: 90 });
    for (const n of [stand, sit]) {
      let meshes = 0;
      n.root.traverse((o) => {
        if (o instanceof THREE.Mesh) meshes++;
      });
      expect(meshes).toBeLessThanOrEqual(2);
      n.update(0.1);
    }
    const yOf = (n: typeof stand): number => {
      const b = new THREE.Box3().setFromObject(n.root);
      return b.max.y;
    };
    expect(yOf(sit)).toBeLessThan(yOf(stand) - 0.3);
  });
});

describe('Chủ trò Long Cung thế khối hình con vật (V-264)', () => {
  const meshesOf = (o: THREE.Object3D): number => {
    let n = 0;
    o.traverse((x) => {
      if (x instanceof THREE.Mesh) n++;
    });
    return n;
  };
  const height = (o: THREE.Object3D): number => new THREE.Box3().setFromObject(o).max.y;

  it('R-NPC-12: rùa, cua, tôm, Long Nữ là NPC trò chơi (thiếu model → khối con vật), gộp còn ≤ 2 khối vẽ; cao ≈ 1,1 đệ tử, tôm nhỏ hơn', () => {
    for (const id of ['quy-thua-tuong', 'cua-tuong', 'tom-binh', 'long-nu']) {
      expect(GAME_NPC_IDS).toContain(id);
      expect(hasLongCungBlock(id)).toBe(true);
    }
    const cua = createBlockNpc({ id: 'cua-tuong', x: 0, z: 0 });
    const ln = createBlockNpc({ id: 'long-nu', x: 0, z: 0 });
    const rua = createBlockNpc({ id: 'quy-thua-tuong', x: 0, z: 0, pose: 'ngoi' });
    const tom = createBlockNpc({ id: 'tom-binh', x: 0, z: 0, scale: 0.6, the: 'vot' });
    for (const n of [cua, ln, rua, tom]) {
      expect(meshesOf(n.root)).toBeLessThanOrEqual(2);
      n.update(0.1);
    }
    for (const n of [ln, rua]) expect(height(n.root)).toBeGreaterThan(1.9);
    expect(height(ln.root)).toBeLessThan(2.6);
    expect(height(tom.root)).toBeLessThan(height(ln.root) * 0.75);
  });

  it('R-NPC-12: model Tripo (V-264b) đứng tĩnh, cao theo ảnh so cỡ — cua, tôm, rùa không thấp hơn nhân vật chính; `scale` đặc tả nhân thêm; rùa đứng thẳng trên sàn Thuỷ Tạ, không đệm (V-275)', () => {
    for (const id of ['quy-thua-tuong', 'cua-tuong', 'tom-binh', 'long-nu'] as const) {
      const cao = npcModelScale({ id, x: 0, z: 0 }) * GLB_HEIGHT;
      expect(cao).toBeGreaterThanOrEqual(GLB_HEIGHT);
      expect(cao).toBeLessThan(2.8); // dưới bong bóng biểu tượng (tâm 3,1, đường kính 1,1)
    }
    expect(npcModelScale({ id: 'tom-binh', x: 0, z: 0, scale: 0.6 })).toBeCloseTo((0.6 * NPC_MODEL_TINH['tom-binh'].cao) / GLB_HEIGHT);
    expect(npcModelScale({ id: 'thu-thu', x: 0, z: 0 })).toBe(1); // NPC khác giữ cỡ cũ
    expect(NPC_MODEL_TINH['quy-thua-tuong'].nang ?? 0).toBe(0);
  });

  it('R-NPC-12: Tôm Binh trang trí không có nút "Nói chuyện"; Tôm Binh Tuần Biển thì có (R-NPC-2)', () => {
    const linh = createBlockNpc({ id: 'tom-binh', x: 0, z: 0 });
    linh.im = true;
    const tuan = createBlockNpc({ id: 'tom-binh', x: 3, z: 0 });
    tuan.root.position.set(3, 0, 0);
    expect(npcInTalkRange([linh], new THREE.Vector3(0.5, 0, 0))).toBeNull();
    expect(npcInTalkRange([linh, tuan], new THREE.Vector3(1.5, 0, 0))?.id).toBe('tom-binh');
    expect(npcInTalkRange([linh, tuan], new THREE.Vector3(1.5, 0, 0))).toBe(tuan);
  });
});

describe('R-NPC-15: NPC thế khối theo chuẩn cử chỉ (V-276 đợt 3)', () => {
  /** Chạy [s] giây với người chơi ở (px, pz), đang thoại câu [line] hay không. */
  const chay = (n: ReturnType<typeof createBlockNpc>, px: number, pz: number, s: number, line: string | null = null): void => {
    for (let i = 0; i < s * 30; i++) {
      n.watch?.(px, pz, line);
      n.update(1 / 30);
    }
  };
  const yaw = (n: ReturnType<typeof createBlockNpc>): number => {
    let y = 0;
    n.root.traverse((o) => {
      if (o.rotation.order === 'YXZ') y = o.rotation.y;
    });
    return y;
  };

  it('R-NPC-15: Tô đại nương (khối) quay cả khối nhìn người chơi trong tầm nói, đi xa quay về hướng đặc tả', () => {
    const n = createBlockNpc({ id: 'tho-may', x: 0, z: 0, rotY: 90 });
    expect(yaw(n)).toBeCloseTo(Math.PI / 2);
    chay(n, 0, NHIN_VAO - 0.5, 3); // người chơi ở +z (hướng 0)
    expect(Math.abs(yaw(n))).toBeLessThan(0.05);
    chay(n, 0, 30, 4);
    expect(yaw(n)).toBeCloseTo(Math.PI / 2, 1);
  });

  it('R-NPC-15: mở thoại → nhún một nhịp (co dãn), lắc lư nhẹ luôn chạy', () => {
    const n = createBlockNpc({ id: 'tho-may', x: 0, z: 0 });
    let body: THREE.Object3D | null = null;
    n.root.traverse((o) => {
      if (o.rotation.order === 'YXZ') body = o;
    });
    const b = body as unknown as THREE.Object3D;
    const sy: number[] = [];
    const tilt: number[] = [];
    for (let i = 0; i < 12; i++) {
      n.watch?.(0, 1, 'chao');
      n.update(1 / 30);
      sy.push(b.scale.y);
      tilt.push(b.rotation.z);
    }
    expect(Math.min(...sy)).toBeLessThan(0.97);
    chay(n, 0, 1, 2, null);
    expect(Math.max(...tilt.map(Math.abs))).toBeGreaterThan(0);
  });

  it('R-NPC-15: khối dự phòng Long Cung cũng quay nhìn; lính Tôm Binh trang trí đứng yên hướng', () => {
    const cua = createBlockNpc({ id: 'cua-tuong', x: 0, z: 0, rotY: 180 });
    chay(cua, 1.5, 0, 3); // người chơi ở +x (hướng π/2)
    expect(yaw(cua)).toBeCloseTo(Math.PI / 2, 1);
    const linh = createBlockNpc({ id: 'tom-binh', x: 0, z: 0, rotY: 180, trangTri: true });
    chay(linh, 1.5, 0, 3);
    expect(yaw(linh)).toBeCloseTo(Math.PI);
  });
});
