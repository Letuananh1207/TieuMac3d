import { describe, expect, it } from 'vitest';
import { batDauBuoi, buocDang, chonHoi, dongHud, ngheLai, phaseBuoi, soDungHoi, tienBuoc, trangThaiBuoi, tuDaGiang, type BuoiRun } from './lopHocBuoi';
import { seededRng } from './mang';
import { BAI_HOC } from './tuVung/bai';

/** Máy trạng thái buổi giảng (R-LOP-8 — V-243): liền mạch, câu hỏi chờ chọn, nghe lại, hết buổi. */
const bai6 = BAI_HOC[5]; // Gia đình — 7 từ
const moi = (): BuoiRun => batDauBuoi(bai6, 6, 25, seededRng(7));

/** Chạy tới bước chờ kế tiếp (câu hỏi / hết buổi). */
function toiCho(r: BuoiRun): BuoiRun {
  for (let n = 0; n < 500 && !buocDang(r).cho; n++) r = tienBuoc(r);
  return r;
}

describe('buổi giảng (R-LOP-8)', () => {
  it('mở buổi → giảng từ 1 → … tự sang bước sau; câu hỏi 1 sau từ 2 chờ chọn (không tự qua)', () => {
    let r = moi();
    expect(phaseBuoi(r)).toBe('mo');
    expect(r.quiz).toHaveLength(3);
    r = tienBuoc(r);
    expect(trangThaiBuoi(r)).toEqual({ k: 'giang', i: 1, n: 7 });
    r = toiCho(r);
    expect(phaseBuoi(r)).toBe('hoi');
    expect(trangThaiBuoi(r)).toEqual({ k: 'hoi', q: 1, n: 3, lai: false });
    expect(tienBuoc(r)).toBe(r); // chờ người học
  });

  it('chọn đúng → thầy khen rồi đi tiếp; chọn sai → giảng lại đáp án (không chọn lại) rồi đi tiếp', () => {
    let r = toiCho(tienBuoc(moi()));
    const q0 = r.quiz[0];
    const dung = chonHoi(r, q0.answer);
    expect(dung.picked[0]).toBe(q0.answer);
    expect(buocDang(dung).am?.k).toBe('vi');
    expect(chonHoi(dung, 0)).toBe(dung); // đã chọn
    const sai = chonHoi(r, (q0.answer + 1) % 4);
    expect(trangThaiBuoi(sai)).toEqual({ k: 'hoi', q: 1, n: 3, lai: true });
    expect(buocDang(sai).viet).toBe(true); // viết dòng "<Hán> <pinyin> = <nghĩa>"
    r = sai;
    for (let n = 0; n < 6 && phaseBuoi(r) === 'hoi'; n++) r = tienBuoc(r);
    expect(trangThaiBuoi(r)).toEqual({ k: 'giang', i: 3, n: 7 }); // đi tiếp sang từ 3
    expect(soDungHoi(sai)).toBe(0);
    expect(soDungHoi(dung)).toBe(1);
  });

  it('chọn ngoài câu hỏi / ô không có → không đổi', () => {
    const r = tienBuoc(moi());
    expect(chonHoi(r, 0)).toBe(r);
    const h = toiCho(r);
    expect(chonHoi(h, 7)).toBe(h);
  });

  it('nghe lại: về đầu lời giảng của từ đang giảng (bảng giữ chữ đã viết); đang hỏi → đọc lại đề', () => {
    let r = tienBuoc(moi());
    for (let n = 0; n < 5; n++) r = tienBuoc(r);
    const lai = ngheLai(r);
    const b = buocDang(lai);
    expect(b.bang.k === 'tu' && b.bang.i).toBe(0);
    expect(b.viet).toBe(false);
    expect(b.am?.k).toBe('vi'); // "Từ đầu tiên, đọc là"
    expect(lai.lan).toBe(r.lan + 1);
    const h = toiCho(r);
    const de = ngheLai(h);
    expect(buocDang(de).bang.k).toBe('hoi');
    expect(buocDang(de).viet).toBe(false);
    expect(toiCho(de).at).toBe(de.at + 1); // đọc âm từ rồi tới bước chờ
    expect(de.steps.length).toBe(h.steps.length);
  });

  it('hết buổi: chờ học tiếp / đứng dậy; trạng thái HUD "Hết buổi"', () => {
    let r = moi();
    for (let q = 0; q < 3; q++) r = chonHoi(toiCho(r), 0);
    r = toiCho(r);
    expect(phaseBuoi(r)).toBe('het');
    expect(trangThaiBuoi(r)).toEqual({ k: 'het' });
    expect(tienBuoc(r)).toBe(r);
  });

  it('góc trên phải: tối đa 2 từ đã giảng gần nhất', () => {
    const r = moi();
    expect(tuDaGiang(r, 0)).toEqual([]);
    expect(tuDaGiang(r, 2).map((t) => t.han)).toEqual(['爸爸', '妈妈']);
    expect(tuDaGiang(r, 5).map((t) => t.han)).toEqual([r.words[3].han, r.words[4].han]);
  });

  it('dòng trạng thái HUD (lectureHud*)', () => {
    let r = moi();
    expect(dongHud(r, false)).toBe('7 từ mới · đang giảng');
    r = tienBuoc(r);
    expect(dongHud(r, false)).toBe('Từ 1 / 7 · đang giảng');
    expect(dongHud(r, true)).toBe('Từ 1 / 7 · đã tạm dừng');
    r = toiCho(r);
    expect(dongHud(r, false)).toBe('Câu hỏi 1 / 3 · thầy đang hỏi');
    expect(dongHud(chonHoi(r, (r.quiz[0].answer + 1) % 4), false)).toBe('Câu hỏi 1 / 3 · thầy giảng lại');
  });
});
