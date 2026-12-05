import { describe, expect, it } from 'vitest';
import { baoRanh, cuDong, dauDan, GIOI_HAN, gioiHan, kepGoc, KIEU_RANH, KIEU_RANH_IM, LichRanh, NGHI, VAO_RA, type TrangThaiDong } from './npcCuDong';
import { cuChiCua } from './cuChi';
import { NPC_UON, type KhopTen } from './npcUon';

const ID = ['quy-thua-tuong', 'cua-tuong', 'tom-binh', 'long-nu'];
const RANH0 = { ten: null, k: 0, ben: 1 };
const tt = (o: Partial<TrangThaiDong> = {}): TrangThaiDong => ({ t: 0, ranh: RANH0, noi: 0, dauYaw: 0, gat: 0, im: false, ...o });

/** Chạy lịch [s] giây, trả về các đoạn động tác [bắt đầu, kết thúc, tên]. */
function chay(l: LichRanh, s: number, dt = 0.05): [number, number, string][] {
  const ra: [number, number, string][] = [];
  let cu: string | null = null;
  for (let t = 0; t < s; t += dt) {
    const r = l.update(dt);
    if (r.ten && r.ten !== cu) ra.push([t, t, r.ten]);
    if (r.ten) ra[ra.length - 1][1] = t;
    cu = r.ten;
  }
  return ra;
}

