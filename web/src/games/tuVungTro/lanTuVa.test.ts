import { beforeAll, describe, expect, test } from 'vitest';
import { napCap, TU_SO, type Tu } from '../../zones/tuVung/tu';
import { GIAO_TRINH_HSK4 } from '../../zones/giaoTrinh/hskK4';
import { chonTuVan, LUOT_VAN, tuCuaBaiGT } from './bai';
import { nghiaNgan, tuCuaCap } from './de';
import { baiDuAm, cauNgheChu, LAN, SO_LAN, tocDo, VanLan, type SuKien } from './lanTuVa';
import { tuTheoMa } from '../../zones/tuVung/tu';

function rng(seed = 7) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}
const amCua = (p: string) => p.toLowerCase().replace(/\s+/g, '');

let hsk4: Tu[] = [];
beforeAll(async () => {
  await Promise.all([1, 2, 3, 4].map(napCap));
  hsk4 = tuCuaCap(TU_SO, 4);
});

describe('R-TRO-16: Lặn theo tiếng tù và — chọn từ, đề, bài đủ âm', () => {
  test('12 lượt / ván: chỉ từ có âm của bài, từ chưa hỏi trước, không trùng', () => {
    const bai = hsk4.slice(0, 40).map((t, i) => ({ ...t, am: i % 4 !== 0 })); // 30 từ có âm
    const coAm = (t: Tu) => t.am;
    const daHoi = new Set(bai.slice(0, 20).map((t) => t.id));
    for (let s = 1; s < 20; s++) {
      const tu = chonTuVan(bai, daHoi, rng(s), LUOT_VAN, coAm);
      expect(tu).toHaveLength(LUOT_VAN);
      expect(new Set(tu.map((t) => t.id)).size).toBe(LUOT_VAN);
      expect(tu.every(coAm)).toBe(true);
      // 10 từ có âm chưa hỏi (bai[20…39] bỏ i % 4 = 0) lên trước
      for (const t of tu.slice(0, 10)) expect(daHoi.has(t.id)).toBe(false);
    }
    // bài ít từ có âm hơn 12 → ván ngắn hơn
    expect(chonTuVan(bai.slice(0, 8), new Set(), rng(2), LUOT_VAN, coAm)).toHaveLength(6);
  });

  test('3 ngọc, 1 đúng; nhiễu khác chữ, khác nghĩa ngắn, khác âm', () => {
    const r = rng(5);
    for (const t of hsk4.slice(0, 120)) {
      const c = cauNgheChu(t, hsk4, r);
      expect(c.phuongAn).toHaveLength(3);
      expect(c.phuongAn[c.dung]).toBe(t);
      expect(new Set(c.phuongAn.map((x) => x.han)).size).toBe(3);
      expect(new Set(c.phuongAn.map((x) => nghiaNgan(x.meaning).toLowerCase())).size).toBe(3);
      for (const x of c.phuongAn) if (x !== t) expect(amCua(x.pinyin)).not.toBe(amCua(t.pinyin));
    }
  });

  test('bài chơi được khi ≥ 3 từ có âm (từ thiếu âm bỏ qua)', () => {
    const bai = hsk4.slice(0, 10).map((t) => ({ ...t, am: false }));
    expect(baiDuAm(bai)).toBe(false);
    expect(baiDuAm(bai.map((t, i) => ({ ...t, am: i < 3 })))).toBe(true);
    expect(baiDuAm([])).toBe(false);
    // giáo trình hiện có: đa số bài chơi được
    const bais = GIAO_TRINH_HSK4.map((b) => tuCuaBaiGT(b, tuTheoMa));
    expect(bais.filter(baiDuAm).length).toBeGreaterThanOrEqual(15);
  });
});

