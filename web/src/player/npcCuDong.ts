/**
 * Cử động cả thân cho chủ trò Long Cung model tĩnh (V-274, R-NPC-12): góc các khớp lớn code (`npcUon.ts` — thân, đầu, tay /
 * càng, chân, đuôi) mỗi khung = **động liên tục** (thở lắc lư, gật gù, nhún nhịp, đuôi quạt…) + **động tác rảnh** ngẫu nhiên
 * mỗi 4–9 s (`LichRanh`, vào / ra mượt) + phản ứng (quay đầu về người chơi, gật theo câu thoại, giơ càng / mời tay khi nói).
 * Mọi góc kẹp trong `GIOI_HAN` (đo bằng ảnh uốn 1,5× không xé lưới). Thuần — test `npcCuDong.test.ts`.
 */
import { CU_CHI, RANH_TRANG_TRI, type KieuRanh } from './cuChi';
import type { GocKhop, KhopTen } from './npcUon';

export type { KieuRanh };

/** Chủ trò Long Cung có cử động model riêng ở đây (`BANG`). */
const LONG_CUNG = ['quy-thua-tuong', 'cua-tuong', 'tom-binh', 'long-nu', 'long-vuong'] as const;

/**
 * Động tác rảnh mỗi NPC (2–3 kiểu) — **lấy từ bảng chung `CU_CHI`** (R-NPC-15, V-276; nội dung giữ nguyên V-274). Lính Tôm Binh
 * trang trí: chỉ quạt đuôi (`KIEU_RANH_IM` = `RANH_TRANG_TRI`).
 */
export const KIEU_RANH: Readonly<Record<string, readonly KieuRanh[]>> = Object.fromEntries(LONG_CUNG.map((id) => [id, CU_CHI[id].ranh]));
export const KIEU_RANH_IM: readonly KieuRanh[] = RANH_TRANG_TRI;

/** Khoảng nghỉ giữa hai động tác rảnh (s), thời gian vào / ra (s). */
export const NGHI = { min: 4, max: 9 };
export const VAO_RA = 0.6;

/** Biên độ tối đa mỗi khớp (rad; `ty` m) — kẹp cuối cùng, kể cả khi cộng dồn nhiều lớp động. */
export const GIOI_HAN: Readonly<Record<KhopTen, GocKhop>> = {
  than: { x: 0.08, y: 0.16, z: 0.12, ty: 0.05 },
  dau: { x: 0.14, y: 0.35, z: 0.14 },
  tayP: { x: 0.35, y: 0.1, z: 0.4 },
  tayT: { x: 0.35, y: 0.1, z: 0.4 },
  chanP: { x: 0.06, y: 0.06, z: 0.08 },
  chanT: { x: 0.06, y: 0.06, z: 0.08 },
  duoi: { x: 0.3, y: 0.2, z: 0.1 },
};

/**
 * Giới hạn riêng (V-339): Long Vương đứng trên đài cao cúi đầu nhìn người chơi (tới 25° — `gocCui`) — đầu rồng + râu đo uốn
 * 0,42 rad không xé (cổ dài, râu dài xoè hai bên không chạm vai); thân cúi theo khẽ.
 */
export const GIOI_HAN_RIENG: Readonly<Record<string, Partial<Record<KhopTen, GocKhop>>>> = {
  'long-vuong': { dau: { x: 0.42, y: 0.35, z: 0.14 } },
};

/** Giới hạn khớp [ten] của NPC [id]. Thuần. */
export const gioiHan = (ten: KhopTen, id?: string): GocKhop => (id && GIOI_HAN_RIENG[id]?.[ten]) || GIOI_HAN[ten];

const smooth = (v: number): number => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};

/** Độ vào / ra mượt của động tác dài [dai] lúc [t] giây từ đầu (0 ngoài khoảng, 1 giữa). Thuần. */
export function baoRanh(t: number, dai: number): number {
  if (!(t >= 0 && t <= dai)) return 0;
  const r = Math.min(VAO_RA, dai / 2);
  return smooth(t / r) * smooth((dai - t) / r);
}

