/**
 * Thoại nhiệm vụ (R-NHIEM-1, 5, 6, 7): chèn lựa chọn + câu vào khung thoại NPC có sẵn — không giao diện mới.
 * - **Mặc Ông** (Học Đường, trấn): chọn / đổi mục tiêu (3 trang lựa chọn), "Việc của con bây giờ là gì ạ?" (nói bước hiện tại), trả
 *   chương → danh hiệu; việc phụ của Mặc Ông nằm trong câu "việc".
 * - **Tiểu Mặc**: chưa chọn mục tiêu → nhắc lên gặp Mặc Ông.
 * - **NPC có việc phụ**: "Có việc gì cần giúp không?" (nhận) · "Việc … xong rồi" (trả) · "Việc …" (xem tiến độ, câu đố).
 *   Chủ trò đã có 4 lựa chọn (Chơi · Cách chơi · Đổi quà · Tạm biệt — R-NPC-12) → lựa chọn việc **thay chỗ "Cách chơi"**, "Cách
 *   chơi" lùi vào câu việc (kế hoạch Q5).
 * Lời theo xưng hô của NPC (`{goi}` thay sau — `xungHoDialog`); chữ Việt (R-HUD-4). Thuần.
 */
import type { Dialog, DialogChoice, DialogLine } from '../dialogs';
import type { ViecTaiNpc } from '../thoaiGon';
import { MAC_ONG_NV } from './chuong';
import { laMucTieu, tenCapNv, type MucTieu } from './kieu';
import type { NhiemVuLuu } from './luu';
import { chuongDangLam, danhHieu, dauNpc, viecCuaNpc, xemTuyen, type ChuongXem, type TienDo, type ViecXem } from './trangThai';

export const TRAN_NV = 'tong-mon';
const TIEU_MAC = 'tieu-mac';

type NvChon = NonNullable<DialogChoice['nv']>;
const nvChon = (text: string, nv: NvChon): DialogChoice => ({ text, next: null, action: 'nhiem-vu', nv });
const DONG = (text: string): DialogChoice => ({ text, next: null });

/** Chèn [c] trước lựa chọn đóng cuối của câu mở đầu; câu đã ≥ 4 lựa chọn và có "Cách chơi" → thay "Cách chơi" (trả về lựa chọn bị thay). */
function chen(line: DialogLine, c: DialogChoice): { line: DialogLine; cach: DialogChoice | null } {
  const ds = [...line.choices];
  let cach: DialogChoice | null = null;
  const iCach = ds.findIndex((x) => x.troCach);
  if (ds.length >= 4 && iCach >= 0) [cach] = ds.splice(iCach, 1);
  let cuoi = -1;
  ds.forEach((x, i) => {
    if (x.next === null && !x.action) cuoi = i;
  });
  ds.splice(cuoi >= 0 ? cuoi : ds.length, 0, c);
  return { line: { ...line, choices: ds }, cach };
}

function themVaoDau(d: Dialog, c: DialogChoice, them: DialogLine[]): Dialog {
  const i = d.lines.findIndex((l) => l.id === d.start);
  if (i < 0) return d;
  const { line, cach } = chen(d.lines[i], c);
  const lines = [...d.lines];
  lines[i] = line;
  // "Cách chơi" bị thay → vào câu việc (nếu có)
  const extra = cach ? them.map((l) => (l.id === 'nv-phu' ? { ...l, choices: [cach, ...l.choices] } : l)) : them;
  return { ...d, lines: [...lines, ...extra] };
}

/** Ba trang chọn mục tiêu (khung thoại ≤ 3 lựa chọn — kế hoạch Q2). */
function trangMucTieu(mt: MucTieu | null): DialogLine[] {
  const hsk = (cap: MucTieu): DialogChoice => nvChon(`${tenCapNv(cap)}${mt === cap ? ' (đang chọn)' : ''}`, { loai: 'muc-tieu', cap });
  return [
    {
      id: 'nv-mt-1',
      text: 'Cháu muốn học tới cấp nào? Chọn một mục tiêu — lão chỉ đường từng chương cho. Muốn đổi thì lúc nào cũng nói lại với lão được.',
      choices: [hsk(1), hsk(2), { text: 'Cấp cao hơn…', next: 'nv-mt-2' }],
    },
    { id: 'nv-mt-2', text: 'Cấp cao hơn thì đường dài hơn, nhưng cứ từng bước mà đi.', choices: [hsk(3), hsk(4), { text: 'Cao hơn nữa…', next: 'nv-mt-3' }] },
    { id: 'nv-mt-3', text: 'Lên tới đỉnh thì phải bền chí lắm đấy. Cháu chọn đi.', choices: [hsk(5), hsk(6), hsk(7)] },
  ];
}

/** Câu Mặc Ông nói việc hiện tại của chương đang làm (R-NHIEM-3). */
export function loiViecHienTai(c: ChuongXem | null, mt: MucTieu | null): string {
  if (mt === null) return 'Cháu chưa chọn mục tiêu. Nói với lão cháu muốn học tới đâu đã.';
  if (!c) return `Cháu đã đi hết đường tới mục tiêu ${tenCapNv(mt)}. Muốn đi xa hơn thì đổi mục tiêu cao hơn.`;
  const head = `Mục tiêu của cháu: ${tenCapNv(mt)}. Chương ${c.chuong.so} · ${c.chuong.ten} (${c.chuong.vung})`;
  if (c.duTra) return `${head} — xong cả rồi, về báo lão là được.`;
  const b = c.hienTai >= 0 ? c.buoc[c.hienTai] : null;
  if (!b) return `${head} — phần còn lại lão đang soạn, ít lâu nữa hẵng làm tiếp.`;
  return `${head}. Việc bây giờ: ${b.ten}.`;
}

