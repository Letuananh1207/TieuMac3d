import { describe, expect, it } from 'vitest';
import { BANG_H, BANG_W, oTai, oTheoSo, PHAN, veBang, type Net, type O } from './bangGiang';
import { BAI_HOC } from './tuVung/bai';
import { tuCuaBai } from './tuVung/tu';
import type { CauHoi } from './tuVung/cauHoi';

/** Chữ phấn trên bảng đen (R-LOP-8, R-LOP-4 — thiết kế 2026-11-22.25): bố cục 356 × 240, ô chạm được. */
const words = tuCuaBai(BAI_HOC[5]);
const [baba, mama, erzi] = words;
const cau: CauHoi = { kind: 'chu-nghia', options: ['bố, ba', 'mẹ, má', 'con trai', 'con gái'], answer: 2 };
const os = (nets: Net[]): O[] => nets.filter((n): n is O => n.k === 'o');
const chu = (nets: Net[]): string => nets.flatMap((n) => (n.k === 'dong' ? n.doan.map((d) => d.s) : n.k === 'o' ? [n.nhan] : [])).join(' | ');

describe('bảng đen buổi giảng', () => {
  it('giảng từ: hình + Hán + pinyin + nghĩa, từ đã giảng mờ góc phải; câu ví dụ gạch chân từ đang học + mũi tên phần đang đọc', () => {
    const tu = veBang({ k: 'tu', tu: erzi, hien: 'tu', chi: 'han', daGiang: [baba, mama], hinh: true, viet: true });
    expect(tu.some((n) => n.k === 'hinh')).toBe(true);
    expect(chu(tu)).toContain('儿子');
    expect(chu(tu)).toContain('érzi');
    expect(chu(tu)).toContain('con trai');
    expect(chu(tu)).toContain('爸爸');
    expect(chu(tu)).not.toContain('Ví dụ'); // chưa viết câu ví dụ
    expect(tu.filter((n) => n.k === 'dong' && n.doan.some((d) => d.gach))).toHaveLength(1);
    const cauVd = veBang({ k: 'tu', tu: erzi, hien: 'cau', chi: 'cau', daGiang: [], hinh: false, viet: true });
    const dong = cauVd.find((n) => n.k === 'dong' && n.y === 148);
    expect(dong?.k === 'dong' && dong.muiTen).toBe(true);
    expect(dong?.k === 'dong' && dong.doan.find((d) => d.gach)?.s).toBe('儿子');
    expect(cauVd.filter((n) => n.moi).length).toBeGreaterThan(0);
    expect(cauVd.find((n) => n.k === 'dong' && n.doan[0].s === '儿子')?.moi).toBeFalsy(); // phần từ đã viết từ trước
  });

  it('câu hỏi: 4 ô 2 × 2 cỡ 164 × 44 trong bảng; chạm trúng ô → đáp án; phím 1–4', () => {
    const nets = veBang({ k: 'hoi', q: 1, n: 3, cau, tu: erzi, chon: -1, lai: false, may: false, viet: true });
    const o = os(nets);
    expect(o.map((x) => [x.x, x.y, x.w, x.h])).toEqual([
      [10, 98, 164, 44],
      [182, 98, 164, 44],
      [10, 150, 164, 44],
      [182, 150, 164, 44],
    ]);
    for (const x of o) expect(x.x + x.w <= BANG_W && x.y + x.h <= BANG_H).toBe(true);
    expect(oTai(nets, 20, 160)).toBe('o2');
    expect(oTai(nets, 178, 120)).toBeNull(); // khe giữa hai ô
    expect(oTheoSo(nets, '4')).toBe('o3');
    expect(chu(nets)).toContain('Chạm vào đáp án trên bảng');
    expect(chu(veBang({ k: 'hoi', q: 1, n: 3, cau, tu: erzi, chon: -1, lai: false, may: true, viet: false }))).toContain('Bấm phím 1 – 4');
  });

  it('chọn sai: ô chọn hồng ✗, ô đúng xanh ✓, dòng vàng "<Hán> <pinyin> = <nghĩa>"', () => {
    const nets = veBang({ k: 'hoi', q: 1, n: 3, cau, tu: erzi, chon: 0, lai: true, may: false, viet: true });
    const o = os(nets);
    expect([o[0].mau, o[0].dau]).toEqual(['sai', 'sai']);
    expect([o[2].mau, o[2].dau]).toEqual(['dung', 'dung']);
    expect(chu(nets)).toContain('érzi  =  con trai');
    expect(chu(nets)).not.toContain('Chạm vào đáp án');
    expect(nets.some((n) => n.k === 'dong' && n.doan.some((d) => d.mau === PHAN.vang && d.s === '儿子'))).toBe(true);
  });

  it('câu nghe (thiết kế 2026-12-02.3): đề loa phấn + "Nghe — …", không lộ chữ Hán; chạm loa = ô `loa`; trả lời xong chữ Hán hiện ở chỗ đề', () => {
    const b: CauHoi = { kind: 'nghe-nghia', options: ['bố, ba', 'mẹ, má', 'con trai', 'con gái'], answer: 1 };
    const hoi = veBang({ k: 'hoi', q: 2, n: 3, cau: b, tu: mama, chon: -1, lai: false, may: false, viet: false, doc: true });
    expect(chu(hoi)).not.toMatch(/\p{Script=Han}/u);
    expect(chu(hoi)).toContain('Nghe — nghĩa là gì?');
    expect(chu(hoi)).toContain('thầy đang đọc…');
    const loa = hoi.find((n) => n.k === 'loa');
    expect(loa?.k === 'loa' && [loa.x, loa.y, loa.h, loa.doc]).toEqual([12, 30, 34, true]);
    expect(oTai(hoi, 30, 45)).toBe('loa');
    expect(chu(veBang({ k: 'hoi', q: 2, n: 3, cau: b, tu: mama, chon: -1, lai: false, may: false, viet: false }))).toContain('chạm loa trên bảng để nghe lại');
    // đúng: chữ Hán xanh ở chỗ đề + "pinyin · nghĩa" xanh + loa nhỏ 26
    const dung = veBang({ k: 'hoi', q: 2, n: 3, cau: b, tu: mama, chon: 1, lai: false, may: false, viet: true });
    expect(dung.some((n) => n.k === 'dong' && n.doan.some((d) => d.s === '妈妈' && d.mau === PHAN.xanh))).toBe(true);
    expect(chu(dung)).toContain('māma · mẹ, má');
    expect(dung.find((n) => n.k === 'loa')?.k === 'loa' && (dung.find((n) => n.k === 'loa') as { h: number }).h).toBe(26);
    // e: ô chữ Hán; sai → dòng vàng như câu chữ
    const e: CauHoi = { kind: 'nghe-chu', options: ['爸爸', '妈妈', '儿子', '女儿'], answer: 1 };
    expect(chu(veBang({ k: 'hoi', q: 2, n: 3, cau: e, tu: mama, chon: -1, lai: false, may: false, viet: false }))).toContain('Nghe — chữ nào?');
    const sai = veBang({ k: 'hoi', q: 2, n: 3, cau: e, tu: mama, chon: 0, lai: true, may: false, viet: true });
    expect(chu(sai)).toContain('— chữ nào?');
    expect(chu(sai)).toContain('māma  =  mẹ, má');
    // bài kiểm tra: loa 30 tại (12; 42), không lộ chữ, không dòng mờ
    const thi = veBang({ k: 'thi', cap: 1, at: 11, cau: b, tu: mama, answers: Array(30).fill(-1) });
    expect(chu(thi)).not.toMatch(/\p{Script=Han}/u);
    const loaThi = thi.find((n) => n.k === 'loa');
    expect(loaThi?.k === 'loa' && [loaThi.x, loaThi.y, loaThi.h]).toEqual([12, 42, 30]);
    expect(chu(thi)).not.toContain('thầy đang đọc');
  });

  it('hết buổi: tiêu đề, từ mới, +10 (lần đầu), đúng a / q, "Học tiếp buổi n+1" + 2 ô; buổi cuối → "Làm bài kiểm tra"', () => {
    const het = veBang({ k: 'het', buoi: 6, ten: 'Gia đình', tu: words, xu: 10, dung: 2, n: 3, tiep: { buoi: 7, ten: 'Trường lớp' }, thi: null });
    const s = chu(het);
    for (const x of ['Hết buổi 6 · Gia đình', '7 từ mới:', '+10 Văn tiền', 'Câu hỏi: đúng 2 / 3', 'Học tiếp buổi 7 · Trường lớp?']) expect(s).toContain(x);
    expect(os(het).map((o) => [o.id, o.so, o.nhan])).toEqual([
      ['tiep', '1', 'Học tiếp'],
      ['dung', '2', 'Đứng dậy'],
    ]);
    const xem = veBang({ k: 'het', buoi: 6, ten: 'Gia đình', tu: words, xu: 0, dung: 2, n: 3, tiep: { buoi: 7, ten: 'Trường lớp' }, thi: null });
    expect(chu(xem)).not.toContain('Văn tiền');
    const cuoi = veBang({ k: 'het', buoi: 25, ten: 'x', tu: words, xu: 0, dung: 0, n: 3, tiep: null, thi: 'HSK 1' });
    expect(os(cuoi)[0]).toMatchObject({ id: 'thi', nhan: 'Làm bài kiểm tra' });
  });

  it('bài kiểm tra: vạch 30 đoạn, ô chọn viền vàng (không báo đúng sai), ‹ Câu trước / Câu sau ›; câu 30 → "Nộp bài"', () => {
    const answers = Array.from({ length: 30 }, (_, i) => (i < 6 ? 1 : -1));
    const nets = veBang({ k: 'thi', cap: 1, at: 6, cau: { ...cau, kind: 'nghia-chu', options: ['妈妈', '爸爸', '女儿', '先生'], answer: 0 }, tu: mama, answers: answers.map((a, i) => (i === 6 ? 0 : a)) });
    expect(nets.filter((n) => n.k === 'vach' && n.h === 4)).toHaveLength(30);
    const o = os(nets);
    expect(o[0].mau).toBe('chon');
    expect(o.some((x) => x.mau === 'dung' || x.mau === 'sai')).toBe(false);
    expect(o.map((x) => x.id)).toEqual(['o0', 'o1', 'o2', 'o3', 'truoc', 'sau']);
    expect(chu(nets)).toContain('Câu 7 / 30 · đã làm 7');
    expect(chu(nets)).toContain('Chữ nào nghĩa là “mẹ, má”?');
    const cuoi = veBang({ k: 'thi', cap: 1, at: 29, cau, tu: erzi, answers });
    expect(os(cuoi).find((x) => x.id === 'sau')?.nhan).toBe('Nộp bài');
    const dau = veBang({ k: 'thi', cap: 1, at: 0, cau, tu: erzi, answers });
    expect(os(dau).some((x) => x.id === 'truoc')).toBe(false);
  });

  it('nộp / kết quả / dừng buổi', () => {
    expect(chu(veBang({ k: 'nop', lam: 28 }))).toContain('Nộp bài? Đã làm 28 / 30');
    const dat = veBang({ k: 'kq', cap: 1, correct: 26, passed: true, retakeDay: 0, sai: [] });
    expect(chu(dat)).toContain('Đạt');
    expect(os(dat).map((o) => o.id)).toEqual(['cert', 've']);
    const truot = veBang({ k: 'kq', cap: 1, correct: 20, passed: false, retakeDay: 20000, sai: [baba] });
    expect(chu(truot)).toContain('Chưa đạt');
    expect(chu(truot)).toMatch(/Thi lại từ ngày mai \(\d\d\/\d\d\)/);
    expect(os(truot).map((o) => [o.id, o.so])).toEqual([['ve', '1']]);
    expect(os(veBang({ k: 'dung' })).map((o) => o.nhan)).toEqual(['Nghe tiếp', 'Đứng dậy']);
  });

  it('chữ Việt trên bảng không chứa chữ Hán ngoài nội dung học (R-HUD-4)', () => {
    const s = chu(veBang({ k: 'dung' })) + chu(veBang({ k: 'nop', lam: 1 })) + chu(veBang({ k: 'mo', buoi: 1, ten: 'Chào hỏi', soTu: 6 }));
    expect(s).not.toMatch(/\p{Script=Han}/u);
  });
});
