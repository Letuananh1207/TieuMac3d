import { describe, expect, it } from 'vitest';
import { freshNong, type NongState } from './nong';
import { newLife, settleNong } from './nongNo';
import { BITE_S, castPhase, doneFloat, farmBagItems, farmButton, farmDetail, farmSpotAt, farmStoreRows, fishSpotAt, fishTick, LOCK_ASK, refuseToast, takeText, WAIT_MAX_S, WAIT_MIN_S } from './nongHud';

/** Đàn mẫu của ví dụ sổ (4 gà trắng / nâu xen kẽ + 1 bò con) — trước L-?1 là đàn tặng sẵn, nay phải thả mới có (R-NONG-13). */
const farm4 = (): NongState => ({ ...freshNong(), ga: ['trang', 'nau', 'trang', 'nau'], bo: 1 });


const rect = (x0: number, x1: number, z0: number, z1: number) => ({ x0, x1, z0, z1 });
const AREA = { coop: rect(-16.5, -9.5, -12.5, -7.5), pen: rect(9.5, 14.5, 6, 10), fish: [rect(13.6, 16.6, -0.7, 0.7)], trellis: rect(-2.6, 2.6, 7.6, 11.4), trellisX: 0 };
const idle = { kind: 'idle' } as const;
const H = 3_600_000;

describe('chuồng chung (R-NONG-17)', () => {
  it('R-NONG-17: chuồng bò có thỏ — chỉ lông → "Lấy lông thỏ"; sữa + lông → "Thu chuồng"; thỏ đói đầu → "Thỏ đói"; nhặt trứng ghi từng loại', () => {
    const t = 1_763_000_000_000;
    const full = { no: t + 10 * H, p: 24 * H };
    const base = { ...farm4(), at: t, boLife: [{ no: t + 10 * H, p: 0 }], thu: { tho: [full, full] } };
    expect(farmButton('bo', base, t, idle)).toMatchObject({ label: 'Lấy lông thỏ', sub: '2 lông', item: 'long-tho' });
    expect(farmButton('bo', { ...base, boLife: [full] }, t, idle)).toMatchObject({ label: 'Thu chuồng', sub: '1 sữa · 2 lông', item: 'sua' });
    const hungry = { ...farm4(), at: t, bo: 0, boLife: [], thu: { tho: [{ no: t - 1, p: 0 }] } };
    expect(farmButton('bo', hungry, t, idle)).toMatchObject({ label: 'Thỏ đói', sub: 'đổ Cỏ khô vào thùng', off: true });
    expect(takeText([{ item: 'trung', n: 4 }, { item: 'trung-vit', n: 1 }])).toBe('+4 Trứng gà · +1 Trứng vịt');
  });
});

