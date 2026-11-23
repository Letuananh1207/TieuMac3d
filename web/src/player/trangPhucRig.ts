/**
 * Mặc đồ lên nhân vật xương Mixamo (trang phục R-TP-3 / R-TP-6, kế hoạch `docs/tasks/2026-11-22-trang-phuc.md` mục A cách (c),
 * quyết định 0007). Món do `web/scripts/model-tach.mjs` cắt sẵn (`design/models/do/<mã>.glb`):
 * - **lưới** (`luoi` — Thân, Chân): lưới có xương cắt từ một model Tripo đủ người. Gắn vào **bộ xương nhân vật chính theo tên
 *   xương**, giữ `boneInverses` + `bindMatrix` của món → món theo đúng dáng xương nhân vật chính (tỉ lệ lệch nhẹ tự khớp). Vùng
 *   lưới gốc bị món thay (`che`) ẩn bằng khoảng vẽ của bộ chỉ số đã xếp theo vùng (`vungXuong.ts`) — không thêm draw call.
 * - **vật cứng** (`cung` — Đầu, Mặt, Cổ, Tay, Trang trí): đặt trong khung một xương, chỗ đặt theo khung bao vùng gốc ở tư thế gốc
 *   (`GAN_CUNG`), co theo bề ngang vùng → hợp mọi model nhân vật xương chuẩn. Mọi vật cứng đang mặc (trừ món ẩn tạm) **gộp một
 *   lưới, một draw call** (`gopCung.ts` — xương cứng mỗi đỉnh, chung một tờ ảnh), dựng lại mỗi lần mặc / cởi / ẩn.
 * Dựng **lúc model còn tư thế gốc** (ngay khi nạp — `mixamoCharacter`): đo vùng + xương gốc. Món lưới được sửa trọng số nách /
 * eo như lưới gốc (`suaNach`, L-19 / L-21). Món mới nhận lớp vẽ của lưới gốc (ngôi 1 — `scene/layers.ts`).
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { gopCung, slotOfTri, tachManh, type LuoiGop, type PhanCung } from './gopCung';
import { boneBaseName, suaNach } from './mixamoRig';
import { chiaVung, khoangVe, mucChan, THU_TU_VUNG, xepVung, type Vung } from './vungXuong';

/** Chỗ gắn vật cứng: xương, vùng gốc làm thước, độ cao đáy món (tỉ lệ cao vùng, từ đáy vùng), bề ngang món (× bề ngang vùng),
 *  dời thêm (× cao vùng, khung model: x trái, y lên, z trước), xoay (rad), kéo cao (× riêng trục y sau khi co đều; thiếu = 1). */
export interface GanCung {
  xuong: string;
  vung: Vung;
  cao: number;
  rong: number;
  dai?: number;
  lech?: readonly [number, number, number];
  xoay?: readonly [number, number, number];
}