describe('R-TRO-16: Lặn theo tiếng tù và — làn, bong bóng, sứa, khí, sao (không thua)', () => {
  const van = (n = 12, r = rng(3)) => new VanLan(hsk4.slice(0, n).map((t) => cauNgheChu(t, hsk4, r)), rng(9));
  /** chạy tới khi có sự kiện [loai] (bước 1/60 s), giữ làn theo [lai] mỗi bước; trả mọi sự kiện đã gặp */
  const toi = (v: VanLan, loai: SuKien['loai'], lai?: (v: VanLan) => void, max = 60 * 60): SuKien[] => {
    const all: SuKien[] = [];
    for (let i = 0; i < max; i++) {
      lai?.(v);
      const ev = v.chay(1 / 60);
      all.push(...ev);
      if (ev.some((e) => e.loai === loai)) return all;
    }
    throw new Error(`không tới ${loai}`);
  };
  const vaoDung = (v: VanLan) => v.cot && v.datLan(v.cot.lan.indexOf(v.cot.cau.dung));
  const vaoSai = (v: VanLan) => v.cot && v.datLan(v.cot.lan.findIndex((k) => k !== null && k !== v.cot!.cau.dung));

  test('đổi làn: 3 làn, vuốt / phím lên xuống không vượt mép', () => {
    const v = van();
    expect(v.lan).toBe(1);
    expect(v.doiLan(-1)).toBe(true);
    expect(v.doiLan(-1)).toBe(false);
    expect(v.lan).toBe(0);
    expect(v.datLan(SO_LAN - 1)).toBe(true);
    expect(v.doiLan(1)).toBe(false);
    expect(v.datLan(5)).toBe(false);
  });

  test('mỗi lượt: tù và → đọc âm → cột 3 bong bóng (1 đúng) trôi tới mũi Tiểu Mặc', () => {
    const v = van();
    const ev = toi(v, 'cot');
    expect(ev.map((e) => e.loai)).toEqual(['tu-va', 'doc', 'cot']);
    expect(ev[1]).toMatchObject({ tu: v.hienTai!.tu });
    expect(v.cot!.lan).toEqual([0, 1, 2]);
    expect(v.cot!.x).toBeGreaterThan(LAN.raX - 5);
  });

  test('bơi vào bong bóng đúng → lượt xong, khí tăng; nhịp tăng dần theo lượt', () => {
    const v = van();
    let truoc = 0;
    const ev = toi(v, 'dung', (x) => {
      vaoDung(x);
      truoc = x.khi;
    });
    expect(ev[ev.length - 1].loai).toBe('dung');
    expect(v.daXong).toBe(1);
    expect(v.khi).toBeCloseTo(truoc - 1 / 60 / LAN.khiGiay + LAN.khiDung, 5);
    expect(tocDo(0, 12)).toBe(LAN.tocDau);
    expect(tocDo(11, 12)).toBe(LAN.tocCuoi);
    expect(tocDo(6, 12)).toBeGreaterThan(tocDo(3, 12));
  });

  test('bơi vào bong bóng sai → vỡ, hỏi lại từ đó với cột thiếu bong bóng sai; lượt mất "đúng lần đầu"', () => {
    const v = van();
    const ev = toi(v, 'sai', vaoSai);
    const s = ev[ev.length - 1];
    expect(s.loai).toBe('sai');
    const cau = v.hienTai!;
    expect(v.daXong).toBe(0);
    if (s.loai === 'sai') expect(s.lanDung).toBe(cau.dung);
    const ev2 = toi(v, 'cot');
    expect(ev2.map((e) => e.loai)).toEqual(['tu-va', 'doc', 'cot']);
    expect(v.cot!.cau).toBe(cau);
    expect(v.cot!.lan.filter((k) => k === null)).toHaveLength(1);
    // bơi qua làn trống → hỏi lại, không tính gì thêm
    const trong = v.cot!.lan.indexOf(null);
    toi(v, 'lo', (x) => x.datLan(trong));
    expect(v.daXong).toBe(0);
    toi(v, 'dung', vaoDung);
    expect(v.daXong).toBe(1);
    expect(v.ketQua().sai).toEqual([cau.tu.id]);
  });

  test('sứa (từ lượt 3): chạm → chậm còn 35 % trong 1 s, không thua, không mất lượt', () => {
    const v = van();
    toi(v, 'dung', vaoDung);
    toi(v, 'dung', vaoDung);
    // lượt 3: sứa ra — giữ đúng làn sứa tới khi chạm
    const ev = toi(v, 'sua', (x) => x.sua[0] && !x.cot && x.datLan(x.sua[0].lan));
    expect(ev.some((e) => e.loai === 'sua')).toBe(true);
    expect(v.choang).toBeCloseTo(LAN.suaGiay, 1);
    expect(v.toc).toBeCloseTo(tocDo(2, 12) * LAN.suaCham);
    for (let i = 0; i < 70; i++) v.chay(1 / 60);
    expect(v.choang).toBe(0);
    expect(v.toc).toBe(tocDo(2, 12));
    expect(v.daXong).toBe(2);
    expect(v.ketThuc).toBe(false);
  });

  test('hết khí → nổi lên lấy hơi 2 s (dừng cuộn), khí đầy lại, ván tiếp — không thua', () => {
    const v = van();
    v.khi = 0.01;
    const ev = toi(v, 'het-khi');
    expect(ev[ev.length - 1].loai).toBe('het-khi');
    expect(v.toc).toBe(0);
    const q = v.quang;
    const ev2 = toi(v, 'lan-lai');
    expect(ev2[ev2.length - 1].loai).toBe('lan-lai');
    expect(v.quang).toBe(q);
    expect(v.khi).toBe(1);
    expect(v.datLan(0)).toBe(true);
    expect(v.ketThuc).toBe(false);
  });

  test('ván 12 lượt luôn chạy hết; sao theo % đúng lần đầu (R-TRO-4)', () => {
    for (const [saiLuot, sao] of [
      [[], 3],
      [[2, 5, 8], 2],
      [[0, 1, 2, 3, 4, 5], 1],
      [[0, 1, 2, 3, 4, 5, 6], 0],
    ] as const) {
      const v = van();
      for (let i = 0; i < 12; i++) {
        if ((saiLuot as readonly number[]).includes(i)) toi(v, 'sai', vaoSai);
        toi(v, 'dung', vaoDung);
      }
      expect(v.ketThuc).toBe(true);
      expect(v.ketQua()).toMatchObject({ sao, xong: 12, tong: 12, dungLanDau: 12 - saiLuot.length });
      expect(v.chay(1)).toEqual([]);
    }
  });
});
