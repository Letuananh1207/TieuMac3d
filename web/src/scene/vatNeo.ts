/**
 * Neo bong bóng từ vào **hình thật** của vật mang nghĩa (R-VAT-2, L-?1): lúc dựng cảnh, vật có từ được đánh dấu theo khoá của
 * chỗ gắn (`vatKey` ở `vatTu.ts`); neo = tâm hộp bao thế giới của đúng vật đó (đã tính xoay / dời / co của model và của nhóm
 * cha), bong bóng trên đỉnh hộp + `NEO_GAP`. Vật đứng yên bị `mergeStatic` gộp → hộp chụp lại trước khi gộp (`freeze`); vật
 * đánh dấu sau đó (model nạp xong) hoặc vật động (`live`) tính lại mỗi lần hỏi. Không có dấu → chỗ gắn theo đặc tả như cũ.
 */
import * as THREE from 'three';
import { nuocGan, type VatTuSpot } from './vatTu';

/** Khoảng từ đỉnh vật tới mũi bong bóng (m). */
export const NEO_GAP = 0.3;

/** Hộp bao thế giới rút gọn: tâm (x, z), đỉnh `top`, nửa cạnh lớn `r` (m). */
export interface NeoBox {
  x: number;
  z: number;
  top: number;
  r: number;
}

export const boxNeo = (b: THREE.Box3): NeoBox | null =>
  b.isEmpty() ? null : { x: (b.min.x + b.max.x) / 2, z: (b.min.z + b.max.z) / 2, top: b.max.y, r: Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2 };

interface Mark {
  objs: THREE.Object3D[];
  box: THREE.Box3 | null;
  live: boolean;
}

/** Sổ dấu vật có từ của một cảnh (một bản dùng chung `vatNeo`, `reset` mỗi lần dựng cảnh — `world.ts`). */
export class VatNeoSet {
  private readonly marks = new Map<string, Mark>();
  /** khu có phần lúc chạy (luống đang có rau): khoá → danh sách phần thấy được ngay lúc hỏi */
  private readonly live = new Map<string, () => NeoBox[]>();
  private frozen = false;
  /** tăng mỗi lần thêm dấu (model nạp xong) → bên dùng tính lại chỗ gắn */
  version = 0;

  reset(): void {
    this.marks.clear();
    this.live.clear();
    this.frozen = false;
    this.version++;
  }

  /** Vật [objs] (cùng khoá thì gộp hộp) mang từ của chỗ gắn [key]; [live] = vật động, hộp tính lại mỗi lần hỏi. */
  mark(key: string, objs: THREE.Object3D | readonly THREE.Object3D[], live = false): void {
    const list = Array.isArray(objs) ? [...objs] : [objs as THREE.Object3D];
    const had = this.marks.get(key);
    if (had && !had.box) had.objs.push(...list);
    else this.marks.set(key, { objs: list, box: null, live: live || this.frozen });
    this.version++;
  }

  /** Hộp cho sẵn (toạ độ cảnh) — vật nằm trong một model liền khối (ổ trứng, bình sữa của chuồng model). */
  markBox(key: string, box: THREE.Box3): void {
    this.marks.set(key, { objs: [], box: box.clone(), live: false });
    this.version++;
  }

  /** Chụp hộp vật đứng yên trước khi gộp khối (`mergeSoft` / `mergeStatic` xoá lưới gốc). */
  freeze(root: THREE.Object3D): void {
    root.updateMatrixWorld(true);
    for (const m of this.marks.values()) if (!m.live && !m.box) m.box = unionBox(m.objs);
    this.frozen = true;
  }

  /** Khu [key] có phần thay đổi lúc chạy: [fn] trả các phần đang thấy được (hộp thế giới rút gọn). */
  setParts(key: string, fn: () => NeoBox[]): void {
    this.live.set(key, fn);
    this.version++;
  }

