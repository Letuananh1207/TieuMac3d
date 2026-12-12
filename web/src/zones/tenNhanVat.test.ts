/** Tên nhân vật (R-NV-5…8) — cùng ví dụ sổ `NV.md` như `app/test/rules/nhan_vat_test.dart`. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CAU_LOI_TEN, catTen, chonTen, chuNhanTen, docTen, goiYTen, kiemTen, LOI_TEN, loiKhiGo, loiKhiXong, parseTenReply, TEN_GOI_Y, tenTuUrl, TU_XAU_NGUYEN, TU_XAU_TRONG } from './tenNhanVat';

const loi = (s: unknown) => kiemTen(s).loi;

describe('tên nhân vật (R-NV-5…8)', () => {
  it('R-NV-6: chuẩn hoá khoảng trắng; ví dụ sổ', () => {
    expect(kiemTen('  minh   an ')).toEqual({ ten: 'minh an', loi: null });
    expect(loi('A')).toBe('ngan');
    expect(loi('')).toBe('ngan');
    expect(loi(null)).toBe('ngan');
    expect(loi('Nguyễn Thị Minh Khai')).toBe('dai');
    expect(loi('Minh2010')).toBe('ky-tu');
    expect(loi('An😀')).toBe('ky-tu');
    expect(loi('小明')).toBe('ky-tu');
    expect(loi('Minh_An')).toBe('ky-tu');
    expect(loi('Đ M')).toBe('xau');
    expect(loi('F u c k')).toBe('xau');
    expect(loi('ĐỊT')).toBe('xau');
    expect(loi('Con Cặc')).toBe('xau');
    expect(loi('Long')).toBeNull();
    expect(loi('Cát Tường')).toBeNull();
    expect(loi('Đài Trang')).toBeNull();
    expect(loi('Hiệp')).toBeNull();
    expect(loi('Ánh Dương')).toBeNull();
  });

  it('R-NV-6: NFC — chữ dấu rời được ghép lại trước khi kiểm (chỉ bản trang)', () => {
    expect(kiemTen('Hà My')).toEqual({ ten: 'Hà My', loi: null });
  });

  it('R-NV-6: 12 ký tự được, 13 → dai; câu báo tiếng Việt', () => {
    expect(loi('Thanh Phương')).toBeNull();
    expect(loi('Thanh PhươngA')).toBe('dai');
    expect(CAU_LOI_TEN.xau).toBe('Tên này không dùng được, chọn tên khác nhé.');
    expect(CAU_LOI_TEN['ky-tu']).toBe('Chỉ dùng chữ cái, không số hay ký hiệu.');
    expect(CAU_LOI_TEN.dai).toBe('Tên tối đa 12 chữ.');
    expect([...LOI_TEN]).toEqual(['ky-tu', 'ngan', 'dai', 'xau']);
  });

  it('R-NV-5: mọi tên gợi ý hợp lệ; gợi ý vòng lại danh sách', () => {
    for (const n of TEN_GOI_Y) expect(kiemTen(n)).toEqual({ ten: n, loi: null });
    expect(goiYTen(0)).toBe(TEN_GOI_Y[0]);
    expect(goiYTen(TEN_GOI_Y.length)).toBe(TEN_GOI_Y[0]);
    expect(goiYTen(-1)).toBe(TEN_GOI_Y[1]);
  });

  it('R-NV-8: đổi tên không giới hạn; tên lỗi → giữ tên cũ', () => {
    expect(chonTen(null, 'Gia Huy')).toEqual({ ok: true, name: 'Gia Huy' });
    expect(chonTen('Gia Huy', 'Hải Đăng')).toEqual({ ok: true, name: 'Hải Đăng' });
    expect(chonTen('Hải Đăng', 'F u c k')).toEqual({ ok: false, reason: 'xau', name: 'Hải Đăng' });
    expect(docTen(null)).toBeNull();
    expect(docTen(3)).toBeNull();
    expect(docTen('dm')).toBeNull();
    expect(docTen('Minh')).toBe('Minh');
  });

  it('R-NV-5: ?ten= ép tên cho lần chạy (phải hợp lệ); câu trả lời setName', () => {
    expect(tenTuUrl('?gioi=nu&ten=Minh')).toBe('Minh');
    expect(tenTuUrl('?ten=Minh%20%20An')).toBe('Minh An');
    expect(tenTuUrl('?ten=Minh2')).toBeNull();
    expect(tenTuUrl('?gioi=nu')).toBeNull();
    expect(parseTenReply({ ok: true, name: 'Minh' })).toEqual({ ok: true, name: 'Minh' });
    expect(parseTenReply({ ok: false, reason: 'xau', name: null })).toEqual({ ok: false, reason: 'xau', name: null });
    expect(parseTenReply('x')).toBeNull();
  });

  it('R-NV-7: nhãn tên trên đầu = tên; chưa có → giữ chữ cũ', () => {
    expect(chuNhanTen('Minh', 'Tuấn Anh')).toBe('Minh');
    expect(chuNhanTen(null, 'Tuấn Anh')).toBe('Tuấn Anh');
  });

  it('R-NV-6: ô nhập — chặn chữ thứ 13, lỗi khi gõ (ký tự → dài), ngắn / xấu chỉ khi bấm Xong, ô trống không báo', () => {
    expect(catTen('Minh An')).toEqual({ chu: 'Minh An', dem: 7, cat: false });
    expect(catTen('Thanh PhươngA')).toEqual({ chu: 'Thanh Phương', dem: 12, cat: true });
    expect(catTen('Ha\u0300 My').chu).toBe('Hà My');
    expect(loiKhiGo('', false)).toBeNull();
    expect(loiKhiGo('   ', false)).toBeNull();
    expect(loiKhiGo('Minh An 99', false)).toBe('ky-tu');
    expect(loiKhiGo('Minh An 9999', true)).toBe('ky-tu'); // ký tự trước dài
    expect(loiKhiGo('Thanh Phương', true)).toBe('dai');
    expect(loiKhiGo('A', false)).toBeNull(); // ngắn: đợi Xong
    expect(loiKhiGo('Đ M', false)).toBeNull(); // xấu: đợi Xong
    expect(loiKhiXong('')).toBeNull();
    expect(loiKhiXong('A')?.loi).toBe('ngan');
    expect(loiKhiXong('Đ M')?.loi).toBe('xau');
    expect(loiKhiXong(' Minh  An ')).toEqual({ ten: 'Minh An', loi: null });
  });

  it('R-NV-6: danh sách từ xấu + tên gợi ý trùng bản Dart (một nguồn luật)', () => {
    const dart = readFileSync(new URL('../../../app/lib/journey/nhan_vat.dart', import.meta.url), 'utf8');
    const list = (name: string): string[] => {
      const m = new RegExp(`const List<String> ${name} = \\[([\\s\\S]*?)\\];`).exec(dart);
      expect(m, name).not.toBeNull();
      return [...(m?.[1] ?? '').matchAll(/'([^']+)'/g)].map((x) => x[1]);
    };
    expect(list('badWholeWords')).toEqual([...TU_XAU_NGUYEN]);
    expect(list('badParts')).toEqual([...TU_XAU_TRONG]);
    expect(list('nameSuggestions')).toEqual([...TEN_GOI_Y]);
  });
});
