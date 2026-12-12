import { describe, expect, it } from 'vitest';
import { apNv, docNv, docNvAct, nvMoi, type NhiemVuLuu, type NvAct } from './luu';

// cùng ví dụ app/test/rules/nhiem_vu_test.dart
const ap = (l: NhiemVuLuu, a: NvAct, today = 100): NhiemVuLuu => {
  const r = apNv(l, a, today);
  if (!r.ok) throw new Error(r.reason);
  return r.luu;
};

describe('lưu nhiệm vụ', () => {
  it('R-NHIEM-1: chọn mục tiêu 1…7, đổi lại được', () => {
    const l = ap(nvMoi(), { act: 'muc-tieu', cap: 2 });
    expect(l.mt).toBe(2);
    expect(ap(l, { act: 'muc-tieu', cap: 7 }).mt).toBe(7);
    expect(docNvAct({ act: 'muc-tieu', cap: 8 })).toBeNull();
  });

  it('R-NHIEM-6: nhận rồi mới trả; trả lần hai → da-xong; chưa nhận → chua-nhan', () => {
    expect(apNv(nvMoi(), { act: 'tra', viec: 'tieu-nhi-goi-mon' }, 1)).toEqual({ ok: false, reason: 'chua-nhan' });
    const x = ap(ap(nvMoi(), { act: 'nhan', viec: 'tieu-nhi-goi-mon' }), { act: 'tra', viec: 'tieu-nhi-goi-mon' });
    expect(x.phu['tieu-nhi-goi-mon']).toBe('xong');
    expect(apNv(x, { act: 'tra', viec: 'tieu-nhi-goi-mon' }, 1)).toEqual({ ok: false, reason: 'da-xong' });
  });

  it('R-NHIEM-5/8: trả chương ghi ngày VN; đeo chỉ danh hiệu đã có', () => {
    const l = ap(nvMoi(), { act: 'tra', viec: 'nhap-mon', chuong: true }, 321);
    expect(l.chuong).toEqual({ 'nhap-mon': 321 });
    expect(apNv(l, { act: 'deo', danhHieu: 'bo-thu' }, 1).ok).toBe(false);
    expect(ap(l, { act: 'deo', danhHieu: 'nhap-mon' }).deo).toBe('nhap-mon');
  });

  it('R-NHIEM-3: gặp / đến / sự kiện ghi một lần; mã lạ bị từ chối', () => {
    let l = ap(nvMoi(), { act: 'gap', npc: 'su-phu', canh: 'tong-mon' });
    l = ap(l, { act: 'gap', npc: 'su-phu', canh: 'tong-mon' });
    l = ap(l, { act: 'den', canh: 'rung-truc' }); // mã vùng đã bỏ (V-360) vẫn ghi / đọc được — bản lưu cũ
    l = ap(l, { act: 'su', su: 'do:tieu-mac-do-bo#0' });
    expect([l.gap, l.den, l.su]).toEqual([['su-phu@tong-mon'], ['rung-truc'], ['do:tieu-mac-do-bo#0']]);
    expect(apNv(l, { act: 'den', canh: 'Rung Truc' }, 1).ok).toBe(false);
  });

  it('R-NHIEM-10: bản hỏng → như mới; lọc phần lạ', () => {
    expect(docNv('hỏng')).toEqual(nvMoi());
    expect(docNv({ mt: 9, gap: [1, 'su-phu@tong-mon'], phu: { a: 'la' } })).toEqual({ ...nvMoi(), gap: ['su-phu@tong-mon'] });
  });

  it('R-NHIEM-10 / R-VIEN-1: chọn viện một lần (rua · song · chep · thac); lần hai → da-xong; mã lạ → bad; bản cũ không có vien đọc được', () => {
    const l = ap(nvMoi(), { act: 'vien', vien: 'chep' });
    expect(l.vien).toBe('chep');
    expect(apNv(l, { act: 'vien', vien: 'rua' }, 100)).toMatchObject({ ok: false, reason: 'da-xong' });
    expect(docNvAct({ act: 'vien', vien: 'rong' })).toBeNull();
    expect(docNvAct({ act: 'vien', vien: 'thac' })).toEqual({ act: 'vien', vien: 'thac' });
    expect(docNv({ mt: 2 }).vien).toBeNull();
    expect(docNv({ vien: 'song' }).vien).toBe('song');
    expect(docNv({ vien: 'rong' }).vien).toBeNull();
  });
});
