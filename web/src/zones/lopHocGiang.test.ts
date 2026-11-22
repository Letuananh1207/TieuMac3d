import { describe, expect, it } from 'vitest';
import { BAI_HOC } from './tuVung/bai';
import { tuCuaBai } from './tuVung/tu';
import { baiKe, buocDapAn, buocHoi, buoiThu, kichBan, loiHet, loiVietBai, maLoi, SAU_TU, thoiLuongUoc, LOI_SAI } from './lopHocGiang';

/** Kịch bản buổi giảng sinh từ dữ liệu từ (R-LOP-8, R-AM-6 — V-243). */
describe('kịch bản buổi giảng (R-LOP-8)', () => {
  const bai6 = BAI_HOC[5]; // Gia đình — 7 từ

  it('mọi bài HSK 1–2 sinh đủ bước: mỗi từ viết → đọc → nghĩa → câu ví dụ → nghĩa câu; không thiếu nghĩa / ví dụ', () => {
    for (const b of BAI_HOC) {
      const words = tuCuaBai(b);
      const steps = kichBan(b, words);
      expect(steps[0].bang.k).toBe('mo');
      expect(steps[steps.length - 1].bang.k).toBe('het');
      expect(steps[steps.length - 1].cho).toBe(true);
      words.forEach((t, i) => {
        expect(t.meaning, t.id).toBeTruthy();
        expect(t.example.han && t.example.meaning && t.example.pinyin, t.id).toBeTruthy();
        const own = steps.filter((s) => s.bang.k === 'tu' && s.bang.i === i);
        expect(own.map((s) => (s.am ? s.am.k : 'viet'))).toEqual(['viet', 'vi', 'zh', 'vi', 'viet', 'zh', 'vi']);
        expect(own.filter((s) => s.am?.k === 'zh').map((s) => s.am?.k === 'zh' && s.am.cau)).toEqual([false, true]);
        const vi = own.flatMap((s) => (s.am?.k === 'vi' ? [s.am.text] : []));
        expect(vi[1]).toBe(`nghĩa là ${t.meaning}.`);
        expect(vi[2]).toContain(t.example.meaning);
      });
      // lời Việt không chứa chữ Hán (chữ / pinyin do âm Trung đọc — R-AM-6)
      for (const s of steps) if (s.am?.k === 'vi') expect(s.am.text).not.toMatch(/\p{Script=Han}/u);
    }
  });

  it('câu hỏi sau từ 2, 4, 6 (≤ 3 câu), xen kẽ a / d, chờ người học chọn', () => {
    const steps = kichBan(bai6);
    const hoi = steps.filter((s) => s.bang.k === 'hoi' && s.cho);
    expect(hoi).toHaveLength(3);
    expect(SAU_TU).toEqual([2, 4, 6]);
    // câu hỏi 1 đứng ngay sau bước cuối của từ thứ 2
    const i1 = steps.findIndex((s) => s.bang.k === 'hoi');
    const prev = steps[i1 - 1].bang;
    expect(prev.k === 'tu' && prev.i).toBe(1);
    const words = tuCuaBai(bai6);
    // dạng a: âm từ + "nghĩa là gì?"; dạng d: "Chữ nào nghĩa là …?"
    expect(buocHoi(0, words[1]).map((s) => s.am?.k ?? 'viet')).toEqual(['viet', 'zh', 'vi']);
    expect(buocHoi(1, words[3])[1].am).toEqual({ k: 'vi', text: `Chữ nào nghĩa là “${words[3].meaning}”?` });
    // bài 6 từ: câu hỏi cuối sau từ 6; bài 5 từ (không có) → 2 câu
    const short = { ...bai6, tu: bai6.tu.slice(0, 5) };
    expect(kichBan(short).filter((s) => s.bang.k === 'hoi' && s.cho)).toHaveLength(2);
  });

  it('đáp án: đúng → khen; sai → viết dòng đáp án + "Chưa đúng rồi. Đáp án là" + âm từ + nghĩa', () => {
    const t = tuCuaBai(bai6)[1];
    expect(buocDapAn(0, t, true)).toHaveLength(1);
    const sai = buocDapAn(0, t, false);
    expect(sai[0].viet).toBe(true);
    expect(sai.map((s) => s.am)).toEqual([null, { k: 'vi', text: LOI_SAI }, { k: 'zh', tu: t, cau: false }, { k: 'vi', text: `nghĩa là ${t.meaning}.` }]);
    expect(sai.every((s) => s.bang.k === 'hoi' && s.bang.lai)).toBe(true);
  });

  it('hết buổi: hỏi học tiếp buổi n + 1 cùng cấp; buổi 25 → làm bài kiểm tra', () => {
    expect(buoiThu(bai6)).toBe(6);
    expect(baiKe(bai6)?.ten).toBe('Trường lớp');
    expect(loiHet(6, baiKe(bai6))).toBe('Hết buổi 6. Cháu học tiếp buổi 7, Trường lớp, chứ?');
    expect(baiKe(BAI_HOC[24])).toBeNull();
    expect(loiHet(25, null)).toContain('bài kiểm tra');
    expect(buoiThu(BAI_HOC[25])).toBe(1); // HSK 2 đếm lại từ buổi 1
  });
});

describe('âm giảng tiếng Việt (R-AM-6)', () => {
  it('mã câu ổn định (FNV-1a 8 hex), câu khác mã khác', () => {
    expect(maLoi('nghĩa là bố, ba.')).toMatch(/^[0-9a-f]{8}$/);
    expect(maLoi('nghĩa là bố, ba.')).toBe(maLoi('nghĩa là bố, ba.'.normalize('NFD')));
    expect(maLoi('a')).toBe('e40c292c'); // FNV-1a chuẩn
    const all = BAI_HOC.flatMap(loiVietBai);
    const uniq = new Set(all);
    expect(new Set([...uniq].map(maLoi)).size).toBe(uniq.size);
  });

  it('danh sách câu của bài gồm mọi lời Việt của kịch bản + cả hai dạng câu hỏi mỗi từ', () => {
    const b = BAI_HOC[0];
    const list = loiVietBai(b);
    for (const s of kichBan(b)) if (s.am?.k === 'vi') expect(list).toContain(s.am.text);
    for (const t of tuCuaBai(b)) expect(list).toContain(`Chữ nào nghĩa là “${t.meaning}”?`);
    expect(list).toContain(LOI_SAI);
  });

  it('chưa có âm → chờ theo độ dài chữ (≈ 14 chữ / giây); âm Trung theo số chữ Hán', () => {
    const t = tuCuaBai(BAI_HOC[0])[3]; // 谢谢
    expect(thoiLuongUoc({ k: 'vi', text: 'x'.repeat(28) })).toBeCloseTo(2.35, 2);
    expect(thoiLuongUoc({ k: 'zh', tu: t, cau: false })).toBeCloseTo(1.3, 2);
    expect(thoiLuongUoc({ k: 'zh', tu: t, cau: true })).toBeGreaterThan(1.3);
  });
});