/** Bảng gắn vật cứng theo mã món (đo trên `nhan-vat.glb`: vùng Đầu từ cổ 0,586 → đỉnh búi 0,98, ngang 0,29). */
export const GAN_CUNG: Readonly<Record<string, GanCung>> = {
  // nón lá: đội sâu, vành sát lông mày (L-40: cao 0,52 → 0,43 → 0,34; người dùng xin nhỏ + thấp nữa), rộng 2 → 1,8 đầu, lùi 0,11 cao
  // đầu về sau gáy. Co đều thì nhỏ + thấp hơn là búi / đỉnh đầu thủng chóp (bản 0,43 / 2 chỉ còn khe 1,7 cm) → kéo cao 1,35 (`dai`,
  // lòng sâu hơn; người dùng chọn bản "bớt nhọn" thay 0,31 / 1,4). Dò tia đứng từng đỉnh lưới người tới vỏ nón, nam + nữ, đứng + đi:
  // khe nhỏ nhất 1,8 / 2,3 cm, không đỉnh xuyên vỏ (vành đội trong lòng nón lẹm vài đỉnh hai bên thái dương — khuất trong đầu)
  'non-la': { xuong: 'Head', vung: 'dau', cao: 0.34, rong: 1.8, dai: 1.35, lech: [0, 0, -0.11] },
  // bộ đầu tiên (V-240 nhiệm vụ 18, soát Canvas 3D `design/screens/TrangPhuc-*.png`): khăn vuông — đáy món là đuôi dải buộc sau gáy,
  // vành ở chân tóc, trùm búi; trâm — cắm xuyên búi nghiêng sang trái nhân vật; khăn lụa — vòng quanh cổ áo, hai vạt trước ngực;
  // quạt — cán trong lòng bàn tay phải, mặt quạt nghiêng ra ngoài; túi sách — hông trái lệch sau (tay vung khi đi không che hết)
  'khan-vuong': { xuong: 'Head', vung: 'dau', cao: 0.17, rong: 1.15, lech: [0, 0, -0.08] },
  'tram-hoa-dao': { xuong: 'Head', vung: 'dau', cao: 0.875, rong: 0.17, lech: [-0.075, 0, -0.1], xoay: [0, 0, -0.9] },
  'khan-lua': { xuong: 'Spine2', vung: 'than', cao: 0.55, rong: 0.72, lech: [0, 0, 0.04] },
  'quat-tron': { xuong: 'RightHand', vung: 'tay', cao: 0, rong: 0.334, lech: [-0.95, 0, 0.07], xoay: [0, 0, 0.5] },
  'tui-sach': { xuong: 'Hips', vung: 'than', cao: 0.24, rong: 0.4, lech: [0.22, 0, -0.2], xoay: [0, Math.PI / 2 + 0.35, 0] },
};

/** Một món để gắn (lớp ghép dựng từ danh mục `zones/trangPhuc.ts` + file `design/models/do/`). */
export interface DoMac {
  id: string;
  kieu: 'luoi' | 'cung';
  url: string;
  /** vùng lưới gốc bị món thay (ẩn khi mặc) — món lưới */
  che?: readonly Vung[];
  /** chỗ gắn vật cứng; thiếu → `GAN_CUNG[id]` */
  gan?: GanCung;
}