describe('chỗ đứng + nút (R-NONG-1…6)', () => {
  it('R-NONG-1: trên bến → ben; dưới giàn (nếu có) → gốc bên mình; cạnh rào ≤ 1,8 m → chuồng; xa → không', () => {
    expect(farmSpotAt({ x: 15, z: 0 }, AREA)).toBe('ben');
    expect(farmSpotAt({ x: -0.5, z: 9 }, AREA)).toBe('bau');
    expect(farmSpotAt({ x: 0.5, z: 9 }, AREA)).toBe('dua-leo');
    expect(farmSpotAt({ x: 0.5, z: 9 }, { ...AREA, trellis: null })).toBeNull(); // V-139: không giàn → không nút
    expect(farmSpotAt({ x: -8, z: -9 }, AREA)).toBe('ga');
    expect(farmSpotAt({ x: 8, z: 8 }, AREA)).toBe('bo');
    expect(farmSpotAt({ x: -7, z: -9 }, AREA)).toBeNull();
    expect(farmSpotAt({ x: 0, z: 5 }, AREA)).toBeNull();
  });

  it('R-NONG-1: nhiều chỗ ngồi câu (V-123) — đứng trên / sát đệm nào (≤ 0,3 m ngoài vùng) → ben, chỉ số đệm gần nhất', () => {
    const seats = [rect(10, 11, 4, 5), rect(10, 11, 6.5, 7.5), rect(10, 11, 9, 10)];
    const area = { ...AREA, pen: rect(30, 31, 30, 31), fish: seats };
    expect(farmSpotAt({ x: 10.5, z: 7 }, area)).toBe('ben');
    expect(fishSpotAt({ x: 10.5, z: 7 }, seats)).toBe(1);
    expect(fishSpotAt({ x: 9.8, z: 4.5 }, seats)).toBe(0);
    expect(fishSpotAt({ x: 10.5, z: 10.25 }, seats)).toBe(2);
    expect(fishSpotAt({ x: 10.5, z: 5.75 }, seats)).toBe(-1); // giữa hai đệm, ngoài tầm cả hai
    expect(farmSpotAt({ x: 10.5, z: 5.75 }, area)).toBeNull();
  });

  it('R-NONG-2, R-NONG-4: chuồng — có trứng / sữa → Nhặt (kèm số); con đói → "Gà đói · đổ Thóc vào thùng"; no → "Chưa có trứng · còn …"', () => {
    const t = 1_763_000_000_000;
    const s = settleNong({ ...farm4(), thung: { thoc: 4 } }, t);
    expect(farmButton('ga', s, t + 6 * H, idle)).toMatchObject({ label: 'Chưa có trứng', sub: 'còn 18 giờ', off: true, act: null });
    expect(farmButton('ga', s, t + 24 * H, idle)).toMatchObject({ label: 'Nhặt trứng', sub: '4 trứng', act: { act: 'take', pen: 'ga' } });
    expect(farmButton('ga', s, t + 13 * H, idle)).toMatchObject({ label: 'Chưa có trứng', sub: 'còn 11 giờ' }); // đã ăn 1 Thóc lúc 12 giờ
    const hungry = settleNong({ ...farm4() }, t);
    expect(farmButton('ga', hungry, t + 13 * H, idle)).toMatchObject({ label: 'Gà đói', sub: 'đổ Thóc vào thùng', off: true, act: null });
    expect(farmButton('bo', hungry, t + 13 * H, idle)).toMatchObject({ label: 'Bò đói', sub: 'đổ Cỏ khô vào thùng' });
    expect(farmButton('bo', settleNong({ ...farm4(), thung: { 'co-kho': 1 } }, t), t + 24 * H, idle)).toMatchObject({ label: 'Lấy sữa', sub: '1 sữa' });
    expect(refuseToast('ga', 'no-feed')).toBeNull();
  });

  it('R-NONG-14: cạnh thùng thức ăn ≤ 1,2 m → nút "Thùng thức ăn" (trước chuồng gà)', () => {
    const area = { ...AREA, feeder: rect(-8.4, -7, -5.6, -4.9) };
    expect(farmSpotAt({ x: -9, z: -6.2 }, area)).toBe('thung'); // sát rào gà nhưng cạnh thùng
    expect(farmSpotAt({ x: -9, z: -6.2 }, AREA)).toBe('ga');
    expect(farmSpotAt({ x: -9, z: -3.5 }, area)).toBeNull();
    expect(farmButton('thung', farm4(), 0, idle)).toMatchObject({ label: 'Thùng thức ăn', act: 'thung' });
  });

  it('R-NONG-3: câu cá — ao n con; đang chờ (chạm = sớm); phao chìm → Giật cần!; ao trống → nút mờ', () => {
    const fish: NongState = { ...farm4(), pond: [{ k: 'ca-diec', t: 1, ...newLife(1) }, { k: 'ca-chep', t: 1, ...newLife(1) }] };
    expect(farmButton('ben', fish, 0, idle)).toMatchObject({ label: 'Câu cá', sub: 'ao 2 con', act: 'cast' });
    expect(farmButton('ben', fish, 99 * H, idle).act).toBe('cast'); // cá đói vẫn câu (R-NONG-10)
    expect(farmButton('ben', fish, 0, { kind: 'wait', left: 1 }).act).toBe('early');
    expect(farmButton('ben', fish, 0, { kind: 'bite', left: 1 })).toMatchObject({ label: 'Giật cần!', hot: true, act: 'hook' });
    expect(farmButton('ben', { ...farm4(), pond: [] }, 0, idle)).toMatchObject({ label: 'Ao chưa có cá', sub: 'thả cá giống', off: true, act: null });
    expect(refuseToast('ben', 'empty')?.title).toBe('Ao chưa có cá — thả cá giống');
  });

  it('R-NONG-9: cạnh biển "Ao cá" ≤ 1,5 m → nút Xem ao (ao k con, không số đói — V-144)', () => {
    const area = { ...AREA, sign: rect(20, 20.4, 3, 3.4) };
    expect(farmSpotAt({ x: 21.5, z: 3.2 }, area)).toBe('ao');
    expect(farmSpotAt({ x: 22, z: 3.2 }, area)).toBeNull();
    const t = 1_000_000;
    const s: NongState = { ...farm4(), pond: [{ k: 'ca-diec', t, ...newLife(t) }] };
    // R-NONG-9: nút cạnh biển chỉ mở bảng ao
    expect(farmButton('ao', s, t, idle)).toMatchObject({ label: 'Xem ao', sub: 'ao 1 con', act: 'view' });
    expect(refuseToast('ao', 'no-feed')).toBeNull(); // cho ăn chỉ ở thùng (V-145)
  });

  it('R-NONG-3: phao nhấp 2–6 s rồi chìm 1,2 s; quá giờ → hụt', () => {
    expect(castPhase(0)).toEqual({ kind: 'wait', left: WAIT_MIN_S });
    expect(castPhase(1)).toEqual({ kind: 'wait', left: WAIT_MAX_S });
    const b = fishTick({ kind: 'wait', left: 0.1 }, 0.2);
    expect(b.phase).toEqual({ kind: 'bite', left: BITE_S });
    expect(fishTick({ kind: 'bite', left: 0.5 }, 0.4).missed).toBe(false);
    expect(fishTick({ kind: 'bite', left: 0.5 }, 0.6)).toEqual({ phase: { kind: 'idle' }, missed: true });
  });

  it('giàn bỏ ở V-139 (lõi cũ còn cho kho cũ): Gieo / còn thời gian / Hái', () => {
    const t0 = Date.UTC(2026, 10, 18, 1);
    expect(farmButton('dua-leo', farm4(), t0, idle)).toMatchObject({ label: 'Gieo dưa leo', act: { act: 'sow', vine: 'dua-leo' } });
    const s = { ...farm4(), vines: { 'dua-leo': t0 } };
    const mid = farmButton('dua-leo', s, t0 + 60 * 60000, idle);
    expect(mid).toMatchObject({ label: 'Dưa leo', off: true });
    expect(mid.sub).toContain('còn 2');
    expect(farmButton('dua-leo', s, t0 + 180 * 60000, idle)).toMatchObject({ label: 'Hái dưa leo', act: { act: 'pick', vine: 'dua-leo' } });
  });
});

