import { describe, expect, it } from 'vitest';
import { buocGiaSuc, laDem, type ConVat } from './giaSucLang';
import { checkLangQue, DEFAULT_LANG_QUE, terraceSteps, type LangQueSpec } from './langQueSpec';
import { loadScene } from './loadSpec';

// Thôn Hạnh Hoa (V-335 đợt 1) — đặc tả làng đọc từ design/scene/lang-que.json (concept 2026-12-05.4).
const lang = loadScene('lang-que').spec;
const q: LangQueSpec = lang.langQue;

describe('Thôn Hạnh Hoa — đặc tả cảnh (R-LANG-1/5/6/8/11)', () => {
  it('R-LANG-1: mặc định tắt — cảnh cũ không có vật làng; cảnh lang-que bật, kiểm chéo không lỗi', () => {
    expect(DEFAULT_LANG_QUE.enabled).toBe(false);
    expect(checkLangQue(DEFAULT_LANG_QUE)).toEqual([]);
    expect(q.enabled).toBe(true);
    expect(checkLangQue(q)).toEqual([]);
    expect(loadScene('lang-que').problems).toEqual([]);
  });

  it('R-LANG-1: một lối ra lên trấn (cổng làng phía bắc) + cổng ngõ phía nam sang khu nhà; không lớp, không thầy, không vòng trận', () => {
    expect(lang.portals.map((p) => p.scene).sort()).toEqual(['nha-ta', 'tong-mon']);
    expect(q.gates).toHaveLength(2);
    expect(lang.teleport.enabled).toBe(false);
    expect(lang.lessons.radicals).toBe(false);
  });

  it('R-LANG-8: đúng 6 thửa ruộng nhà mình, đang trống (chưa cấy)', () => {
    const mine = q.paddies.filter((p) => p.mine);
    expect(mine).toHaveLength(6);
    for (const p of mine) expect(p.dang).toBe('trong');
  });

  it('R-LANG-5: chợ quê 3 sạp (hạt giống · thức ăn · con giống) + 1 quầy cân; nhiều hơn → kiểm báo', () => {
    expect(q.stalls.map((s) => s.hang).sort()).toEqual(['con-giong', 'hat', 'thuc-an']);
    expect(q.counters).toHaveLength(1);
    expect(checkLangQue({ ...q, stalls: [...q.stalls, q.stalls[0]] }).join()).toContain('R-LANG-5');
  });

  it('R-LANG-1: sườn bậc thang là nền — bậc đầu ≥ 0,6 m, các bậc lùi ra ngoài và cao dần', () => {
    expect(q.terraces.map((t) => t.side).sort()).toEqual(['dong', 'tay']);
    for (const t of q.terraces) {
      const s = terraceSteps(t);
      expect(s).toHaveLength(t.steps);
      expect(s[0].top).toBeGreaterThanOrEqual(0.6);
      for (let i = 1; i < s.length; i++) {
        expect(s[i].top).toBeGreaterThan(s[i - 1].top);
        expect(Math.abs(s[i].x - t.x)).toBeGreaterThan(Math.abs(s[i - 1].x - t.x));
      }
    }
    expect(checkLangQue({ ...q, terraces: [{ ...q.terraces[0], y0: 0.3 }] }).join()).toContain('y0');
  });

  it('R-LANG-6: gia súc chỉ ở bãi chăn — con ngoài bãi → kiểm báo', () => {
    expect(q.animals.map((a) => a.kind).sort()).toEqual(['de', 'de', 'trau', 'trau']);
    expect(checkLangQue({ ...q, animals: [{ kind: 'trau', x: 0, z: 0 }] }).join()).toContain('R-LANG-6');
  });
});

describe('gia súc làng đi lững thững (R-LANG-6)', () => {
  it('R-LANG-6: đêm 19:00 – 6:00 nằm nghỉ, ngày đi', () => {
    expect([19, 23, 0, 5.9].map(laDem)).toEqual([true, true, true, true]);
    expect([6, 12, 18.9].map(laDem)).toEqual([false, false, false]);
  });

  it('R-LANG-6: đi mãi vẫn trong bãi chăn; tới đích thì đứng gặm', () => {
    const bai = [-31, -6, -22, 7] as const;
    let seed = 1;
    const rand = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const c: ConVat = { x: -26, z: 0, yaw: 0, dich: null, gam: 0 };
    let gam = 0;
    for (let i = 0; i < 20000; i++) {
      buocGiaSuc(c, 0.05, bai, rand);
      expect(c.x).toBeGreaterThanOrEqual(bai[0]);
      expect(c.x).toBeLessThanOrEqual(bai[2]);
      expect(c.z).toBeGreaterThanOrEqual(bai[1]);
      expect(c.z).toBeLessThanOrEqual(bai[3]);
      if (!c.dich) gam++;
    }
    expect(gam).toBeGreaterThan(0);
  });
});
