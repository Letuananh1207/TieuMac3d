import { describe, expect, it } from 'vitest';
import { HOME_SCENE, loadScene, REGION_SCENES } from './loadSpec';

/** V-360: 5 vùng ngoài 3 map đã bỏ — liên kết / bản lưu cũ trỏ vùng bỏ vào học viện ở chỗ xuất phát, không lỗi. */
const BO = ['rung-truc', 'giang-nam', 'tu-cam-thanh', 'truong-thanh', 'to-lua'];

describe('V-360 vùng bỏ (R-HANH-1)', () => {
  it('chỉ còn cảnh học viện, Thôn Hạnh Hoa, Long Cung, Nhà của ta', () => {
    expect([...REGION_SCENES].sort()).toEqual(['bong-lai', 'lang-que', 'nha-ta', 'nha-ta-trong']);
  });

  it('?vung=<vùng bỏ> → học viện, đặc tả từ file, không bí danh', () => {
    for (const id of BO) {
      const s = loadScene(id);
      expect(s.id, id).toBe(HOME_SCENE);
      expect(s.fromFile).toBe(true);
      expect(s.aliasOf).toBeNull();
    }
  });

  it('Lão Trúc ở gian bên Học Đường, Cầm Nương + đá Đàn cầm ở bờ ao Hậu Sơn (học viện)', () => {
    const { spec } = loadScene(HOME_SCENE);
    expect(spec.npcs.find((n) => n.id === 'thanh-truc')).toMatchObject({ x: 5.2, z: -63.4 });
    expect(spec.npcs.find((n) => n.id === 'cam-nu')).toMatchObject({ x: 36.4, z: -72.8 });
    const dan = spec.miniGames.find((m) => m.kind === 'dan-cam')!;
    expect(spec.props[dan.prop]).toMatchObject({ kind: 'dan-cam', x: 36.8, z: -70.5 });
    expect(spec.portals.map((p) => p.scene)).toEqual(['lang-que']);
  });
});