  /** Phần đang thấy được của khu [key]; khu không đăng ký → `null`. */
  parts(key: string): NeoBox[] | null {
    return this.live.get(key)?.() ?? null;
  }

  /** Neo của chỗ gắn [key]; không có dấu / hộp rỗng → `null`. */
  get(key: string): NeoBox | null {
    const m = this.marks.get(key);
    if (!m) return null;
    if (m.box && !m.live) return boxNeo(m.box);
    for (const o of m.objs) o.updateWorldMatrix(true, true);
    return boxNeo(unionBox(m.objs));
  }
}

function unionBox(objs: readonly THREE.Object3D[]): THREE.Box3 {
  const b = new THREE.Box3();
  for (const o of objs) b.expandByObject(o);
  return b;
}

/** Sổ dấu của cảnh đang dựng. */
export const vatNeo = new VatNeoSet();

/** Chỗ gắn đã có độ cao tuyệt đối (dạng `VatSpot` của `zones/tuVatView.ts`). */
export interface NeoSpot {
  kind: string;
  x: number;
  z: number;
  y: number;
  r: number;
}

/** Chỗ gắn [s]: có neo [n] → tâm hộp, đỉnh + `NEO_GAP`, bán kính hộp; không → theo đặc tả (đất + `h`). */
export function spotNeo(s: VatTuSpot, n: NeoBox | null, groundAt: (x: number, z: number) => number): NeoSpot {
  if (n) return { kind: s.kind, x: n.x, z: n.z, y: n.top + NEO_GAP, r: n.r };
  return { kind: s.kind, x: s.x, z: s.z, y: groundAt(s.x, s.z) + s.h, r: s.r };
}

/** Nguồn neo: hộp vật theo khoá + phần lúc chạy của khu (`VatNeoSet`). */
export interface NeoSource {
  get(key: string): NeoBox | null;
  parts?(key: string): NeoBox[] | null;
}

/** Phần gần (x, z) nhất theo khoảng tới mép (tâm − bán kính); rỗng → `null`. */
export function ganNhat<T extends { x: number; z: number; r: number }>(list: readonly T[], x: number, z: number): T | null {
  let best: T | null = null;
  let bd = Infinity;
  for (const p of list) {
    const d = Math.hypot(p.x - x, p.z - z) - p.r;
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}

/**
 * Chỗ gắn [s] lúc người chơi ở [player] (R-VAT-2, L-?1): vật thường → `spotNeo`; từ theo **khu** → phần tử thấy được của khu gần
 * người chơi nhất — luống đang có rau, đoạn luống chè, điểm mặt nước gần nhất (độ cao mặt nước `surfaceAt`, thiếu → đất); khu
 * không có phần tử thấy được (mọi luống trống, khu chưa đăng ký phần) → `null` = không hiện từ.
 */
export function spotGan(
  s: VatTuSpot,
  player: { x: number; z: number },
  neo: NeoSource,
  groundAt: (x: number, z: number) => number,
  surfaceAt?: (x: number, z: number) => number | null,
): NeoSpot | null {
  const k = s.khu;
  if (!k) return spotNeo(s, s.key ? neo.get(s.key) : null, groundAt);
  if (k.loai === 'song') {
    const b = ganNhat((s.key && neo.parts?.(s.key)) || [], player.x, player.z);
    return b ? { kind: s.kind, x: b.x, z: b.z, y: b.top + NEO_GAP, r: b.r } : null;
  }
  if (k.loai === 'cac') {
    const p = ganNhat(k.parts, player.x, player.z);
    return p ? { kind: s.kind, x: p.x, z: p.z, y: groundAt(p.x, p.z) + p.h + NEO_GAP, r: p.r } : null;
  }
  const p = nuocGan(k, player.x, player.z);
  return { kind: s.kind, x: p.x, z: p.z, y: (surfaceAt?.(p.x, p.z) ?? groundAt(p.x, p.z) + 0.06) + NEO_GAP, r: p.r };
}
