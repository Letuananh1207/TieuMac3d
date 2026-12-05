/**
 * Chi tiết cử động cho model tĩnh Long Cung (V-266, R-NPC-12): uốn **phần nhỏ** (râu tôm, chùm lông mũ cua, đuôi rồng, râu
 * bạc) bằng vài xương do code tạo — đỉnh trong hộp của phần, trọng số tăng mềm theo khoảng cách từ gốc phần (gốc đứng yên →
 * không xé, thân không méo). Skin dựng sẵn của three (không shader riêng — luật CLAUDE.md 4), cùng một lưới → +0 draw call.
 * Khung toạ độ = model đã chuẩn hoá (`loadGlbModel`): chân y = 0, tâm x / z = 0, mặt trước +z, cao `GLB_HEIGHT`.
 * Phần thuần (trọng số, góc) test ở `npcUon.test.ts`; `uonModel` dựng SkinnedMesh.
 */
import * as THREE from 'three';

/** Tên khớp lớn (V-274). */
export type KhopTen = 'than' | 'dau' | 'tayP' | 'tayT' | 'duoi' | 'chanP' | 'chanT';

/** Góc khớp lớn mỗi khung (rad, Euler XYZ trong khung model) + dời dọc `ty` (m — nhún thân). */
export interface GocKhop {
  x: number;
  y: number;
  z: number;
  ty?: number;
}

/** Hộp (m): min x, y, z, max x, y, z. */
export type Hop = readonly [number, number, number, number, number, number];

/** Vùng thêm của một phần — đỉnh trong hộp (qua lọc màu) theo phần trọn vẹn (trọng số 1): râu bạc theo đầu Quy. */
export interface VungThem {
  hop: Hop;
  mau?: { sang: number; ruc: number };
  /** trọng số ở đáy hộp (mặc định 1): giảm dần từ đỉnh hộp xuống — ngọn râu theo đầu ít hơn, không giằng áo */
  day?: number;
}

/**
 * Một phần uốn của model (V-266) hay một **khớp lớn** (V-274 — thân, đầu, tay / càng, đuôi: có `ten`, góc do `cuDong.ts`
 * đặt mỗi khung). Khớp xếp cây qua `cha`: đỉnh chia trọng số dần từ gốc xuống con (đầu theo thân, râu theo đầu).
 */
export interface PhanUon {
  /** gốc phần (m) — tâm xoay của xương */
  goc: readonly [number, number, number];
  /** hộp chọn đỉnh (m): min x, y, z, max x, y, z — ngoài hộp trọng số 0 */
  hop: Hop;
  /** hộp loại trừ (V-274): đỉnh trong một hộp này trọng số 0 (mai rùa sau gáy không theo đầu) */
  bo?: readonly Hop[];
  /** vùng thêm trọng số 1 (V-274) */
  them?: readonly VungThem[];
  /**
   * trọng số theo khoảng cách tới gốc: 0 ở `mem[0]` m, 1 từ `mem[1]` m (mềm dần — chỗ nối không gãy). Có `doc` → khoảng cách
   * đo **dọc trục `doc`** (có dấu) thay vì khoảng cách tròn: cả lớp trên cổ theo đầu, chân dưới hông đứng yên.
   */
  mem: readonly [number, number];
  /** trục đo trọng số dọc (V-274) — sẽ chuẩn hoá */
  doc?: readonly [number, number, number];
  /** chỉ số phần cha trong bảng (V-274) — thiếu = gốc đứng yên */
  cha?: number;
  /** tên khớp lớn (V-274): `cuDong` đặt góc theo tên này (`than`, `dau`, `tayP`, `tayT`, `duoi`, `chanP`, `chanT`) */
  ten?: KhopTen;
  /** khung mắt (mí, con ngươi) gắn theo khớp này (V-274) — mắt đi cùng đầu */
  mat?: boolean;
  /** trục xoay (khung model) — sẽ chuẩn hoá */
  truc: readonly [number, number, number];
  /** biên độ (rad) */
  bienDo: number;
  /** nhịp (Hz) */
  nhip: number;
  /** lệch pha (rad) — hai râu không lắc cùng nhịp */
  pha?: number;
  /**
   * `'noi'` = chỉ uốn khi NPC đang thoại (râu bạc rung khi nói); `'gan'` = nghiêng hẳn một góc `bienDo` theo độ "người chơi
   * tới gần" (lông mày bạc nhướn — V-272), rung khẽ; thiếu = luôn đung đưa
   */
  khi?: 'noi' | 'gan';
  /** lọc thêm theo màu texture tại đỉnh (0…1): sáng ít nhất `sang`, độ rực (max − min kênh) nhiều nhất `ruc` — râu bạc giữa áo lam */
  mau?: { sang: number; ruc: number };
}

