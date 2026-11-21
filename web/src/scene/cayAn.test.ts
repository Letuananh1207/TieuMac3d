import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { CayAn, nearBox } from './cayAn';

/** Một cụm cây (InstancedMesh) đặt quanh (x, z). */
function grove(x: number, z: number, tag: 'chum' | 'cay' | null): THREE.InstancedMesh {
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 4, 1), new THREE.MeshLambertMaterial(), 2);
  m.setMatrixAt(0, new THREE.Matrix4().makeTranslation(x - 1, 2, z));
  m.setMatrixAt(1, new THREE.Matrix4().makeTranslation(x + 1, 2, z));
  m.computeBoundingSphere();
  if (tag) m.userData[tag] = true;
  return m;
}

describe('Ẩn cây che tầm nhìn khi bao quát (V-191 — R-NHA-6, R-NONG-12)', () => {
  const box = { center: [0, 0] as const, half: [11, 14] as const };

  it('khung cầu chạm hộp nới thêm khoảng → gần', () => {
    expect(nearBox(13.4, 0, 1, box, 8)).toBe(true); // tre sát tường ngoài
    expect(nearBox(40, 0, 2, box, 8)).toBe(false); // rừng xa
  });

  it('tre ngoài tường + tán đào trong sân ẩn, vật không phải cây / cây xa giữ; thoát → trả như cũ', () => {
    const scene = new THREE.Scene();
    const tre = grove(13.4, -6, 'cay');
    const dao = grove(-9.4, -9.2, 'chum');
    const xa = grove(60, 0, 'chum');
    const mai = grove(0, -11, null); // mái nhà / tường: không đụng
    scene.add(tre, dao, xa, mai);
    const an = new CayAn(scene);
    an.set(box, 8);
    expect([tre.visible, dao.visible, xa.visible, mai.visible]).toEqual([false, false, true, true]);
    tre.visible = true; // mã khác bật lại (cánh hoa theo giờ) → khung sau vẫn ẩn
    an.keep();
    expect(tre.visible).toBe(false);
    an.set(null);
    expect([tre.visible, dao.visible, xa.visible, mai.visible]).toEqual([true, true, true, true]);
    expect(an.count).toBe(0);
  });
});
