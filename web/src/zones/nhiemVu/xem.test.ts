import { describe, expect, it } from 'vitest';
import { chuongTheoMa } from './chuong';
import { apNv, nvMoi, type NhiemVuLuu, type NvAct } from './luu';
import { tienDoTrong, type KhoaTd, type TienDo } from './trangThai';
import {
  bacDanhHieu,
  cachLam,
  chiaPhu,
  chuongKhac,
  chuongChinh,
  chup,
  chuDanhHieu,
  dichBuoc,
  dichViec,
  docTheoDoi,
  donVi,
  ghiTheoDoi,
  khungXem,
  suKienMoi,
  tachDem,
  tuyenXem,
  viecTheoDoi,
} from './xem';

const ap = (l: NhiemVuLuu, ...as: NvAct[]): NhiemVuLuu =>
  as.reduce((x, a) => {
    const r = apNv(x, a, 100);
    if (!r.ok) throw new Error(r.reason);
    return r.luu;
  }, l);
const moi = (coBai: boolean): KhoaTd => ({ dangKy: false, done: 0, dat: false, coBai });
const KHOA: Record<number, KhoaTd> = { 0: moi(true), 1: moi(true), 2: moi(true), 3: moi(false), 4: moi(false) };
const td = (p: Partial<TienDo> = {}): TienDo => ({ ...tienDoTrong(), khoa: KHOA, ...p });
const ten = (npc: string): string => ({ 'su-phu': 'Mặc Ông', 'tieu-nhi': 'Tiểu nhị' })[npc] ?? npc;
const tra = (l: NhiemVuLuu, ...ids: string[]) => ap(l, ...ids.map((viec): NvAct => ({ act: 'tra', viec, chuong: true })));
const muc = (cap: 1 | 2 | 4) => tra(ap(nvMoi(), { act: 'gap', npc: 'su-phu', canh: 'tong-mon' }, { act: 'muc-tieu', cap }), 'tuan-1', 'tuan-2', 'tuan-3');

describe('theo dõi (R-NHIEM-9)', () => {
  it('đọc / ghi lựa chọn: trống = mặc định, "-" = bỏ, c: / p: = việc', () => {
    expect(docTheoDoi(null)).toBeUndefined();
    expect(docTheoDoi('-')).toBeNull();
    expect(docTheoDoi('c:hsk-1')).toEqual({ loai: 'chuong', id: 'hsk-1' });
    expect(docTheoDoi('p:tieu-nhi-goi-mon')).toEqual({ loai: 'phu', id: 'tieu-nhi-goi-mon' });
    expect(docTheoDoi('x:<b>')).toBeUndefined();
    for (const c of [undefined, null, { loai: 'phu' as const, id: 'a-b' }]) expect(docTheoDoi(ghiTheoDoi(c))).toEqual(c);
  });

  it('mặc định theo dõi chương chính đang làm; việc đã trả / lạ → về mặc định; bỏ theo dõi → null', () => {
    const t = tuyenXem(muc(1), td(), ten);
    expect(viecTheoDoi(t, undefined)?.id).toBe('bo-thu');
    expect(viecTheoDoi(t, { loai: 'phu', id: 'khong-co' })?.id).toBe('bo-thu');
    expect(viecTheoDoi(t, null)).toBeNull();
  });
});

