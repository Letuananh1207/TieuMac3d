import { describe, expect, it } from 'vitest';
import { CHUONG, tuyen } from './chuong';
import { apNv, nvMoi, type NhiemVuLuu, type NvAct } from './luu';
import { chuongDangLam, danhHieu, dauNpc, maDo, tienDoTrong, viecCuaNpc, xemTuyen, type KhoaTd, type TienDo } from './trangThai';
import { VIEC_PHU } from './viecPhu';

const ap = (l: NhiemVuLuu, ...as: NvAct[]): NhiemVuLuu =>
  as.reduce((x, a) => {
    const r = apNv(x, a, 100);
    if (!r.ok) throw new Error(r.reason);
    return r.luu;
  }, l);

const moi = (coBai: boolean): KhoaTd => ({ dangKy: false, done: 0, dat: false, coBai });
const KHOA_MOI: Record<number, KhoaTd> = { 0: moi(true), 1: moi(true), 2: moi(true), 3: moi(false), 4: moi(false) };
const td = (p: Partial<TienDo> = {}): TienDo => ({ ...tienDoTrong(), khoa: KHOA_MOI, ...p });
const daTra = (l: NhiemVuLuu, ...ids: string[]) => ap(l, ...ids.map((viec): NvAct => ({ act: 'tra', viec, chuong: true })));
/** ba chương truyện Hồi 1 (R-TRUYEN-1 — thay Chương 0) */
const HOI = ['tuan-1', 'tuan-2', 'tuan-3'];