describe('bán + túi đồ (R-NONG-7, R-NONG-8)', () => {
  const s = { ...farm4(), kho: { sua: 1, trung: 3, 'co-kho': 2 } };
  it('R-NONG-7: hàng bán theo thứ tự bảng giá, không có Cỏ khô', () => {
    expect(farmStoreRows(s)).toEqual([
      { item: 'trung', name: 'Trứng gà', count: 3, price: 4 },
      { item: 'sua', name: 'Sữa bò', count: 1, price: 12 },
    ]);
  });
  it('R-NONG-8: ngăn Nông sản có cả Cỏ khô; thẻ chi tiết chỉ hiện từ đã học', () => {
    expect(farmBagItems(s.kho).map((x) => x.name)).toEqual(['Trứng gà', 'Sữa bò', 'Cỏ khô']);
    expect(farmDetail('trung', new Set(['鸡蛋']))).toEqual({ price: 'bán 4 / cái', word: '鸡蛋' });
    expect(farmDetail('trung', new Set())).toEqual({ price: 'bán 4 / cái', word: null });
    expect(farmDetail('ca-vang', new Set(['鱼'])).word).toBe('鱼');
    expect(farmDetail('co-kho', new Set()).price).toBe('Cho bò con ăn');
    expect(farmDetail('bau', new Set(['鸡蛋'])).word).toBeNull();
  });
});

describe('cấm câu (R-NONG-16, V-172)', () => {
  const pond: NongState = { ...farm4(), pond: [{ k: 'ca-diec', t: 1, ...newLife(1) }, { k: 'ca-chep', t: 1, ...newLife(1) }, { k: 'ca-diec', t: 1, ...newLife(1) }] };
  it('R-NONG-16: biển — "Xem ao" + nút nhỏ riêng "Cấm câu" / "Mở câu"', () => {
    expect(farmButton('ao', pond, 0, idle)).toMatchObject({ label: 'Xem ao', sub: 'ao 3 con', act: 'view', side: { label: 'Cấm câu', act: 'cam' } });
    expect(farmButton('ao', { ...pond, camCau: true }, 0, idle)).toMatchObject({ act: 'view', side: { label: 'Mở câu', act: 'mo' } });
    expect(LOCK_ASK).toMatchObject({ title: 'Cấm câu để cá lớn?', yes: 'Đồng ý', no: 'Huỷ' });
  });
  it('R-NONG-3, R-NONG-16: đang cấm → lên đệm nút mờ "Ao đang cấm câu"; mở → "Câu cá · ao 3 con"', () => {
    expect(farmButton('ben', { ...pond, camCau: true }, 0, idle)).toMatchObject({ label: 'Ao đang cấm câu', sub: 'mở ở biển Ao cá', off: true, act: null });
    expect(farmButton('ben', pond, 0, idle)).toMatchObject({ label: 'Câu cá', sub: 'ao 3 con', act: 'cast' });
    expect(refuseToast('ben', 'locked')?.title).toBe('Ao đang cấm câu');
    expect([doneFloat({ act: 'cam' }, 0), doneFloat({ act: 'mo' }, 0)]).toEqual(['Đã cấm câu', 'Đã mở câu']);
  });
});