describe('khung góc màn (R-NHIEM-11)', () => {
  it('chưa chọn mục tiêu → trạng thái 5', () => {
    expect(khungXem(tuyenXem(nvMoi(), td(), ten), undefined).loai).toBe('chua-muc-tieu');
    // R-LANG-3/10: chưa chọn mục tiêu → dòng việc = bước hiện tại của Nhập môn (người mới bắt đầu ở làng)
    const viec = (l: NhiemVuLuu): string | undefined => {
      const k = khungXem(tuyenXem(l, td(), ten), undefined);
      return k.loai === 'chua-muc-tieu' ? k.viec : undefined;
    };
    // V-363: Tuần 1 (Hồi 1) bắt đầu ở làng
    expect(viec(nvMoi())).toBe('Nghe Trưởng làng kể tội con trâu');
    expect(viec(ap(nvMoi(), { act: 'gap', npc: 'truong-lang', canh: 'lang-que' }))).toBe('Chạm con trâu ngoài ruộng: 牛');
  });

  it('R-NHIEM-11 (L-?1): chưa chọn mục tiêu → tiêu đề khung = tên chương truyện đang làm "Tuần 1 · Ngược dòng", không "Nhập môn"', () => {
    const k = khungXem(tuyenXem(nvMoi(), td(), ten), undefined);
    expect(k.loai === 'chua-muc-tieu' ? k.ten : undefined).toBe('Tuần 1 · Ngược dòng');
  });

  it('đang theo dõi chương: tên chương + bước hiện tại + số đếm tách khỏi tên', () => {
    const l = ap(muc(1), { act: 'nhan', viec: 'tieu-nhi-goi-mon' });
    const k = khungXem(tuyenXem(l, td({ khoa: { ...KHOA, 0: { dangKy: true, done: 5, dat: false, coBai: true } } }), ten), undefined);
    expect(k.loai).toBe('viec');
    if (k.loai !== 'viec') return;
    expect(k.chinh?.nhan).toBe('Việc bây giờ · Bộ thủ'); // cùng cách gọi với sổ (thiết kế 2026-12-03.3)
    expect(k.chinh?.theoDoi).toBe(true);
    expect(k.phu).toHaveLength(1);
  });

  it('bỏ theo dõi → dòng chính vẫn là chương, không mắt', () => {
    const k = khungXem(tuyenXem(muc(1), td(), ten), null);
    expect(k.loai === 'viec' && k.chinh?.theoDoi).toBe(false);
  });

  it('3b chương trả được: "?" Về báo Mặc Ông, đẩy việc phụ', () => {
    const l = ap(muc(1), { act: 'nhan', viec: 'tieu-nhi-goi-mon' });
    const k = khungXem(tuyenXem(l, td({ khoa: { ...KHOA, 0: { dangKy: true, done: 36, dat: true, coBai: true } }, nhat: new Set(['家', '茶', '书', '商店', '桌子']) }), ten), undefined);
    expect(k.loai === 'viec' && k.chinh?.tra).toBe(true);
    expect(k.loai === 'viec' && k.chinh?.buoc).toBe('Về báo Mặc Ông');
    expect(k.loai === 'viec' && k.phu).toEqual([]);
    expect(k.soTra).toBe(1);
  });

  it('đã trả mọi chương của mục tiêu → "dat" (khung vẫn hiện)', () => {
    const l = tra(muc(1), 'bo-thu', 'hsk-1');
    const k = khungXem(tuyenXem(l, td(), ten), undefined);
    expect(k).toMatchObject({ loai: 'dat', mt: 1 });
  });

  it('chương chờ nội dung: "Sắp có" (mục tiêu HSK 4, chương HSK 3 chỉ còn bước Sắp có)', () => {
    const l = tra(ap(muc(4), { act: 'den', canh: 'giang-nam' }), 'bo-thu', 'hsk-1', 'hsk-2'); // bản lưu cũ còn đã đến Chợ Đêm (V-360)
    const t = tuyenXem(l, td(), ten);
    const c3 = t.dang.find((v) => v.id === 'hsk-3');
    expect(c3?.cho).toBe(true);
    // chương HSK 4 mở cùng lúc (không chặn) → khung chọn chương còn bước làm được
    expect(khungXem(t, undefined)).toMatchObject({ loai: 'viec', chinh: { nhan: 'Việc bây giờ · HSK 4' } });
    expect(khungXem(t, { loai: 'chuong', id: 'hsk-3' })).toMatchObject({ loai: 'viec', chinh: { cho: true } });
  });
});