describe('tuyến chính', () => {
  it('R-NHIEM-2 / R-TRUYEN-1: tuyến = ba chương truyện + Bộ thủ + chương các cấp ≤ mục tiêu; chưa chọn → chỉ cấp 0', () => {
    expect(tuyen(null).map((c) => c.id)).toEqual([...HOI, 'bo-thu']);
    expect(tuyen(2).map((c) => c.id)).toEqual([...HOI, 'bo-thu', 'hsk-1', 'hsk-2']);
    expect(tuyen(7).map((c) => c.id)).toEqual(CHUONG.map((c) => c.id));
  });

  it('R-NHIEM-8: danh hiệu theo thang khoa cử', () => {
    expect(CHUONG.map((c) => c.danhHieu)).toEqual(['Đệ tử nhập môn', 'Tân sinh dạn miệng', 'Thám tử hành lang', 'Đồng sinh', 'Tú tài', 'Cử nhân', 'Cống sĩ', 'Tiến sĩ', 'Thám hoa', 'Bảng nhãn', 'Trạng nguyên']);
  });

  it('R-NHIEM-2 / R-TRUYEN-1: chương lần lượt — Tuần 1 chặn chương sau; Tuần 2, 3 (chờ bài) không chặn', () => {
    const l = ap(nvMoi(), { act: 'muc-tieu', cap: 2 });
    expect(xemTuyen(l, td()).map((c) => c.tt)).toEqual(['dang', 'chua-mo', 'chua-mo', 'chua-mo', 'chua-mo', 'chua-mo']);
    expect(xemTuyen(daTra(l, 'tuan-1'), td()).map((c) => c.tt)).toEqual(['xong', 'dang', 'dang', 'dang', 'chua-mo', 'chua-mo']);
  });

  it('R-NHIEM-5 (V-363): gặp Mặc Ông + chọn mục tiêu không còn đủ trả chương đầu — bước kế là học bốn thanh', () => {
    const l = ap(nvMoi(), { act: 'gap', npc: 'su-phu', canh: 'tong-mon' }, { act: 'muc-tieu', cap: 1 });
    const c0 = xemTuyen(l, td())[0];
    expect(c0.duTra).toBe(false);
    expect(c0.buoc[c0.hienTai].ten).toBe('Học bốn thanh với Mặc Ông');
  });

  it('R-NHIEM-3: người cũ có chứng chỉ HSK 1 → chương HSK 1 xong hết, chỉ còn "Về báo"', () => {
    const l = daTra(ap(nvMoi(), { act: 'muc-tieu', cap: 1 }), ...HOI, 'bo-thu');
    const k = { ...KHOA_MOI, 1: { dangKy: true, done: 25, dat: true, coBai: true } };
    const c = xemTuyen(l, td({ khoa: k }))[4];
    expect(c.chuong.id).toBe('hsk-1');
    expect(c.duTra).toBe(true);
    expect(c.buoc.filter((b) => b.tt === 'chua').map((b) => b.buoc.loai)).toEqual(['bao']);
  });

  it('R-NHIEM-3: bước theo tiến độ tự xong (buổi, vật đã chạm) — không bắt làm lại', () => {
    const l = daTra(ap(nvMoi(), { act: 'muc-tieu', cap: 1 }), ...HOI);
    const k = { ...KHOA_MOI, 0: { dangKy: true, done: 12, dat: false, coBai: true } };
    const c = xemTuyen(l, td({ khoa: k, nhat: new Set(['家', '茶', '书', '商店', '桌子']) }))[3];
    expect(c.buoc.map((b) => b.tt)).toEqual(['xong', 'xong', 'xong', 'chua', 'chua', 'chua']);
    expect(c.buoc[c.hienTai].ten).toBe('Học 36 buổi Bộ thủ (12 / 36)');
  });

  it('R-NHIEM-4 / V-333: khoá HSK chưa có thầy vùng (coBai false) → bước chưa làm Sắp có, bước đã đạt theo tiến độ cũ vẫn xong', () => {
    const l = daTra(ap(nvMoi(), { act: 'muc-tieu', cap: 1 }), ...HOI, 'bo-thu');
    const chua = xemTuyen(l, td({ khoa: { ...KHOA_MOI, 1: { dangKy: false, done: 0, dat: false, coBai: false } } }))[4];
    const tt = (c: typeof chua, loai: string) => c.buoc.filter((b) => b.buoc.loai === loai).map((b) => b.tt);
    expect(tt(chua, 'dang-ky')).toEqual(['sap-co']);
    expect(tt(chua, 'hoc-buoi')).toEqual(['sap-co', 'sap-co']);
    expect(tt(chua, 'thi')).toEqual(['sap-co']);
    const doDang = xemTuyen(l, td({ khoa: { ...KHOA_MOI, 1: { dangKy: true, done: 12, dat: false, coBai: false } } }))[4];
    expect(tt(doDang, 'dang-ky')).toEqual(['xong']);
    expect(tt(doDang, 'hoc-buoi')).toEqual(['xong', 'sap-co']);
    const dat = xemTuyen(l, td({ khoa: { ...KHOA_MOI, 1: { dangKy: true, done: 25, dat: true, coBai: false } } }))[4];
    expect([...tt(dat, 'dang-ky'), ...tt(dat, 'hoc-buoi'), ...tt(dat, 'thi')]).toEqual(['xong', 'xong', 'xong', 'xong']);
  });

  it('R-NHIEM-4: khoá "Đang biên soạn" → Sắp có; kiểm tra Sắp có chặn trả nhưng không chặn chương sau', () => {
    const l = daTra(ap(nvMoi(), { act: 'muc-tieu', cap: 4 }, { act: 'den', canh: 'giang-nam' }), ...HOI, 'bo-thu', 'hsk-1', 'hsk-2');
    const ds = xemTuyen(l, td());
    const c3 = ds.find((c) => c.chuong.id === 'hsk-3');
    expect(c3?.choNoiDung).toBe(true);
    expect(c3?.duTra).toBe(false);
    const c4 = ds.find((c) => c.chuong.id === 'hsk-4');
    expect(c4?.tt).toBe('dang');
    // Long Cung có trò HSK 4 → bước trò là bước thường; khoá HSK 4 chưa có → Sắp có
    expect(c4?.buoc.map((b) => b.tt)).toEqual(['chua', 'chua', 'chua', 'chua', 'chua', 'chua', 'sap-co', 'sap-co', 'chua']);
    expect(chuongDangLam(ds)?.chuong.id).toBe('hsk-4');
  });

  it('R-NHIEM-2/4 (V-360): HSK 1 gặp Lão Trúc ở học viện, Đàn cầm ở Hậu Sơn; HSK 3, 5, 6, 7–9 giữ chương, bước đến vùng Sắp có', () => {
    const hsk1 = CHUONG.find((c) => c.id === 'hsk-1')!;
    expect(hsk1.vung).toBe('Học Viện Vũ Môn');
    expect(hsk1.buoc[1]).toEqual({ loai: 'gap', npc: 'thanh-truc', canh: 'tong-mon', ten: 'Gặp Lão Trúc ở Học Đường' });
    expect(hsk1.buoc.find((b) => b.loai === 'diem')).toMatchObject({ ten: 'Đàn một bài với Cầm Nương ở Hậu Sơn' });
    for (const id of ['hsk-3', 'hsk-5', 'hsk-6', 'hsk-7']) {
      const c = CHUONG.find((x) => x.id === id)!;
      expect(c.vung, id).toBe('Sắp có');
      expect(c.buoc[0], id).toMatchObject({ loai: 'sap-co' });
      expect(c.buoc.some((b) => b.loai === 'den'), id).toBe(false);
    }
    const bo = /rung-truc|giang-nam|tu-cam-thanh|truong-thanh|to-lua|truc-ong|Thung Trúc|Chợ Đêm|Rừng Nấm|Đỉnh Hạc|Thành Cát|Măng bà bà/;
    expect(JSON.stringify(CHUONG)).not.toMatch(bo);
    expect(JSON.stringify(VIEC_PHU)).not.toMatch(bo);
  });

  it('R-NHIEM-2 (V-360): bản lưu cũ có đã đến / đã gặp / việc phụ ở vùng bỏ → đọc được, không lỗi, không tính lại', () => {
    const cu = ap(nvMoi(), { act: 'muc-tieu', cap: 2 }, { act: 'gap', npc: 'truc-ong', canh: 'rung-truc' }, { act: 'den', canh: 'rung-truc' });
    const l = { ...cu, phu: { ...cu.phu, 'mang-hai-giup': 'nhan' as const } };
    const ds = xemTuyen(daTra(l, ...HOI, 'bo-thu'), td());
    const c1 = ds.find((c) => c.chuong.id === 'hsk-1')!;
    expect(c1.tt).toBe('dang');
    expect(c1.buoc[1].tt).toBe('chua'); // chưa gặp Lão Trúc — gặp Măng bà bà cũ không tính
    expect(viecCuaNpc('truc-ong', 'rung-truc', l, td())).toBeNull();
  });

  it('R-NHIEM-3: "Thi ngay" đạt Bộ thủ → cả chương xong trừ "Về báo"', () => {
    const l = daTra(ap(nvMoi(), { act: 'muc-tieu', cap: 1 }), ...HOI);
    const k = { ...KHOA_MOI, 0: { dangKy: false, done: 0, dat: true, coBai: true } };
    expect(xemTuyen(l, td({ khoa: k }))[3].duTra).toBe(true);
  });

  it('R-NHIEM-8: danh hiệu mặc định cao nhất; đeo được danh hiệu đã có (bản lưu cũ "nhap-mon" vẫn có Đệ tử nhập môn — V-363)', () => {
    const l = daTra(nvMoi(), 'nhap-mon', 'bo-thu');
    expect(danhHieu(l).daCo.map((c) => c.id)).toEqual(['tuan-1', 'bo-thu']);
    expect(danhHieu(l).deo?.danhHieu).toBe('Đồng sinh');
    expect(danhHieu(ap(l, { act: 'deo', danhHieu: 'nhap-mon' })).deo?.danhHieu).toBe('Đệ tử nhập môn');
    expect(danhHieu(nvMoi()).deo).toBeNull();
  });

  it('R-NHIEM-1: đổi mục tiêu xuống — chương vượt mục tiêu ẩn, danh hiệu đã có giữ', () => {
    const l = daTra(ap(nvMoi(), { act: 'muc-tieu', cap: 2 }), ...HOI, 'bo-thu', 'hsk-1', 'hsk-2');
    const ha = ap(l, { act: 'muc-tieu', cap: 1 });
    expect(xemTuyen(ha, td()).map((c) => c.chuong.id)).toEqual([...HOI, 'bo-thu', 'hsk-1']);
    expect(danhHieu(ha).deo?.danhHieu).toBe('Cử nhân');
  });
});