describe('Cử động cả thân chủ trò Long Cung (R-NPC-12, V-274)', () => {
  it('R-NPC-12: mỗi chủ trò 2–3 động tác rảnh; lính trang trí chỉ quạt đuôi', () => {
    for (const id of ID) {
      expect(KIEU_RANH[id].length, id).toBeGreaterThanOrEqual(2);
      expect(KIEU_RANH[id].length, id).toBeLessThanOrEqual(3);
    }
    expect(KIEU_RANH_IM.map((k) => k.ten)).toEqual(['duoi']);
  });

  it('R-NPC-12: lịch rảnh — nghỉ 4–9 s giữa hai động tác, không lặp liền một kiểu, hạt giống khác → lệch nhịp', () => {
    const l = new LichRanh(3.7, KIEU_RANH['cua-tuong']);
    const doan = chay(l, 120);
    expect(doan.length).toBeGreaterThan(6);
    expect(doan[0][0]).toBeGreaterThanOrEqual(NGHI.min - 0.06);
    expect(doan[0][0]).toBeLessThanOrEqual(NGHI.max + 0.06);
    for (let i = 1; i < doan.length; i++) {
      const nghi = doan[i][0] - doan[i - 1][1];
      expect(nghi).toBeGreaterThanOrEqual(NGHI.min - 0.11);
      expect(nghi).toBeLessThanOrEqual(NGHI.max + 0.11);
      expect(doan[i][2]).not.toBe(doan[i - 1][2]);
    }
    const khac = chay(new LichRanh(11.2, KIEU_RANH['cua-tuong']), 120);
    expect(khac[0][0]).not.toBeCloseTo(doan[0][0], 1);
  });

  it('R-NPC-12: vào / ra mượt — 0 ở hai đầu, 1 ở giữa, không nhảy bậc', () => {
    expect(baoRanh(0, 3)).toBe(0);
    expect(baoRanh(3, 3)).toBe(0);
    expect(baoRanh(1.5, 3)).toBe(1);
    expect(baoRanh(-1, 3)).toBe(0);
    let truoc = 0;
    for (let t = 0; t <= 3; t += 0.01) {
      const k = baoRanh(t, 3);
      expect(Math.abs(k - truoc)).toBeLessThan(0.05);
      truoc = k;
    }
    expect(baoRanh(VAO_RA, 3)).toBe(1);
  });

  it('R-NPC-12: kẹp biên độ — mọi góc trong giới hạn, kể cả khi cộng dồn (nói + rảnh + đầu dẫn quá tay)', () => {
    expect(kepGoc('dau', { x: 9, y: -9, z: 0.01 })).toEqual({ x: GIOI_HAN.dau.x, y: -GIOI_HAN.dau.y, z: 0.01 });
    expect(kepGoc('than', { x: 0, y: 0, z: 0, ty: -1 }).ty).toBe(-GIOI_HAN.than.ty!);
    for (const id of ID) {
      const kieu = KIEU_RANH[id];
      for (let t = 0; t < 30; t += 0.37) {
        for (const r of [RANH0, ...kieu.map((k) => ({ ten: k.ten, k: 1, ben: -1 }))]) {
          const d = cuDong(id, tt({ t, ranh: r, noi: 1, gat: 1, dauYaw: 5 }));
          for (const [ten, g] of Object.entries(d) as [KhopTen, NonNullable<(typeof d)[KhopTen]>][]) {
            const h = GIOI_HAN[ten];
            expect(Math.abs(g.x)).toBeLessThanOrEqual(h.x);
            expect(Math.abs(g.y)).toBeLessThanOrEqual(h.y);
            expect(Math.abs(g.z)).toBeLessThanOrEqual(h.z);
            if (g.ty !== undefined) expect(Math.abs(g.ty)).toBeLessThanOrEqual(h.ty!);
          }
        }
      }
    }
  });

  it('R-NPC-12: cả thân động liên tục khi rảnh (không đứng yên), chỉ đặt góc cho khớp model có', () => {
    for (const id of ID) {
      const co = new Set(NPC_UON[id].map((p) => p.ten).filter(Boolean));
      const a = cuDong(id, tt({ t: 1 }));
      const b = cuDong(id, tt({ t: 2.3 }));
      for (const ten of Object.keys(a)) expect(co.has(ten as KhopTen), `${id} ${ten}`).toBe(true);
      expect(JSON.stringify(a)).not.toBe(JSON.stringify(b));
      expect(Math.abs(a.than!.z - b.than!.z) + Math.abs((a.than!.ty ?? 0) - (b.than!.ty ?? 0)) + Math.abs(a.than!.x - b.than!.x)).toBeGreaterThan(0.001);
    }
    expect(cuDong('tieu-mac', tt())).toEqual({});
  });

  it('R-NPC-12: Quy — gật gù, đầu quay theo `dauYaw`, gật thêm khi sang câu; rảnh "vuot" nâng tay phải', () => {
    const nods = Array.from({ length: 40 }, (_, i) => cuDong('quy-thua-tuong', tt({ t: i * 0.1 })).dau!.x);
    expect(Math.max(...nods) - Math.min(...nods)).toBeGreaterThan(0.05);
    expect(cuDong('quy-thua-tuong', tt({ dauYaw: 0.2 })).dau!.y).toBeCloseTo(0.2, 6);
    expect(cuDong('quy-thua-tuong', tt({ gat: 1 })).dau!.x).toBeGreaterThan(cuDong('quy-thua-tuong', tt()).dau!.x + 0.05);
    expect(cuDong('quy-thua-tuong', tt({ ranh: { ten: 'vuot', k: 1, ben: 1 } })).tayP!.x).toBeLessThan(-0.2);
  });

  it('R-NPC-12: Cua — nhún (dời xuống), khi nói giơ càng phải; Long Nữ nói → nhấc hai tay mời', () => {
    const ty = Array.from({ length: 30 }, (_, i) => cuDong('cua-tuong', tt({ t: i * 0.07 })).than!.ty!);
    expect(Math.min(...ty)).toBeLessThan(-0.01);
    expect(Math.max(...ty)).toBeLessThanOrEqual(0);
    expect(cuDong('cua-tuong', tt({ noi: 1 })).tayP!.z).toBeLessThan(cuDong('cua-tuong', tt()).tayP!.z - 0.1);
    const ln = cuDong('long-nu', tt({ noi: 1 }));
    const ln0 = cuDong('long-nu', tt());
    expect(ln.tayP!.z).toBeLessThan(ln0.tayP!.z); // tay phải (−x) nhấc lên
    expect(ln.tayT!.z).toBeGreaterThan(ln0.tayT!.z);
  });

  it('R-NPC-12: Tôm Binh trang trí đứng nghiêm hơn (biên độ nền nửa)', () => {
    const bien = (im: boolean): number => Math.max(...Array.from({ length: 60 }, (_, i) => Math.abs(cuDong('tom-binh', tt({ t: i * 0.11, im })).duoi!.x)));
    expect(bien(true)).toBeLessThan(bien(false) * 0.6);
  });

  it('R-NPC-12: đầu dẫn về người chơi kẹp ±0,28 rad', () => {
    expect(dauDan(1)).toBe(0.28);
    expect(dauDan(-1)).toBe(-0.28);
    expect(dauDan(0.1)).toBe(0.1);
  });
});