describe('sổ nhiệm vụ làm lại (R-NHIEM-3/11 — thiết kế 2026-12-03.3)', () => {
  const ctx = (noi: string | null) => ({ noi, tenNpc: ten, tenCanh: (c: string) => ({ 'nam-tien': 'Rừng Nấm Tiên' })[c] ?? c, giaoTen: 'Mặc Ông' });

  it('R-NHIEM-3: câu cách làm mẫu có tên nơi theo loại bước', () => {
    expect(cachLam({ loai: 'hoc-buoi', cap: 4, so: 25 }, ctx('Học Đường'))).toBe('Vào lớp ở Học Đường, mỗi buổi khoảng 5 phút.');
    expect(cachLam({ loai: 'den', canh: 'nam-tien', ten: 'Đến Rừng Nấm Tiên' }, ctx(null))).toBe('Đứng lên vòng trận ở Truyền Tống Đài, chọn Rừng Nấm Tiên.');
    expect(cachLam({ loai: 'bao', npc: 'su-phu' }, ctx('Học Đường'))).toBe('Nói chuyện với Mặc Ông, chọn "Thưa thầy, con đã xong chương".');
    expect(cachLam({ loai: 'gap', npc: 'su-phu', canh: 'tong-mon', ten: 'Lên Học Đường gặp Mặc Ông' }, ctx('Học Đường'))).toBe(
      'Nói chuyện với Mặc Ông — thầy hỏi con muốn thi tới HSK mấy.',
    );
    expect(cachLam({ loai: 'bao', npc: 'tieu-nhi' }, ctx('Phẩm Minh Các'))).toBe('Nói chuyện với Tiểu nhị ở Phẩm Minh Các để trả việc.');
    expect(cachLam({ loai: 'sap-co', ten: 'Bài kiểm tra HSK 4' }, ctx(null))).toBeNull();
  });

  it('R-NHIEM-3: mọi loại bước làm được đều có câu cách làm (không rỗng)', () => {
    for (const c of tuyenXem(muc(4), td(), ten).chuong) {
      for (const b of c.buoc) if (b.buoc.loai !== 'sap-co') expect(cachLam(b.buoc, ctx('Học Đường'))?.length ?? 0).toBeGreaterThan(10);
    }
  });

  it('đơn vị số đếm: buổi / từ / sao', () => {
    expect(donVi({ loai: 'hoc-buoi', cap: 4, so: 25 })).toBe(' buổi');
    expect(donVi({ loai: 'nhat-tu', cap: 4, so: 20 })).toBe(' từ');
    expect(donVi({ loai: 'thi', cap: 4 })).toBe('');
  });

  it('R-NHIEM-11: việc phụ chia "Bạn đang ở đây" (cảnh hiện tại) / "Nơi khác"; trả được lên đầu nhóm', () => {
    const l = ap(muc(1), { act: 'nhan', viec: 'tieu-nhi-goi-mon' });
    const t = tuyenXem(l, td(), ten);
    const v = t.phu[0];
    expect(chiaPhu(t.phu, v.canh)).toEqual({ day: [v], khac: [] });
    expect(chiaPhu(t.phu, 'bong-lai')).toEqual({ day: [], khac: [v] });
    const a = { ...v, id: 'a', duTra: false };
    const b = { ...v, id: 'b', duTra: true };
    expect(chiaPhu([a, b], v.canh).day.map((x) => x.id)).toEqual(['b', 'a']);
  });

  it('R-NHIEM-11: "Chương khác" chỉ khi có chương chờ nội dung — chương chờ + lý do, chương chưa mở + điều kiện', () => {
    // mục tiêu HSK 1, đang Bộ thủ: không chương chờ → không dòng
    const t1 = tuyenXem(muc(1), td(), ten);
    expect(chuongKhac(t1, chuongChinh(t1)).ds).toEqual([]);
    // mục tiêu HSK 4, HSK 3 chờ nội dung (khoá HSK 3 chưa có bài)
    const l = tra(ap(muc(4), { act: 'den', canh: 'giang-nam' }), 'bo-thu', 'hsk-1', 'hsk-2'); // bản lưu cũ còn đã đến Chợ Đêm (V-360)
    const t = tuyenXem(l, td(), ten);
    const k = chuongKhac(t, chuongChinh(t));
    expect(k.soCho).toBe(1);
    expect(k.ds.find((x) => x.chuong.id === 'hsk-3')).toMatchObject({ loai: 'cho' });
    expect(k.ds.find((x) => x.chuong.id === 'hsk-3')?.chu).toContain('Sắp có');
    expect(k.ds.some((x) => x.chuong.id === chuongChinh(t)?.id)).toBe(false);
  });
});

