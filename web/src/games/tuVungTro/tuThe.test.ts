import { describe, expect, test } from 'vitest';
import { NHIP_TU_THE, TuThe } from './tuThe';

describe('R-TRO-17: tư thế Tiểu Mặc theo nhịp trò', () => {
  test('chờ mặc định; chạm chọn đúng → làm → vui → chờ', () => {
    const tt = new TuThe();
    expect(tt.ma(0)).toBe('cho');
    tt.ketQua(2, true);
    expect(tt.ma(2.1)).toBe('lam');
    expect(tt.ma(2 + NHIP_TU_THE.lam + 0.1)).toBe('dung');
    expect(tt.ma(2 + NHIP_TU_THE.lam + NHIP_TU_THE.dung + 0.01)).toBe('cho');
  });

  test('kéo thả: giữ làm tới khi thả; sai → buồn → chờ; thả giữa nước → chờ ngay', () => {
    const tt = new TuThe();
    tt.batDau(1);
    expect(tt.ma(50)).toBe('lam');
    tt.ketQua(50, false, false);
    expect(tt.ma(50.2)).toBe('sai');
    expect(tt.ma(50 + NHIP_TU_THE.sai + 0.01)).toBe('cho');
    tt.batDau(60);
    tt.thoi();
    expect(tt.ma(60.1)).toBe('cho');
  });

  test('lịch theo giây màn: đồng hồ màn đóng băng → tư thế đứng nguyên (R-TRO-15)', () => {
    const tt = new TuThe();
    tt.ketQua(3, false);
    // giây màn không chạy khi tab ẩn / thẻ kết quả — cùng giây màn cho cùng tư thế
    expect(tt.ma(3.5)).toBe('sai');
    expect(tt.ma(3.5)).toBe('sai');
  });

  test('hết ván: giữ vui / buồn sau nhịp, không đổi nữa', () => {
    const tt = new TuThe();
    tt.ketQua(1, true);
    tt.hetVan(true);
    expect(tt.ma(1.1)).toBe('lam');
    expect(tt.ma(9)).toBe('dung');
    tt.ketQua(9, false);
    expect(tt.ma(9.5)).toBe('dung');
  });
});