describe('V-276 đợt 3: cử chỉ Long Cung dời về bảng chung CU_CHI — không đổi hành vi đã duyệt (V-274)', () => {
  it('R-NPC-15: KIEU_RANH lấy từ CU_CHI, đúng nguyên bảng V-274', () => {
    expect(KIEU_RANH).toEqual({
      'quy-thua-tuong': [{ ten: 'nghieng', dai: 2.6 }, { ten: 'quay', dai: 3.2 }, { ten: 'vuot', dai: 3 }],
      'cua-tuong': [{ ten: 'chao', dai: 2.4 }, { ten: 'dem', dai: 2.2 }, { ten: 'nhun', dai: 1.6 }],
      'tom-binh': [{ ten: 'ngo', dai: 2.6 }, { ten: 'vay', dai: 2.4 }, { ten: 'duoi', dai: 1.6 }],
      'long-nu': [{ ten: 'moi', dai: 2.8 }, { ten: 'nghieng', dai: 2.6 }, { ten: 'xoay', dai: 3.2 }],
      'long-vuong': [{ ten: 'vuot-rau', dai: 3 }, { ten: 'chap-tay', dai: 2.8 }, { ten: 'ngam-xa', dai: 3.4 }],
    });
    for (const id of ID) expect(KIEU_RANH[id]).toBe(cuChiCua(id).ranh);
    expect(cuChiCua('tom-binh').mat.limDim).toBe(true);
    for (const id of ['quy-thua-tuong', 'cua-tuong', 'long-nu']) expect(cuChiCua(id).mat.limDim, id).toBeFalsy();
  });

  it('R-NPC-15: dãy khung 60 s (lịch rảnh + góc khớp) cả 4 chủ trò + lính trang trí giống hệt bản trước khi dời (vân tay)', () => {
    let tong = 0;
    for (const id of ID)
      for (const im of [false, true]) {
        const l = new LichRanh(3.1 + ID.indexOf(id), im ? KIEU_RANH_IM : KIEU_RANH[id]);
        let i = 0;
        for (let f = 0; f < 1800; f++) {
          const d = cuDong(id, { t: f / 30, ranh: l.update(1 / 30), noi: 0, dauYaw: 0.1, gat: 0, im });
          for (const g of Object.values(d)) for (const v of [g!.x, g!.y, g!.z, g!.ty ?? 0]) tong += v * ((i++ % 7) + 1);
        }
      }
    expect(tong).toBeCloseTo(2742.697081, 4); // đo trên mã trước khi dời (main 71892c8a) — so từng khung khớp hoàn toàn
  });
});

describe('Long Vương model Tripo không xương (V-332) — cử động khớp code như Long Cung', () => {
  const lv = (o: Partial<TrangThaiDong> = {}) => cuDong('long-vuong', tt(o));
  it('R-NPC-12: 3 động tác rảnh từ CU_CHI, khớp có trong NPC_UON, góc trong GIOI_HAN', () => {
    expect(KIEU_RANH['long-vuong']).toBe(cuChiCua('long-vuong').ranh);
    const ten = new Set(NPC_UON['long-vuong'].map((p) => p.ten));
    for (const k of ['than', 'dau', 'tayP', 'tayT'] as KhopTen[]) expect(ten.has(k), k).toBe(true);
    const l = new LichRanh(2.2, KIEU_RANH['long-vuong']);
    for (let f = 0; f < 1800; f++) {
      const d = cuDong('long-vuong', tt({ t: f / 30, ranh: l.update(1 / 30), noi: f % 300 < 90 ? 1 : 0, dauYaw: 0.25, gat: 1, cui: 0.44 }));
      for (const [k, g] of Object.entries(d) as [KhopTen, NonNullable<(typeof d)[KhopTen]>][]) {
        const h = gioiHan(k, 'long-vuong');
        for (const c of ['x', 'y', 'z'] as const) expect(Math.abs(g[c])).toBeLessThanOrEqual(h[c] + 1e-9);
      }
    }
  });

  it('R-NPC-12: vuốt râu đưa tay áo phải ra trước ngực; chắp tay đưa cả hai tay vào giữa; ngắm xa xoay thân', () => {
    const nghi = lv();
    const vuot = lv({ ranh: { ten: 'vuot-rau', k: 1, ben: 1 } });
    expect(vuot.tayP!.x).toBeLessThan(nghi.tayP!.x - 0.2);
    expect(vuot.tayP!.z).toBeGreaterThan(nghi.tayP!.z + 0.08);
    const chap = lv({ ranh: { ten: 'chap-tay', k: 1, ben: 1 } });
    expect(chap.tayP!.z).toBeGreaterThan(0.05);
    expect(chap.tayT!.z).toBeLessThan(-0.05);
    const ngam = lv({ ranh: { ten: 'ngam-xa', k: 1, ben: -1 } });
    expect(ngam.than!.y).toBeLessThan(-0.08);
  });
});

