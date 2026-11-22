import { describe, expect, it } from 'vitest';
import { hinhTu, hinhTuUrl } from './hinh';
import { HINH_TU } from './hinh.g';
import { AM_TEP_TU } from '../zones/tuVung/am.g';
import { TU_VUNG } from '../zones/tuVung/tu';
import { tenTepAm } from '../zones/tuVung/am';

describe('hinhTu — hình Gemini của từ (thiết kế 2026-11-21.5, R-VAT-3)', () => {
  it('10 từ lô hsk-01 có hình, mã = tu-<mã điểm>', () => {
    const lo01 = ['爱', '八', '爸爸', '杯子', '北京', '本', '不', '不客气', '菜', '茶'];
    for (const tu of lo01) expect(hinhTu(tu), tu).not.toBeNull();
    expect(hinhTu('爸爸')).toBe('tu-7238-7238');
    expect(hinhTuUrl('茶')).toBe('./hinh/tu-8336.webp');
    for (const id of lo01.map(hinhTu)) expect(HINH_TU).toContain(id);
  });

  it('đủ 31 lô: mọi từ có âm (304 từ HSK 1–2; từ Quanh ta chờ hình) đều có hình (thiết kế 2026-11-21.36)', () => {
    expect(AM_TEP_TU.length).toBeGreaterThan(0);
    // Từ HSK bắt buộc có hình; từ sổ Quanh ta (ngoài HSK) chưa có hình thì cho phép — nơi dùng lùi về ảnh chụp vật (R-VAT-3).
    const hsk = new Set(TU_VUNG.map((t) => tenTepAm(t.id)));
    const choHinh = AM_TEP_TU.filter((ten) => !hsk.has(ten) && !HINH_TU.includes(`tu-${ten}` as never));
    if (choHinh.length) console.warn(`Quanh ta chờ hình (${choHinh.length}): ${choHinh.join(' ')}`);
    for (const ten of AM_TEP_TU) if (hsk.has(ten)) expect(HINH_TU, ten).toContain(`tu-${ten}`);
    expect(hinhTu('门')).toBe('tu-95e8');
  });

  it('chưa vẽ / không phải chữ Hán → null (nơi dùng lùi về ảnh chụp vật, rồi pinyin)', () => {
    expect(hinhTu('麒麟')).toBeNull();
    expect(hinhTu('')).toBeNull();
    expect(hinhTu('ban-do')).toBeNull();
    expect(hinhTuUrl('麒麟')).toBeNull();
  });
});
