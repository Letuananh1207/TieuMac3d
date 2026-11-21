import { describe, expect, it } from 'vitest';
import { HOME_SCENE, loadScene, REGION_SCENES } from './scene/loadSpec';
import { decorVat, VAT_KINDS, vatTuSpots } from './scene/vatTu';
import { VAT_TU } from './zones/tuVat';
import { tuCoVat } from './zones/tuVatView';

const words = (id: string): string[] => tuCoVat(vatTuSpots(loadScene(id).spec));

describe('học từ vật — chỗ gắn từ theo đặc tả', () => {
  it('R-VAT-1: mã loại vật của cảnh trùng bảng từ', () => {
    expect([...VAT_KINDS].sort()).toEqual(Object.keys(VAT_TU).sort());
  });

  it('R-VAT-1: Khởi Nguyên Trấn, Nhà của ta, Nông trại có từ đúng vật', () => {
    expect(words(HOME_SCENE)).toEqual(['水', '门', '茶', '书', '商店']);
    // V-177 gia viên mới: bàn trà đặt sẵn 茶 (`vat: tra`), cửa 门, nhà 家, luống 菜; V-216 bỏ ao koi sân nhà (không còn 鱼)
    expect(words('nha-ta')).toEqual(['门', '家', '茶', '菜']);
    expect(words('nha-ta-trong')).toEqual(['门']);
    expect(words('nong-trai')).toEqual(['鱼', '鸡蛋', '牛奶']);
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
