import { describe, expect, it } from 'vitest';
import { HOME_SCENE, loadScene, REGION_SCENES } from './scene/loadSpec';
import { legendKinds } from './ui/areaMapPanel';
import { buildAreaMap } from './zones/areaMap';
import { shopDoor } from './zones/shop';

// Bản đồ vùng dựng từ đặc tả thật của mọi cảnh design/scene/*.json (R-BANDO-2): cảnh nào cũng có, không phải vẽ tay.
const IDS = [HOME_SCENE, ...REGION_SCENES];
const NAMES = Object.fromEntries(IDS.map((id) => [id, loadScene(id).spec.site.name]));
const mapOf = (id: string): ReturnType<typeof buildAreaMap> => {
  const spec = loadScene(id).spec;
  return buildAreaMap(spec, { sceneNames: NAMES, shopDoor: shopDoor(spec.buildings) });
};

describe('bản đồ vùng — đủ mọi cảnh (R-BANDO-2)', () => {
  it('R-BANDO-2: có đủ 8 cảnh (trấn, Nhà của ta, 6 vùng) + cảnh trong (gian trong, nông trại, Tổ Sư Đường — V-257)', () => {
    expect(IDS.length).toBeGreaterThanOrEqual(8);
    expect(IDS).toContain('nha-ta');
    expect(IDS).toContain('to-su-duong');
  });

  for (const id of IDS) {
    it(`R-BANDO-2: ${id} — khung hữu hạn, vòng trận chỉ ở trấn (V-47 nhà, V-65 vùng), mọi khu có nhãn, mọi nhà có chân nhà`, () => {
      const spec = loadScene(id).spec;
      const m = mapOf(id);
      const b = m.bounds;
      for (const v of [b.minX, b.maxX, b.minZ, b.maxZ]) expect(Number.isFinite(v)).toBe(true);
      expect(b.maxX - b.minX).toBeGreaterThan(10);
      expect(b.maxZ - b.minZ).toBeGreaterThan(10);
      const ring = id === HOME_SCENE; // V-47: nhà bỏ vòng trận; V-65: vùng bỏ vòng trận (R-HANH-2)
      expect(m.icons.some((i) => i.kind === 'vong-tran')).toBe(ring);
      expect(spec.teleport.enabled).toBe(ring);
      expect(legendKinds(m).includes('vong-tran')).toBe(ring); // chú giải bỏ "Vòng trận" khi không có
      expect(m.labels.filter((l) => l.kind === 'khu').map((l) => l.text)).toEqual(spec.site.areas.map((a) => a.name));
      expect(m.shapes.filter((s) => s.kind === 'nha')).toHaveLength(spec.buildings.length);
      // nhãn + biểu tượng đều nằm trong khung
      for (const p of [...m.icons, ...m.labels]) {
        expect(p.x).toBeGreaterThanOrEqual(b.minX);
        expect(p.x).toBeLessThanOrEqual(b.maxX);
        expect(p.z).toBeGreaterThanOrEqual(b.minZ);
        expect(p.z).toBeLessThanOrEqual(b.maxZ);
      }
    });
  }

  it('R-BANDO-2: Khởi Nguyên Trấn — 14 khu (Học Đường bãi cỏ cạnh Thiên Bậc +Tổ Sư Đường trên núi — V-255, Tiệm May — V-240), vòng trận (0; −57,5) trong hốc núi sau sân đầu Thiên Bậc (V-244), vòng "Về nhà" trên bến ván chân lối xuống núi (0; 73 — V-223) ghi "Nhà của ta", vòng "Thung Trúc Gió Hát" cuối trục đông – tây (41,2; 4) ghi "Thung Trúc Gió Hát", bàn cờ + Đấu chữ, Tạp hoá, bảng nhiệm vụ', () => {
    const m = mapOf(HOME_SCENE);
    expect(m.labels.filter((l) => l.kind === 'khu').map((l) => l.text)).toEqual([
      'Sân Cổ Thụ',
      'Cổng Trấn',
      'Tiệm May',
      'Học Đường',
      'Quảng Trường',
      'Kỳ Văn Uyển',
      'Thiên Bậc',
      'Truyền Tống Đài',
      'Tổ Sư Đường',
      'Hậu Sơn',
      'Tàng Thư Các',
      'Mặc Trì',
      'Vườn Bia',
      'Đồi Chè',
    ]);
    expect(m.icons.find((i) => i.kind === 'vong-tran')).toMatchObject({ x: 0, z: -57.5 });
    const gates = m.icons.filter((i) => i.kind === 'cong-canh');
    const gate = gates.find((g) => g.scene === 'nha-ta');
    expect(Math.round(gate!.x)).toBe(0);
    expect(Math.round(gate!.z)).toBe(73);
    // V-223: bến ván gỗ chân bậc vẽ như cầu, vòng nằm trên bến
    const ben = m.shapes.find((s) => s.kind === 'cau' && s.x === 0 && s.z === 74.5);
    expect(ben).toBeDefined();
    // V-57: vòng "Trúc Lâm" cuối trục đông – tây (41,2; 4), khe hàng trúc mép đông
    expect(gates.find((g) => g.scene === 'rung-truc')).toMatchObject({ x: 41.2, z: 4 });
    expect(m.labels.filter((l) => l.kind === 'cong').map((l) => l.text).sort()).toEqual(['Nhà của ta', 'Thung Trúc Gió Hát', 'Tổ Sư Đường']);
    // V-257: dấu cổng "Tổ Sư Đường" trên hiên trước cửa (cùng nơi — ghi nhãn cửa, không ghi tên nơi)
    expect(gates.find((g) => g.scene === 'to-su-duong')).toMatchObject({ x: 0, z: -62.2 });
    expect(m.icons.find((i) => i.kind === 'ban-co')).toMatchObject({ x: -30.5, z: 7.5 });
    expect(m.icons.some((i) => i.kind === 'tap-hoa')).toBe(true);    // V-206 B5: nhà Học Đường + bậc đá gấp khúc lên đài (vẽ như lối lát)
    // V-255: chân Học Đường (gian giảng) trên bãi cỏ bên kia lan can bắc Quảng Trường, cạnh Thiên Bậc; nhãn "Tổ Sư Đường" trên núi (nhãn nhà trùng chỗ nhãn khu → nhường khu)
    expect(m.shapes.find((s) => s.kind === 'nha' && s.id === 'hoc-duong')).toMatchObject({ x: -11, z: -27.5 });
    expect(m.shapes.find((s) => s.kind === 'nha' && s.id === 'to-su-duong')).toMatchObject({ x: 0, z: -68.5 });
    // V-240: chân Tiệm May bờ đông Phố Cổng Trấn (nhãn nhà trùng chỗ nhãn khu → nhường khu — R-BANDO-2)
    expect(m.shapes.find((s) => s.kind === 'nha' && s.id === 'tiem-may')).toMatchObject({ x: 11.5, z: 30 });
    const loi = m.shapes.filter((s) => s.kind === 'loi');
    // V-237: hai thang đối xứng đông / tây (chân thang ở mép bục x ±10)
    for (const s of [1, -1]) {
      expect(loi).toContainEqual({ kind: 'loi', from: [10 * s, -51.5], to: [22 * s, -51.5], width: 3 });
      expect(loi).toContainEqual({ kind: 'loi', from: [22 * s, -59], to: [12 * s, -59], width: 4.4 });
    }
  });

  it('R-BANDO-2: đất = các bục cao từ −1 m (trấn; Nhà của ta — đảo nhà + Bến mây; Nông trại — một đảo, mép tròn)', () => {
    const tran = loadScene(HOME_SCENE).spec;
    const land = mapOf(HOME_SCENE).shapes.filter((s) => s.kind === 'dat');
    expect(land).toHaveLength(tran.terrain.plateaus.filter((p) => p.y >= -1).length);
    const nha = mapOf('nha-ta').shapes;
    expect(nha.filter((s) => s.kind === 'dat')).toEqual([
      { kind: 'dat', x: 0, z: -3, w: 25, d: 28 }, // đảo nhà thu nhỏ (V-128), nới sau cho tường bao (V-177)
      { kind: 'dat', x: 0, z: 18, w: 6, d: 10 }, // Bến mây
    ]);
    // V-48: nhà là đảo nhỏ trên biển mây — bản đồ vẽ mép đảo (như Bồng Lai); V-137: bỏ cầu + đảo nông trại (thành cảnh riêng)
    expect(nha.filter((s) => s.kind === 'mep')).toEqual([{ kind: 'mep', x: 0, z: -3.5, r: 18.5 }]);
    // V-216: bỏ ao cá koi sân nhà → không có nước; V-177: tường vôi sau nhà + hai bên (khe cổng trăng đông)
    expect(nha.filter((s) => s.kind === 'nuoc')).toEqual([]);
    expect(nha.filter((s) => s.kind === 'tuong').length).toBeGreaterThanOrEqual(4);
    expect(nha.filter((s) => s.kind === 'cau')).toEqual([]);
    const trai = mapOf('nong-trai').shapes;
    expect(trai.filter((s) => s.kind === 'dat')).toEqual([{ kind: 'dat', x: -0.5, z: 0, w: 25, d: 21 }, { kind: 'dat', x: -18, z: -1.5, w: 10, d: 6 }]); // + Bến mây (V-154)
    expect(trai.filter((s) => s.kind === 'mep')).toEqual([{ kind: 'mep', x: 0, z: 0, r: 15.5 }]);
    for (const id of IDS) expect(mapOf(id).shapes.filter((s) => s.kind === 'khu')).toHaveLength(loadScene(id).spec.site.areas.length);
  });

  it('R-BANDO-2: Nhà của ta — 6 khu (có Vườn rau — V-52; Ao cá V-177 bỏ — V-216), vòng "Khởi Nguyên Trấn" (0; 21) cuối Bến mây, vòng "Nông trại" (11,5; −5) dưới khung cổng tre tường đông (V-137, dời V-177, V-180, V-200, V-208), cửa "Vào nhà" ở vòng sáng trước cửa nhà chính (0; −6,9) (V-68, V-96, V-82), không có cổng đứng riêng (V-51), không có vòng trận, không có dấu ô trang trí', () => {
    const m = mapOf('nha-ta');
    expect(m.labels.filter((l) => l.kind === 'khu').map((l) => l.text)).toEqual(['Chính phòng', 'Sân trước', 'Bến mây', 'Đồi sau', 'Vườn rau', 'Vườn']);
    expect(m.icons.find((i) => i.scene === 'nong-trai')).toMatchObject({ kind: 'cong-canh', x: 11.5, z: -5 });
    expect(m.icons.find((i) => i.scene === HOME_SCENE)).toMatchObject({ kind: 'cong-canh', x: 0, z: 21 });
    const door = m.icons.find((i) => i.scene === 'nha-ta-trong')!;
    expect(door).toMatchObject({ kind: 'cong-canh', x: 0 });
    expect(door.z).toBeCloseTo(-6.9, 6); // tâm vòng sáng trước cửa (V-96; V-82 nhà cuối lối trục)
    // cửa nhà chính sang gian trong (cùng nơi "Nhà của ta") ghi nhãn cửa, không ghi tên nơi
    expect(m.labels.filter((l) => l.kind === 'cong').map((l) => l.text).sort()).toEqual(['Khởi Nguyên Trấn', 'Nông trại', 'Vào nhà']);
    expect(m.icons.map((i) => i.kind)).toEqual(['cong-canh', 'cong-canh', 'cong-canh']);
  });

  it('R-BANDO-2: Nông trại (cảnh riêng của Nhà của ta — V-137) — 5 khu (có Bến mây), vòng "Về nhà" (−21; −1,5) cuối bến mép tây, không vòng trận, không có dấu ô trang trí', () => {
    const m = mapOf('nong-trai');
    expect(m.name).toBe('Nhà của ta');
    expect(m.labels.filter((l) => l.kind === 'khu').map((l) => l.text)).toEqual(['Chuồng gà', 'Chuồng bò', 'Ao cá', 'Bến mây', 'Nông trại']);
    expect(m.icons).toEqual([expect.objectContaining({ kind: 'cong-canh', x: -21, z: -1.5, scene: 'nha-ta' })]);
    expect(m.labels.filter((l) => l.kind === 'cong').map((l) => l.text)).toEqual(['Về nhà']);
  });

  it('R-BANDO-2: Trong nhà (gian trong Nhà của ta — V-68) — khu "Trong nhà", chân gian phòng, cửa "Ra sân", không vòng trận', () => {
    const m = mapOf('nha-ta-trong');
    expect(m.name).toBe('Nhà của ta');
    expect(m.labels.filter((l) => l.kind === 'khu').map((l) => l.text)).toEqual(['Trong nhà']);
    expect(m.shapes.filter((s) => s.kind === 'nha')).toHaveLength(1);
    expect(m.icons).toEqual([expect.objectContaining({ kind: 'cong-canh', x: -6, z: 2.6, scene: 'nha-ta' })]); // cửa hồi tây (V-71)
    expect(m.labels.filter((l) => l.kind === 'cong').map((l) => l.text)).toEqual(['Ra sân']);
  });

  it('R-BANDO-2: Tổ Sư Đường (cảnh riêng — V-257) — khu "Tổ Sư Đường", chân gian thờ, cửa "Ra ngoài" sát cửa, không vòng trận', () => {
    const m = mapOf('to-su-duong');
    expect(m.name).toBe('Khởi Nguyên Trấn');
    expect(m.labels.filter((l) => l.kind === 'khu').map((l) => l.text)).toEqual(['Tổ Sư Đường']);
    expect(m.shapes.filter((s) => s.kind === 'nha')).toHaveLength(1);
    expect(m.icons).toEqual([expect.objectContaining({ kind: 'cong-canh', x: 0, z: 3, scene: HOME_SCENE })]);
    expect(m.labels.filter((l) => l.kind === 'cong').map((l) => l.text)).toEqual(['Ra ngoài']);
  });

  it('R-BANDO-2: Thung Trúc Gió Hát — vòng "Khởi Nguyên Trấn" (−47,5; 4) đầu lối tây, vòng "Chợ Đêm Đèn Hoa" (47,5; 4) cuối quan đạo đông, vòng "Đỉnh Hạc Bay" (0; −47) trên đèo bắc (V-66 B2)', () => {
    const m = mapOf('rung-truc');
    const gates = m.icons.filter((i) => i.kind === 'cong-canh');
    expect(gates.find((g) => g.scene === HOME_SCENE)).toMatchObject({ x: -47.5, z: 4 });
    expect(gates.find((g) => g.scene === 'giang-nam')).toMatchObject({ x: 47.5, z: 4 });
    expect(gates.find((g) => g.scene === 'truong-thanh')).toMatchObject({ x: 0, z: -47 });
    expect(m.labels.filter((l) => l.kind === 'cong').map((l) => l.text).sort()).toEqual(['Chợ Đêm Đèn Hoa', 'Khởi Nguyên Trấn', 'Đỉnh Hạc Bay']);
  });

  // V-59: mỗi cảnh vẽ đủ dấu cổng + ghi tên nơi đến (không bị bỏ vì chồng nhãn khu)
  const GATE_NAMES: Record<string, string[]> = {
    'giang-nam': ['Cung Ngọc Đáy Biển', 'Thung Trúc Gió Hát', 'Rừng Nấm Tiên'],
    'truong-thanh': ['Thung Trúc Gió Hát', 'Rừng Nấm Tiên', 'Thành Cát Ngủ Quên'],
    'to-lua': ['Đỉnh Hạc Bay'],
    'tu-cam-thanh': ['Đỉnh Hạc Bay', 'Chợ Đêm Đèn Hoa'],
    'bong-lai': ['Chợ Đêm Đèn Hoa'],
  };
  for (const [id, names] of Object.entries(GATE_NAMES)) {
    it(`R-BANDO-2: ${NAMES[id]} — dấu cổng đi bộ ghi ${names.join(', ')} (V-59)`, () => {
      const m = mapOf(id);
      expect(m.icons.filter((i) => i.kind === 'cong-canh')).toHaveLength(names.length);
      expect(m.labels.filter((l) => l.kind === 'cong').map((l) => l.text).sort()).toEqual([...names].sort());
    });
  }
});