const smooth = (a: number, b: number, v: number): number => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Màu (r, g, b 0–255) có qua bộ lọc màu của [p] không (không lọc → luôn qua). Thuần. */
export function hopMau(p: Pick<PhanUon, 'mau'>, rgb?: readonly number[]): boolean {
  if (!p.mau) return true;
  if (!rgb) return false;
  const [r, g, b] = rgb;
  const sang = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return sang >= p.mau.sang && (Math.max(r, g, b) - Math.min(r, g, b)) / 255 <= p.mau.ruc;
}

const trongHop = (h: Hop, x: number, y: number, z: number): boolean =>
  x >= h[0] && y >= h[1] && z >= h[2] && x <= h[3] && y <= h[4] && z <= h[5];

/** Trọng số của đỉnh (x, y, z) màu [rgb] (texture, 0–255) theo phần [p] (0…1). Thuần. */
export function trongSo(p: PhanUon, x: number, y: number, z: number, rgb?: readonly number[]): number {
  if (p.bo?.some((h) => trongHop(h, x, y, z))) return 0;
  const th = p.them?.find((v) => trongHop(v.hop, x, y, z) && hopMau(v, rgb));
  if (th) return 1 - (1 - (th.day ?? 1)) * (th.hop[4] - y) / (th.hop[4] - th.hop[1]);
  if (!trongHop(p.hop, x, y, z)) return 0;
  if (!hopMau(p, rgb)) return 0;
  let d: number;
  if (p.doc) {
    const [a, b, c] = p.doc;
    const l = Math.hypot(a, b, c) || 1;
    d = ((x - p.goc[0]) * a + (y - p.goc[1]) * b + (z - p.goc[2]) * c) / l;
  } else d = Math.hypot(x - p.goc[0], y - p.goc[1], z - p.goc[2]);
  return smooth(p.mem[0], p.mem[1], d);
}

/** Số xương ảnh hưởng tối đa mỗi đỉnh (SkinnedMesh của three). */
const MOI_DINH = 4;

/**
 * Chia trọng số xương cho đỉnh (V-274): xương 0 = gốc đứng yên, xương `k + 1` = phần `k`. Đi từ gốc xuống cây `cha`: mỗi tầng
 * phần con nhận `w` của phần khối lượng tầng cha (nhiều con chồng nhau: tổng quá 1 thì chia đều tỉ lệ — liền mạch, không
 * nhảy xương), giữ tối đa 4 xương nặng nhất (chuẩn hoá tổng 1). Thuần.
 */
export function phanBo(phan: readonly PhanUon[], x: number, y: number, z: number, rgb?: readonly number[]): [number, number][] {
  const w = phan.map((p) => trongSo(p, x, y, z, rgb));
  const ra: [number, number][] = [];
  const di = (nut: number, m: number): void => {
    const con: number[] = [];
    phan.forEach((p, k) => {
      if ((p.cha ?? -1) === nut && w[k] > 0) con.push(k);
    });
    const tong = con.reduce((s, k) => s + w[k], 0);
    const chia = tong > 1 ? 1 / tong : 1;
    let giu = m;
    for (const k of con) {
      const mk = m * w[k] * chia;
      giu -= mk;
      di(k, mk);
    }
    if (giu > 1e-6) ra.push([nut + 1, giu]);
  };
  di(-1, 1);
  ra.sort((a, b) => b[1] - a[1]);
  const giu = ra.slice(0, MOI_DINH);
  const s = giu.reduce((t, [, v]) => t + v, 0);
  return giu.map(([i, v]) => [i, v / s]);
}

