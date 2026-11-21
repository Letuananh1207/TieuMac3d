import { describe, expect, it } from 'vitest';
import { cuonA11yItems, CUON_SEAL, CUON_TITLE, cuonHit, cuonLayout, cuonLayoutTreo, cuonView, fitHint, HINT_PAD_X, HINT_PAD_Y, PAPER_RATIO, STAND_HIT, TILE_H } from './cuonMuc';

/** tâm hộp → (u, v) trên giấy */
const uvOf = (l: ReturnType<typeof cuonLayout>, b: { x: number; y: number; w: number; h: number }): [number, number] => [
  (b.x + b.w / 2) / l.w,
  1 - (b.y + b.h / 2) / l.h,
];

/** dòng gợi ý mẫu dài cỡ câu gợi ý cũ (hai dòng trên giấy dọc) */
const HINT = 'Chưa học từ nào. Sang Thung Trúc Gió Hát, gặp Trúc Lão ở bãi hạc đáp để học bài đầu tiên.';

describe('cuộn Tĩnh toạ — 4 ô trên giấy (R-ON-8; thiết kế 2026-11-16.12 `Cuon-*`)', () => {
  it('R-ON-8: luồng học cũ đã bỏ (V-206) → 4 ô "Sắp có", không dòng gợi ý; dòng nơi giữ', () => {
    const v = cuonView('Khởi Nguyên Trấn · Quảng Trường');
    expect(v.tiles.map((t) => [t.id, t.title, t.sub, t.look, t.badge])).toEqual(Array(4).fill(['soon', 'Sắp có', '', 'sap', null]));
    expect(v.place).toBe('Khởi Nguyên Trấn · Quảng Trường');
    expect(v.hint).toBeNull();
    expect(v.tiles.map((t) => t.title).join(' ')).not.toMatch(/Đọc sách|Từ đã học|Nhiệm vụ|Ôn/);
  });

  it('R-HUD-4: tiêu đề "Tĩnh toạ", ấn son "Tĩnh" — chữ Việt, không chữ Hán', () => {
    expect(CUON_TITLE).toBe('Tĩnh toạ');
    expect(CUON_SEAL).toBe('Tĩnh');
  });

  it('R-ON-8: giấy trải ngang 16 : 9 — dọc 352 × 198, ô 77 × 98; ngang 464 × 261, ô ~102 × 128; một hàng 4 ô', () => {
    expect(PAPER_RATIO).toBeCloseTo(0.27 / 0.48, 6);
    const doc = cuonLayout(false);
    const ngang = cuonLayout(true);
    expect([doc.w, doc.h]).toEqual([352, 198]);
    expect([ngang.w, ngang.h]).toEqual([464, 261]);
    expect(doc.tiles.map((t) => [Math.round(t.w), t.h])).toEqual(Array(4).fill([77, TILE_H.doc]));
    expect(ngang.tiles.map((t) => [Math.round(t.w), t.h])).toEqual(Array(4).fill([102, TILE_H.ngang]));
    for (const l of [doc, ngang]) {
      expect(new Set(l.tiles.map((t) => t.y)).size).toBe(1); // một hàng
      expect(l.tiles[3]!.x + l.tiles[3]!.w).toBeCloseTo(l.w - l.pad.side, 6);
      expect(l.tiles[0]!.y).toBeGreaterThan(l.ruleY);
    }
  });

  it('R-ON-8: "Đứng dậy" góc trên phải — nút hiện 32 / 36, vùng chạm 48 × 48 tràn lên trên, không đè ô', () => {
    for (const [l, h] of [
      [cuonLayout(false), 32],
      [cuonLayout(true), 36],
    ] as const) {
      expect(l.stand.h).toBe(h);
      expect(l.stand.x + l.stand.w).toBe(l.w - l.pad.side);
      expect(l.stand.y).toBeLessThan(l.ruleY);
      expect(l.standHit.h).toBe(STAND_HIT);
      expect(l.standHit.w).toBeGreaterThanOrEqual(STAND_HIT);
      expect(l.standHit.y).toBeLessThan(l.stand.y);
      expect(l.standHit.y + l.standHit.h).toBeGreaterThan(l.stand.y + l.stand.h);
      expect(l.standHit.y + l.standHit.h).toBeLessThan(l.tiles[0]!.y);
    }
  });

  // đo chữ "thô" rộng hơn Be Vietnam Pro thật (~0,55 em): nếu vừa với số đo này thì vừa với chữ thật
  const wide = (s: string, size: number): number => s.length * size * 0.62;
  for (const landscape of [false, true]) {
    it(`R-ON-8: dòng gợi ý (${landscape ? 'ngang' : 'dọc'}) — đủ mọi chữ, mọi dòng nằm trong hộp dưới hàng ô, trong giấy`, () => {
      const l = cuonLayout(landscape);
      const hint = HINT;
      const fit = fitHint(hint, l.hint, l.type.hint, wide);
      expect(fit.lines.join(' ')).toBe(hint); // không bỏ chữ nào
      expect(fit.lines.length * fit.lineH + HINT_PAD_Y).toBeLessThanOrEqual(l.hint.h);
      expect(fit.size).toBeGreaterThanOrEqual(10);
      for (const line of fit.lines) expect(wide(line, fit.size)).toBeLessThanOrEqual(l.hint.w - HINT_PAD_X);
      expect(l.hint.y).toBeGreaterThanOrEqual(l.tiles[0]!.y + l.tiles[0]!.h);
      expect(l.hint.y + l.hint.h).toBeLessThanOrEqual(l.h);
    });
  }

  it('R-ON-8: dòng gợi ý quá dài cho hộp — chữ nhỏ dần, vẫn trả đủ mọi chữ (không cắt)', () => {
    const long = Array.from({ length: 40 }, () => 'chữ').join(' ');
    const fit = fitHint(long, { x: 0, y: 0, w: 120, h: 30 }, 12, wide);
    expect(fit.lines.join(' ')).toBe(long);
    expect(fit.size).toBe(9);
  });

  for (const landscape of [false, true]) {
    it(`R-ON-8: chạm (${landscape ? 'ngang' : 'dọc'}) — "Đứng dậy" (cả sát trên nút) → đứng; ô "Sắp có" / ngoài ô → không gì`, () => {
      const l = cuonLayout(landscape);
      for (const b of l.tiles) expect(cuonHit(l, ...uvOf(l, b))).toBeNull(); // "Sắp có" không chạm
      expect(cuonHit(l, ...uvOf(l, l.stand))).toBe('stand');
      const above = l.stand.y - 3; // trên nút, trong vùng chạm 48
      expect(cuonHit(l, (l.stand.x + l.stand.w / 2) / l.w, 1 - above / l.h)).toBe('stand');
      expect(cuonHit(l, 0.3, 0.995)).toBeNull(); // đầu cuộn (dòng nơi)
    });
  }

  it('R-ON-8: trình đọc màn hình — chỉ "Đứng dậy"; ô "Sắp có" không đọc', () => {
    expect(cuonA11yItems()).toEqual([{ id: 'stand', label: 'Đứng dậy', enabled: true }]);
  });
});

