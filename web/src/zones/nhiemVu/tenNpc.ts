/**
 * Tên NPC hiển thị ở mọi cảnh (sổ nhiệm vụ, khung góc màn, thông báo, bản đồ — việc phụ / đích ở cảnh khác): lấy từ lời thoại
 * (tên khung thoại) — không bao giờ hiện mã thô. Thuần.
 */
import { CHU_TRO_DIALOGS } from '../chuTroThoai';
import { LONG_CUNG_DIALOGS } from '../longCungThoai';
import { npcDisplayName } from '../mapHover';
import { trucOngDialog } from '../trucLamThoai';

export function tenNpcMoiCanh(id: string): string | undefined {
  return npcDisplayName(id) ?? [...LONG_CUNG_DIALOGS, ...CHU_TRO_DIALOGS, trucOngDialog({})].find((d) => d.npc === id)?.name;
}
