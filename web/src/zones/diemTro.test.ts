import { describe, expect, it } from 'vitest';
import { congDiem, DIEM_TRO, diemKetQua, diemLine, diemSao, diemTrong, doiQua, loiDoiQua, motLan, parseDiemCong, parseDiemLuu, parseDiemXem, QUA_DIEM, quaCuaTro, type DiemLuu } from './diemTro';
import { doiQuaTrial, earnTrialDiem, newTrial, parseTrial, setTrialDiem } from './walletRules';
import { maNgayVN } from './gioVN';

// Cùng ví dụ sổ docs/testing/quy_tac/DIEM.md với app/test/rules/diem_test.dart (luật web chép Dart — lệch là đỏ).
const NOW = Date.UTC(2026, 10, 24, 3); // 10:00 giờ VN
const DAY = maNgayVN(NOW);

describe('điểm trò chơi (R-DIEM)', () => {
  it('R-DIEM-1: mỗi trò một quỹ, đơn vị là vật của trò; mới mở 0; trò khác không dùng chung', () => {
    expect(Object.fromEntries(Object.entries(DIEM_TRO).map(([k, v]) => [k, v.don]))).toEqual({
      co: 'Quân cờ',
      'dan-cam': 'Nốt nhạc',
      'cau-ca': 'Vảy cá',
      'dua-ca': 'Bọt biển',
      'xau-chuoi': 'Hạt ngọc',
      'mo-ngoc': 'Ngọc trai',
    });
    expect(newTrial().diem).toEqual(diemTrong());
    const r = congDiem(diemTrong(), 'co', 3, DAY);
    expect([r.luu.quy.co?.tong, r.luu.quy['cau-ca']]).toEqual([3, undefined]);
  });

  it('R-DIEM-2: sao đạt + sao mới, thua 0; cờ / đàn 3 · 2 · 1; lạ 0; Đàn cầm cùng bài hai lần → +3, +3', () => {
    expect([diemSao(2, 2), diemSao(3, 1), diemSao(1, 0), diemSao(0, 0)]).toEqual([4, 4, 1, 0]);
    expect(['thang', 'hoa', 'thua'].map((o) => diemKetQua('co', o))).toEqual([3, 2, 1]);
    expect(['thang', 'hoa', 'thua'].map((o) => diemKetQua('dan-cam', o))).toEqual([3, 2, 1]);
    expect([diemKetQua('co', 'roi-ban'), diemKetQua('dau-chu', 'thang')]).toEqual([0, 0]);
    const a = earnTrialDiem(newTrial(), 'dan-cam', 'thang', NOW);
    const b = earnTrialDiem(a.wallet, 'dan-cam', 'thang', NOW);
    expect([a.cong?.diem, b.cong?.diem, b.wallet.diem.quy['dan-cam']?.tong]).toEqual([3, 3, 6]);
    expect(b.wallet.coins).toBe(newTrial().coins);
  });

  it('R-DIEM-3: trần 30 / trò / ngày VN — 28 → +2 đủ; ván sau 0 + nhãn đủ; trò khác vẫn nhận; 0 giờ 01 VN hôm sau lại được', () => {
    const l: DiemLuu = { quy: { 'cau-ca': { tong: 50, ngay: DAY, homNay: 28 } }, doi: {} };
    const a = congDiem(l, 'cau-ca', 4, DAY);
    expect(a.cong).toMatchObject({ diem: 2, homNay: 30, du: true, tong: 52 });
    const b = congDiem(a.luu, 'cau-ca', 3, DAY);
    expect(b.cong).toMatchObject({ diem: 0, du: true });
    expect(diemLine(b.cong)).toMatchObject({ text: 'Hôm nay đã đủ 30 Vảy cá', off: true });
    expect(congDiem(a.luu, 'co', 3, DAY).cong.diem).toBe(3);
    const mai = maNgayVN(Date.UTC(2026, 10, 24, 17, 1)); // 0:01 ngày 25 giờ VN
    expect(mai).toBe(DAY + 1);
    expect(congDiem(a.luu, 'cau-ca', 2, mai).cong).toMatchObject({ diem: 2, homNay: 2 });
  });

  it('R-DIEM-4: ví thử lưu điểm, đọc lại vẫn còn; hỏng / trò lạ bỏ; ?diem= đặt mọi quỹ', () => {
    const a = earnTrialDiem(newTrial(), 'co', 'thang', NOW).wallet;
    const b = earnTrialDiem(a, 'co', 'thang', NOW).wallet;
    expect(parseTrial(JSON.parse(JSON.stringify(b))).diem.quy.co?.tong).toBe(6);
    expect(parseDiemLuu({ quy: { la: { tong: 5 }, co: { tong: -3 } }, doi: { co: ['x'] } })).toEqual({ quy: { co: { tong: 0, ngay: -1, homNay: 0 } }, doi: {} });
    expect(parseDiemLuu('hỏng')).toEqual(diemTrong());
    const c = setTrialDiem(b, 200, NOW);
    expect(Object.values(c.diem.quy).map((q) => q.tong)).toEqual([200, 200, 200, 200, 200, 200]);
    expect(c.diem.quy.co?.homNay).toBe(6);
  });

  it('R-DIEM-5: lời chủ trò khi "Đổi quà" — số đang có + bảng quà sắp mở', () => {
    expect(loiDoiQua('cau-ca', 42, 'Cháu')).toBe('Cháu đang có 42 Vảy cá. Quầy quà sắp mở — Vảy cá cứ giữ đó, không mất đâu.');
    expect(loiDoiQua('co', null, 'Em')).toMatch(/^Em cứ chơi để gom Quân cờ nhé\./);
  });

  it('R-DIEM-6: 42 Vảy cá → đổi Cá vàng giống → còn 17, Kho nông trại +1; lần nữa → còn thiếu 8; Quân cờ không đổi được', () => {
    const w = { ...newTrial(), diem: { quy: { 'cau-ca': { tong: 42, ngay: 1, homNay: 0 }, co: { tong: 100, ngay: 1, homNay: 0 } }, doi: {} } };
    const a = doiQuaTrial(w, 'cau-ca', 'ca-vang-giong');
    expect(a.result).toMatchObject({ ok: true, tong: 17 });
    expect(a.wallet.nong.nuoi['ca-vang-giong']).toBe(1);
    expect(doiQuaTrial(a.wallet, 'cau-ca', 'ca-vang-giong').result).toEqual({ ok: false, reason: 'thieu', thieu: 8, tong: 17 });
    expect(doiQuaTrial(a.wallet, 'co', 'ca-vang-giong').result).toMatchObject({ ok: false, reason: 'bad' });
    expect(a.wallet.coins).toBe(w.coins);
    expect(motLan(quaCuaTro('cau-ca', 'ca-chep-giong')!)).toBe(false);
    // quà một lần (trang phục) — luật chung, đợt 1 chưa có món
    const ao = { game: 'cau-ca' as const, id: 'x', ten: 'X', loai: 'trang-phuc' as const, gia: 1 };
    expect(motLan(ao)).toBe(true);
    expect(doiQua(diemTrong(), 'cau-ca', 'khong-co')).toMatchObject({ ok: false, reason: 'bad' });
  });

  it('R-DIEM-6: 100 Quân cờ → Bàn cờ gỗ có đệm còn thiếu 30; đổi Hộp quân cờ trúc → còn 60, túi đồ trang trí +1; lần nữa → còn 20, túi 2', () => {
    const w = { ...newTrial(), diem: { quy: { co: { tong: 100, ngay: 1, homNay: 0 } }, doi: {} } };
    expect(doiQuaTrial(w, 'co', 'ban-co-go').result).toEqual({ ok: false, reason: 'thieu', thieu: 30, tong: 100 });
    const a = doiQuaTrial(w, 'co', 'hop-quan-co');
    expect(a.result).toMatchObject({ ok: true, tong: 60 });
    expect(a.wallet.owned['hop-quan-co']).toBe(1);
    const b = doiQuaTrial(a.wallet, 'co', 'hop-quan-co');
    expect(b.result).toMatchObject({ ok: true, tong: 20 });
    expect(b.wallet.owned['hop-quan-co']).toBe(2);
    expect(b.wallet.diem.doi).toEqual({});
    // mỗi trò có đồ trang trí (V-286) — trang phục chưa vào bảng (V-287)
    expect(Object.keys(DIEM_TRO).every((ma) => QUA_DIEM.some((q) => q.game === ma && (q.loai === 'vuon' || q.loai === 'trong-nha')))).toBe(true);
    expect(QUA_DIEM.filter((q) => q.loai === 'vuon' || q.loai === 'trong-nha')).toHaveLength(15);
    expect(QUA_DIEM.some((q) => q.loai === 'trang-phuc')).toBe(false);
  });

  it('R-DIEM-7: dòng trên thẻ kết quả "+n {đơn vị}"; 0 không vì trần → không dòng; đọc câu trả lời cầu nối', () => {
    const c = parseDiemCong({ game: 'co', don: 'Quân cờ', diem: 3, tong: 128, homNay: 15, du: false });
    expect(diemLine(c)).toEqual({ game: 'co', text: '+3 Quân cờ', off: false, du: null, phu: null });
    expect(diemLine({ game: 'cau-ca', don: 'Vảy cá', diem: 2, tong: 52, homNay: 30, du: true }, 1)).toMatchObject({ text: '+2 Vảy cá', du: '· Hôm nay đã đủ 30', phu: 'gồm 1 sao mới' });
    expect(diemLine(parseDiemCong({ game: 'cau-ca', diem: 0, tong: 4, homNay: 4, du: false }))).toBeNull();
    expect(parseDiemCong({ game: 'la', diem: 3, tong: 3 })).toBeNull();
    expect(parseDiemCong(null)).toBeNull();
    expect(parseDiemXem({ diem: { 'cau-ca': { tong: 42, homNay: 12 }, la: { tong: 1 } }, doi: {} })).toEqual({ 'cau-ca': { tong: 42, homNay: 12 } });
    expect(parseDiemXem(null)).toBeNull();
  });
});