function choMacOng(d: Dialog, luu: NhiemVuLuu, td: TienDo): Dialog {
  const ds = xemTuyen(luu, td);
  const tra = ds.find((c) => c.tt === 'dang' && c.duTra);
  const dang = chuongDangLam(ds);
  const phu = viecCuaNpc(MAC_ONG_NV, TRAN_NV, luu, td);
  const viecLine: DialogLine = {
    id: 'nv-viec',
    text: loiViecHienTai(dang, luu.mt) + (danhHieu(luu).deo ? ` Danh hiệu của cháu: ${danhHieu(luu).deo?.danhHieu}.` : ''),
    choices: [
      ...(phu ? [phuChon(phu)] : []),
      { text: 'Con muốn đổi mục tiêu', next: 'nv-mt-1' },
      DONG('Con hiểu rồi ạ'),
    ],
  };
  const them = [...trangMucTieu(luu.mt), viecLine, ...(phu ? [phuLine(phu)] : [])];
  if (tra) return themVaoDau(d, nvChon(`Thưa thầy, con đã xong chương ${tra.chuong.ten}`, { loai: 'tra-chuong', viec: tra.chuong.id }), them);
  if (luu.mt === null) return themVaoDau(d, { text: 'Thưa thầy, con muốn đặt mục tiêu học', next: 'nv-mt-1' }, them);
  return themVaoDau(d, { text: 'Việc của con bây giờ là gì ạ?', next: 'nv-viec' }, them);
}

/** Lựa chọn việc phụ ở câu mở đầu. */
function phuChon(v: ViecXem): DialogChoice {
  if (v.duTra) return nvChon(`Việc "${v.viec.ten}" xong rồi`, { loai: 'tra', viec: v.viec.id });
  return v.tt === 'moi' ? { text: 'Có việc gì cần giúp không?', next: 'nv-phu' } : { text: `Việc "${v.viec.ten}"…`, next: 'nv-phu' };
}

/** Câu việc phụ: NPC kể việc (chưa nhận) hoặc tiến độ (đang làm) + câu đố. */
function phuLine(v: ViecXem): DialogLine {
  if (v.tt === 'moi') {
    return { id: 'nv-phu', text: v.viec.loiNho, choices: [nvChon('Nhận việc', { loai: 'nhan', viec: v.viec.id }), DONG('Để sau')] };
  }
  const i = v.buoc.findIndex((b) => b.tt === 'chua');
  const b = i >= 0 ? v.buoc[i] : null;
  const choices: DialogChoice[] = [];
  if (b?.buoc.loai === 'do') choices.push(nvChon('Đố đi ạ', { loai: 'do', viec: v.viec.id, buoc: i }));
  choices.push(DONG('Để sau'));
  return { id: 'nv-phu', text: `Việc "${v.viec.ten}": ${b ? b.ten : 'còn phần chưa có'}.`, choices };
}

/**
 * Thoại [d] của NPC ở cảnh [canh] thêm phần nhiệm vụ theo [luu] + [td]. Không có gì để thêm → trả nguyên [d].
 */
export function thoaiNhiemVu(d: Dialog, canh: string, luu: NhiemVuLuu, td: TienDo): Dialog {
  if (d.npc === MAC_ONG_NV && canh === TRAN_NV) return choMacOng(d, luu, td);
  if (d.npc === TIEU_MAC && canh === TRAN_NV && luu.mt === null) {
    const nhac: DialogLine = {
      id: 'nv-nhac',
      text: 'Lên Học Đường trên núi gặp Mặc Ông đi! Ông sẽ hỏi {goi} muốn học tới đâu, rồi chỉ đường cho từng chương một.',
      choices: [DONG('Cảm ơn Tiểu Mặc')],
    };
    return themVaoDau(d, { text: 'Mình nên làm gì trước?', next: 'nv-nhac' }, [nhac]);
  }
  const v = viecCuaNpc(d.npc, canh, luu, td);
  if (!v) return d;
  return themVaoDau(d, phuChon(v), v.duTra ? [] : [phuLine(v)]);
}

/** Mục tiêu hợp lệ từ lựa chọn thoại. */
export const mucTieuCua = (c: DialogChoice): MucTieu | null => (c.nv?.loai === 'muc-tieu' && laMucTieu(c.nv.cap) ? c.nv.cap : null);

/**
 * Trạng thái nhiệm vụ của NPC cho thoại gọn (R-NPC-2, V-315 — `zones/thoaiGon.ts`): Mặc Ông chưa có mục tiêu → `muc-tieu`, có chương trả
 * được → `chuong`; Tiểu Mặc khi chưa có mục tiêu → `nhac` (lời nhắc lên gặp Mặc Ông — R-NHIEM-1, việc phụ chờ sau); dấu "!" / "?"
 * (R-NHIEM-9); `dang` = việc phụ đã nhận mà bước kế là câu đố ở chính NPC này; còn lại `null` (thoại không nói về nhiệm vụ).
 */
export function viecTaiNpc(npc: string, canh: string, luu: NhiemVuLuu, td: TienDo): ViecTaiNpc {
  if (canh === TRAN_NV && npc === MAC_ONG_NV) {
    if (luu.mt === null) return 'muc-tieu';
    if (xemTuyen(luu, td).some((c) => c.tt === 'dang' && c.duTra)) return 'chuong';
  }
  if (canh === TRAN_NV && npc === TIEU_MAC && luu.mt === null) return 'nhac';
  const dau = dauNpc(npc, canh, luu, td);
  if (dau) return dau;
  const v = viecCuaNpc(npc, canh, luu, td);
  const b = v && v.tt === 'nhan' ? v.buoc.find((x) => x.tt === 'chua') : undefined;
  return b?.buoc.loai === 'do' ? 'dang' : null;
}
