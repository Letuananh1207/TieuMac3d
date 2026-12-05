import { describe, expect, it } from 'vitest';
import { HOME_SCENE, loadScene, REGION_SCENES } from './scene/loadSpec';
import { decorVat, giuNoiNhat, MOI_TU, NPC_VAT, VAT_KINDS, vatKey, vatTuSpots, type VatTuSpot } from './scene/vatTu';
import { VAT_TU } from './zones/tuVat';
import { tuCoVat } from './zones/tuVatView';
import { tuTheoMa } from './zones/tuVung/tu';

const all = (id: string): string[] => tuCoVat(vatTuSpots(loadScene(id).spec));
/** từ sổ Quanh ta cũ đã sang sổ HSK 3.0 (V-261) — vẫn thử chung nhóm "Quanh ta" (con vật, cây, cảnh vật) */
const QUANH_TA_CU = new Set(['鸡', '树', '花', '灯', '山', '酒', '牛', '石头', '桥', '玉米', '松树']);
const laQuanh = (w: string): boolean => tuTheoMa(w)?.cap === 0 || QUANH_TA_CU.has(w);
/** từ HSK của cảnh (sổ Quanh ta thử riêng) */
const words = (id: string): string[] => all(id).filter((w) => (tuTheoMa(w)?.cap ?? 0) > 0 && !laQuanh(w));
const quanh = (id: string): string[] => all(id).filter(laQuanh);