/** File món đã nạp (dùng chung mọi nhân vật đội / mặc món đó). */
export interface MonNap {
  scene: THREE.Object3D;
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map<string, Promise<MonNap>>();
/** Nạp file món một lần (bộ đệm theo đường dẫn). */
export function napMon(url: string): Promise<MonNap> {
  let p = cache.get(url);
  if (!p) {
    p = loader.loadAsync(url).then((g) => ({ scene: g.scene }));
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return p;
}

/** Món đang gắn: lưới (`obj` + bộ xương riêng phải giải phóng) hoặc vật cứng (`cung` — vào lưới gộp). */
interface Gan {
  id: string;
  obj?: THREE.SkinnedMesh;
  skeleton?: THREE.Skeleton;
  cung?: PhanCung;
  che: readonly Vung[];
}

/** Lưới món đã sửa trọng số (một lần mỗi file). */
const daSua = new WeakSet<THREE.SkinnedMesh>();

export class TrangPhucRig {
  private skin: THREE.SkinnedMesh | null = null;
  private readonly bones = new Map<string, THREE.Bone>();
  /** xương ở tư thế gốc, khung model */
  private readonly rest = new Map<string, THREE.Matrix4>();
  /** khung bao từng vùng gốc (tư thế gốc, khung model) */
  private readonly hop = new Map<Vung, THREE.Box3>();
  /** số tam giác mỗi vùng theo `THU_TU_VUNG` (bộ chỉ số gốc đã xếp) */
  private readonly dem: number[] = [];
  private material: THREE.Material | null = null;
  private readonly worn = new Map<string, Gan>();
  /** lượt mặc mới nhất mỗi vị trí — món nạp xong muộn hơn lượt sau thì bỏ */
  private readonly luot = new Map<string, number>();
  private readonly anSlot = new Set<string>();
  /** lưới gộp các vật cứng đang hiện */
  private gop: LuoiGop | null = null;
  /**
   * Vật liệu riêng của nhân vật này cho món (L-39): tờ ảnh gộp / file món dùng chung giữa các nhân vật (nhân vật chính + thẻ túi
   * đồ), vật liệu thì không — `apGio` nhân màu đêm vào vật liệu không-sáng cảnh chính; chung thì thẻ (luôn ban ngày) sạm theo.
   * Khoá = vật liệu gốc (tờ ảnh / file món); dựng lại lưới gộp cùng tờ ảnh → dùng lại vật liệu cũ (giữ màu đêm đã áp).
   */
  private readonly vlRieng = new Map<THREE.Material, THREE.Material>();
  /** vật liệu gốc (của tờ ảnh) của lưới gộp gần nhất */
  private gocCung: THREE.Material | null = null;

  constructor(
    model: THREE.Object3D,
    private readonly nap: (url: string) => Promise<MonNap> = napMon,
  ) {
    model.traverse((o) => {
      if ((o as THREE.Bone).isBone && !this.bones.has(boneBaseName(o.name))) this.bones.set(boneBaseName(o.name), o as THREE.Bone);
      if (!this.skin && (o as THREE.SkinnedMesh).isSkinnedMesh) this.skin = o as THREE.SkinnedMesh;
    });
    const s = this.skin;
    if (!s || Array.isArray(s.material) || !s.geometry.index) {
      this.skin = null;
      return;
    }
    this.material = s.material;
    model.updateMatrixWorld(true);
    const toModel = model.matrixWorld.clone().invert();
    for (const [n, b] of this.bones) this.rest.set(n, toModel.clone().multiply(b.matrixWorld));
    // vùng: vị trí tư thế gốc (khung model), xương, trọng số
    const g = s.geometry;
    const n = g.getAttribute('position').count;
    const pos = new Float32Array(n * 3);
    const v = new THREE.Vector3();
    const m = toModel.clone().multiply(s.matrixWorld);
    for (let i = 0; i < n; i++) s.getVertexPosition(i, v).applyMatrix4(m).toArray(pos, i * 3);
    const si = g.getAttribute('skinIndex');
    const sw = g.getAttribute('skinWeight');
    const joints = new Uint16Array(n * 4);
    const weights = new Float32Array(n * 4);
    for (let i = 0; i < n * 4; i++) {
      joints[i] = si.getComponent(i >> 2, i & 3);
      weights[i] = sw.getComponent(i >> 2, i & 3);
    }
    const names = s.skeleton.bones.map((b) => boneBaseName(b.name));
    const y = (re: RegExp): number => {
      const ys = [...this.rest].filter(([k]) => re.test(k)).map(([, mm]) => mm.elements[13]);
      return ys.reduce((a, b) => a + b, 0) / (ys.length || 1);
    };
    const luoi = { pos, joints, weights, index: g.index!.array };
    const vung = chiaVung(luoi, names, mucChan(luoi, names, y(/^(Left|Right)Foot$/), y(/^(Left|Right)Leg$/)));
    const xep = xepVung(g.index!.array, vung);
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? xep.index : Uint16Array.from(xep.index), 1));
    this.dem.push(...xep.dem);
    for (const [k, id] of xep.index.entries()) {
      const r = THU_TU_VUNG[regionAt(xep.dem, Math.floor(k / 3))];
      let box = this.hop.get(r);
      if (!box) this.hop.set(r, (box = new THREE.Box3()));
      box.expandByPoint(v.fromArray(pos, id * 3));
    }
  }

  /** Có lưới gốc xương chuẩn để mặc đồ. */
  get ready(): boolean {
    return this.skin !== null;
  }