describe('Long Vương sống động (V-339) — thở, nhìn quanh, cúi nhìn người chơi, giảng, phất tay áo', () => {
  const lv = (o: Partial<TrangThaiDong> = {}) => cuDong('long-vuong', tt(o));
  const bien = (f: (t: number) => number): number => {
    const v = Array.from({ length: 400 }, (_, i) => f(i * 0.05));
    return Math.max(...v) - Math.min(...v);
  };
  it('R-NPC-15: rảnh vẫn động rõ — thở (thân x, ty), gật gù / nghiêng đầu, đầu nhìn quanh khi không ai', () => {
    expect(bien((t) => lv({ t }).than!.x)).toBeGreaterThan(0.03);
    expect(bien((t) => lv({ t }).than!.ty!)).toBeGreaterThan(0.02);
    expect(bien((t) => lv({ t }).dau!.x)).toBeGreaterThan(0.06);
    expect(bien((t) => lv({ t }).dau!.z)).toBeGreaterThan(0.06);
    expect(bien((t) => lv({ t }).dau!.y)).toBeGreaterThan(0.1);
    // đang dẫn đầu về người chơi → thôi nhìn quanh, đầu theo `dauYaw`
    expect(bien((t) => lv({ t, dauYaw: 0.25 }).dau!.y)).toBeLessThan(0.02);
  });
  it('R-NPC-1: cúi đầu nhìn người chơi dưới đài — đầu cúi theo `cui`, thân cúi khẽ, trong giới hạn riêng', () => {
    const a = lv({ cui: 0 });
    const b = lv({ cui: 0.4 });
    expect(b.dau!.x - a.dau!.x).toBeGreaterThan(0.25);
    expect(b.than!.x - a.than!.x).toBeGreaterThan(0.03);
    expect(b.dau!.x).toBeLessThanOrEqual(gioiHan('dau', 'long-vuong').x);
    expect(gioiHan('dau', 'quy-thua-tuong')).toBe(GIOI_HAN.dau);
  });
  it('R-NPC-15: nói → tay áo phải giảng theo nhịp; ngắm xa → phất tay áo trái ra', () => {
    expect(bien((t) => lv({ t, noi: 1 }).tayP!.x)).toBeGreaterThan(0.1);
    expect(lv({ noi: 1 }).tayP!.x).toBeLessThan(lv().tayP!.x - 0.15);
    expect(lv({ ranh: { ten: 'ngam-xa', k: 1, ben: 1 } }).tayT!.z).toBeGreaterThan(lv().tayT!.z + 0.15);
  });
  it('R-NPC-15: râu rồng hai bên đung đưa riêng (theo đầu, lệch nhịp); khung mắt theo đầu', () => {
    const rau = NPC_UON['long-vuong'].filter((p) => !p.ten);
    expect(rau.length).toBe(2);
    for (const p of rau) {
      expect(p.cha).toBe(1);
      expect(p.bienDo).toBeGreaterThan(0.1);
      expect(Math.abs(p.goc[0])).toBeGreaterThan(0.3); // ngoài bờm, không kéo mặt
      expect(p.hop[1]).toBeGreaterThan(1.32); // trên vai độn (≈ 1,31)
    }
    expect(rau[0].nhip !== rau[1].nhip).toBe(true);
    expect(NPC_UON['long-vuong'].find((p) => p.ten === 'dau')?.mat).toBe(true);
  });
});