/** Số ngẫu nhiên có hạt giống (mulberry32) — mỗi NPC một chuỗi riêng, lệch pha. */
function rng(seed: number): () => number {
  let a = Math.floor(Math.abs(seed) * 1e4) >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Động tác rảnh đang chạy: tên (`null` = đang nghỉ), độ 0…1, phía ±1. */
export interface Ranh {
  ten: string | null;
  k: number;
  ben: number;
}

/**
 * Lịch động tác rảnh: nghỉ ngẫu nhiên `NGHI` → một kiểu ngẫu nhiên (không lặp liền kiểu trước nếu có kiểu khác) → nghỉ…
 * Hạt giống khác → nhịp khác (các NPC không động cùng lúc).
 */
export class LichRanh {
  private readonly r: () => number;
  private cho: number;
  private dang: KieuRanh | null = null;
  private t = 0;
  private ben = 1;
  private truoc = -1;

  constructor(
    seed: number,
    private readonly kieu: readonly KieuRanh[],
  ) {
    this.r = rng(seed);
    this.cho = NGHI.min + this.r() * (NGHI.max - NGHI.min);
  }

  update(dt: number): Ranh {
    if (!this.kieu.length) return { ten: null, k: 0, ben: 1 };
    if (this.dang) {
      this.t += dt;
      if (this.t >= this.dang.dai) {
        this.dang = null;
        this.cho = NGHI.min + this.r() * (NGHI.max - NGHI.min);
      }
    } else if ((this.cho -= dt) <= 0) {
      let i = Math.floor(this.r() * this.kieu.length) % this.kieu.length;
      if (i === this.truoc && this.kieu.length > 1) i = (i + 1) % this.kieu.length;
      this.truoc = i;
      this.dang = this.kieu[i];
      this.t = 0;
      this.ben = this.r() < 0.5 ? -1 : 1;
    }
    return this.dang ? { ten: this.dang.ten, k: baoRanh(this.t, this.dang.dai), ben: this.ben } : { ten: null, k: 0, ben: this.ben };
  }
}

/** Trạng thái đầu vào mỗi khung. */
export interface TrangThaiDong {
  /** giây (đã lệch pha theo NPC) */
  t: number;
  ranh: Ranh;
  /** 0…1 đang nói (mượt) */
  noi: number;
  /** góc đầu dẫn về người chơi (rad, dương = sang +x) — thân đang quay theo sau */
  dauYaw: number;
  /** 0…1 nhịp gật khi sang câu thoại mới */
  gat: number;
  /** lính trang trí: đứng nghiêm hơn (biên độ nền nửa) */
  im: boolean;
  /** góc cúi nhìn người chơi (rad, dương = cúi — `gocCui`, V-339); thiếu = 0 */
  cui?: number;
}

/** Kẹp một góc khớp theo giới hạn (của NPC [id] nếu có riêng). Thuần. */
export function kepGoc(ten: KhopTen, g: GocKhop, id?: string): GocKhop {
  const h = gioiHan(ten, id);
  const k = (v: number, m: number): number => Math.max(-m, Math.min(m, v));
  const ra: GocKhop = { x: k(g.x, h.x), y: k(g.y, h.y), z: k(g.z, h.z) };
  if (g.ty !== undefined) ra.ty = k(g.ty, h.ty ?? 0);
  return ra;
}

const S = (hz: number, t: number, pha = 0): number => Math.sin(2 * Math.PI * hz * t + pha);
const ranhK = (r: Ranh, ten: string): number => (r.ten === ten ? r.k : 0);

type Dong = Partial<Record<KhopTen, GocKhop>>;

/** Quy Thừa Tướng: gật gù chậm như nghe nhạc, lắc lư dồn trọng tâm, tay đung đưa; rảnh nghiêng / quay đầu / nâng tay vuốt râu. */
function quy(s: TrangThaiDong): Dong {
  const { t, ranh: r, noi } = s;
  const thanZ = 0.03 * S(0.22, t);
  const ngh = ranhK(r, 'nghieng') * r.ben;
  const quay = ranhK(r, 'quay') * r.ben;
  const vuot = ranhK(r, 'vuot');
  return {
    than: { x: 0.01 * S(0.44, t), y: 0.02 * S(0.13, t), z: thanZ },
    dau: {
      x: 0.035 + 0.035 * S(0.5, t) + 0.07 * s.gat + 0.025 * noi * S(1.6, t) + 0.5 * (s.cui ?? 0),
      y: s.dauYaw + 0.28 * quay,
      z: -0.5 * thanZ + 0.11 * ngh + 0.02 * S(0.25, t, 1),
    },
    tayP: { x: 0.04 * S(0.4, t) - 0.26 * vuot, y: 0, z: 0.1 * vuot },
    tayT: { x: 0.04 * S(0.4, t, 2.1), y: 0, z: -0.015 * S(0.22, t) },
  };
}

/** Cua Tướng: nhún nhịp nhanh, hai càng giơ hạ lệch nhịp, chân đạp nhẹ; rảnh giơ càng chào / nhịp càng đếm / nhún mạnh. */
function cua(s: TrangThaiDong): Dong {
  const { t, ranh: r, noi } = s;
  const chao = Math.max(ranhK(r, 'chao'), noi);
  const dem = ranhK(r, 'dem');
  const nhun = ranhK(r, 'nhun');
  const nhip = 0.5 + 0.5 * S(1.4, t);
  return {
    than: { x: 0.015 * S(1.4, t), y: 0.03 * S(0.2, t), z: 0.02 * S(0.7, t), ty: -0.016 * nhip - 0.035 * nhun * Math.abs(S(1.25, t)) },
    tayP: { x: 0, y: 0, z: 0.06 * S(0.9, t) - 0.22 * chao + 0.08 * chao * S(2.6, t) + 0.08 * dem * S(2, t) },
    tayT: { x: -0.15 * dem * Math.abs(S(2, t, 1.6)), y: 0, z: 0.05 * S(0.9, t, 1.7) + 0.06 * dem },
    chanP: { x: 0, y: 0, z: -0.025 * nhip },
    chanT: { x: 0, y: 0, z: 0.025 * (0.5 + 0.5 * S(1.4, t, 1.2)) },
  };
}

/** Tôm Binh: thân uốn nhẹ, đuôi quạt nhịp nhàng, tay vẫy khẽ; rảnh ngó nghiêng / vẫy tay / quạt đuôi mạnh. Lính: nghiêm hơn. */
function tom(s: TrangThaiDong): Dong {
  const { t, ranh: r, noi } = s;
  const a = s.im ? 0.5 : 1;
  const ngo = ranhK(r, 'ngo') * r.ben;
  const vay = Math.max(ranhK(r, 'vay'), noi);
  const duoi = ranhK(r, 'duoi');
  return {
    than: { x: 0.02 * a * S(0.7, t), y: 0.12 * ngo, z: 0.03 * a * S(0.35, t) + 0.1 * ngo },
    tayP: { x: 0, y: 0, z: 0.05 * a * S(0.6, t) - 0.3 * vay + 0.1 * vay * S(2.8, t) },
    tayT: { x: 0, y: 0, z: -0.05 * a * S(0.6, t, 1.4) },
    duoi: { x: 0.12 * a * S(0.8, t) + 0.14 * duoi * S(2.5, t), y: 0.07 * a * S(0.4, t, 0.7), z: 0 },
  };
}

/** Long Nữ: lắc lư duyên, đầu nghiêng nhẹ, hai tay áo nhấc lên hạ xuống như mời; rảnh mời tay / nghiêng đầu / xoay người. */
function longNu(s: TrangThaiDong): Dong {
  const { t, ranh: r, noi } = s;
  const moi = Math.max(ranhK(r, 'moi'), 0.7 * noi);
  const ngh = ranhK(r, 'nghieng') * r.ben;
  const xoay = ranhK(r, 'xoay') * r.ben;
  const nang = 0.5 + 0.5 * S(0.3, t);
  return {
    than: { x: 0, y: 0.04 * S(0.11, t) + 0.1 * xoay, z: 0.025 * S(0.18, t) },
    dau: { x: 0.02 * S(0.23, t) + 0.05 * s.gat + 0.5 * (s.cui ?? 0), y: s.dauYaw - 0.05 * xoay, z: 0.05 * S(0.18, t, 0.8) + 0.1 * ngh },
    tayP: { x: -0.06 * moi, y: 0, z: -0.06 * nang - 0.14 * moi * (0.6 + 0.4 * S(0.8, t)) },
    tayT: { x: -0.06 * moi, y: 0, z: 0.06 * (0.5 + 0.5 * S(0.3, t, 1.1)) + 0.14 * moi * (0.6 + 0.4 * S(0.8, t, 0.5)) },
  };
}

/**
 * Long Vương (V-332, V-339 — người dùng: "mắt và hành động chưa sống động như các nhân vật cùng map"): uy nghi nhưng sống —
 * thở sâu (ngực nhô, vai nhún ~6 s), lắc lư dồn trọng tâm, đầu gật gù + nghiêng khẽ, đầu thong thả nhìn quanh khi không ai
 * (đầu dẫn về người chơi trong tầm liếc), **cúi nhìn người chơi dưới đài** (`cui` — đầu 70 %, thân cúi theo); rảnh: vuốt râu rồng
 * (tay áo phải lên trước ngực, vuốt nhịp), chắp tay áo trước bụng (gật khẽ), ngắm xa + **phất tay áo** trái ra (xoay thân,
 * ngẩng); nói: tay áo phải đưa ra giảng theo nhịp, đầu gật theo lời. Râu rồng hai bên đung đưa riêng (`npcUon.ts`).
 */
function longVuong(s: TrangThaiDong): Dong {
  const { t, ranh: r, noi } = s;
  const vuot = ranhK(r, 'vuot-rau');
  const chap = ranhK(r, 'chap-tay');
  const ngam = ranhK(r, 'ngam-xa') * r.ben;
  const phat = Math.abs(ngam);
  const giang = noi * (1 - vuot) * (1 - chap);
  const cui = s.cui ?? 0;
  const tho = S(0.16, t);
  // nhìn quanh thong thả (hai nhịp chậm lệch nhau — không lặp đều), tắt dần khi đang nói / đang dẫn về người chơi
  const quanh = 0.12 * S(0.05, t) * (0.6 + 0.4 * S(0.021, t, 1.3)) * (1 - noi) * (1 - Math.min(1, Math.abs(s.dauYaw) * 6));
  return {
    than: {
      x: 0.02 * tho + 0.12 * cui + 0.015 * giang * S(0.6, t),
      y: 0.04 * S(0.07, t) + 0.12 * ngam,
      z: 0.025 * S(0.11, t),
      ty: 0.012 * tho,
    },
    dau: {
      x: 0.035 * S(0.19, t) + 0.08 * s.gat + 0.06 * vuot + 0.05 * chap * S(0.5, t) - 0.07 * phat + 0.035 * noi * S(1.1, t) + 0.7 * cui,
      y: s.dauYaw + 0.1 * ngam + quanh,
      z: 0.04 * S(0.1, t, 0.7) + 0.03 * giang * S(0.55, t, 1),
    },
    tayP: {
      x: 0.05 * S(0.16, t) - 0.32 * vuot - 0.26 * chap - 0.22 * giang + 0.07 * giang * S(0.9, t),
      y: 0,
      z: 0.2 * vuot + 0.15 * chap - 0.12 * giang + 0.06 * vuot * S(0.7, t) + 0.04 * giang * S(0.9, t, 1),
    },
    tayT: {
      x: 0.05 * S(0.16, t, 1.9) - 0.26 * chap + 0.08 * phat,
      y: 0,
      z: 0.03 * S(0.13, t, 0.4) - 0.15 * chap + 0.22 * phat * (0.85 + 0.15 * S(1.2, t)),
    },
  };
}

const BANG: Readonly<Record<string, (s: TrangThaiDong) => Dong>> = {
  'quy-thua-tuong': quy,
  'cua-tuong': cua,
  'tom-binh': tom,
  'long-nu': longNu,
  'long-vuong': longVuong,
};

/** Góc các khớp lớn của NPC [id] lúc [s] (đã kẹp `GIOI_HAN`); NPC không có trong bảng → `{}`. Thuần. */
export function cuDong(id: string, s: TrangThaiDong): Dong {
  const f = BANG[id];
  if (!f) return {};
  const ra: Dong = {};
  for (const [ten, g] of Object.entries(f(s)) as [KhopTen, GocKhop][]) ra[ten] = kepGoc(ten, g, id);
  return ra;
}

/** Góc đầu dẫn về người chơi: lệch [lech] (rad, hướng tới − hướng thân) kẹp ±`GIOI_HAN.dau.y`·0,8. Thuần. */
export const dauDan = (lech: number): number => Math.max(-0.28, Math.min(0.28, lech));