  /** Mã món đang mặc mỗi vị trí. */
  get mac(): ReadonlyMap<string, string> {
    return new Map([...this.worn].map(([slot, g]) => [slot, g.id]));
  }

  /** Số draw call của nhân vật (lưới gốc theo khoảng vẽ + mỗi món) — để đo / test. */
  get drawCalls(): number {
    const g = this.skin?.geometry;
    return (g ? Math.max(1, g.groups.length) : 0) + [...this.worn.values()].filter((w) => w.obj?.visible).length + (this.gop ? 1 : 0);
  }

  /** Lưới gộp vật cứng (`do-cung`) — `null` khi không mặc vật cứng nào đang hiện. */
  get luoiCung(): THREE.SkinnedMesh | null {
    return this.gop?.mesh ?? null;
  }

  /**
   * Mặc [item] vào [slot] (thay món cũ cùng vị trí); `null` = cởi (lưới gốc hiện lại). Nạp file lần đầu (bất đồng bộ); lượt sau
   * đè lượt trước còn đang nạp. `false` = không mặc được (không có lưới gốc, file lỗi, thiếu xương).
   */
  async wear(slot: string, item: DoMac | null): Promise<boolean> {
    const luot = (this.luot.get(slot) ?? 0) + 1;
    this.luot.set(slot, luot);
    if (!item) {
      this.go(slot);
      return true;
    }
    if (!this.skin || this.worn.get(slot)?.id === item.id) return !!this.skin;
    let mon: MonNap;
    try {
      mon = await this.nap(item.url);
    } catch (e) {
      console.warn(`Trang phục: không nạp được ${item.url}`, e);
      return false;
    }
    if (this.luot.get(slot) !== luot) return false;
    const gan = item.kieu === 'luoi' ? this.ganLuoi(item, mon) : this.ganCung(item, mon);
    if (!gan) return false;
    this.go(slot, false);
    if (gan.cung) gan.cung.slot = slot;
    this.worn.set(slot, gan);
    if (gan.obj) {
      gan.obj.visible = !this.anSlot.has(slot);
      gan.obj.layers.mask = this.skin.layers.mask;
    }
    this.apVung();
    this.gopLai();
    return true;
  }

  /**
   * Vị trí của món ở chỗ tia trúng [hit] (chạm món trên người ở thẻ nhân vật — R-TP-3 / R-TUI-1, V-254): trúng món lưới
   * (`do-<mã>`) → vị trí món đó; trúng lưới gộp vật cứng (`do-cung`) → vị trí theo khoảng tam giác của từng món; trúng lưới gốc → theo vùng tam giác (Thân / Tay → `than`, Chân → `chan` — đồ nhập
   * môn), Đầu → `null`. Không trúng nhân vật này → `null`.
   */
  slotAt(hit: THREE.Intersection): string | null {
    if (this.gop && hit.object === this.gop.mesh) return hit.faceIndex == null ? null : slotOfTri(this.gop.khoang, hit.faceIndex);
    for (const [slot, g] of this.worn) if (g.obj && g.obj === hit.object) return slot;
    if (!this.skin || hit.object !== this.skin || hit.faceIndex == null) return null;
    const r = THU_TU_VUNG[regionAt(this.dem, hit.faceIndex)];
    return r === 'than' || r === 'tay' ? 'than' : r === 'chan' ? 'chan' : null;
  }

  /** Ẩn / hiện tạm món ở [slot] (vật cứng Tay khi cầm nông cụ — R-TP-6). */
  an(slot: string, hidden: boolean): void {
    if (hidden === this.anSlot.has(slot)) return;
    if (hidden) this.anSlot.add(slot);
    else this.anSlot.delete(slot);
    const g = this.worn.get(slot);
    if (g?.obj) g.obj.visible = !hidden;
    if (g?.cung) this.gopLai();
  }

