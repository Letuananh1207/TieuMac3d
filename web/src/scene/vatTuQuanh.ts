/**
 * Chỗ gắn từ sổ "Quanh ta" (từ ngoài HSK — R-VAT-1, người dùng 2026-11-22): đọc đặc tả cảnh (luật 8 — không số vị trí mới) ra
 * chỗ gắn cho con vật (gà, bò con, vịt, ngỗng, thỏ ở nông trại — đi theo con, phần lúc chạy `quanhKey.con`; hạc đứng Đỉnh Hạc
 * Bay), cây trồng trên luống (`quanhKey.cay` — `CropLayer.plantTops`), cây / bụi / hoa, đèn, đá, vò rượu, chậu sen, đàn, đình,
 * cầu, núi, bàn cờ. Gộp vào `vatTuSpots` (`vatTu.ts`) rồi chung trần mật độ `giuNoiNhat`. Thuần (không three).
 */
import type { SceneSpec } from './spec';
import { farmHasPens } from './nongSpec';
import type { VatKhu, VatTuSpot } from './vatTu';

/** Mã loại vật sổ Quanh ta (trùng khoá `VAT_TU` ở `zones/tuVat.ts`). */
export const QUANH_KINDS = [
  'ga', 'bo', 'vit', 'ngong', 'tho', 'hac',
  'bi', 'ngo', 'cu-cai', 'lua', 'cuc',
  'cay', 'truc', 'tung', 'lieu', 'mai', 'dao', 'hoa', 'sen',
  'den', 'cau', 'nui', 'da', 'dinh', 'ruou', 'dan', 'ban-co',
] as const;
export type QuanhKind = (typeof QUANH_KINDS)[number];

/** Độ cao bong bóng mặc định (m trên đất) khi vật không có dấu neo (cây gộp instance, cầu, núi). */
export const LIFT_QUANH: Record<QuanhKind, number> = {
  ga: 0.9, bo: 1.6, vit: 0.8, ngong: 1, tho: 0.7, hac: 1.6,
  bi: 1, ngo: 1.6, 'cu-cai': 0.8, lua: 1.1, cuc: 0.9,
  cay: 4.5, truc: 4.5, tung: 5.5, lieu: 5, mai: 3.2, dao: 3.6, hoa: 1.4, sen: 1.3,
  den: 2.2, cau: 1.8, nui: 2.5, da: 1.6, dinh: 4.5, ruou: 1.4, dan: 1.4, 'ban-co': 1.5,
};

/** Con vật nông trại có bong bóng đi theo (khoá phần lúc chạy — `nongTrai.ts` đăng ký). */
export const CON_NONG = ['ga', 'bo', 'vit', 'ngong', 'tho'] as const;
/** Cây trồng vườn có từ riêng (mã cây `garden.dart` / `zones/vuon.ts` = mã loại vật). Cải → 菜 (`RAU_CROPS`), dưa → 西瓜. */
export const CAY_QUANH = ['bi', 'ngo', 'cu-cai', 'lua', 'cuc'] as const;

export const quanhKey = {
  /** đàn con vật [k] của nông trại (phần lúc chạy: từng con đang thấy) */
  con: (k: string): string => `khu:con:${k}`,
  /** luống đang trồng cây [k] (phần lúc chạy) */
  cay: (k: string): string => `khu:cay:${k}`,
  /** hạc đứng trên thềm Đỉnh Hạc Bay (phần cố định lúc dựng) */
  hac: 'khu:hac',
  /** đình bát giác, tùng cổ trên thềm Đỉnh Hạc Bay */
  dinhHac: 'dinh-hac:dinh',
  tungHac: 'dinh-hac:tung',
} as const;

/** Loại cây (`TREE_KINDS`) → loại vật. */
const TREE: Readonly<Record<string, QuanhKind>> = {
  tan: 'cay', bui: 'cay', dao: 'cay', truc: 'truc', 'truc-mao': 'truc', tung: 'tung', lieu: 'lieu', mai: 'mai', 'hoa-dao': 'dao',
};
/** Đồ bày (`PROP_KINDS`) → loại vật; bồn hoa theo chữ trồng (`text`: 梅 mai · 竹 trúc · 菊 cúc · còn lại hoa). */
const PROP: Readonly<Record<string, QuanhKind>> = {
  'den-da': 'den', 'den-truc': 'den', 'gian-den': 'den', 'da-khac': 'da', 'da-thai-ho': 'da', 'vo-ruou': 'ruou', 'chau-sen': 'sen',
  'bon-hoa': 'hoa', 'dan-cam': 'dan', 'buc-dan': 'dan', ngong: 'ngong',
};
const BON_HOA: Readonly<Record<string, QuanhKind>> = { 梅: 'mai', 竹: 'truc', 菊: 'cuc' };

/** Khoá dấu của nhà / đồ bày / bàn chơi (trùng `vatKey` ở `vatTu.ts` — truyền vào để không import vòng). */
export interface QuanhKeys {
  nha(id: string): string;
  prop(i: number): string;
  ban(id: string): string;
}

const SONG: VatKhu = { loai: 'song' };
const spot = (kind: QuanhKind, x: number, z: number, r: number, h = LIFT_QUANH[kind], key?: string, khu?: VatKhu): VatTuSpot => ({
  kind,
  x,
  z,
  h,
  r: Math.max(0, r),
  ...(key ? { key } : {}),
  ...(khu ? { khu } : {}),
});