/**
 * Góc xương của phần [p] lúc [t] (s); `noi` 0…1 = độ "đang nói" (đã làm mượt) — phần `khi: 'noi'` nhân theo nó; `gan` 0…1 =
 * độ nhướn — phần `khi: 'gan'`. Hai nhịp sin lệch nhau → không lặp đều. Thuần.
 */
export function gocUon(p: PhanUon, t: number, noi = 0, gan = 0): number {
  const w = 2 * Math.PI * p.nhip;
  const ph = p.pha ?? 0;
  if (p.khi === 'gan') return p.bienDo * Math.min(1, Math.max(0, gan)) * (1 + 0.08 * Math.sin(w * t + ph));
  const g = p.bienDo * (0.8 * Math.sin(w * t + ph) + 0.2 * Math.sin(w * 2.3 * t + ph * 1.7));
  return p.khi === 'noi' ? g * Math.min(1, Math.max(0, noi)) : g;
}

/** Khớp lớn [ten] tâm [goc] (V-274): không tự lắc (`cuDong` đặt góc); thiếu hộp = cả model. */
function khop(ten: KhopTen, goc: PhanUon['goc'], o: Partial<PhanUon> & Pick<PhanUon, 'mem'>): PhanUon {
  return { hop: [-9, -9, -9, 9, 9, 9], truc: [1, 0, 0], bienDo: 0, nhip: 0, ...o, ten, goc };
}

/**
 * Phần uốn theo mã NPC — đo trên model chuẩn hoá (ảnh trước / bên lưới 0,1 m, V-266, V-274). Model không có mục → không uốn.
 * Con nào uốn ra méo / xé thì bỏ khỏi bảng (ghi lý do).
 */
