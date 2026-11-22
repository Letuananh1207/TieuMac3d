import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { freshNong, parseNong, releaseAnimal, type NongState } from './zones/nong';
import { newTrial, nongTrialStart } from './zones/walletRules';

/**
 * Vật nuôi thật (L-32, người dùng 2026-11-22: "nông trại của tôi đang có những con vật ảo cũ ví dụ gà nâu mặc dù tôi chưa thả
 * mà vẫn hiện, hãy trả về con số thật"): không tặng sẵn gà / bò / cá; cảnh chỉ dựng đúng số con đã thả (R-NONG-13).
 */
// canvas 2D giả (biển ao vẽ bằng canvas) — như `choDem.test.ts`; model .glb không nạp được trong node → giữ khối code
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.spyOn(console, 'warn').mockImplementation(() => {});
const { loadScene } = await import('./scene/loadSpec');
const { addFarm } = await import('./scene/nongTrai');

const t = Date.UTC(2026, 10, 22, 1);
const count = (s: NongState) => ({
  gaTrang: s.ga.filter((c) => c === 'trang').length,
  gaNau: s.ga.filter((c) => c === 'nau').length,
  vit: s.thu.vit?.length ?? 0,
  ngong: s.thu.ngong?.length ?? 0,
  tho: s.thu.tho?.length ?? 0,
  bo: s.bo,
  ca: s.pond?.length ?? 0,
});
const NONE = { gaTrang: 0, gaNau: 0, vit: 0, ngong: 0, tho: 0, bo: 0, ca: 0 };

describe('vật nuôi thật — không con tặng sẵn (R-NONG-13, L-32)', () => {
  it('R-NONG-13 (L-32): chưa thả con nào → 0 gà trắng, 0 gà nâu, 0 vịt, 0 ngỗng, 0 thỏ, 0 bò con, 0 cá (người mới, bản lưu trống, ví thử)', () => {
    expect(count(freshNong())).toEqual(NONE);
    expect(count(parseNong({}))).toEqual(NONE);
    expect(count(nongTrialStart(newTrial(), t).nong)).toEqual(NONE);
  });

  it('R-NONG-13 (L-32): thả từ Kho → đúng số con mỗi loài đã thả', () => {
    let s: NongState = { ...freshNong(), at: t, nuoi: { 'ga-nau': 1, 'ga-trang': 2, vit: 1, ngong: 1, tho: 1, 'bo-con': 1, 'ca-chep-giong': 1 } };
    for (const item of ['ga-nau', 'ga-trang', 'ga-trang', 'vit', 'ngong', 'tho', 'bo-con', 'ca-chep-giong'] as const) {
      const r = releaseAnimal(s, item, t);
      if (!r.ok) throw new Error(item);
      s = r.nong;
    }
    expect(count(s)).toEqual({ gaTrang: 2, gaNau: 1, vit: 1, ngong: 1, tho: 1, bo: 1, ca: 1 });
    expect(count(parseNong(JSON.parse(JSON.stringify(s))))).toEqual({ gaTrang: 2, gaNau: 1, vit: 1, ngong: 1, tho: 1, bo: 1, ca: 1 });
  });

  it('R-NONG-13 (L-32): bản lưu trước L-32 (chưa dấu `that`) → bỏ 4 gà + 1 bò + 3 cá tặng, giữ con đã thả; có dấu → giữ nguyên', () => {
    const life = { no: t, p: 0 };
    const old = {
      ga: ['trang', 'nau', 'trang', 'nau', 'nau'],
      gaLife: [life, life, life, life, { no: t, p: 5 }],
      bo: 2,
      boLife: [life, { no: t, p: 7 }],
      pond: [
        { k: 'ca-diec', t: 100, ...life },
        { k: 'ca-chep', t: 100, ...life },
        { k: 'ca-vang', t: 200, ...life },
      ],
    };
    const s = parseNong(old);
    expect(count(s)).toEqual({ gaTrang: 0, gaNau: 1, vit: 0, ngong: 0, tho: 0, bo: 1, ca: 1 });
    expect(s.gaLife).toEqual([{ no: t, p: 5 }]);
    expect(s.boLife).toEqual([{ no: t, p: 7 }]);
    expect(s.pond?.[0].k).toBe('ca-vang');
    expect(count(parseNong({ ...old, that: true }))).toEqual({ gaTrang: 2, gaNau: 3, vit: 0, ngong: 0, tho: 0, bo: 2, ca: 3 });
    expect(count(parseNong(JSON.parse(JSON.stringify(s))))).toEqual(count(s)); // chuyển một lần
  });
});

describe('cảnh nông trại dựng đúng số con (R-NONG-13, L-32)', () => {
  const spec = loadScene('nong-trai').spec;
  const farm = addFarm(new THREE.Scene(), new Colliders(), spec.farm, () => 0, false)!;
  const n = (): Record<string, number> => {
    const a = farm.animals();
    return { ga: a.ga.length, bo: a.bo.length, vit: a.vit.length, ngong: a.ngong.length, tho: a.tho.length };
  };

  it('R-NONG-13 (L-32): chưa thả gà nâu / bò con → 0 con hiện; thả / bớt → cập nhật ngay', () => {
    farm.setHerd([], 0, { vit: 0, ngong: 0, tho: 0 });
    expect(n()).toEqual({ ga: 0, bo: 0, vit: 0, ngong: 0, tho: 0 });
    farm.setHerd([true], 1, { vit: 1, ngong: 0, tho: 2 });
    expect(n()).toEqual({ ga: 1, bo: 1, vit: 1, ngong: 0, tho: 2 });
    farm.setHerd([true, false], 2, { vit: 1, ngong: 1, tho: 2 });
    expect(n()).toEqual({ ga: 2, bo: 2, vit: 1, ngong: 1, tho: 2 });
    farm.setHerd([], 0, { vit: 0, ngong: 0, tho: 0 });
    expect(n()).toEqual({ ga: 0, bo: 0, vit: 0, ngong: 0, tho: 0 });
  });
});

describe('bóng cá trong ao đúng số cá (R-NONG-10, L-32)', () => {
  it('R-NONG-10 (L-32): ao trống → 0 bóng cá; 2 cá → 2', async () => {
    const { FishSchool, MAX_FISH } = await import('./scene/aoCaNuoc');
    const out = Array.from({ length: MAX_FISH }, () => new THREE.Vector4());
    const school = new FishSchool(6, 0, 0, 3, out);
    const shown = (): number => out.filter((v) => v.w > 0).length;
    school.setCount(0);
    school.update(0.1);
    expect(shown()).toBe(0);
    school.setCount(2);
    school.update(0.1);
    expect(shown()).toBe(2);
  });
});
