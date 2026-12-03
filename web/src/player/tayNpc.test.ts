/**
 * L-42: tay NPC có xương chuẩn không ép / xuyên thân — đo trên model thật `design/models/<mã>.glb` (góc chữ A mỗi model khác
 * nhau: La đại thúc 19,7°, thủ thư 32°, Lão Canh 43°), dáng đứng + động tác rảnh áp qua xương như trong cảnh.
 */
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { describe, expect, it } from 'vitest';
import { CU_CHI } from './cuChi';
import { DongTac, NPC_TAY_DANG, TINH, tinhTheoModel, type Joint } from './dongTac';
import { mixamoRig, type MixamoRig } from './mixamoRig';
import { themRanh } from './ranhXuong';

/** Đọc model NPC trên Node: bỏ vật liệu / ảnh (Node không giải mã ảnh) — chỉ cần lưới + xương. Thiếu file → `null`. */
async function napModel(id: string): Promise<THREE.Object3D | null> {
  let buf: Uint8Array;
  try {
    buf = readFileSync(new URL(`../../../design/models/${id}.glb`, import.meta.url));
  } catch {
    return null;
  }
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const jsonLen = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(buf.subarray(20, 20 + jsonLen))) as {
    meshes: { primitives: { material?: number }[] }[];
    [k: string]: unknown;
  };
  for (const m of json.meshes) for (const p of m.primitives) delete p.material;
  for (const k of ['materials', 'textures', 'images', 'samplers']) delete json[k];
  const raw = new TextEncoder().encode(JSON.stringify(json));
  const js = new Uint8Array(Math.ceil(raw.length / 4) * 4).fill(0x20);
  js.set(raw);
  const rest = buf.subarray(20 + jsonLen);
  const out = new Uint8Array(20 + js.length + rest.length);
  const ov = new DataView(out.buffer);
  ov.setUint32(0, 0x46546c67, true);
  ov.setUint32(4, 2, true);
  ov.setUint32(8, out.length, true);
  ov.setUint32(12, js.length, true);
  ov.setUint32(16, 0x4e4f534a, true);
  out.set(js, 20);
  out.set(rest, 20 + js.length);
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  return (await loader.parseAsync(out.buffer, '')).scene;
}

interface Mau {
  id: string;
  model: THREE.Object3D;
  mx: MixamoRig;
}

/** NPC người có xương chuẩn, dùng tay (không `giuTay` — tay cầm đồ giữ như model), không làm việc suốt (ngồi / gảy). */
async function mauNpc(): Promise<Mau[]> {
  const out: Mau[] = [];
  for (const [id, m] of Object.entries(CU_CHI)) {
    if (id.includes('@') || m.giuTay || m.lamViec === 'ngoi-xin') continue;
    const model = await napModel(id);
    const mx = model && mixamoRig(model);
    if (model && mx) out.push({ id, model, mx });
  }
  return out;
}

/** Góc dạng tối thiểu đo ở cổ tay (rad) — khuỷu cong sẵn kéo cổ tay vào trong vài độ so với `NPC_TAY_DANG` ở vai. */
const DANG_MIN = (8 * Math.PI) / 180;
/** Động tác cố ý giơ tay cao đã duyệt (Tiểu Mặc áo ngắn tay — V-276): vươn vai, vẫy chào. */
const GIO_TAY: readonly string[] = ['vuon-vai', 'vay-chao'];

const v = (mx: MixamoRig, j: Joint): THREE.Vector3 => mx.bone(j)!.getWorldPosition(new THREE.Vector3());

/** Góc cánh tay (vai → cổ tay) với phương thẳng đứng, nhìn từ trước (rad; dương = dạng ra ngoài thân). */
function gocDang(mx: MixamoRig, ben: 'L' | 'R'): number {
  const a = v(mx, `arm${ben}`);
  const b = v(mx, `hand${ben}`).sub(a);
  const ngoai = Math.sign(a.x - (v(mx, 'armL').x + v(mx, 'armR').x) / 2); // phía ngoài của tay này
  return Math.atan2(b.x * ngoai, -b.y);
}

describe('R-NPC-15 (L-42): tay NPC tách khỏi thân', () => {
  it('R-NPC-15 (L-42): đứng / thở — hai cánh tay mọi NPC dạng khỏi phương thẳng đứng ít nhất 8° (La đại thúc trước sửa: âm — tay qua phương thẳng đứng vào thân)', async () => {
    const mau = await mauNpc();
    expect(mau.map((m) => m.id)).toContain('tran-su');
    for (const { id, model, mx } of mau) {
      const dong = new DongTac(tinhTheoModel(TINH[CU_CHI[id].tinh ?? 'diem-tinh'], mx.aPose), 1);
      for (let i = 0; i < 40; i++) {
        mx.apply(dong.update(0.1, { mps: 0 }));
        model.updateMatrixWorld(true);
        if (i % 8) continue;
        for (const ben of ['L', 'R'] as const) expect(gocDang(mx, ben), `${id} tay ${ben} khung ${i}`).toBeGreaterThan(DANG_MIN);
      }
    }
  }, 60000);

  it('R-NPC-15 (L-42): model tay xoè rộng giữ bộ số chung (không đổi dáng đã duyệt); dáng riêng (haTay) không đổi', () => {
    expect(tinhTheoModel(TINH.gia, 0.75)).toBe(TINH.gia);
    const hep = tinhTheoModel(TINH.nghiem, 0.344);
    expect(hep.haTay).toBe(TINH.nghiem.haTay);
    expect(hep.haTay - hep.dangTay!).toBeCloseTo(0.344 - NPC_TAY_DANG, 9);
  });

  it('R-NPC-15 (L-42): động tác rảnh dùng tay — bàn tay không lên quá cổ (không chạm cằm / đầu, tay áo không giơ cao)', async () => {
    for (const { id, model, mx } of await mauNpc()) {
      const muc = CU_CHI[id];
      for (const r of muc.ranh.filter((x) => !GIO_TAY.includes(x.ten))) {
        for (const ben of [1, -1]) {
          const dong = new DongTac(tinhTheoModel(TINH[muc.tinh ?? 'diem-tinh'], mx.aPose), 1);
          const pose = dong.update(0.1, { mps: 0 });
          if (!themRanh(pose, r.ten, 1, ben, 0.4)) continue;
          mx.apply(pose);
          model.updateMatrixWorld(true);
          const co = v(mx, 'neck').y;
          for (const b of ['L', 'R'] as const) expect(v(mx, `hand${b}`).y, `${id} ${r.ten} tay ${b}`).toBeLessThan(co);
        }
      }
    }
  }, 60000);
});