describe('việc phụ + dấu chỉ đường', () => {
  it('R-NHIEM-6: mỗi NPC có việc lần lượt; việc 2 mở khi việc 1 đã trả; mã việc không trùng', () => {
    expect(viecCuaNpc('tieu-nhi', 'tong-mon', nvMoi(), td())?.viec.id).toBe('tieu-nhi-goi-mon');
    const l = ap(nvMoi(), { act: 'nhan', viec: 'tieu-nhi-goi-mon' }, { act: 'tra', viec: 'tieu-nhi-goi-mon' });
    expect(viecCuaNpc('tieu-nhi', 'tong-mon', l, td())?.viec.id).toBe('tieu-nhi-dem-chen');
    expect(new Set(VIEC_PHU.map((v) => v.id)).size).toBe(VIEC_PHU.length);
  });

  it('R-NHIEM-7: câu đố xong (sự kiện) → việc đủ trả', () => {
    const l = ap(nvMoi(), { act: 'nhan', viec: 'tieu-nhi-goi-mon' });
    expect(viecCuaNpc('tieu-nhi', 'tong-mon', l, td())?.duTra).toBe(false);
    const xong = ap(l, { act: 'su', su: maDo('tieu-nhi-goi-mon', 0) });
    expect(viecCuaNpc('tieu-nhi', 'tong-mon', xong, td())?.duTra).toBe(true);
  });

  it('R-NHIEM-9: "?" việc trả được (ưu tiên) · "!" việc mới (cấp ≤ mục tiêu) · chưa chọn mục tiêu → "!" trên Mặc Ông', () => {
    expect(dauNpc('su-phu', 'tong-mon', nvMoi(), td())).toBe('!');
    const l = ap(nvMoi(), { act: 'muc-tieu', cap: 1 });
    expect(dauNpc('tieu-nhi', 'tong-mon', l, td())).toBe('!');
    expect(dauNpc('quy-thua-tuong', 'bong-lai', l, td())).toBeNull(); // Long Cung HSK 4 > mục tiêu HSK 1
    const n = ap(l, { act: 'nhan', viec: 'tieu-nhi-goi-mon' });
    expect(dauNpc('tieu-nhi', 'tong-mon', n, td())).toBeNull();
    expect(dauNpc('tieu-nhi', 'tong-mon', ap(n, { act: 'su', su: maDo('tieu-nhi-goi-mon', 0) }), td())).toBe('?');
    // V-363: Mặc Ông có cảnh bốn thanh đang chờ → "!" (R-TRUYEN-5)
    expect(dauNpc('su-phu', 'tong-mon', ap(l, { act: 'gap', npc: 'su-phu', canh: 'tong-mon' }), td())).toBe('!');
  });
});
