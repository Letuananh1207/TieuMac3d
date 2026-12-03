import type * as THREE from 'three';
import type { DoMac } from './trangPhucRig';

/**
 * Hình dạng nhân vật, tách khỏi cách di chuyển. Mốc 5 sẽ có bản nạp từ file .glb
 * cùng hợp đồng này, nên bộ điều khiển không cần biết nhân vật là khối hình hay model thật.
 */
export interface Character {
  /** gốc: đặt vị trí trong sân */
  readonly root: THREE.Object3D;
  /** phần xoay theo hướng đi */
  readonly facing: THREE.Object3D;
  /**
   * Gọi mỗi khung hình. `speed` từ 0 (đứng) đến 1 (chạy hết tốc độ `RUN_SPEED`). `state` (không bắt buộc — nhân vật cũ bỏ
   * qua): nhảy, ngồi thiền, chào, đứng lâu (R-DIEU-5…8) để nhân vật chọn dáng.
   */
  animate(dt: number, speed: number, state?: CharacterState): void;
  /**
   * Màu cho hai bàn tay lúc nhìn từ mắt khi ngồi (R-DIEU-7): tay áo, viền cổ tay, da. Không bắt buộc — thiếu (model
   * .glb màu nướng trong ảnh) thì dùng `camera.firstPerson` của đặc tả.
   */
  readonly palette?: { sleeve: string; cuff: string; skin: string };
}

/** Một khung gảy đàn của nhạc công (R-NPC-9, V-289). Số do `zones/nhacCong.ts` tính từ bản nhạc theo đồng hồ thật. */
export interface GayDan {
  /** tay phải ở dây nào: 0 dây trầm sát người … 1 dây cao xa người (đã lướt mượt giữa hai nốt) */
  viTri: number;
  /** tay trái (theo sau tay phải, chậm) — cùng thang */
  viTriTrai: number;
  /** giây kể từ tiếng gảy gần nhất · tới tiếng gảy kế · lực nốt vừa gảy 0…1 · khoảng hai nốt (s) */
  sau: number;
  toi: number;
  luc: number;
  khoang: number;
  /** tay trái nhấn dây 0…1 và rung (−1…1, đã nhân độ) sau tiếng gảy */
  nhan: number;
  rung: number;
  /** thân lắc theo câu nhạc −1…1 */
  lac: number;
  /** 0 nhìn xuống dây … 1 ngước nhìn; góc quay đầu khi ngước (rad, dương = sang trái) */
  nhin: number;
  nhinGoc: number;
  /** mí trên khép 0…1 · chớp chậm (câu chậm) · đếm chớp (tăng → chớp ngay) */
  mi: number;
  cham: boolean;
  chop: number;
}

