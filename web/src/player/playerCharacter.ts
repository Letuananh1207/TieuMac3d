import { createBlockCharacter } from './blockCharacter';
import type { Character } from './character';
import { createChibiCharacter, DE_TU, TIEU_MAC } from './chibiCharacter';
import { createDiscipleCharacter } from './discipleCharacter';
import { loadGlbCharacter } from './glbCharacter';
import { npcModelUrl } from './npc';

/**
 * Model nhân vật AI: `design/models/nhan-vat.glb` (phiên thiết kế / người dùng đặt — docs/ai3d.md). Vite gói file
 * vào bản build (chạy offline); không có file → `undefined`.
 */
const MODELS = import.meta.glob('../../../design/models/nhan-vat.glb', { query: '?url', import: 'default', eager: true });
export const PLAYER_MODEL_URL = Object.values(MODELS)[0] as string | undefined;

/** Model nhân vật chính nữ (R-NV-4): `design/models/nhan-vat-nu.glb` — chưa có (chờ concept + Tripo) → `undefined`, dùng model nam. */
const MODELS_NU = import.meta.glob('../../../design/models/nhan-vat-nu.glb', { query: '?url', import: 'default', eager: true });
export const PLAYER_MODEL_NU_URL = Object.values(MODELS_NU)[0] as string | undefined;

/** Giới tính nhân vật chính (như `Gender` ở `zones/gioiTinh.ts` — player không import zones). */
export type PlayerGender = 'nam' | 'nu';

/** Model mặc định theo giới (R-NV-4): nữ chưa có file → model nam. Thuần — test truyền [nu] / [nam]. */
export function genderModelUrl(gender: PlayerGender, nam = PLAYER_MODEL_URL, nu: string | null | undefined = PLAYER_MODEL_NU_URL): string | undefined {
  return gender === 'nu' ? (nu ?? nam) : nam;
}

let baoThieuNu = false;

/** Mã `?nhan-vat=` dựng bằng code (không phải file `.glb`). */
const BUILT_IN = new Set(['gau', 'khoi', 'tieu-mac', 'chibi']);

/**
 * Model `.glb` của nhân vật chính theo `?nhan-vat=<mã>`: mã có file `design/models/<mã>.glb` (vd. `thu-thu` — thử dáng xương
 * Mixamo trước khi có bản Tripo của nhân vật chính) → file đó; còn lại → `nhan-vat.glb`. Trang thế (gõ mõ, gảy đàn) dùng chung.
 */
export function playerModelUrl(choice: string | null, gender: PlayerGender = 'nam'): string | undefined {
  const base = genderModelUrl(gender);
  if (gender === 'nu' && !PLAYER_MODEL_NU_URL && !baoThieuNu) {
    baoThieuNu = true;
    console.info('Nhân vật nữ: chưa có design/models/nhan-vat-nu.glb — tạm dùng model nam (R-NV-4).');
  }
  if (choice && !BUILT_IN.has(choice)) return npcModelUrl(choice) ?? base;
  return base;
}

/**
 * Nhân vật người chơi. `choice` (tham số URL `?nhan-vat=`): không có / khác = model AI `.glb` (mặc định — người dùng
 * chọn 2026-11-14: "dùng mô hình glb trước"; lỗi nạp hoặc không có file → đệ tử khối, quyết định 0003),
 * `chibi` = đệ tử chibi dựng bằng code (`docs/tasks/2026-11-12-nhan-vat-chibi.md`), `tieu-mac` = Tiểu Mặc (NPC, xem
 * thử), `khoi` = đệ tử khối, `gau` = gấu khối cũ, `<mã>` có file `design/models/<mã>.glb` = model đó (`playerModelUrl`).
 * Model có xương Mixamo dựng dáng nhân vật chính (`opts.player`: hoạt bát, tay buông đo từ xương). `gender` chọn model theo giới
 * (R-NV-4 — nữ chưa có file → model nam).
 */
export async function createPlayerCharacter(choice: string | null, gender: PlayerGender = 'nam'): Promise<Character> {
  if (choice === 'gau') return createBlockCharacter();
  if (choice === 'khoi') return createDiscipleCharacter();
  if (choice === 'tieu-mac') return createChibiCharacter(TIEU_MAC);
  if (choice === 'chibi') return createChibiCharacter(DE_TU);
  const url = playerModelUrl(choice, gender);
  if (!url) return createDiscipleCharacter();
  try {
    return await loadGlbCharacter(url, { player: true });
  } catch (e) {
    console.warn('Không nạp được nhân vật .glb — dùng đệ tử khối.', e);
    return createDiscipleCharacter();
  }
}
