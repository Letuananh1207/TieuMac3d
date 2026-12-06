/**
 * Ghép vòng học theo vùng (R-VONG-1…7, V-353): thoại thầy Thung Trúc (`zones/vongHocThoai.ts`) — "Hỏi chuyện" đọc **Sổ tiến độ**
 * HSK 1, HSK 2 từ khoá học đã nạp (`lopHoc.ts` — `getCourse` / ví thử) + từ đã gặp (từ đã học ∪ từ nhặt qua thẻ vật).
 * Học đường tre (chỗ giảng), màn lớp 4 bước, 2 trò tre: chờ concept / thiết kế — khi có thì thêm ở đây (giảng → trò → thử thách →
 * thi lên cấp, thao tác `courseAct` `tro` / `thu-thach` đã có ở `lopHoc.ts`). `main.ts` chỉ gọi `dialog`.
 */
import type { Dialog } from './zones/dialogs';
import type { KhoaLuu } from './zones/lopHoc';
import { CAU_SO, loiSoTienDo, THAY_THUNG_TRUC } from './zones/vongHocThoai';

export interface VongHocHost {
  /** khoá học đã nạp (gồm dấu ấn) */
  khoa(): KhoaLuu;
  /** từ đã gặp (R-VONG-4) */
  daGap(): ReadonlySet<string>;
}

export class VongHoc {
  constructor(private readonly host: VongHocHost) {}

  /** Thoại thầy vùng: câu Sổ tiến độ thay theo tiến độ lúc mở (R-VONG-5); NPC khác → như [base]. */
  dialog(npcId: string, base: Dialog | undefined): Dialog | undefined {
    if (!base || npcId !== THAY_THUNG_TRUC || base.npc !== npcId) return base;
    const text = loiSoTienDo(this.host.khoa(), this.host.daGap());
    return { ...base, lines: base.lines.map((l) => (l.id === CAU_SO ? { ...l, text } : l)) };
  }
}
