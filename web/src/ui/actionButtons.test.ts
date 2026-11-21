import { describe, expect, it } from 'vitest';
import { sitButtonText } from './actionButtons';

// chuỗi theo design/l10n/vi.arb actionSit* (thiết kế 2026-11-14.10); chấm son từ đến hạn đã bỏ (V-206)
describe('Nút Tĩnh toạ — chữ', () => {
  it('R-DIEU-7: thường "Tĩnh toạ"', () => {
    expect(sitButtonText(false)).toEqual({ label: 'Tĩnh toạ', aria: 'Tĩnh toạ' });
  });

  it('R-DIEU-7: đang ngồi → "Đang tĩnh toạ"', () => {
    expect(sitButtonText(true)).toEqual({ label: 'Đang tĩnh toạ', aria: 'Đang tĩnh toạ, bấm để đứng dậy' });
  });
});
