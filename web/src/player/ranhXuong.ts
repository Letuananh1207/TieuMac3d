/**
 * Động tác rảnh cho NPC có xương chuẩn (R-NPC-15, V-276): mỗi kiểu = góc **cộng thêm** vào dáng đứng của `DongTac` (thở, dồn
 * trọng tâm, nhìn quanh vẫn chạy bên dưới), nhân độ vào / ra `k` của `LichRanh` (`npcCuDong.ts`). Tên kiểu dùng ở `CU_CHI`
 * (`cuChi.ts`). Quy ước góc như `dongTac.ts`: tay / chân `x` âm = ra trước; thân / đầu `x` dương = cúi; `y` dương = quay về
 * trái nhân vật; tay trái `z` âm = khép vào thân (tay phải ngược dấu); đầu `z` dương = nghiêng sang phải. Thuần.
 */
import type { Euler3, Joint, Pose } from './dongTac';

/** Góc thêm của một khung: khớp → [x, y, z] (rad); `lift` (m) nâng cả thân. */
export interface GocRanh {
  j: Partial<Record<Joint, Euler3>>;
  lift?: number;
}

/** Khớp tay — NPC giữ đồ trong tay (`giuTay`) không nhận góc ở đây. */
export const KHOP_TAY: readonly Joint[] = ['armL', 'armR', 'foreL', 'foreR', 'handL', 'handR'];

/** Biên độ tối đa mỗi trục cộng thêm (rad) — kẹp cuối (soát ảnh dãy khung V-276: không gãy khớp, không xé lưới). */
export const RANH_MAX = 1.9;

type Kieu = (k: number, ben: number, t: number) => GocRanh;

/** Một tay "phải" theo phía [ben] (±1): ben 1 = tay phải, −1 = tay trái (tay trái đổi dấu trục y, z). */
function tay(ben: number, arm: Euler3, fore: Euler3, hand: Euler3 = [0, 0, 0]): GocRanh['j'] {
  const [a, f, h] = ben >= 0 ? (['armR', 'foreR', 'handR'] as const) : (['armL', 'foreL', 'handL'] as const);
  const s = ben >= 0 ? 1 : -1;
  return { [a]: [arm[0], arm[1] * s, arm[2] * s], [f]: [fore[0], fore[1] * s, fore[2] * s], [h]: [hand[0], hand[1] * s, hand[2] * s] };
}

/** Hai tay đối xứng: [khep] dương = khép vào thân. */
const haiTay = (x: number, khep: number, fore: number): GocRanh['j'] => ({
  armL: [x, 0, -khep],
  armR: [x, 0, khep],
  foreL: [fore, 0, 0],
  foreR: [fore, 0, 0],
});