export const NPC_UON: Readonly<Record<string, readonly PhanUon[]>> = {
  'quy-thua-tuong': [
    // 0 thân: cả người trên đệm, chân / đáy áo đứng yên (0 ở y 0,15 → 1 từ y 0,6) — mai rùa đi theo thân (V-274)
    khop('than', [0, 0.1, 0], { doc: [0, 1, 0], mem: [0.05, 0.5] }),
    // 1 đầu + mũ ô sa + râu bạc một khối: lớp trên cổ (y 1,2 → 1,32), trừ mai rùa sau gáy / hai bên; râu bạc theo đầu trọn
    khop('dau', [0, 1.24, 0.1], {
      cha: 0, mat: true, doc: [0, 1, 0], mem: [-0.04, 0.08], hop: [-0.7, 1.15, -0.4, 0.7, 2.3, 0.9],
      bo: [[-0.7, 1.15, -0.4, 0.7, 1.5, -0.06], [-0.7, 1.15, -0.4, -0.4, 1.5, 0.9], [0.4, 1.15, -0.4, 0.7, 1.5, 0.9]],
      them: [{ hop: [-0.2, 0.6, 0.3, 0.2, 1.36, 0.8], mau: { sang: 0.5, ruc: 0.08 }, day: 0.35 }],
    }),
    // 2 râu bạc dưới cằm (cằm ≈ y 1,2, trước ngực z ≈ 0,47) — chỉ rung khi đang nói (theo đầu)
    { goc: [0, 1.2, 0.47], hop: [-0.16, 0.6, 0.36, 0.14, 1.19, 0.75], mem: [0.04, 0.35], truc: [1, 0, 0.6], bienDo: 0.07, nhip: 3, khi: 'noi', mau: { sang: 0.62, ruc: 0.07 }, cha: 1 },
    // 3 hai lông mày bạc rậm trên mắt híp (y ≈ 1,5–1,66, mặt trước z 0,26–0,53): xoay quanh trục x tâm sau trán → nhướn lên
    // khi người chơi tới gần (V-272); V-274 gộp hai mày một xương (cùng trục x — tâm lệch x không đổi gì), theo đầu
    { goc: [0, 1.56, 0.05], hop: [-0.4, 1.49, 0.2, 0.4, 1.7, 0.6], mem: [0.12, 0.2], truc: [1, 0, 0], bienDo: -0.09, nhip: 0.5, khi: 'gan', mau: { sang: 0.62, ruc: 0.1 }, cha: 1 },
    // 4, 5 tay (ống tay áo) phải (−x) / trái từ vai, trừ mai sau lưng (z < −0,12)
    khop('tayP', [-0.42, 0.95, 0.1], { cha: 0, hop: [-0.9, 0.3, -0.12, -0.36, 1.1, 0.8], mem: [0.02, 0.22] }),
    khop('tayT', [0.42, 0.95, 0.1], { cha: 0, hop: [0.36, 0.3, -0.12, 0.9, 1.1, 0.8], mem: [0.02, 0.22] }),
  ],
  'cua-tuong': [
    // 0 thân tròn + mũ trụ + mắt (cua không có cổ) trên tám chân: 0 ở y 0,3 → 1 từ y 0,55
    khop('than', [0, 0.3, 0], { doc: [0, 1, 0], mem: [0, 0.25], mat: true }),
    // 1 chùm lông đỏ trên chóp mũ trụ (gốc y ≈ 1,86), xoè ra sau – phải
    { goc: [0, 1.86, -0.05], hop: [-0.4, 1.86, -0.8, 0.8, 2.2, 0.4], mem: [0.04, 0.4], truc: [1, 0, 0.5], bienDo: 0.14, nhip: 0.7, cha: 0 },
    // 2 càng phải (−x) đang giơ: cánh tay từ vai (−0,45; 0,9) lên càng (−0,75; 1,3); trừ áo choàng sau (z < −0,12)
    khop('tayP', [-0.45, 0.9, 0.05], { cha: 0, hop: [-1.2, 0.7, -0.12, -0.5, 1.7, 0.7], mem: [0.03, 0.25] }),
    // 3 càng trái (+x) chống hông
    khop('tayT', [0.42, 0.72, 0.1], { cha: 0, hop: [0.44, 0.3, -0.12, 1.0, 0.9, 0.8], mem: [0.03, 0.22] }),
    // 4, 5 bốn chân mỗi bên (gốc hông y 0,35) — đứng trên đất, theo gốc (thân nhún không kéo chân)
    khop('chanP', [-0.22, 0.38, 0], { hop: [-0.9, -0.1, -0.7, -0.08, 0.42, 0.7], mem: [0.04, 0.25] }),
    khop('chanT', [0.22, 0.38, 0], { hop: [0.08, -0.1, -0.7, 0.9, 0.42, 0.7], mem: [0.04, 0.25] }),
  ],
  'tom-binh': [
    // 0 thân trên (giáp + đầu + mũ + mắt) trên eo: 0 ở y 0,5 → 1 từ y 0,8 — ngó nghiêng
    khop('than', [0, 0.45, 0], { doc: [0, 1, 0], mem: [0.05, 0.35], mat: true }),
    // 1, 2 hai râu dài mọc trước mũ (gốc y ≈ 1,7), cong lên tới 2,1 — lắc lệch nhịp (theo thân)
    { goc: [-0.19, 1.7, 0.4], hop: [-0.9, 1.76, -0.6, -0.1, 2.2, 0.8], mem: [0.08, 0.45], truc: [0, 0, 1], bienDo: 0.12, nhip: 0.6, cha: 0 },
    { goc: [0.18, 1.7, 0.4], hop: [0.1, 1.76, -0.6, 0.9, 2.2, 0.8], mem: [0.08, 0.45], truc: [0, 0, 1], bienDo: 0.12, nhip: 0.55, pha: 1.9, cha: 0 },
    // 3, 4 hai tay gầy từ vai (±0,3; 0,98) xuống bàn tay (±0,55; 0,65)
    khop('tayP', [-0.3, 0.98, 0.1], { cha: 0, hop: [-0.8, 0.5, -0.3, -0.32, 1.05, 0.6], mem: [0.02, 0.2] }),
    khop('tayT', [0.3, 0.98, 0.1], { cha: 0, hop: [0.32, 0.5, -0.3, 0.8, 1.05, 0.6], mem: [0.02, 0.2] }),
    // 5 đuôi cong ra sau (gốc ≈ y 0,35 sau eo) tới quạt đuôi (z −0,55; y 0,5) — vẫy nhịp nhàng
    khop('duoi', [0, 0.35, -0.12], { hop: [-0.6, 0.25, -0.9, 0.6, 0.75, -0.1], mem: [0.06, 0.35] }),
  ],
  'long-nu': [
    // 0 thân: lắc lư duyên từ gấu váy (0 ở y 0,15 → 1 từ y 0,8)
    khop('than', [0, 0.05, 0], { doc: [0, 1, 0], mem: [0.1, 0.75] }),
    // 1 đầu + mũ ngọc + sừng + tóc trên vai (cổ y ≈ 1,24)
    khop('dau', [0, 1.24, 0.03], { cha: 0, mat: true, doc: [0, 1, 0.5], mem: [-0.03, 0.08], hop: [-0.6, 1.15, -0.5, 0.6, 2.3, 0.6] }),
    // 2 đuôi rồng ló sau vạt áo bên trái (+x, gốc ≈ x 0,3, y 0,2), cong lên tới ngọn x 0,78 y 0,6 — vẫy ngang
    { goc: [0.3, 0.2, -0.25], hop: [0.32, 0.05, -0.8, 1.0, 0.75, -0.08], mem: [0.05, 0.45], truc: [0, 1, 0], bienDo: 0.18, nhip: 0.45, cha: 0 },
    // 3, 4 hai ống tay áo rộng từ vai (±0,22; 1,1) ra bàn tay ngửa mời (±0,6; 0,85)
    khop('tayP', [-0.22, 1.1, 0.05], { cha: 0, hop: [-1.0, 0.6, -0.08, -0.27, 1.2, 0.7], mem: [0.05, 0.3] }),
    khop('tayT', [0.22, 1.1, 0.05], { cha: 0, hop: [0.27, 0.6, -0.08, 1.0, 1.2, 0.7], mem: [0.05, 0.3] }),
    // dải lụa: BỎ xương riêng (V-274) — lụa trong mờ, màu texture lẫn tay áo / tóc / gấu váy (lọc màu chỉ trúng ~30 đỉnh
    // rời) → lụa đi theo thân + tay áo
  ],
  // Long Vương (V-332, Tripo không xương — đo trên lưới chuẩn hoá: rộng 1,22 (râu ±0,61 ở y 1,5), cằm ≈ 1,35, vai ±0,33 ở
  // y 1,1–1,3, tay áo rộng y 0,45–1,05 tới x ±0,5, long bào loe tới đất ±0,53): thân lắc từ gối (tay áo trọn theo thân),
  // đầu rồng + mũ miện + râu theo cổ (trừ hai vai), hai tay áo
  'long-vuong': [
    khop('than', [0, 0.05, 0], { doc: [0, 1, 0], mem: [0.02, 0.45] }),
    khop('dau', [0, 1.32, 0.02], {
      cha: 0, mat: true, doc: [0, 1, 0.4], mem: [-0.04, 0.08], hop: [-0.9, 1.22, -0.6, 0.9, 2.3, 0.8],
      bo: [[-0.9, 1.0, -0.6, -0.24, 1.42, 0.8], [0.24, 1.0, -0.6, 0.9, 1.42, 0.8]],
    }),
    khop('tayP', [-0.3, 1.2, 0.03], { cha: 0, hop: [-0.95, 0.35, -0.4, -0.25, 1.3, 0.6], mem: [0.05, 0.3] }),
    khop('tayT', [0.3, 1.2, 0.03], { cha: 0, hop: [0.25, 0.35, -0.4, 0.95, 1.3, 0.6], mem: [0.05, 0.3] }),
    // 4, 5 râu rồng (V-339) hai bên: sợi dài từ mõm vòng ra sau má, phần tự do x 0,36 → 0,61 (y 1,41–1,58, z −0,03 → −0,29 —
    // đo đỉnh lưới chuẩn hoá); gốc ngay ngoài bờm (x ±0,33), trên vai độn (y ≥ 1,31) → vẫy lên xuống quanh trục ngang vuông góc
    // sợi râu, lệch nhịp hai bên; theo đầu
    { goc: [-0.33, 1.47, -0.05], hop: [-0.7, 1.36, -0.36, -0.33, 1.64, 0.02], mem: [0.02, 0.22], truc: [-0.6, 0.25, 0.8], bienDo: 0.16, nhip: 0.33, cha: 1 },
    { goc: [0.33, 1.47, -0.05], hop: [0.33, 1.36, -0.36, 0.7, 1.64, 0.02], mem: [0.02, 0.22], truc: [0.6, -0.25, 0.8], bienDo: 0.16, nhip: 0.29, pha: 2.1, cha: 1 },
  ],
};