/**
 * Chỗ gắn sổ Quanh ta của cảnh [spec]. [noi] nhận độ nổi riêng của chỗ (núi: bán kính × cao; cụm cây: số cây) cho
 * `giuNoiNhat` — chỗ không ghi thì tính theo bán kính.
 */
export function quanhSpots(spec: SceneSpec, keys: QuanhKeys, noi: Map<VatTuSpot, number>): VatTuSpot[] {
  const out: VatTuSpot[] = [];
  const f = spec.farm;
  if (farmHasPens(f)) {
    const at: Record<(typeof CON_NONG)[number], { x: number; z: number; r: number }> = {
      ga: { x: f.coop.x, z: f.coop.z, r: Math.max(f.coop.w, f.coop.d) / 2 },
      vit: { x: f.coop.x, z: f.coop.z, r: Math.max(f.coop.w, f.coop.d) / 2 },
      ngong: { x: f.coop.x, z: f.coop.z, r: Math.max(f.coop.w, f.coop.d) / 2 },
      bo: { x: f.cowPen.x, z: f.cowPen.z, r: Math.max(f.cowPen.w, f.cowPen.d) / 2 },
      tho: { x: f.cowPen.x, z: f.cowPen.z, r: Math.max(f.cowPen.w, f.cowPen.d) / 2 },
    };
    // con đi khắp nông trại: bong bóng trên con gần người chơi nhất (phần lúc chạy) — chỗ đặc tả chỉ để tính trần / nơi
    for (const k of CON_NONG) out.push(spot(k, at[k].x, at[k].z, at[k].r, LIFT_QUANH[k], quanhKey.con(k), SONG));
  }
  const g = spec.garden;
  if (g.enabled && g.plots.length) {
    const cx = g.plots.reduce((a, p) => a + p.x, 0) / g.plots.length;
    const cz = g.plots.reduce((a, p) => a + p.z, 0) / g.plots.length;
    const r = Math.max(...g.plots.map((p) => Math.hypot(p.x - cx, p.z - cz)));
    for (const k of CAY_QUANH) out.push(spot(k, cx, cz, r, LIFT_QUANH[k], quanhKey.cay(k), SONG));
  }
  for (const t of spec.trees.yard) {
    const k = TREE[t.kind ?? 'tan'];
    if (k) out.push(spot(k, t.x, t.z, 1.2 * t.scale, LIFT_QUANH[k] * t.scale));
  }
  for (const gr of spec.trees.groves) {
    const k = TREE[gr.kind];
    if (!k) continue;
    const s = spot(k, gr.x, gr.z, Math.max(gr.w, gr.d) / 2, LIFT_QUANH[k] * (gr.scale ?? 1));
    out.push(s);
    noi.set(s, Math.max(gr.w, gr.d) / 2 + gr.count * 0.1); // cụm đông cây nổi hơn cây lẻ
  }
  spec.props.forEach((p, i) => {
    const k = p.kind === 'bon-hoa' ? (BON_HOA[p.text ?? ''] ?? 'hoa') : PROP[p.kind];
    if (k) out.push(spot(k, p.x, p.z, 0.6 * (p.scale ?? 1), LIFT_QUANH[k] * (p.scale ?? 1), keys.prop(i)));
  });
  for (const b of spec.buildings) if (b.kind === 'dinh' || b.kind === 'thuy-ta') out.push(spot('dinh', b.x, b.z, Math.max(b.w, b.d) / 2, LIFT_QUANH.dinh, keys.nha(b.id)));
  for (const b of spec.bridges) {
    const s = spot('cau', b.x, b.z, b.length / 2, LIFT_QUANH.cau);
    out.push(s);
    noi.set(s, b.length);
  }
  for (const t of spec.gameTables) out.push(spot('ban-co', t.x, t.z, 1, LIFT_QUANH['ban-co'], keys.ban(t.id))); // bàn cờ: 棋 cùng 桌子
  if (spec.terrain.enabled) {
    for (const p of spec.terrain.peaks) {
      if (p.h < 3) continue; // gò thấp không phải núi
      const s = spot('nui', p.x, p.z, p.r, LIFT_QUANH.nui);
      out.push(s);
      noi.set(s, p.r * p.h);
    }
  }
  const pk = spec.pillarValley?.peak;
  if (pk?.enabled) {
    const [px, pz] = pk.pavilion.at;
    const [tx, tz] = pk.pine.at;
    out.push(spot('dinh', pk.x + px, pk.z + pz, pk.pavilion.r, pk.h + pk.pavilion.h, quanhKey.dinhHac));
    out.push(spot('tung', pk.x + tx, pk.z + tz, 1.5 * pk.pine.scale, pk.h + 4 * pk.pine.scale, quanhKey.tungHac));
    if (pk.cranes > 0) out.push(spot('hac', pk.x, pk.z, pk.r, pk.h + LIFT_QUANH.hac, quanhKey.hac, SONG));
    const s = spot('nui', pk.x, pk.z, pk.r, pk.h + LIFT_QUANH.nui);
    out.push(s);
    noi.set(s, pk.r * pk.h);
  }
  return out;
}