/** Các kiểu động tác rảnh (tên → góc thêm theo độ `k` 0…1, phía `ben` ±1, thời gian `t` s). */
export const RANH_XUONG: Readonly<Record<string, Kieu>> = {
  /* ---- Tiểu Mặc (hoạt bát, Cổng Trấn) ---- */
  'vuon-vai': (k) => ({
    j: {
      ...haiTay(-1.75 * k, 0.12 * k, -0.25 * k), // hai tay đưa lên trước – trên, hơi khép
      chest: [-0.14 * k, 0, 0],
      upperChest: [-0.06 * k, 0, 0],
      head: [-0.2 * k, 0, 0],
    },
    lift: 0.02 * k,
  }),
  'nhon-ngo': (k, ben, t) => {
    const s = Math.sin(t * 2.2) * ben;
    return { j: { chest: [0, 0.12 * s * k, 0], neck: [0, 0.15 * s * k, 0], head: [-0.05 * k, 0.3 * s * k, 0] }, lift: 0.03 * k };
  },
  'vay-chao': (k, ben, t) => ({
    j: {
      ...tay(ben, [-1.15 * k, 0, -0.75 * k], [-1.6 * k, 0, 0.35 * Math.sin(t * 9) * k]),
      head: [0, 0, 0.12 * ben * k],
    },
  }),
  /* ---- thủ thư (điềm tĩnh, Tàng Thư Các) ---- */
  // tay áo thụng rộng: tay chỉ nhích ra trước một chút — đưa cao thì lòng ống tay áo (tối) quay về phía người xem (soát V-276)
  'chinh-ao': (k, ben, t) => ({
    j: {
      ...tay(ben, [-0.28 * k, 0, 0.14 * k], [-0.55 * k, 0, 0], [0.12 * Math.sin(t * 6) * k, 0, 0]),
      head: [0.18 * k, -0.18 * ben * k, 0],
    },
  }),
  'cui-doc': (k) => ({
    j: { ...haiTay(-0.12 * k, 0.08 * k, -0.3 * k), spine: [0.05 * k, 0, 0], neck: [0.1 * k, 0, 0], head: [0.28 * k, 0, 0] },
  }),
  'chap-tay': (k) => ({ j: { ...haiTay(-0.16 * k, 0.2 * k, -0.5 * k), head: [0.08 * k, 0, 0], spine: [0.04 * k, 0, 0] } }),
  /* ---- La đại thúc (nghiêm, Truyền Tống Đài) ---- */
  // L-42: hai cẳng tay gập ngang trước bụng (cũ: cánh tay ra sau + khép → ép / xuyên thân áo); tay áo không đưa cao
  'khoanh-tay': (k) => ({
    j: { ...haiTay(-0.2 * k, 0.34 * k, -0.95 * k), chest: [-0.05 * k, 0, 0], neck: [-0.08 * k, 0, 0], head: [-0.16 * k, 0, 0] },
  }),
  'vuot-rau': (k, ben, t) => ({
    j: {
      // L-42: bàn tay dừng dưới chòm râu ngang ngực trên — không chạm cằm, tay áo không giơ cao
      ...tay(ben, [-0.5 * k, 0, 0.5 * k], [-1.6 * k, 0, 0], [0.18 * Math.sin(t * 4) * k, 0, 0]),
      head: [-0.06 * k, 0, 0],
    },
  }),
  'gat-gu': (k, _ben, t) => ({ j: { neck: [0.04 * k, 0, 0], head: [(0.05 + 0.1 * Math.sin(t * 4.5)) * k, 0, 0] } }),
  /* ---- Kỳ Muội (hoạt bát, Kỳ Văn Uyển) ---- */
  'nghieng-dau': (k, ben) => ({
    j: { chest: [0, 0, -0.04 * ben * k], neck: [0, 0, 0.08 * ben * k], head: [-0.04 * k, 0.06 * ben * k, 0.22 * ben * k] },
  }),
  'moi-tay': (k, ben) => ({
    j: {
      ...tay(ben, [-1.05 * k, 0, 0.3 * k], [-1.95 * k, 0, 0]), // một tay ngửa đưa ra mời (về phía bàn cờ)
      chest: [0, 0.06 * ben * k, 0],
      head: [0.04 * k, 0.1 * ben * k, 0.1 * ben * k],
    },
  }),
  'xoay-vai': (k, ben) => ({ j: { spine: [0, 0.12 * ben * k, 0], chest: [0, 0.22 * ben * k, 0], head: [0, 0.32 * ben * k, 0] } }),
  /* ---- Tô đại nương (giữ kéo — không tay) ---- */
  'ngam-keo': (k) => ({ j: { chest: [0, -0.1 * k, 0], neck: [0.08 * k, -0.12 * k, 0], head: [0.2 * k, -0.25 * k, -0.06 * k] } }),
  'doi-hong': (k, ben) => ({
    j: { hips: [0, 0, 0.07 * ben * k], spine: [0, 0, -0.05 * ben * k], chest: [0, 0, -0.03 * ben * k], head: [0, 0, 0.05 * ben * k] },
  }),
  'ngo-quanh': (k, ben, t) => {
    const s = (0.55 + 0.45 * Math.sin(t * 1.6)) * ben; // ngó một bên rồi quét dần
    return { j: { chest: [0, 0.12 * s * k, 0], head: [0, 0.38 * s * k, 0] } };
  },
  /* ---- Phúc đại thúc (giữ bàn tính — không tay) ---- */
  'nhin-ban-tinh': (k) => ({ j: { spine: [0.05 * k, 0, 0], neck: [0.1 * k, 0, 0], head: [0.3 * k, 0, 0] } }),
  'gat-dem': (k, _ben, t) => ({ j: { neck: [0.08 * k, 0, 0], head: [(0.2 + 0.07 * Math.sin(t * 9)) * k, 0, 0] } }),
  'ngo-cua': (k, ben) => ({ j: { chest: [0, 0.18 * ben * k, 0], neck: [0, 0.12 * ben * k, 0], head: [0, 0.28 * ben * k, 0] } }),
  /* ---- Cầm Nương (điềm tĩnh, chủ trò Đàn cầm — Thung Trúc; đợt 3) — tay chibi: không đưa lên đầu, tay áo không đưa cao ---- */
  'lac-nhac': (k, _ben, t) => {
    const s = Math.sin(t * 2.4); // đung đưa theo nhịp nhạc trong đầu
    return {
      j: { hips: [0, 0, 0.05 * s * k], spine: [0, 0, -0.04 * s * k], neck: [0, 0, 0.05 * s * k], head: [0.06 * k, 0.08 * s * k, 0.12 * s * k] },
    };
  },
  'cui-chao': (k) => ({
    j: { ...haiTay(-0.14 * k, 0.18 * k, -0.45 * k), spine: [0.1 * k, 0, 0], chest: [0.08 * k, 0, 0], neck: [0.06 * k, 0, 0], head: [0.14 * k, 0, 0] },
  }),
  'ngam-truc': (k, ben) => ({
    j: { chest: [-0.04 * k, 0.12 * ben * k, 0], neck: [-0.06 * k, 0.1 * ben * k, 0], head: [-0.2 * k, 0.3 * ben * k, 0.06 * ben * k] },
  }),
  /* ---- đợt 2: NPC đi / phục vụ — chỉ khi đứng yên rảnh việc (`npcDi.ts`); tay chibi ngắn, tay áo thụng: không đưa tay lên
     đầu / cằm / ra sau lưng, không đưa cao ra trước (lộ lòng ống tay áo — soát V-276) ---- */
  /* tiểu nhị (hoạt bát, quầy Phẩm Minh Các) */
  'nhun-got': (k, _ben, t) => {
    const s = Math.abs(Math.sin(t * 4.2)); // nhún gót chờ khách: hai nhịp mỗi giây
    return { j: { spine: [-0.03 * k, 0, 0], head: [(-0.04 + 0.05 * s) * k, 0, 0] }, lift: 0.028 * s * k };
  },
  'lau-quay': (k, ben, t) => ({
    j: {
      // một tay thấp trước bụng lau vòng tròn nhỏ trên mặt quầy (cánh tay ≤ 0,3 rad, cẳng tay ≤ 0,55 — như thủ thư)
      ...tay(ben, [-0.3 * k, 0.1 * Math.sin(t * 5) * k, 0.12 * k], [-0.55 * k, 0.15 * Math.cos(t * 5) * k, 0]),
      spine: [0.06 * k, 0, 0],
      neck: [0.08 * k, 0, 0],
      head: [0.22 * k, 0.08 * ben * k, 0],
    },
  }),
  /* Mặc Ông (già, hiên Học Đường — ngoài buổi giảng) */
  'ngam-xa': (k, ben, t) => {
    const s = (0.7 + 0.3 * Math.sin(t * 0.9)) * ben; // ngắm xa: quay chậm một bên, hơi ngẩng
    return { j: { chest: [-0.03 * k, 0.1 * s * k, 0], neck: [-0.05 * k, 0.1 * s * k, 0], head: [-0.12 * k, 0.26 * s * k, 0] } };
  },
  /* Cầm Nương bục đàn (đang gảy — chỉ đầu / cổ, không đụng tay gảy): đầu nghiêng nhẹ theo nhạc, lắc chậm */
  'theo-nhac': (k, _ben, t) => ({
    j: { neck: [0.03 * k, 0, 0.05 * Math.sin(t * 1.3) * k], head: [(0.06 + 0.03 * Math.sin(t * 2.6)) * k, 0.05 * Math.sin(t * 0.7) * k, 0.12 * Math.sin(t * 1.3 + 0.4) * k] },
  }),
  /* Lão Canh (già, dừng trên đường — không lúc gõ mõ; tay để yên: tay cầm mõ / dùi) */
  'ngang-troi': (k) => ({
    j: { spine: [-0.04 * k, 0, 0], chest: [-0.08 * k, 0, 0], neck: [-0.14 * k, 0, 0], head: [-0.3 * k, 0, 0] },
  }),
  'uon-lung': (k, _ben, t) => {
    const s = 0.85 + 0.15 * Math.sin(t * 3); // ưỡn lưng mỏi: thân ngả ra sau, đầu hơi ngửa, thở ra
    return { j: { spine: [-0.18 * s * k, 0, 0], chest: [-0.14 * s * k, 0, 0], neck: [-0.06 * k, 0, 0], head: [-0.12 * k, 0, 0] }, lift: 0.012 * k };
  },
};

const kep = (v: number): number => Math.max(-RANH_MAX, Math.min(RANH_MAX, v));

/**
 * Cộng động tác rảnh [ten] (độ [k], phía [ben], giây [t]) vào [pose] tại chỗ. [giuTay] → bỏ góc khớp tay. Tên lạ / k = 0 → không
 * đổi. Trả về `true` nếu có cộng.
 */
export function themRanh(pose: Pose, ten: string | null, k: number, ben: number, t: number, giuTay = false): boolean {
  const kieu = ten ? RANH_XUONG[ten] : undefined;
  if (!kieu || !(k > 0)) return false;
  const g = kieu(Math.min(1, k), ben >= 0 ? 1 : -1, t);
  for (const [khop, v] of Object.entries(g.j) as [Joint, Euler3][]) {
    if (giuTay && KHOP_TAY.includes(khop)) continue;
    const e = pose.j[khop];
    for (let i = 0; i < 3; i++) e[i] = kep(e[i] + v[i]);
  }
  pose.lift += g.lift ?? 0;
  return true;
}
