import { describe, expect, it } from 'vitest';
import { BUC_DAN, DAN_SEAT_Z, DAN_SON, DAN_TRANH, danNhanX } from '../scene/bucDan';
import type { GayDan } from './character';
import { JOINTS, type Pose } from './dongTac';
import { coTayPhai, gayDanNhac, nhacTay } from './gayDanNhac';

const poseRong = (): Pose => ({ lift: 0, j: Object.fromEntries(JOINTS.map((k) => [k, [0, 0, 0]])) as unknown as Pose['j'] });
const g0: GayDan = { viTri: 0.5, viTriTrai: 0.5, sau: 0.5, toi: 0.5, luc: 0.8, khoang: 1, nhan: 0, rung: 0, lac: 0, nhin: 0, nhinGoc: 0, mi: 0.5, cham: false, chop: 0 };

describe('Dáng gảy đàn của nhạc công (V-289)', () => {
  it('R-NPC-9: đúng lúc gảy ngón đặt trên dây (không nhấc), gảy xong nhấc lên mềm rồi hạ xuống trước nốt kế; vuốt dây sát dây', () => {
    expect(nhacTay({ sau: 0, toi: 0.75, luc: 0.8, khoang: 0.75 })).toBe(0);
    expect(nhacTay({ sau: 0.75, toi: 0, luc: 0.8, khoang: 0.75 })).toBe(0);
    const giua = nhacTay({ sau: 0.35, toi: 0.4, luc: 0.8, khoang: 0.75 });
    expect(giua).toBeGreaterThan(0.5);
    expect(nhacTay({ sau: 0.35, toi: 0.4, luc: 0.4, khoang: 0.75 })).toBeLessThan(giua); // gảy nhẹ nhấc thấp hơn
    expect(nhacTay({ sau: 0.03, toi: 0.03, luc: 0.45, khoang: 0.06 })).toBeLessThan(0.05);
    // không giật: mỗi 1/30 s đổi ít
    let truoc = 0;
    for (let s = 0; s <= 0.75; s += 1 / 30) {
      const v = nhacTay({ sau: s, toi: 0.75 - s, luc: 0.8, khoang: 0.75 });
      expect(Math.abs(v - truoc)).toBeLessThan(0.16); // ≤ ~1 cm mỗi khung
      truoc = v;
    }
  });

  it('R-NPC-9: cổ tay phải hất qua dây ngay sau tiếng gảy rồi về; trước tiếng gảy nhón ngón', () => {
    const nghi = coTayPhai({ sau: 0.5, toi: 0.5, luc: 0.8 });
    const hat = Math.max(...[0.03, 0.05, 0.08].map((s) => coTayPhai({ sau: s, toi: 0.7, luc: 0.8 })));
    expect(hat - nghi).toBeGreaterThan(0.1);
    expect(coTayPhai({ sau: 0.7, toi: 0.02, luc: 0.8 })).toBeLessThan(nghi - 0.1);
    expect(coTayPhai({ sau: 0.6, toi: 0.4, luc: 0.8 })).toBeCloseTo(nghi, 2);
  });

  it('R-NPC-9: tay thấp ra trước (không giơ cao lộ lòng tay áo), đầu cúi nhìn dây; ngước → đầu thẳng, quay ≤ ±20° về người chơi', () => {
    for (const viTri of [0, 0.5, 1])
      for (const sau of [0, 0.2, 0.5]) {
        const p = poseRong();
        gayDanNhac(p, { ...g0, viTri, viTriTrai: viTri, sau, toi: 0.75 - sau, nhan: 1, rung: 1 }, { off: 0 }, 1);
        for (const k of ['armR', 'armL'] as const) {
          expect(p.j[k][0]).toBeGreaterThan(-1.25); // vai ra trước tối đa ~70°
          expect(p.j[k][0]).toBeLessThan(-0.3);
        }
      }
    const xuong = poseRong();
    gayDanNhac(xuong, g0, { off: 0 }, 1);
    const ngang = poseRong();
    gayDanNhac(ngang, { ...g0, nhin: 1, nhinGoc: (20 * Math.PI) / 180 }, { off: 0 }, 1);
    const dauX = (p: Pose): number => p.j.neck[0] + p.j.head[0];
    const dauY = (p: Pose): number => p.j.neck[1] + p.j.head[1];
    expect(dauX(xuong)).toBeGreaterThan(0.25);
    expect(dauY(xuong)).toBeLessThan(0); // nhìn về phía tay phải
    expect(Math.abs(dauX(ngang))).toBeLessThan(0.06);
    expect(dauY(ngang)).toBeCloseTo((20 * Math.PI) / 180, 6);
  });

  it('R-NPC-9: đàn như thật — đầu gảy + nhạn gần ở bên phải nhạc công, dây cao nhạn gần đầu gảy; đàn sát người (tay chibi chạm dây)', () => {
    // nhìn +z thì bên phải = −x
    expect(DAN_SON.phai).toBeLessThan(0);
    expect(DAN_SON.trai).toBeGreaterThan(0);
    expect(danNhanX(20)).toBeLessThan(danNhanX(0));
    expect(danNhanX(20)).toBeGreaterThan(DAN_SON.phai);
    const mepGan = DAN_TRANH.z - DAN_TRANH.wide / 2 - DAN_SEAT_Z;
    expect(mepGan).toBeGreaterThan(0.25); // gối xếp bằng (≈ 0,25 m trước chỗ ngồi) không chạm mép đàn
    expect(mepGan).toBeLessThan(0.36);
    expect(Math.abs(DAN_TRANH.x) + DAN_TRANH.len / 2).toBeLessThan(BUC_DAN.w / 2); // đàn lệch vẫn nằm gọn trên bục
  });
});