describe('đích của bước (R-NHIEM-9)', () => {
  it('học / thi → Học Đường; gặp → NPC; trò → chủ trò; nhặt từ → không đích', () => {
    const v = { giao: 'su-phu', canh: 'tong-mon' };
    expect(dichBuoc({ loai: 'hoc-buoi', cap: 1, so: 10 }, v)).toEqual({ canh: 'tong-mon', nha: 'hoc-duong' });
    expect(dichBuoc({ loai: 'gap', npc: 'thanh-truc', canh: 'tong-mon', ten: '' }, v)).toEqual({ canh: 'tong-mon', npc: 'thanh-truc' });
    // V-360: Đàn cầm ở Hậu Sơn học viện; bán măng tạm cất → không đích
    expect(dichBuoc({ loai: 'diem', tro: 'dan-cam', so: 1, ten: '' }, v)).toEqual({ canh: 'tong-mon', npc: 'cam-nu' });
    expect(dichBuoc({ loai: 'su', su: 'ban-mang', ten: '' }, v)).toBeNull();
    expect(dichBuoc({ loai: 'tro', tro: 'dua-ca', cap: 4, qua: 3 }, v)).toEqual({ canh: 'bong-lai', npc: 'cua-tuong' });
    expect(dichBuoc({ loai: 'nhat-tu', cap: 1, so: 40 }, v)).toBeNull();
    expect(dichBuoc({ loai: 'bao', npc: 'tieu-nhi' }, { giao: 'tieu-nhi', canh: 'tong-mon' })).toEqual({ canh: 'tong-mon', npc: 'tieu-nhi' });
  });

  it('máy mới (làng có cảnh — R-LANG-10) → đích Trưởng làng; qua cổng rồi, chưa học bốn thanh → đích Mặc Ông', () => {
    expect(dichViec(viecTheoDoi(tuyenXem(nvMoi(), td(), ten), undefined))).toEqual({ canh: 'lang-que', npc: 'truong-lang' });
    const quaCong = ap(
      nvMoi(),
      { act: 'gap', npc: 'truong-lang', canh: 'lang-que' },
      ...['nguoi-buon', 'ca-chep', 'do', 'cong'].map((s): NvAct => ({ act: 'su', su: `truyen:${s}` })),
    );
    const t = td({ nhat: new Set(['牛']) });
    expect(dichViec(viecTheoDoi(tuyenXem(quaCong, t, ten), undefined))).toEqual({ canh: 'tong-mon', npc: 'su-phu' });
  });
});

describe('sự kiện báo (thiết kế (E))', () => {
  it('nhận việc phụ → "nhan" với bước đầu', () => {
    const a = tuyenXem(muc(1), td(), ten);
    const b = tuyenXem(ap(muc(1), { act: 'nhan', viec: 'tieu-nhi-goi-mon' }), td(), ten);
    const s = suKienMoi(chup(a), chup(b), b);
    expect(s).toHaveLength(1);
    expect(s[0]).toMatchObject({ loai: 'nhan' });
  });

  it('xong một bước → "xong-buoc" + bước tiếp', () => {
    const l = muc(1);
    const a = tuyenXem(l, td(), ten);
    const b = tuyenXem(l, td({ khoa: { ...KHOA, 0: { dangKy: true, done: 0, dat: false, coBai: true } } }), ten);
    expect(suKienMoi(chup(a), chup(b), b)).toEqual([{ loai: 'xong-buoc', buoc: 'Đăng ký khoá Bộ thủ', tiep: expect.any(String) }]);
  });

  it('trả chương → "danh-hieu"; đủ điều kiện trả → "tra-duoc"', () => {
    const l = muc(1);
    const xong = td({ khoa: { ...KHOA, 0: { dangKy: true, done: 36, dat: true, coBai: true } }, nhat: new Set(['家', '茶', '书', '商店', '桌子']) });
    const a = tuyenXem(l, td(), ten);
    const b = tuyenXem(l, xong, ten);
    expect(suKienMoi(chup(a), chup(b), b)[0]).toEqual({ loai: 'tra-duoc', ten: 'Chương 1 · Bộ thủ', npc: 'Mặc Ông' });
    const c = tuyenXem(tra(l, 'bo-thu'), xong, ten);
    expect(suKienMoi(chup(b), chup(c), c)[0]).toEqual({ loai: 'danh-hieu', chuong: chuongTheoMa('bo-thu') });
  });

  it('cùng trạng thái → không sự kiện', () => {
    const t = tuyenXem(muc(2), td(), ten);
    expect(suKienMoi(chup(t), chup(t), t)).toEqual([]);
  });
});

describe('danh hiệu dưới tên (R-NHIEM-8)', () => {
  it('3 bậc kiểu: thường tới Cống sĩ, vàng Tiến sĩ…Bảng nhãn ("◆ … ◆"), son Trạng nguyên', () => {
    expect([0, 4, 5, 7, 8].map(bacDanhHieu)).toEqual(['thuong', 'thuong', 'vang', 'vang', 'son']);
    expect(chuDanhHieu(chuongTheoMa('hsk-1')!)).toBe('Tú tài');
    expect(chuDanhHieu(chuongTheoMa('hsk-4')!)).toBe('◆ Tiến sĩ ◆');
  });

  it('tách số đếm cuối tên bước', () => {
    expect(tachDem('Học 25 buổi HSK 1 (12 / 25)')).toEqual({ ten: 'Học 25 buổi HSK 1', dem: [12, 25] });
    expect(tachDem('Về báo Mặc Ông')).toEqual({ ten: 'Về báo Mặc Ông', dem: null });
  });
});