/** Bản sao geometry Float32 (file nén meshopt lượng tử hoá — biến đổi trên kiểu nguyên bị cắt cụt; như `autoRig.ts`). */
function toFloat(src: THREE.BufferGeometry): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  for (const [name, attr] of Object.entries(src.attributes)) {
    const a = attr as THREE.BufferAttribute;
    const out = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) out[i * a.itemSize + c] = a.getComponent(i, c);
    geo.setAttribute(name, new THREE.Float32BufferAttribute(out, a.itemSize));
  }
  if (src.index) geo.setIndex(src.index.clone());
  return geo;
}

/**
 * Đọc màu texture màu của [mat] tại UV (glTF: v tính từ mép trên) — một lần lúc dựng, qua canvas. Không đọc được (không có
 * texture, không có DOM) → `null` (phần có lọc màu bỏ qua — không uốn, không lỗi).
 */
function docMau(mat: THREE.Material | THREE.Material[]): ((u: number, v: number) => number[]) | null {
  const m = (Array.isArray(mat) ? mat[0] : mat) as THREE.MeshBasicMaterial;
  const img = m?.map?.image as CanvasImageSource & { width: number; height: number } | undefined;
  if (!img?.width || typeof document === 'undefined') return null;
  try {
    const cv = document.createElement('canvas');
    cv.width = img.width;
    cv.height = img.height;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
    const flip = m.map!.flipY; // GLTFLoader: false — v từ mép trên
    return (u, v) => {
      const x = Math.min(cv.width - 1, Math.max(0, Math.floor(u * cv.width)));
      const y = Math.min(cv.height - 1, Math.max(0, Math.floor((flip ? 1 - v : v) * cv.height)));
      const o = (y * cv.width + x) * 4;
      return [d[o], d[o + 1], d[o + 2]];
    };
  } catch {
    return null;
  }
}

