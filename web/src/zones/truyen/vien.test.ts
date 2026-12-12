import { describe, expect, it } from 'vitest';
import { bangDiem, chamNgan, chiaLoiChao, demLoiChao, diemBan, diemChuong, haiChuong, haiGoiY, laVien, trangBonChuong, vayCua, VIEN } from './vien';

describe('bốn viện (R-VIEN-1…4, V-363)', () => {
  it('R-VIEN-1: bốn viện = bốn thanh, tên / dấu chỉ chữ Việt + dấu thanh (R-HUD-4)', () => {
    expect(VIEN.map((v) => [v.ma, v.thanh])).toEqual([
      ['rua', 1],
      ['song', 2],
      ['chep', 3],
      ['thac', 4],
    ]);
    for (const v of VIEN) expect(`${v.ten}${v.chuong}${v.cau}${v.dau}`).not.toMatch(/[\u4e00-\u9fff]/);
    expect(laVien('chep')).toBe(true);
    expect(laVien('rong')).toBe(false);
  });

  it('R-VIEN-2: ví dụ sổ — Rùa 4/4, Sóng 0/1, Chép 4/5, Thác đã nói → gợi ý Rùa + Chép', () => {
    const d = diemChuong({ rua: [4, 4], song: [0, 1], chep: [4, 5], thac: true });
    expect(d).toEqual({ rua: 1, song: 0, chep: 0.8, thac: 0.75 });
    expect(haiGoiY(d)).toEqual(['rua', 'chep']);
  });

  it('R-VIEN-2: hoà điểm → thứ tự Rùa, Sóng, Chép, Thác; Thác chưa nói = 0', () => {
    expect(haiGoiY({ rua: 1, song: 1, chep: 1, thac: 1 })).toEqual(['rua', 'song']);
    expect(haiGoiY(diemChuong({ rua: [0, 4], song: [0, 1], chep: [5, 5], thac: true }))).toEqual(['chep', 'thac']);
    expect(diemChuong({ rua: [0, 0], song: [0, 0], chep: [0, 0], thac: false })).toEqual({ rua: 0, song: 0, chep: 0, thac: 0 });
  });

  it('R-VIEN-3: Vảy = 5·bài + 10·chương + 1·chào (ví dụ 2 bài, 1 chương, 3 chào = 23); không âm', () => {
    expect(vayCua({ bai: 2, chuong: 1, chao: 3 })).toBe(23);
    expect(vayCua({ bai: -1, chuong: 0, chao: 0 })).toBe(0);
  });

  it('R-VIEN-3: điểm bạn NPC 40…99, cố định theo ngày; viện mình cộng Vảy', () => {
    for (let ngay = 0; ngay < 50; ngay++) for (const v of VIEN) expect(diemBan(v.ma, ngay)).toBeGreaterThanOrEqual(40), expect(diemBan(v.ma, ngay)).toBeLessThanOrEqual(99);
    expect(diemBan('rua', 20000)).toBe(diemBan('rua', 20000));
    const b = bangDiem('song', 23, 20000);
    expect(b.song).toBe(diemBan('song', 20000) + 23);
    expect(b.rua).toBe(diemBan('rua', 20000));
  });

  it('R-VIEN-4: Trăm Lời Chào = bạn NPC (20…59) + của mình, tối đa 100', () => {
    const n = demLoiChao(0, 20000);
    expect(n).toBeGreaterThanOrEqual(20);
    expect(n).toBeLessThanOrEqual(59);
    expect(demLoiChao(3, 20000)).toBe(n + 3);
    expect(demLoiChao(500, 20000)).toBe(100);
  });

  it('R-VIEN-4: Trăm Lời Chào tách phần — mình góp + các bạn góp = tổng', () => {
    const c = chiaLoiChao(6, 20000);
    expect(c.minh).toBe(6);
    expect(c.minh + c.ban).toBe(c.tong);
    expect(c.tong).toBe(demLoiChao(6, 20000));
    const day = chiaLoiChao(500, 20000);
    expect(day).toEqual({ tong: 100, minh: 100, ban: 0 });
  });

  it('R-VIEN-2: cụm 4 chuông — xong / đang (chuông đầu chưa xong) / chưa; chấm Chuông ngân 0…5', () => {
    expect(trangBonChuong({ rua: false, song: false, chep: false, thac: false })).toEqual({ rua: 'dang', song: 'chua', chep: 'chua', thac: 'chua' });
    expect(trangBonChuong({ rua: true, song: true, chep: false, thac: false })).toEqual({ rua: 'xong', song: 'xong', chep: 'dang', thac: 'chua' });
    expect(trangBonChuong({ rua: true, song: true, chep: true, thac: true })).toEqual({ rua: 'xong', song: 'xong', chep: 'xong', thac: 'xong' });
    expect([0, 0.75, 0.8, 1].map(chamNgan)).toEqual([0, 4, 4, 5]);
  });

  it('R-VIEN-2: thẻ hai chuông — ô trái điểm cao hơn; hoà → thứ tự Rùa, Sóng, Chép, Thác + báo hoà', () => {
    expect(haiChuong({ rua: [4, 4], song: [0, 1], chep: [4, 5], thac: true })).toMatchObject({ goiY: ['rua', 'chep'], hoa: false });
    expect(haiChuong({ rua: [4, 4], song: [1, 1], chep: [5, 5], thac: true })).toMatchObject({ goiY: ['rua', 'song'], hoa: true });
  });
});
