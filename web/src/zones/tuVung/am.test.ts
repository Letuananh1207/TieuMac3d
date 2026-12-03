import { describe, expect, test } from 'vitest';
import { AM_TEP_CAU, AM_TEP_TU } from './am.g';
import { amCauPath, amTuPath, coAmCau, coAmTu, tenTepAm } from './am';
import { TU_VUNG } from './tu';
import { QUANH_TA } from './tuNgoai';
import { HSK30_4 } from '../sach/hsk30-4';
import { HSK_K4_THEM } from '../giaoTrinh/hskK4Them';

/** Từ Quanh ta cũ đã chuyển sang sổ HSK 3.0 (V-261) — giữ mã, giữ âm. */
const QUANH_TA_CU = ['鸡', '树', '花', '灯', '山', '酒', '牛', '石头', '桥', '玉米', '松树'];
/** Từ có âm = 304 từ giáo trình + sổ Quanh ta (cũ và nay) + cả sổ HSK 3.0 cấp 4 + 187 từ sổ mở rộng giáo trình (V-321) (R-AM-5, R-VAT-1, V-261 — trò Long Cung);
 * cấp 1–3 HSK 3.0 mới chưa có âm (chạy am-tu.sh sau → thêm sổ cấp đó vào đây). */
const TU_CO_AM: readonly string[] = [
  ...new Set([...TU_VUNG.map((t) => t.id), ...QUANH_TA.map((r) => r[0]), ...QUANH_TA_CU, ...HSK30_4.map((r) => r[0]), ...HSK_K4_THEM.map((r) => r[1])]),
];

describe('R-AM-5: file âm từ vựng đóng gói', () => {
  test('tên tệp theo mã điểm từng chữ Hán, "…" bỏ qua', () => {
    expect(tenTepAm('朋友')).toBe('670b-53cb');
    expect(tenTepAm('因为…所以')).toBe('56e0-4e3a-6240-4ee5');
    expect(tenTepAm('长#zhang3')).toBe('957f_zhang3'); // mục trùng mặt chữ — không chung tệp với 长 (R-TU-4)
    expect(tenTepAm('多#2')).toBe('591a_2');
    expect(tenTepAm('AI眼镜')).toBe('41-49-773c-955c'); // chữ Latin giữ lại — không chung tệp với 眼镜 (V-321)
    expect(amTuPath('朋友')).toBe('am/tu/670b-53cb.mp3');
    expect(amCauPath('朋友')).toBe('am/cau/670b-53cb.mp3');
  });

  test('mọi từ HSK 1–2 có âm từ + âm câu ví dụ (design/am/tu-vung/ → am.g.ts)', () => {
    const thieu = TU_VUNG.filter((t) => !t.am || !t.amCau).map((t) => t.id);
    expect(thieu).toEqual([]);
    const thieuQuanh = [...QUANH_TA.map((r) => r[0]), ...QUANH_TA_CU].filter((t) => !coAmTu(t) || !coAmCau(t));
    expect(thieuQuanh).toEqual([]);
    expect(AM_TEP_TU.length).toBe(TU_CO_AM.length);
    expect(AM_TEP_CAU.length).toBe(TU_CO_AM.length);
  });

  test('mọi từ HSK 3.0 cấp 4 có âm từ + âm câu ví dụ (trò Mò ngọc trai — R-TRO-16)', () => {
    expect(HSK30_4.map((r) => r[0]).filter((t) => !coAmTu(t) || !coAmCau(t))).toEqual([]);
  });

  test('không có tệp thừa (tệp nào cũng ứng với một từ)', () => {
    const ten = new Set(TU_CO_AM.map((t) => tenTepAm(t)));
    expect([...AM_TEP_TU, ...AM_TEP_CAU].filter((t) => !ten.has(t))).toEqual([]);
  });

  test('mã lạ → không âm (loa mờ)', () => {
    expect(coAmTu('谢谢')).toBe(true);
    expect(coAmTu('猫猫')).toBe(false);
    expect(coAmCau('猫猫')).toBe(false);
  });
});
