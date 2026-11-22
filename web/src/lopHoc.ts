/**
 * Ghép Học Đường (lớp học trên núi — V-206 phần B4): thoại Mặc Ông ở lớp. Hiện chỉ có câu tạm "Lớp đang chuẩn bị khoá HSK"
 * (`zones/lopHocThoai.ts`); phần A (dữ liệu khoá `zones/lopHoc.ts`) + C (màn đăng ký / lộ trình / kiểm tra) sẽ nối việc mở khoá
 * học vào đây — `main.ts` chỉ gọi `dialog`.
 */
import type { Dialog } from './zones/dialogs';
import { thoaiLopHoc } from './zones/lopHocThoai';

export class LopHoc {
  /** Thoại của NPC `npcId` sau khi thêm phần lớp học (Mặc Ông); NPC khác / không có thoại → như `base`. */
  dialog(npcId: string, base: Dialog | undefined): Dialog | undefined {
    return base && base.npc === npcId ? thoaiLopHoc(base) : base;
  }
}