  /** Tháo hết món (giải phóng bộ xương riêng; file món giữ trong bộ đệm dùng chung). */
  dispose(): void {
    for (const slot of [...this.worn.keys()]) this.go(slot, false);
    this.gop?.tra();
    this.gop = null;
    for (const m of this.vlRieng.values()) m.dispose();
    this.vlRieng.clear();
    this.gocCung = null;
  }

  /** Vật liệu riêng nhân vật này thay cho [goc] (chép một lần — L-39). */
  private rieng(goc: THREE.Material): THREE.Material {
    let m = this.vlRieng.get(goc);
    if (!m) this.vlRieng.set(goc, (m = goc.clone()));
    return m;
  }

  /** Tháo món ở [slot]; [gop] = dựng lại lưới gộp ngay (lượt mặc thay món tự dựng sau khi gắn món mới). */
  private go(slot: string, gop = true): void {
    const g = this.worn.get(slot);
    if (!g) return;
    g.obj?.removeFromParent();
    g.skeleton?.dispose();
    this.worn.delete(slot);
    this.apVung();
    if (g.cung && gop) this.gopLai();
  }

  /** Dựng lại lưới gộp từ các vật cứng đang mặc + đang hiện (thứ tự vị trí cố định → tờ ảnh dùng chung giữa các nhân vật). */
  private gopLai(): void {
    this.gop?.tra();
    this.gop = null;
    const skin = this.skin;
    if (!skin) return;
    const phan = [...this.worn]
      .filter(([slot, g]) => g.cung && !this.anSlot.has(slot))
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([, g]) => g.cung!);
    const gop = gopCung(phan);
    if (!gop) return;
    const m = gop.mesh;
    const goc = m.material as THREE.Material;
    if (this.gocCung && this.gocCung !== goc) {
      // tờ ảnh khác (đổi tổ hợp món) → bỏ vật liệu riêng của tờ cũ
      this.vlRieng.get(this.gocCung)?.dispose();
      this.vlRieng.delete(this.gocCung);
    }
    this.gocCung = goc;
    m.material = this.rieng(goc);
    m.position.copy(skin.position);
    m.quaternion.copy(skin.quaternion);
    m.scale.copy(skin.scale);
    m.layers.mask = skin.layers.mask;
    m.frustumCulled = skin.frustumCulled;
    skin.parent?.add(m);
    // khung cầu (cắt khung nhìn, tia dò): khung lưới gốc (đã nới — mixamoRig) gộp với khung món ở dáng hiện tại
    m.updateMatrixWorld(true);
    m.computeBoundingSphere();
    if (skin.boundingSphere) m.boundingSphere!.union(skin.boundingSphere);
    this.gop = gop;
  }

  /** Khoảng vẽ lưới gốc theo vùng bị che: một khoảng liền → `drawRange`; rời → nhóm (mỗi nhóm một draw call). */
  private apVung(): void {
    const s = this.skin;
    if (!s) return;
    const an = new Set<Vung>([...this.worn.values()].flatMap((g) => g.che));
    const ranges = khoangVe(this.dem, an);
    const g = s.geometry;
    g.clearGroups();
    if (ranges.length <= 1) {
      const [start, count] = ranges[0] ?? [0, 0];
      g.setDrawRange(start, count);
      s.material = this.material!;
    } else {
      g.setDrawRange(0, Infinity);
      for (const [start, count] of ranges) g.addGroup(start, count, 0);
      s.material = [this.material!];
    }
  }

  private ganLuoi(item: DoMac, mon: MonNap): Gan | null {
    let src: THREE.SkinnedMesh | null = null;
    mon.scene.traverse((o) => {
      if (!src && (o as THREE.SkinnedMesh).isSkinnedMesh) src = o as THREE.SkinnedMesh;
    });
    const m = src as THREE.SkinnedMesh | null;
    if (!m) {
      console.warn(`Trang phục: ${item.id} không có lưới xương`);
      return null;
    }
    const bones = m.skeleton.bones.map((b) => this.bones.get(boneBaseName(b.name)));
    const thieu = m.skeleton.bones.filter((_b, i) => !bones[i]).map((b) => boneBaseName(b.name));
    if (thieu.length) {
      console.warn(`Trang phục: ${item.id} có xương nhân vật không có (${thieu.join(', ')})`);
      return null;
    }
    if (!daSua.has(m)) {
      mon.scene.updateMatrixWorld(true);
      suaNach(m, mon.scene); // L-19 / L-21 như lưới gốc — một lần mỗi file, tư thế gốc của chính món
      daSua.add(m);
    }
    const skin = this.skin!;
    const mesh = new THREE.SkinnedMesh(m.geometry, Array.isArray(m.material) ? m.material.map((x) => this.rieng(x)) : this.rieng(m.material));
    mesh.name = `do-${item.id}`;
    mesh.position.copy(skin.position);
    mesh.quaternion.copy(skin.quaternion);
    mesh.scale.copy(skin.scale);
    const skeleton = new THREE.Skeleton(bones as THREE.Bone[], m.skeleton.boneInverses.map((b) => b.clone()));
    mesh.bind(skeleton, m.bindMatrix.clone());
    if (skin.boundingSphere) mesh.boundingSphere = skin.boundingSphere.clone(); // cùng khung với lưới gốc (đã nới — mixamoRig)
    skin.parent?.add(mesh);
    return { id: item.id, obj: mesh, skeleton, che: item.che ?? [] };
  }

  private ganCung(item: DoMac, mon: MonNap): Gan | null {
    const cfg = item.gan ?? GAN_CUNG[item.id];
    const bone = cfg && this.bones.get(cfg.xuong);
    const rest = cfg && this.rest.get(cfg.xuong);
    const box = cfg && this.hop.get(cfg.vung);
    if (!cfg || !bone || !rest || !box) {
      console.warn(`Trang phục: ${item.id} chưa có chỗ gắn (GAN_CUNG) hoặc thiếu xương ${cfg?.xuong}`);
      return null;
    }
    // món: đáy giữa về gốc, co theo bề ngang → chỗ đặt trong khung model (tư thế gốc) → khung xương; đỉnh tính sẵn vào khung xương
    mon.scene.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(mon.scene);
    const size = b.getSize(new THREE.Vector3());
    const vs = box.getSize(new THREE.Vector3());
    const k = (cfg.rong * vs.x) / Math.max(size.x, size.z, 1e-6);
    const c = box.getCenter(new THREE.Vector3());
    const [dx, dy, dz] = cfg.lech ?? [0, 0, 0];
    const place = new THREE.Matrix4().compose(
      new THREE.Vector3(c.x + dx * vs.y, box.min.y + cfg.cao * vs.y + dy * vs.y, c.z + dz * vs.y),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...(cfg.xoay ?? [0, 0, 0]))),
      new THREE.Vector3(1, 1, 1),
    );
    const base = rest
      .clone()
      .invert()
      .multiply(place)
      .multiply(new THREE.Matrix4().makeScale(k, k * (cfg.dai ?? 1), k))
      .multiply(new THREE.Matrix4().makeTranslation(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2));
    const manh = tachManh(mon.scene, base);
    if (manh.length === 0) {
      console.warn(`Trang phục: ${item.id} không có lưới`);
      return null;
    }
    return { id: item.id, cung: { slot: '', xuong: bone, manh }, che: [] };
  }
}

/** Vùng (chỉ số `THU_TU_VUNG`) của tam giác thứ [t] trong bộ chỉ số đã xếp theo [dem]. */
function regionAt(dem: readonly number[], t: number): number {
  let at = 0;
  for (let i = 0; i < dem.length; i++) {
    at += dem[i];
    if (t < at) return i;
  }
  return dem.length - 1;
}
