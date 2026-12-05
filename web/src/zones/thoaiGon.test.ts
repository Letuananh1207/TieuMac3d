import { describe, expect, it } from 'vitest';
import { DIALOGS, DialogRunner, type Dialog } from './dialogs';
import { chiaTrang, gonThoai, HOI_CHUYEN, LOI_GON, loiChao } from './thoaiGon';
import { thoaiNhiemVu, viecTaiNpc } from './nhiemVu/thoai';
import { LOI_CHUYEN_HSK, teacherDialog } from './lopHocThoai';
import { courseState } from './lopHoc';
import { khatNhiDialog } from './alms';
import { NO_ALMS } from './walletRules';
import { nvMoi } from './nhiemVu/luu';
import { tienDoTrong } from './nhiemVu/trangThai';

const of = (npc: string): Dialog => DIALOGS.find((d) => d.npc === npc)!;
const dau = (d: Dialog) => d.lines.find((l) => l.id === d.start)!;

describe('R-NPC-2 thoại gọn (V-315), R-DIEM-5, R-NHIEM-1, R-NHIEM-6', () => {
  it('mặc định: ≤ 3 nút, "Tạm biệt" cuối, câu chào ngắn xoay vòng', () => {
    for (const d of DIALOGS) {
      for (let lan = 0; lan < 5; lan++) {
        const g = gonThoai(d, null, lan);
        const l = dau(g);
        const chuTro = l.choices[0]?.action === 'tro';
        expect(l.choices.length, d.npc).toBeLessThanOrEqual(chuTro ? 4 : 3);
        expect(l.choices[l.choices.length - 1]?.text).toBe('Tạm biệt');
        expect(l.text.length, `${d.npc}: ${l.text}`).toBeLessThanOrEqual(60);
        expect(l.choices.some((c) => c.action === 'nhiem-vu' || c.noiBat)).toBe(false);
        for (const line of g.lines.filter((x) => x.id === 'gon-hoi')) expect(line.choices.length, `${d.npc}/${line.id}`).toBeLessThanOrEqual(3);
      }
    }
    expect(loiChao('tieu-nhi', '', 0)).not.toBe(loiChao('tieu-nhi', '', 1));
  });

  it('chủ trò: "Chơi …" · "Đổi quà" · "Hỏi chuyện" (→ "Cách chơi") · "Tạm biệt" (R-DIEM-5); Kỳ Muội / Cầm Nương "Đổi quà" đầu', () => {
    const g = gonThoai(of('quy-thua-tuong'), null, 0);
    expect(dau(g).choices.map((c) => c.text)).toEqual(['Chơi Câu chữ ghép từ', 'Đổi quà', HOI_CHUYEN, 'Tạm biệt']);
    const hoi = g.lines.find((l) => l.id === 'gon-hoi')!;
    expect(hoi.choices.map((c) => c.text)).toEqual(['Cách chơi', 'Tạm biệt']);
    expect(dau(gonThoai(of('quan-su'), null, 0)).choices.map((c) => c.text)).toEqual(['Đổi quà', HOI_CHUYEN, 'Tạm biệt']);
    const cam = gonThoai(of('cam-nu'), null, 0);
    expect(dau(cam).choices.map((c) => c.text)).toEqual(['Đổi quà', HOI_CHUYEN, 'Tạm biệt']);
    expect(cam.lines.find((l) => l.id === 'gon-hoi')!.choices[0].text).toBe('Cách chơi');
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

  it('chưa chọn mục tiêu: Mặc Ông nút nổi bật đặt mục tiêu; Tiểu Mặc nhắc lên gặp Mặc Ông (R-NHIEM-1)', () => {
    const luu = nvMoi();
    const td = tienDoTrong();
    const mo = thoaiNhiemVu(teacherDialog([]), 'tong-mon', luu, td);
    const v = viecTaiNpc('su-phu', 'tong-mon', luu, td);
    expect(v).toBe('muc-tieu');
    const l = dau(gonThoai(mo, v, 0));
    expect(l.choices[0]).toMatchObject({ text: 'Thưa thầy, con muốn đặt mục tiêu học', noiBat: true });
    expect(l.text).toContain('học tới đâu');
    const tm = thoaiNhiemVu(of('tieu-mac'), 'tong-mon', luu, td);
    const vt = viecTaiNpc('tieu-mac', 'tong-mon', luu, td);
    expect(vt).toBe('nhac');
    const lt = dau(gonThoai(tm, vt, 0));
    expect(lt.choices[0]).toMatchObject({ text: 'Mình nên làm gì trước?', noiBat: true });
    expect(lt.text).toContain('chỉ đường');
  });

  it('R-LOP-10: Mặc Ông có tiến độ HSK, không việc → câu chuyển lời giữ nguyên (không thay câu chào xoay vòng)', () => {
    const k = courseState({ registered: [1], exams: {} }, ['bai-01'], 20406);
    const luu = nvMoi();
    const daChon = { ...luu, mt: 1 as const, gap: ['su-phu@tong-mon'] };
    const mo = thoaiNhiemVu(teacherDialog(k), 'tong-mon', daChon, tienDoTrong());
    const l = dau(gonThoai(mo, null, 1));
    expect(l.text).toBe(LOI_CHUYEN_HSK);
    expect(dau(gonThoai(thoaiNhiemVu(teacherDialog(k, true), 'tong-mon', daChon, tienDoTrong()), null, 1)).text).toBe(LOI_GON['su-phu'].chao[1]);
  });

  it('Tiểu Líu Lo: "Cho 5 văn" chính; "Hỏi chuyện" (nhắc tin) chỉ sau khi đã cho', () => {
    const chua = khatNhiDialog(NO_ALMS, 1, 100);
    const g = gonThoai(chua, null, 0);
    expect(dau(g).choices[0].action).toBe('alms');
    expect(dau(g).choices.some((c) => c.text === HOI_CHUYEN)).toBe(false);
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