/** Model đã gắn xương uốn. */
export interface ModelUon {
  /** thay `model` trong cây cảnh (chứa SkinnedMesh + xương + `khung`) */
  readonly group: THREE.Group;
  /** khung của file gốc (cùng biến đổi chuẩn hoá như `model`) — gắn mí mắt (số dò theo khung file) */
  readonly khung: THREE.Object3D;
  /** mỗi khung hình: `t` giây, `noi` 0…1, `gan` 0…1 (nhướn), `dong` = góc khớp lớn theo tên (V-274 — `cuDong`) */
  update(t: number, noi: number, gan?: number, dong?: Partial<Record<KhopTen, GocKhop>>): void;
}

/**
 * Gắn xương uốn cho [model] (đã chuẩn hoá cỡ, chưa có cha) theo [phan]. Trọng số mỗi đỉnh theo `phanBo` (cây khớp, ≤ 4
 * xương). Không có đỉnh nào trúng → `null` (dùng model như cũ).
 */
export function uonModel(model: THREE.Object3D, phan: readonly PhanUon[]): ModelUon | null {
  if (!phan.length) return null;
  model.updateMatrixWorld(true);
  const meshes: THREE.Mesh[] = [];
  model.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
  });
  const goc = new THREE.Bone();
  goc.name = 'uon-goc';
  const xuong = phan.map((p, i) => {
    const b = new THREE.Bone();
    b.name = `uon-${p.ten ?? i}`;
    return b;
  });
  // cây khớp: vị trí xương = gốc phần − gốc cha (lúc nghỉ không xoay → toạ độ thế giới của xương = `goc`)
  const viTri = phan.map((p) => new THREE.Vector3(...p.goc));
  phan.forEach((p, i) => {
    const cha = p.cha ?? -1;
    const b = xuong[i];
    b.position.copy(viTri[i]);
    if (cha >= 0) b.position.sub(viTri[cha]);
    (cha >= 0 ? xuong[cha] : goc).add(b);
  });
  const nghi = xuong.map((b) => b.position.clone());
  const group = new THREE.Group();
  group.add(goc);
  group.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton([goc, ...xuong]);
  const v = new THREE.Vector3();
  let trung = 0;
  for (const m of meshes) {
    const geo = toFloat(m.geometry);
    geo.applyMatrix4(m.matrixWorld);
    const pos = geo.getAttribute('position');
    const uv = geo.getAttribute('uv');
    const mau = uv && phan.some((p) => p.mau || p.them?.some((t) => t.mau)) ? docMau(m.material) : null;
    const n = pos.count;
    const si = new Uint16Array(n * 4);
    const sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(pos, i);
      const rgb = mau ? mau(uv.getX(i), uv.getY(i)) : undefined;
      const bo = phanBo(phan, v.x, v.y, v.z, rgb);
      if (bo.length > 1 || bo[0][0] !== 0) trung++;
      bo.forEach(([b, w], j) => {
        si[i * 4 + j] = b;
        sw[i * 4 + j] = w;
      });
    }
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    const skinned = new THREE.SkinnedMesh(geo, m.material);
    skinned.name = m.name;
    group.add(skinned);
    skinned.bind(skeleton);
    geo.computeBoundingSphere();
    skinned.boundingSphere = geo.boundingSphere!.clone();
    skinned.boundingSphere.radius *= 1.25; // khớp lớn lệch vài cm — nới khung cắt bỏ
  }
  if (!trung) return null;
  // khung mắt theo khớp `mat` (đầu) — mắt đi cùng đầu khi gật / nghiêng; không có thì đứng yên theo gốc
  const km = phan.findIndex((p) => p.mat);
  const khung = new THREE.Object3D();
  khung.position.copy(model.position);
  if (km >= 0) khung.position.sub(viTri[km]);
  khung.quaternion.copy(model.quaternion);
  khung.scale.copy(model.scale);
  (km >= 0 ? xuong[km] : group).add(khung);
  const truc = phan.map((p) => new THREE.Vector3(...p.truc).normalize());
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  return {
    group,
    khung,
    update(t, noi, gan = 0, dong) {
      phan.forEach((p, k) => {
        const b = xuong[k];
        b.quaternion.setFromAxisAngle(truc[k], gocUon(p, t, noi, gan));
        const d = p.ten ? dong?.[p.ten] : undefined;
        b.position.copy(nghi[k]);
        if (!d) return;
        b.quaternion.multiply(q.setFromEuler(e.set(d.x, d.y, d.z)));
        b.position.y += d.ty ?? 0;
      });
    },
  };
}
