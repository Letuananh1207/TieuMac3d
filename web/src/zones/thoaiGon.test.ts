import { describe, expect, it } from 'vitest';
import { DIALOGS, DialogRunner, type Dialog } from './dialogs';
import { chiaTrang, gonThoai, HOI_CHUYEN, LOI_GON, loiChao } from './thoaiGon';
import { thoaiNhiemVu } from './nhiemVu/thoai';
import { nvMoi } from './nhiemVu/luu';
import { tienDoTrong } from './nhiemVu/trangThai';

const of = (npc: string): Dialog => DIALOGS.find((d) => d.npc === npc)!;
const dau = (d: Dialog) => d.lines.find((l) => l.id === d.start)!;

describe('thoại gọn (V-315)', () => {
  it('mặc định: ≤ 3 nút, "Tạm biệt" cuối, câu chào ngắn xoay vòng', () => {
    for (const d of DIALOGS) {
      for (let lan = 0; lan < 5; lan++) {
        const g = gonThoai(d, null, lan);
        const l = dau(g);
        expect(l.choices.length, d.npc).toBeLessThanOrEqual(3);
        expect(l.choices[l.choices.length - 1]?.text).toBe('Tạm biệt');
        expect(l.text.length, `${d.npc}: ${l.text}`).toBeLessThanOrEqual(60);
        expect(l.choices.some((c) => c.action === 'nhiem-vu' || c.noiBat)).toBe(false);
        for (const line of g.lines.filter((x) => x.id.startsWith('gon-'))) expect(line.choices.length, `${d.npc}/${line.id}`).toBeLessThanOrEqual(3);
      }
    }
    expect(loiChao('tieu-nhi', '', 0)).not.toBe(loiChao('tieu-nhi', '', 1));
  });

  it('chức năng chính lên đầu; chức năng phụ ("Cách chơi") vào "Hỏi chuyện"', () => {
    const g = gonThoai(of('quy-thua-tuong'), null, 0);
    expect(dau(g).choices.map((c) => c.text)).toEqual(['Chơi Câu cá', HOI_CHUYEN, 'Tạm biệt']);
    const hoi = g.lines.find((l) => l.id === 'gon-hoi')!;
    expect(hoi.choices.map((c) => c.text)).toEqual(['Đổi quà', 'Cách chơi', 'Tạm biệt']);
    expect(dau(gonThoai(of('tho-may'), null, 0)).choices[0].action).toBe('sach-mau');
  });

  it('NPC có việc: nút nhiệm vụ đầu, nổi bật, không "Hỏi chuyện"', () => {
    const luu = nvMoi();
    const d = thoaiNhiemVu(of('tieu-nhi'), 'tong-mon', luu, tienDoTrong());
    const g = gonThoai(d, '!', 0);
    const l = dau(g);
    expect(l.choices[0].noiBat).toBe(true);
    expect(l.choices.some((c) => c.text === HOI_CHUYEN)).toBe(false);
    // không có việc: lựa chọn nhiệm vụ không lên câu mở đầu
    expect(dau(gonThoai(d, null, 0)).choices.some((c) => c.next?.startsWith('nv-') || c.action === 'nhiem-vu')).toBe(false);
  });

  it('chạy được bằng DialogRunner (mã câu hợp lệ)', () => {
    const r = new DialogRunner(gonThoai(of('tieu-mac'), null, 0));
    expect(r.start().id).toBe('gon-chao');
    expect(r.choose(0)?.id).toBe('gon-hoi');
  });

  it('chia trang theo câu, mỗi trang ≤ 80 ký tự', () => {
    const t = of('tieu-nhi').lines.find((l) => l.id === 'tra')!.text;
    const ds = chiaTrang(t);
    expect(ds.length).toBeGreaterThan(1);
    expect(ds.join(' ')).toBe(t.replace(/\s+/g, ' ').trim());
    expect(chiaTrang('Ngắn thôi.')).toEqual(['Ngắn thôi.']);
  });

  it('lời gọn chỉ tiếng Việt (R-HUD-4)', () => {
    for (const g of Object.values(LOI_GON)) for (const s of [...g.chao, g.hoi ?? '']) expect(/\p{Script=Han}/u.test(s)).toBe(false);
  });
});