/** Trạng thái hành động do `PlayerController` tính (vật lý), nhân vật chỉ dựng dáng theo đó. */
export interface CharacterState {
  /** tốc độ thật (m/s) — đi bộ ≤ `WALK_SPEED`, chạy tới `RUN_SPEED` */
  mps: number;
  /** đang bay (nhảy) */
  air: boolean;
  /** vận tốc dọc (m/s, dương = đang lên) */
  vy: number;
  /** 0 → 1: đang ngồi xuống / đã ngồi thiền (mượt) */
  sit: number;
  /** ngồi quỳ trên gót (Tĩnh toạ tại chỗ / bồ đoàn — R-DIEU-7, R-VA-4, V-294) thay xếp bằng; nhân vật người chơi xương
   *  Mixamo. Giữ nguyên lúc đứng dậy (để dáng hạ dần) — nơi gọi đặt lại khi ngồi chỗ khác */
  quy?: boolean;
  /** 0 → 1 → 0: đang chắp tay chào */
  bow: number;
  /** giây đứng yên liên tục (không ngồi, không chào) — động tác khi đứng lâu */
  idle: number;
  /** đang cầm mõ (NPC Lão Canh — R-NPC-8): có = tay phải đưa mõ ra trước, tay trái giơ dùi cao `strike` (0 chạm mõ … 1 giơ
   *  cao). Không có = dáng thường. Không bắt buộc — nhân vật người chơi bỏ qua */
  strike?: number;
  /** đang gảy đàn (nhạc công `cam-nu` — R-NPC-9): có = ngồi, hai tay đưa ra trước đặt trên dây đàn; số 0…1 = tay phải
   *  nhấc lên (0 vừa gảy, 1 nhấc cao). Không có = dáng thường. Không bắt buộc — nhân vật người chơi bỏ qua */
  pluck?: number;
  /** nhạc công bục đàn gảy như người thật (R-NPC-9, V-289 — `zones/nhacCong.ts` tính, `gayDanNhac.ts` dựng): có thì thay
   *  dáng `pluck` (nhân vật xương Mixamo) — tay theo từng nốt, thân theo câu, đầu / mí nhìn dây hay ngước. Nhân vật khác bỏ qua */
  gay?: GayDan;
  /** đang ngồi xin (Tiểu Líu Lo — R-NPC-6, model cầm sẵn bát + gậy): 0…1 = trọng số dáng tay `xinDang.ts` (nhân với độ
   *  ngồi). Không có = dáng thường. Không bắt buộc — nhân vật khác bỏ qua */
  beg?: number;
  /** đang ngồi cưỡi hạc (R-HANH-5): `w` 0…1 = trọng số dáng cưỡi `cuoiDang.ts` (nhân với độ ngồi) thay ngồi xếp bằng;
   *  `pitch` = góc thân hạc (rad, âm = mũi ngẩng) — hông theo lưng hạc. Không có = dáng thường. Nhân vật khác bỏ qua */
  ride?: { w: number; pitch: number };
  /** đang diễn biểu cảm (R-BIEU-2): mã (`zones/bieuCam.ts`), giây đã diễn `t`, thời lượng `len` (`Infinity` = giữ). Không
   *  có = không diễn. Không bắt buộc — nhân vật không biết mã thì bỏ qua (đứng thường) */
  emote?: { id: string; t: number; len: number };
  /** đang diễn động tác làm vườn (R-VUON-13): mã `player/lamVuonDang.ts` (`gieo` · `tuoi` · `bat` · `nho` · `bon` · `thu`), giây
   *  đã diễn `t`, thời lượng `len`. Không có = không diễn. Không bắt buộc — nhân vật không biết thì bỏ qua */
  work?: { id: string; t: number; len: number };
  /** đang cầm công cụ vườn (chưa diễn): mã việc như `work.id` → hiện đồ cầm tay (bình tưới, túi hạt…). Không có = tay không */
  hold?: string;
  /** NPC biết đi đứng yên (tiểu nhị ở quầy — R-TRA-1, R-NPC-10): góc quay đầu nhìn người chơi (`lookYaw`), `null` = không nhìn.
   *  Không có = không nhìn. Nhân vật người chơi bỏ qua */
  look?: number | null;
  /** số lần gật (R-NPC-10): tăng lên 1 → gật một cái + chớp. Không có = không gật */
  nod?: number;
  /** NPC (R-NPC-15, V-276): thân quay thêm quanh hông (rad, dương = sang trái) — quay cả thân nhìn người chơi trong khi nơi
   *  ghép vẫn giữ `facing` theo đường / việc. Không có = 0. Nhân vật người chơi bỏ qua */
  than?: number;
  /** NPC (R-NPC-15): động tác rảnh xương đang diễn (`ranhXuong.ts` — tên, độ 0…1, phía ±1); `giuTay` = không đụng khớp tay.
   *  Nơi gọi lo lịch + tắt khi đi / làm việc. Không có = không. Nhân vật người chơi bỏ qua */
  ranh?: { ten: string | null; k: number; ben: number; giuTay?: boolean };
  /** Lão Canh đi tuần (V-292 — `goMoDi.ts`): tay dùi đung đưa ít, gõ mõ theo nhịp bước, hông lắc, đầu gật theo bước. Chỉ khi
   *  không gõ đầu giờ (`strike`). Nhân vật khác bỏ qua */
  diGoMo?: boolean;
  /** **Đầu ra** (V-300, chỉ khi `diGoMo`): số cú gõ mõ khi đi đã gõ — nhân vật tăng mỗi lần dùi chạm mõ lúc đang bước (nơi ghép
   *  so với khung trước để phát tiếng gõ nhỏ). Nhân vật khác không đụng */
  goDi?: number;
  /** **Đầu ra** (V-302, chỉ khi `diGoMo`): hệ số tốc độ bước khung này (≈ 0,6 lúc gõ — khựng bước, > 1 chút giữa hai lần gõ;
   *  trung bình theo quãng = 1) — nơi ghép đưa vào `RouteWalker` cho chân không trượt. Nhân vật khác không đụng */
  nhipDi?: number;
}

/** Nhân vật có đồ cầm tay làm vườn (`glbCharacter`, đệ tử khối): miệng bình tưới (thế giới) + hướng tia; không cầm bình → false. */
export interface ToolTip {
  toolTip(out: THREE.Vector3, dir?: THREE.Vector3): boolean;
}

/** tên đĩa bóng giả dưới chân nhân vật (`glbCharacter`, đệ tử khối) */
export const GROUND_SHADOW = 'bong-gia';

/** Bật / tắt đĩa bóng giả dưới chân — tắt khi nhân vật ngồi trên lưng hạc (R-HANH-5: đĩa nằm trên lưng hạc trông như tấm lót). */
export function showGroundShadow(c: Character, on: boolean): void {
  const s = c.root.getObjectByName(GROUND_SHADOW);
  if (s) s.visible = on;
}

export const hasToolTip = (c: Character): c is Character & ToolTip => typeof (c as Partial<ToolTip>).toolTip === 'function';

/**
 * Nhân vật mặc được đồ (trang phục R-TP-3 / R-TP-6 — nhân vật xương Mixamo, `trangPhucRig.ts`). Không bắt buộc trong
 * `Character` (đệ tử khối, gấu không mặc). `wear(slot, null)` = cởi về lưới gốc; `false` = không mặc được.
 */
export interface MacDo {
  wear(slot: string, item: DoMac | null): Promise<boolean>;
  /** vị trí → mã món đang mặc */
  readonly worn: ReadonlyMap<string, string>;
  /** vị trí của món ở chỗ tia trúng (chạm món trên người ở thẻ nhân vật — R-TP-3, V-254); không phải món → `null` */
  slotAt(hit: THREE.Intersection): string | null;
}

export const canWear = (c: Character): c is Character & MacDo => typeof (c as Partial<MacDo>).wear === 'function';
