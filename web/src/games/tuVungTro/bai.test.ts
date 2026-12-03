import { beforeAll, describe, expect, test } from 'vitest';
import { GIAO_TRINH_HSK4, THIEU } from '../../zones/giaoTrinh/hskK4';
import { napCap, tuTheoMa, type Tu } from '../../zones/tuVung/tu';
import { baiDung, chonTuVan, LUOT_VAN, saoTheoTiLe, SO_BAI, tuCuaBaiGT } from './bai';
import { cauChuNghia, cauNghiaChu } from './de';
import { cauNgheChu } from './lanTuVa';
import { Van } from './van';

function rng(seed = 7) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}

let bai: Tu[][] = [];
beforeAll(async () => {
  await Promise.all([1, 2, 3, 4].map(napCap));
  bai = GIAO_TRINH_HSK4.map((b) => tuCuaBaiGT(b, tuTheoMa));
});

describe('R-TRO-2: màn = bài giáo trình, chỉ từ của bài', () => {
  test('20 bài, mỗi bài đủ từ danh mục (mục THIEU dựng tạm, không câu ví dụ)', () => {
    expect(SO_BAI).toBe(20);
    bai.forEach((tu, i) => expect(tu.map((t) => t.id)).toEqual([...GIAO_TRINH_HSK4[i].tu]));
    const thieu = bai.flat().filter((t) => t.id in THIEU);
    expect(thieu.length).toBeGreaterThan(0);
    for (const t of thieu) {
      expect(t.meaning).toBe(THIEU[t.id].nghia);
      expect(t.example.han).toBe('');
    }
  });

  test('ván 12 lượt chỉ lấy từ của bài, không lặp; đáp án lẫn nhiễu đều thuộc bài (4 trò)', () => {
    for (let b = 0; b < SO_BAI; b++) {
      const tu = bai[b];
      const ids = new Set(tu.map((t) => t.id));
      const chon = chonTuVan(tu, new Set(), rng(b + 1));
      expect(chon).toHaveLength(LUOT_VAN);
      expect(new Set(chon.map((t) => t.id)).size).toBe(LUOT_VAN);
      for (const t of chon) {
        for (const c of [cauNghiaChu(t, tu, rng(b)), cauChuNghia(t, tu, rng(b))]) expect(c.phuongAn.every((x) => ids.has(x.id))).toBe(true);
        expect(cauNgheChu(t, tu, rng(b)).phuongAn.every((x) => ids.has(x.id))).toBe(true);
      }
    }
  });

  test('từ chưa hỏi trong lần mở trò lên trước; hỏi hết thì lấy lại', () => {
    const tu = bai[0];
    const daHoi = new Set(tu.slice(0, tu.length - 5).map((t) => t.id));
    const chon = chonTuVan(tu, daHoi, rng(3));
    expect(chon.slice(0, 5).every((t) => !daHoi.has(t.id))).toBe(true);
    expect(chonTuVan(tu, new Set(tu.map((t) => t.id)), rng(3))).toHaveLength(LUOT_VAN);
  });
});

describe('R-TRO-4: không lặp từ sai, sao theo % đúng lần đầu', () => {
  test('ngưỡng sao: ≥ 90 % ★★★ · ≥ 70 % ★★ · ≥ 50 % ★ · dưới 0', () => {
    expect([12, 11, 10, 9, 8, 7, 6, 5, 0].map((d) => saoTheoTiLe(d, 12))).toEqual([3, 3, 2, 2, 1, 1, 1, 0, 0]);
    expect(saoTheoTiLe(0, 0)).toBe(0);
  });

  test('ván sai mọi lượt một lần: vẫn hết 12 lượt, mỗi từ hỏi đúng một lượt, 0 sao', () => {
    const tu = bai[2];
    const v = new Van(chonTuVan(tu, new Set(), rng(9)).map((t) => cauNghiaChu(t, tu, rng(1))));
    const gap: string[] = [];
    while (!v.ketThuc) {
      const c = v.hienTai!;
      gap.push(c.tu.id);
      expect(v.chon(c.dung === 0 ? 1 : 0)).toBe('sai');
      expect(v.chon(c.dung)).toBe('dung');
    }
    expect(gap).toHaveLength(LUOT_VAN);
    expect(new Set(gap).size).toBe(LUOT_VAN);
    expect(v.ketQua()).toMatchObject({ sao: 0, dungLanDau: 0, xong: LUOT_VAN });
  });

  test('R-TRO-3: Tiểu Mặc đứng ở bài chơi gần nhất, chưa có → bài 1', () => {
    expect(baiDung(null)).toBe(1);
    expect(baiDung(7)).toBe(7);
    expect(baiDung(99)).toBe(1);
  });
});
