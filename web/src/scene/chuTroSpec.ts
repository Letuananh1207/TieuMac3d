/**
 * Chỗ chủ trò Long Cung (V-264, concept `design/concept/chu-tro-cung-ngoc/`, phiếu
 * `docs/phieu_thiet_ke/2026-11-24-concept-chu-tro-cung-ngoc.md`): mỗi chỗ vào trò từ vựng (R-TRO-1) là NPC chủ trò + **cụm vật
 * đặc trưng** dựng bằng khối + **bong bóng biểu tượng** (hình vẽ, không chữ — R-HUD-4) nổi trên đầu NPC + **vòng cát sáng**
 * dưới chân. Thuần dữ liệu (không three) — `parts/chuTro.ts` gộp vào `SceneSpec`, `vat_chu_tro.ts` dựng. Rỗng = cảnh cũ.
 * NPC đặt ở `npcs[]` của đặc tả (thế khối `player/npcLongCung.ts`, có model thì dùng model).
 */

/**
 * Kiểu cụm: `ben-cau` Bến Câu (bến gỗ, giỏ cá, lưới, đèn cá chép — Câu cá) · `hang-ca` Hang Cá (ba hang đỏ / lam / lục có
 * cờ, máng bi, trống — Đưa cá) · `an-ngoc` Án Ngọc (quầy ngọc, giá chuỗi, rương, đèn ngọc, thảm tím — Xâu ngọc) ·
 * `bai-trai` Bãi Trai (ba vỏ trai, ốc loa, đá, vòng sóng âm — Mò ngọc trai, sắp mở).
 */
export const CHU_TRO_KIEU = ['ben-cau', 'hang-ca', 'an-ngoc', 'bai-trai'] as const;
export type ChuTroKieu = (typeof CHU_TRO_KIEU)[number];

/** Các chỗ chủ trò cách nhau ít nhất (m) — đọc được từng chỗ, không chồng cụm vật. */
export const CHU_TRO_CACH = 8;

/**
 * Một cụm: (x, z) = chỗ NPC chính đứng (tâm vòng cát sáng, dưới bong bóng); vật đặt theo hệ của cụm — NPC nhìn về +z khi
 * `rotY` = 0 (độ, tuỳ ý — vật cản chỉ là vòng tròn). `vong` màu vòng cát sáng (mỗi trò một màu).
 */
export interface ChuTroCumSpec {
  kieu: ChuTroKieu;
  x: number;
  z: number;
  rotY?: number;
  vong: string;
  /**
   * cụm đứng trên sàn cao `san` m (V-275 — Quy Thừa Tướng ngồi trên sàn gỗ Thuỷ Tạ): vật, vòng cát sáng, bong bóng nâng theo;
   * Bến Câu bỏ bến gỗ riêng (sàn đã là bến). Thiếu / 0 = trên mặt đất như cũ.
   */
  san?: number;
}

/** Bảng màu vật của các cụm (phiếu: gỗ `#B0784A`, hang `#E0594F` · `#3F8FD0` · `#4FA66A`, trai trong `#F2C6C2` / ngoài `#F4E9DC`). */
export interface ChuTroMau {
  go: string;
  goSam: string;
  tre: string;
  caChep: string;
  phao: string;
  den: string;
  hang: [string, string, string];
  da: string;
  rao: string;
  trong: string;
  an: string;
  vien: string;
  tham: string;
  ngoc: [string, string, string, string];
  vang: string;
  traiNgoai: string;
  traiTrong: string;
  oc: string;
  dem: string;
}

export interface ChuTroSpec {
  cum: ChuTroCumSpec[];
  mau: ChuTroMau;
  /** bán kính vòng cát sáng (m) */
  vongR: number;
  /** độ cao tâm bong bóng biểu tượng trên mặt đất (m) — ngay trên đầu NPC */
  bongY: number;
  /** đường kính bong bóng (m) */
  bongD: number;
}

export const DEFAULT_CHU_TRO: ChuTroSpec = {
  cum: [],
  mau: {
    go: '#b0784a',
    goSam: '#7a5232',
    tre: '#c9a25e',
    caChep: '#f08a3c',
    phao: '#e0453a',
    den: '#f4a261',
    hang: ['#e0594f', '#3f8fd0', '#4fa66a'],
    da: '#a9b2b0',
    rao: '#f08a7e',
    trong: '#c0503e',
    an: '#5a3a2a',
    vien: '#f4e9dc',
    tham: '#c9b3e3',
    ngoc: ['#f6b9c8', '#9fd0f0', '#f5dc7a', '#c9a6e8'],
    vang: '#d4a64a',
    traiNgoai: '#f4e9dc',
    traiTrong: '#f2c6c2',
    oc: '#f1d6c6',
    dem: '#2f8f8a',
  },
  vongR: 1.25,
  bongY: 3.1,
  bongD: 1.1,
};

/** Kiểm chéo: hai chỗ cách nhau ≥ `CHU_TRO_CACH` m, mỗi kiểu tối đa một chỗ. */
export function checkChuTro(s: ChuTroSpec): string[] {
  const out: string[] = [];
  s.cum.forEach((a, i) => {
    s.cum.slice(i + 1).forEach((b, j) => {
      const d = Math.hypot(a.x - b.x, a.z - b.z);
      if (d < CHU_TRO_CACH) out.push(`chuTro.cum[${i}] "${a.kieu}" cách chuTro.cum[${i + 1 + j}] "${b.kieu}" ${d.toFixed(1)} m — cần ≥ ${CHU_TRO_CACH} m`);
      if (a.kieu === b.kieu) out.push(`chuTro.cum: kiểu "${a.kieu}" lặp`);
    });
  });
  if (!(s.vongR > 0)) out.push('chuTro.vongR: cần > 0');
  return out;
}
