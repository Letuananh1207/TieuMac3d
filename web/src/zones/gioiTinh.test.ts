/** Cùng ví dụ sổ `docs/testing/quy_tac/NV.md` như `app/test/rules/nhan_vat_test.dart`. */
import { describe, expect, it } from 'vitest';
import { chooseGender, enterGender, genderFromUrl, pickGender } from './gioiTinh';

describe('giới tính nhân vật chính (R-NV-1…4)', () => {
  it('R-NV-3: đã lưu → giữ; chưa có + có dữ liệu → Nam; máy mới → null', () => {
    expect(pickGender('nu', true)).toBe('nu');
    expect(pickGender('nam', false)).toBe('nam');
    expect(pickGender(null, true)).toBe('nam');
    expect(pickGender('la', true)).toBe('nam');
    expect(pickGender(undefined, false)).toBeNull();
  });

  it('R-NV-2: chưa có → được; đã có → da-chon (giữ giới cũ); lạ → bad', () => {
    expect(chooseGender(null, 'nu')).toEqual({ ok: true, gender: 'nu' });
    expect(chooseGender('nu', 'nam')).toEqual({ ok: false, reason: 'da-chon', gender: 'nu' });
    expect(chooseGender(null, 'x')).toEqual({ ok: false, reason: 'bad', gender: null });
  });

  it('R-NV-4: ?gioi=nu ép giới cho lần chạy; chưa chọn → vào như Nam (tới khi có màn chọn)', () => {
    expect(genderFromUrl('?gioi=nu')).toBe('nu');
    expect(genderFromUrl('?gioi=khac')).toBeNull();
    expect(enterGender(genderFromUrl('?gioi=nu'), 'nam')).toBe('nu');
    expect(enterGender(null, 'nu')).toBe('nu');
    expect(enterGender(null, null)).toBe('nam');
  });
});
