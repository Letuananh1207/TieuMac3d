import { describe, expect, it } from 'vitest';
import { bangQua, khoTrong, theQua, xacNhanQua } from './doiQuaView';
import { quaCuaTro } from './diemTro';

// Ví dụ sổ docs/testing/quy_tac/DIEM.md R-DIEM-6 + thiết kế 2026-12-02.2 (DoiQua-doc, moi-choi, da-doi).
describe('bảng Đổi quà (R-DIEM-6)', () => {
  const vang = quaCuaTro('cau-ca', 'ca-vang-giong')!;

  it('có 42 Vảy cá → Cá vàng giống "Đổi"; còn 17 → "Còn thiếu 8"; dòng phụ theo kho', () => {
    const kho = { ...khoTrong(), nong: { 'ca-vang-giong': 1 } };
    expect(theQua(vang, 42, [], kho)).toMatchObject({ nhan: 'Vật nuôi', phu: 'Trong kho: 1', nut: { k: 'doi' } });
    expect(theQua(vang, 17, [], kho).nut).toEqual({ k: 'thieu', n: 8 });
  });

  it('trang phục: đổi một lần, đã có → "Đã có" + "Đã đổi · mặc ở Túi đồ"', () => {
    const ao = { game: 'cau-ca' as const, id: 'ao-toi', ten: 'Áo tơi ngư phủ', loai: 'trang-phuc' as const, gia: 120 };
    expect(theQua(ao, 10, [], khoTrong())).toMatchObject({ phu: 'Đổi một lần', nut: { k: 'thieu', n: 110 } });
    expect(theQua(ao, 500, ['ao-toi'], khoTrong())).toMatchObject({ phu: 'Đã đổi · mặc ở Túi đồ', nut: { k: 'co' } });
    expect(theQua({ ...ao, loai: 'vuon' }, 500, [], { ...khoTrong(), tui: { 'ao-toi': 2 } }).phu).toBe('Trong túi: 2');
  });

  it('đầu bảng: tiêu đề, hôm nay / đủ trần, số món + loại, gợi ý khi 0 điểm, chân bảng', () => {
    const b = bangQua('cau-ca', { tong: 98, homNay: 12 }, [], khoTrong());
    expect(b).toMatchObject({ tieuDe: 'Quà Câu cá', homNay: 'Hôm nay 12 / 30', du: false, soMon: '2 MÓN', loai: 'Vật nuôi', goiY: null });
    expect(b.vach).toBeCloseTo(0.4);
    expect(b.chan).toBe('Vảy cá chỉ đổi quà Câu cá · không đổi ra Văn tiền');
    expect(bangQua('cau-ca', { tong: 230, homNay: 30 }, [], khoTrong())).toMatchObject({ homNay: 'Hôm nay đã đủ 30', du: true, vach: 1 });
    const moi = bangQua('cau-ca', { tong: 0, homNay: 0 }, [], khoTrong());
    expect(moi.goiY).toBe('Chơi Câu cá để có Vảy cá — mỗi sao 1, sao mới thêm 1, tối đa 30 mỗi ngày.');
    expect(moi.mon.every((m) => m.nut.k === 'thieu')).toBe(true);
    expect(bangQua('co', { tong: 5, homNay: 0 }, [], khoTrong()).mon).toEqual([]);
  });

  it('xác nhận: Đang có / Giá / Còn lại', () => {
    expect(xacNhanQua(vang, 42)).toEqual({ tieuDe: 'Đổi Cá vàng giống?', noi: 'Vật nuôi · vào Kho nông trại', co: 42, gia: 25, conLai: 17, nut: 'Đổi · 25' });
  });
});
