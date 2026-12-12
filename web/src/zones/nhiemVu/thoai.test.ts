import { describe, expect, it } from 'vitest';
import type { Dialog, DialogChoice } from '../dialogs';
import { apNv, nvMoi, type NhiemVuLuu, type NvAct } from './luu';
import { thoaiNhiemVu } from './thoai';
import { tienDoTrong } from './trangThai';

const ap = (l: NhiemVuLuu, ...as: NvAct[]): NhiemVuLuu =>
  as.reduce((x, a) => {
    const r = apNv(x, a, 100);
    if (!r.ok) throw new Error(r.reason);
    return r.luu;
  }, l);
const BYE: DialogChoice = { text: 'Tạm biệt', next: null };
const goc = (npc: string, choices: DialogChoice[] = [BYE]): Dialog => ({ npc, name: npc, start: 'chao', lines: [{ id: 'chao', text: 'Chào', choices }] });
const dau = (d: Dialog) => d.lines.find((l) => l.id === d.start)?.choices.map((c) => c.text);
const cau = (d: Dialog, id: string) => d.lines.find((l) => l.id === id);

describe('thoại nhiệm vụ', () => {
  it('R-NHIEM-1: Mặc Ông — chưa chọn mục tiêu → lựa chọn đặt mục tiêu, 3 trang HSK 1 … HSK 7–9', () => {
    const d = thoaiNhiemVu(goc('su-phu'), 'tong-mon', nvMoi(), tienDoTrong());
    expect(dau(d)).toEqual(['Thưa thầy, con muốn đặt mục tiêu học', 'Tạm biệt']);
    expect(['nv-mt-1', 'nv-mt-2', 'nv-mt-3'].map((id) => cau(d, id)?.choices.map((c) => c.text))).toEqual([
      ['HSK 1', 'HSK 2', 'Cấp cao hơn…'],
      ['HSK 3', 'HSK 4', 'Cao hơn nữa…'],
      ['HSK 5', 'HSK 6', 'HSK 7–9'],
    ]);
  });

  it('R-NHIEM-5: Mặc Ông — chương đủ trả → "Thưa thầy, con đã xong chương …"', () => {
    // V-363: Tuần 2 đủ (bài 4 + chào cờ + luyện thanh) → báo Mặc Ông
    const l = ap(
      nvMoi(),
      { act: 'muc-tieu', cap: 1 },
      { act: 'tra', viec: 'tuan-1', chuong: true },
      { act: 'su', su: 'truyen:chao-co' },
      { act: 'su', su: 'truyen:sua-thanh' },
    );
    const td = { ...tienDoTrong(), bai: new Set(['h1-04']) };
    expect(dau(thoaiNhiemVu(goc('su-phu'), 'tong-mon', l, td))?.[0]).toBe('Thưa thầy, con đã xong chương Tuần 2 · Chào cờ');
  });

  it('R-NHIEM-1: Mặc Ông — đã chọn → "Việc của con…" nói bước hiện tại + đổi mục tiêu', () => {
    const l = ap(nvMoi(), { act: 'muc-tieu', cap: 2 }, ...['tuan-1', 'tuan-2', 'tuan-3'].map((viec): NvAct => ({ act: 'tra', viec, chuong: true })));
    const d = thoaiNhiemVu(goc('su-phu'), 'tong-mon', l, tienDoTrong());
    expect(dau(d)?.[0]).toBe('Việc của con bây giờ là gì ạ?');
    expect(cau(d, 'nv-viec')?.text).toContain('Mục tiêu của cháu: HSK 2. Chương 1 · Bộ thủ');
    expect(cau(d, 'nv-viec')?.choices.map((c) => c.text)).toContain('Con muốn đổi mục tiêu');
  });

  it('R-NHIEM-6: NPC có việc → "Có việc gì cần giúp không?" → Nhận việc / Để sau; Tạm biệt vẫn cuối', () => {
    const d = thoaiNhiemVu(goc('tieu-nhi'), 'tong-mon', nvMoi(), tienDoTrong());
    expect(dau(d)).toEqual(['Có việc gì cần giúp không?', 'Tạm biệt']);
    expect(cau(d, 'nv-phu')?.choices.map((c) => c.text)).toEqual(['Nhận việc', 'Để sau']);
  });

  it('R-NHIEM-6: chủ trò đã 4 lựa chọn → lựa chọn việc thay "Cách chơi", "Cách chơi" vào câu việc', () => {
    const choi: DialogChoice = { text: 'Chơi Câu cá', next: null, action: 'tro', tro: 'cau-ca' };
    const cach: DialogChoice = { text: 'Cách chơi', next: null, action: 'tro', tro: 'cau-ca', troCach: true };
    const doi: DialogChoice = { text: 'Đổi quà', next: null, action: 'doi-qua', qua: 'cau-ca' };
    const d = thoaiNhiemVu(goc('quy-thua-tuong', [choi, cach, doi, BYE]), 'bong-lai', nvMoi(), tienDoTrong());
    expect(dau(d)).toEqual(['Chơi Câu cá', 'Đổi quà', 'Có việc gì cần giúp không?', 'Tạm biệt']);
    expect(cau(d, 'nv-phu')?.choices.map((c) => c.text)).toEqual(['Cách chơi', 'Nhận việc', 'Để sau']);
  });

  it('R-NHIEM-7: việc đang làm có câu đố → "Đố đi ạ"', () => {
    const l = ap(nvMoi(), { act: 'nhan', viec: 'tieu-nhi-goi-mon' });
    const d = thoaiNhiemVu(goc('tieu-nhi'), 'tong-mon', l, tienDoTrong());
    expect(dau(d)?.[0]).toBe('Việc "Gọi món cho khách"…');
    expect(cau(d, 'nv-phu')?.choices.map((c) => c.text)).toEqual(['Đố đi ạ', 'Để sau']);
  });

  it('R-NHIEM-1: Tiểu Mặc nhắc lên gặp Mặc Ông khi chưa chọn mục tiêu; NPC không việc → giữ nguyên', () => {
    expect(dau(thoaiNhiemVu(goc('tieu-mac'), 'tong-mon', nvMoi(), tienDoTrong()))?.[0]).toBe('Mình nên làm gì trước?');
    const g = goc('khach-la');
    expect(thoaiNhiemVu(g, 'tong-mon', nvMoi(), tienDoTrong())).toBe(g);
  });
});
