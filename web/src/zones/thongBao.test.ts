import { describe, expect, it } from 'vitest';
import { conGoiYCham, docDem, giuMs, GOI_Y, HangThongBao, MA_NHIEU_MON, NHIP, NHIP_GIAM, type MonBao } from './thongBao';
import { nhanNut } from './phimNut';

const nhieu = (n: number): MonBao => ({ id: MA_NHIEU_MON, n });
const mon = (id: string, n = 1, lyDo?: string): MonBao => ({ id, n, lyDo });

/** Chạy [ms] theo bước 20 ms; trả các lần đổi pha "loai:id". */
function chay(h: HangThongBao<MonBao>, ms: number): string[] {
  const out: string[] = [];
  for (let t = 0; t < ms; t += 20) for (const b of h.tick(20)) out.push(`${b.loai}:${b.hien.mon.id}`);
  return out;
}

describe('thông báo vật phẩm bay — hàng đợi (R-VUON-6, R-NONG-3, R-TIEN-5)', () => {
  it('R-VUON-6: một món: vào 280 → giữ 1 200 → bay 520 (≈ 2 s)', () => {
    const h = new HangThongBao(nhieu);
    h.them(mon('cai'));
    expect(chay(h, 20)).toEqual(['vao:cai']);
    expect(chay(h, NHIP.vao + NHIP.giu - 40)).toEqual([]);
    expect(chay(h, 40)).toEqual(['bay:cai']);
    expect(chay(h, NHIP.bay)).toEqual(['xong:cai']);
    expect(h.rong).toBe(true);
  });

  it('R-VUON-6: cùng món khi chưa bay → gộp "x{n}", giữ thêm 600, tối đa 2 400', () => {
    const h = new HangThongBao(nhieu);
    h.them(mon('cai', 2));
    chay(h, 100);
    expect(h.them(mon('cai', 3))).toBe('gopHien');
    expect(h.dangGiu?.mon.n).toBe(5);
    expect(h.dangGiu?.giu).toBe(1800);
    h.them(mon('cai'));
    h.them(mon('cai'));
    h.them(mon('cai'));
    expect(h.dangGiu?.giu).toBe(NHIP.giuMax);
  });

  it('R-NONG-3: khác món → xếp hàng; món kế vào khi món trước bắt đầu bay', () => {
    const h = new HangThongBao(nhieu);
    h.them(mon('ca-chep'));
    h.them(mon('trung', 4));
    expect(chay(h, 20)).toEqual(['vao:ca-chep']);
    expect(chay(h, NHIP.vao + NHIP.giu)).toEqual(['bay:ca-chep', 'vao:trung']);
    expect(h.hien.length).toBe(2);
  });

  it('cùng món đang chờ trong hàng → gộp vào chỗ chờ, không thêm báo', () => {
    const h = new HangThongBao(nhieu);
    h.them(mon('a'));
    chay(h, 20);
    h.them(mon('b'));
    expect(h.them(mon('b', 2))).toBe('gopCho');
    expect(h.cho).toEqual([{ id: 'b', n: 3, lyDo: undefined }]);
  });

  it('hàng chờ ≥ 3 → giữ rút còn 600; ≥ 6 → đuôi gộp "{n} món vào túi"', () => {
    expect(giuMs(3, 0)).toBe(NHIP.giuHangDai);
    expect(giuMs(2, 0)).toBe(NHIP.giu);
    const h = new HangThongBao(nhieu);
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) h.them(mon(id, 2));
    expect(h.cho.map((c) => c.id)).toEqual(['a', 'b', 'c', 'd', 'e', MA_NHIEU_MON]);
    expect(h.cho[5].n).toBe(4);
  });

  it('màn Flutter che → hàng giữ tối đa 3 món mới nhất', () => {
    const h = new HangThongBao(nhieu);
    for (const id of ['a', 'b', 'c', 'd']) h.them(mon(id), true);
    expect(h.cho.map((c) => c.id)).toEqual(['b', 'c', 'd']);
  });

  it('R-TIEN-5: Văn tiền liên tiếp khi xu chưa bay → cộng dồn "+{tổng}", lý do = khoản mới nhất', () => {
    const h = new HangThongBao(nhieu);
    h.them(mon('van-tien', 39, 'Bán nông sản'));
    chay(h, 100);
    h.them(mon('van-tien', 12, 'Bán măng'));
    expect(h.dangGiu?.mon).toEqual({ id: 'van-tien', n: 51, lyDo: 'Bán măng' });
  });

  it('giảm chuyển động: mờ vào 150 → giữ 1 600 → mờ ra 200', () => {
    const h = new HangThongBao(nhieu, true);
    h.them(mon('cai'));
    chay(h, 20);
    expect(h.dangGiu?.giu).toBe(NHIP_GIAM.giu);
    expect(chay(h, NHIP_GIAM.vao + NHIP_GIAM.giu)).toEqual(['bay:cai']);
    expect(chay(h, NHIP_GIAM.bay)).toEqual(['xong:cai']);
  });
});

describe('gợi ý thao tác (R-NHA-6, R-DIEU-9)', () => {
  it('R-DIEU-9: chữ phím lấy từ bảng phân phím chung', () => {
    expect(GOI_Y.benCau.may.map((c) => c.phim[0])).toEqual([nhanNut('hanhDong'), nhanNut('nhay')]);
    expect(GOI_Y.vuonVong.may[1].phim).toEqual([nhanNut('dong')]);
    expect(GOI_Y.trangTriCam.may.map((c) => c.phim.join(' '))).toEqual(['Q E', 'R', 'Click', 'Delete', 'Esc']);
  });

  it('R-NHA-6: cảm ứng chỉ 3 lần đầu mỗi chế độ; số đếm hỏng → 0', () => {
    expect([0, 1, 2, 3].map(conGoiYCham)).toEqual([true, true, true, false]);
    expect(docDem(null)).toBe(0);
    expect(docDem('x')).toBe(0);
    expect(docDem('2')).toBe(2);
    expect(GOI_Y.trangTri.cham).toBe('Chọn đồ trong túi để đặt');
  });
});
