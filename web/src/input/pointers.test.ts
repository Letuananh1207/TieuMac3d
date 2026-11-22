import { expect, it } from 'vitest';
import { isTap } from './pointers';

it('R-HANH-2 (L-37): bản đồ mở (chỉ-chạm) — chạm chậm / ngón rung nhẹ / nhấp chuột giữ lâu vẫn là chạm', () => {
  expect(isTap(0, 0, 80, true)).toBe(true);
  expect(isTap(12, 0, 450, true)).toBe(true); // ngón rung 12 px, giữ 0,45 s
  expect(isTap(10, 14, 1200, true)).toBe(true);
  expect(isTap(40, 0, 200, true)).toBe(false); // vuốt dài → không chọn nơi
  expect(isTap(0, 0, 3000, true)).toBe(false); // giữ rất lâu → bỏ
});

it('R-DIEU-2: ngoài bản đồ giữ ngưỡng chặt (kéo nửa phải = xoay camera)', () => {
  expect(isTap(4, 0, 120, false)).toBe(true);
  expect(isTap(12, 0, 120, false)).toBe(false);
  expect(isTap(0, 0, 450, false)).toBe(false);
});