describe('học từ vật — chỗ gắn từ theo đặc tả', () => {
  it('R-VAT-1: mã loại vật của cảnh trùng bảng từ', () => {
    expect([...VAT_KINDS].sort()).toEqual(Object.keys(VAT_TU).sort());
  });

  it('R-VAT-1: Khởi Nguyên Trấn, Nhà của ta (+ khu chuồng — V-335), ao làng có từ đúng vật', () => {
    // V-202: + bàn chơi 桌子, bia 字, đường 路, NPC 老师 学生 服务员 小姐 先生; V-240: Tiệm May 衣服
    expect(words(HOME_SCENE)).toEqual(['水', '鱼', '门', '茶', '书', '商店', '桌子', '字', '衣服', '路', '老师', '学生', '小姐', '先生', '写', '坐', '笔']); // V-317 Mặc Trì Thuỷ Tạ: 鱼 ao cá chép, 写 án, 坐 ghế mỹ nhân kháo, 笔 ống bút // 服务员: sổ Quanh ta (ngoài HSK 3.0 cấp 1–4 — 2026-11-24)
    // V-177 gia viên mới: bàn trà đặt sẵn 茶 (`vat: tra`), cửa 门, nhà 家, luống 菜; V-216 bỏ ao koi sân nhà (không còn 鱼); V-202: ghế đẩu 椅子, dưa chín 西瓜, 路
    // V-335: nông trại gộp vào khu nhà — + ổ trứng 鸡蛋, bình sữa 牛奶 (ao cá + ghế câu chuyển ra ao làng)
    expect(words('nha-ta')).toEqual(['门', '家', '茶', '鸡蛋', '牛奶', '菜', '椅子', '西瓜', '路']);
    expect(words('nha-ta-trong')).toEqual(['门', '房间']);
    // V-202: ghế câu 椅子, 鱼 ở ao — V-335 (R-LANG-11): ao câu duy nhất là ao làng (水 của mặt nước làng có sẵn)
    expect(words('lang-que')).toEqual(expect.arrayContaining(['水', '鱼', '椅子']));
  });

  it('R-VAT-1: sổ Quanh ta — con vật, cây trồng, cây hoa, cảnh vật có từ trên mọi map có vật đó', () => {
    expect(quanh('nha-ta')).toEqual(expect.arrayContaining(['鸡', '牛', '鸭子', '鹅', '兔子'])); // khu chuồng (V-335)
    expect(quanh('nha-ta')).toEqual(expect.arrayContaining(['南瓜', '玉米', '萝卜', '水稻', '菊花', '桃花', '竹子', '松树']));
    expect(quanh(HOME_SCENE)).toEqual(expect.arrayContaining(['松树', '灯', '棋', '石头', '花', '鹅', '琴', '亭子', '桥']));
    expect(quanh('tu-cam-thanh')).toContain('桥');
    expect(quanh('giang-nam')).toEqual(expect.arrayContaining(['酒', '荷花', '灯', '柳树']));
    expect(quanh('truong-thanh')).toEqual(expect.arrayContaining(['鹤', '亭子', '松树']));
    // con vật / cây trồng đi theo phần lúc chạy (khu `song`), không neo toạ độ đặc tả
    const nt = vatTuSpots(loadScene('nha-ta').spec);
    for (const k of ['ga', 'bo', 'vit', 'ngong', 'tho']) expect(nt.find((s) => s.kind === k)).toMatchObject({ key: `khu:con:${k}`, khu: { loai: 'song' } });
  });

  it('R-VAT-1 (V-202): Chợ Đêm — tiệm theo hàng bán (茶 ×2, 面条, 衣服), 家 / 水 / 商店 mỗi từ ≤ 3, quầy rải khắp chợ', () => {
    const sp = vatTuSpots(loadScene('giang-nam').spec);
    const of = (k: string): VatTuSpot[] => sp.filter((s) => s.kind === k);
    expect(of('tra').map((s) => s.key)).toEqual([vatKey.nha('nha-bac-2'), vatKey.nha('nha-nam-3')]);
    expect(of('mi').map((s) => s.key)).toEqual([vatKey.nha('nha-nam-1')]);
    expect(of('vai').map((s) => s.key)).toEqual([vatKey.nha('nha-bac-3')]);
    expect(of('nha')).toHaveLength(3);
    expect(of('nuoc')).toHaveLength(3);
    const quay = of('cua-hang');
    expect(quay).toHaveLength(3);
    expect(quay.every((s) => s.key?.startsWith('quay:'))).toBe(true);
    // rải: hai quầy bất kỳ cách nhau > 10 m (không dồn một dãy)
    for (const a of quay) for (const b of quay) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(10);
  });

  it('R-VAT-1 (V-202): mọi cảnh mỗi từ ≤ 3 chỗ; NPC gắn theo NPC (khoá npc:, phần lúc chạy), không theo toạ độ', () => {
    for (const id of [HOME_SCENE, ...REGION_SCENES]) {
      const spec = loadScene(id).spec;
      const sp = vatTuSpots(spec);
      const n = new Map<string, number>();
      for (const s of sp) n.set(s.kind, (n.get(s.kind) ?? 0) + 1);
      for (const [k, c] of n) expect(c, `${id} ${k}`).toBeLessThanOrEqual(MOI_TU);
      for (const npc of spec.npcs) {
        const s = sp.find((x) => x.key === vatKey.npc(npc.id));
        if (NPC_VAT[npc.id]) expect(s, `${id} ${npc.id}`).toMatchObject({ kind: NPC_VAT[npc.id], khu: { loai: 'song' } });
        else expect(s).toBeUndefined();
      }
    }
    expect(vatTuSpots(loadScene(HOME_SCENE).spec).find((s) => s.key === vatKey.npc('su-phu'))?.kind).toBe('thay');
  });

  it('R-VAT-1 (V-202): trần mật độ — đặt tay trước, rồi vật to, cùng cỡ rải xa; cùng từ < 4 m tính một', () => {
    const s = (x: number, r = 1): VatTuSpot => ({ kind: 'nha', x, z: 0, h: 1, r });
    const list = [s(0), s(2), s(10), s(20), s(30, 3), s(40)];
    const tay = list[5];
    const kept = giuNoiNhat(list, (x) => (x === tay ? Infinity : x.r));
    // tay (40) trước, rồi to (30, r 3), rồi cùng cỡ xa nhất khỏi hai chỗ đã giữ → 0
    expect(kept.map((k) => k.x)).toEqual([0, 30, 40]);
    // bốn ghế quanh một bàn → một
    const ghe = [0, 1, 2, 3].map((i) => ({ kind: 'ghe', x: i, z: 0, h: 1, r: 0.3 }) as VatTuSpot);
    expect(giuNoiNhat(ghe, (x) => x.r)).toHaveLength(1);
  });

  it('R-VAT-1: đồ trang trí đã đặt có từ (Bàn trà / Án đọc 桌子, Kệ sách 书, Tranh chữ 字, Ao sen 水)', () => {
    const items = ['ban-tra', 'an-doc', 'ke-sach', 'tranh-chu', 'ao-sen', 'den-long'].map((item, i) => ({ item, x: i, z: 0 }));
    expect(tuCoVat(decorVat(items))).toEqual(['水', '书', '桌子', '字']);
  });

  it('R-VAT-1: mọi cảnh đọc được, chỗ gắn có toạ độ hữu hạn', () => {
    for (const id of [HOME_SCENE, ...REGION_SCENES]) {
      for (const s of vatTuSpots(loadScene(id).spec)) expect(Number.isFinite(s.x + s.z + s.h + s.r), `${id} ${s.kind}`).toBe(true);
    }
  });
});
