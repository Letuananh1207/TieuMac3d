/**
 * Neo bong bóng từ vào **hình thật** của vật mang nghĩa (R-VAT-2, L-?1): lúc dựng cảnh, vật có từ được đánh dấu theo khoá của
 * chỗ gắn (`vatKey` ở `vatTu.ts`); neo = tâm hộp bao thế giới của đúng vật đó (đã tính xoay / dời / co của model và của nhóm
 * cha), bong bóng trên đỉnh hộp + `NEO_GAP`. Vật đứng yên bị `mergeStatic` gộp → hộp chụp lại trước khi gộp (`freeze`); vật
 * đánh dấu sau đó (model nạp xong) hoặc vật động (`live`) tính lại mỗi lần hỏi. Không có dấu → chỗ gắn theo đặc tả như cũ.
 */
import * as THREE from 'three';
import type { VatTuSpot } from './vatTu';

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
  private frozen = false;
  /** tăng mỗi lần thêm dấu (model nạp xong) → bên dùng tính lại chỗ gắn */
  version = 0;

  reset(): void {
    this.marks.clear();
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