describe('cuộn bảng chọn treo trái (R-ON-8, V-181 — thiết kế 2026-11-21.40)', () => {
  const l = cuonLayoutTreo();

  it('R-ON-8: 4 ô xếp 2 × 2, mỗi ô ≥ 70 × 90, không chồng nhau, trong giấy; "Đứng dậy" ở cuối cuộn, vùng chạm cao 48', () => {
    expect(l.treo).toBe(true);
    expect(l.w).toBe(232);
    expect(new Set(l.tiles.map((b) => b.x)).size).toBe(2);
    expect(new Set(l.tiles.map((b) => b.y)).size).toBe(2);
    for (const b of l.tiles) {
      expect(b.w).toBeGreaterThanOrEqual(70);
      expect(b.h).toBeGreaterThanOrEqual(90);
      expect(b.x + b.w).toBeLessThanOrEqual(l.w);
    }
    expect(l.tiles[1].x).toBeGreaterThan(l.tiles[0].x + l.tiles[0].w);
    expect(l.tiles[2].y).toBeGreaterThan(l.tiles[0].y + l.tiles[0].h);
    expect(l.stand.y).toBeGreaterThan(Math.max(...l.tiles.map((b) => b.y + b.h)));
    expect(l.standHit.h).toBe(STAND_HIT);
    expect(l.stand.y + l.stand.h).toBeLessThanOrEqual(l.h);
  });

  it('R-ON-8: chạm ô "Sắp có" → không gì; giữa "Đứng dậy" → đứng', () => {
    for (const b of l.tiles) expect(cuonHit(l, ...uvOf(l, b))).toBeNull();
    expect(cuonHit(l, ...uvOf(l, l.stand))).toBe('stand');
  });
});
