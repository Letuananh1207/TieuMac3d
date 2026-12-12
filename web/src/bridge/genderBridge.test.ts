/** Giới tính qua ví thử + cầu nối (R-NV-1…3) — cùng ví dụ sổ `NV.md` như `app/test/rules/nhan_vat_test.dart`. */
import { describe, expect, it } from 'vitest';
import { parseGenderReply } from '../zones/gioiTinh';
import { TRIAL_KEY, TrialStore, type KeyValue } from './browserStore';
import { parseProgress } from './flutterBridge';

function fakeStorage(init: Record<string, string> = {}): KeyValue & { data: Record<string, string> } {
  const data = { ...init };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => void (data[k] = v),
    removeItem: (k) => void delete data[k],
  };
}

describe('giới tính: ví thử + cầu nối (R-NV-1…3)', () => {
  it('R-NV-1: ví thử mới → chưa có; chọn Nữ → lưu, tải lại vẫn Nữ; chọn lại Nam → da-chon', () => {
    const s = fakeStorage();
    const a = new TrialStore(s);
    expect(a.wallet.gioi).toBeNull();
    expect(a.setGender('nu')).toEqual({ ok: true, gender: 'nu' });
    const b = new TrialStore(s);
    expect(b.wallet.gioi).toBe('nu');
    expect(b.setGender('nam')).toEqual({ ok: false, reason: 'da-chon', gender: 'nu' });
    expect(new TrialStore(s).wallet.gioi).toBe('nu');
  });

  it('R-NV-3: ví thử bản cũ (đã có dữ liệu, chưa có giới tính) → Nam', () => {
    const s = fakeStorage({ [TRIAL_KEY]: JSON.stringify({ coins: 240 }) });
    expect(new TrialStore(s).wallet.gioi).toBe('nam');
  });

  it('R-NV-3: getProgress — Flutter bản cũ không gửi gender → Nam; null → chưa chọn; câu trả lời setGender', () => {
    expect(parseProgress({ lessons: [] })?.gender).toBe('nam');
    expect(parseProgress({ lessons: [], gender: null })?.gender).toBeNull();
    expect(parseProgress({ lessons: [], gender: 'nu' })?.gender).toBe('nu');
    expect(parseGenderReply({ ok: true, gender: 'nu' })).toEqual({ ok: true, gender: 'nu' });
    expect(parseGenderReply({ ok: false, reason: 'da-chon', gender: 'nam' })).toEqual({ ok: false, reason: 'da-chon', gender: 'nam' });
    expect(parseGenderReply('x')).toBeNull();
  });
  it('R-NV-8: ví thử — chưa có tên → null; đặt, đổi, tên lỗi giữ tên cũ; tải lại còn tên', () => {
    const s = fakeStorage({ [TRIAL_KEY]: JSON.stringify({ coins: 240, gioi: 'nam' }) });
    const a = new TrialStore(s);
    expect(a.wallet.ten).toBeNull();
    expect(a.setName('  Gia   Huy ')).toEqual({ ok: true, name: 'Gia Huy' });
    expect(a.setName('Hải Đăng')).toEqual({ ok: true, name: 'Hải Đăng' });
    expect(a.setName('Đ M')).toEqual({ ok: false, reason: 'xau', name: 'Hải Đăng' });
    expect(new TrialStore(s).wallet.ten).toBe('Hải Đăng');
  });

  it('R-NV-8: getProgress — Flutter bản cũ không gửi name → null; tên không hợp lệ → null', () => {
    expect(parseProgress({ lessons: [] })?.name).toBeNull();
    expect(parseProgress({ lessons: [], name: 'Minh' })?.name).toBe('Minh');
    expect(parseProgress({ lessons: [], name: 'Minh2' })?.name).toBeNull();
  });
});
