import { describe, expect, it } from 'vitest';
import { veBang, type Net, type O } from './bangGiang';
import { boTheoMa, tuCuaBo, type TuBo } from './boThu/boThu';
import { BUOI_BO_THU, tuCuaBuoi } from './boThu/buoi';
import { cauHoiBo } from './boThu/cauHoiBo';
import { seededRng } from './mang';
import { batDauBuoi, chonHoi, dongHud, tienBuoc, type BuoiRun } from './lopHocBuoi';
import { amDeThi, kichBan, loiDauBo, loiVietBai } from './lopHocGiang';

/** Buổi giảng Bộ thủ trên bảng đen (R-LOP-8 — thiết kế 2026-11-24.1 `LopBoThu-giang-*`, V-261 B4). */
const buoi2 = BUOI_BO_THU[1]; // Trời đất: 日 月 水 火 土 山
const [nhat, nguyet, thuy] = tuCuaBuoi(buoi2) as TuBo[];
const chu = (nets: Net[]): string => nets.flatMap((n) => (n.k === 'dong' ? n.doan.map((d) => d.s) : n.k === 'o' ? [n.nhan] : [])).join(' | ');
const HAN = /\p{Script=Han}/u;

describe('R-LOP-8: buổi giảng Bộ thủ', () => {
  it('kịch bản: mở buổi "… học 6 bộ thủ" → mỗi bộ: viết → "Bộ thứ ba: bộ Thuỷ." → tên gọi (âm Trung) → nghĩa → biến thể → chữ ví dụ → dòng giảng; 3 câu hỏi; hết buổi chờ', () => {
    const s = kichBan(buoi2);
    expect(s[0].am).toEqual({ k: 'vi', text: 'Buổi 2: Trời đất. Hôm nay mình học 6 bộ thủ.' });
    const viet = s.flatMap((b) => (b.am?.k === 'vi' ? [b.am.text] : []));
    expect(viet).toContain(loiDauBo(2, thuy));
    expect(viet).toContain('Bộ thứ ba: bộ Thuỷ.');
    expect(viet).toContain('nghĩa là nước.');
    expect(viet).toContain('Khi đứng trong chữ, bộ Thuỷ viết gọn lại như nét phấn vàng.');
    expect(viet).toContain('Chữ có bộ Thuỷ thường dính tới nước.');
    expect(s.filter((b) => b.am?.k === 'zh')).toHaveLength(6); // tên gọi mỗi bộ (âm Trung — chưa có âm: đọc thầm)
    expect(s.filter((b) => b.bang.k === 'hoi' && b.cho)).toHaveLength(3);
    expect(s[s.length - 1]).toMatchObject({ bang: { k: 'het' }, cho: true });
    expect(viet.every((t) => !HAN.test(t))).toBe(true); // lời Việt không đọc chữ Hán
  });

  it('chạy buổi: HUD "Bộ i / 6 · đang giảng"; câu hỏi bộ thủ; sai → thầy giảng lại "bộ …, nghĩa là …"', () => {
    let r: BuoiRun = batDauBuoi(buoi2, 2, 36, seededRng(4));
    expect(r.words.map((t) => t.han)).toEqual(['日', '月', '水', '火', '土', '山']);
    expect(dongHud(r, false)).toBe('6 bộ mới · đang giảng');
    r = tienBuoc(r);
    expect(dongHud(r, false)).toBe('Bộ 1 / 6 · đang giảng');
    while (!(r.steps[r.at].bang.k === 'hoi' && r.steps[r.at].cho)) r = tienBuoc(r);
    const q = r.quiz[0];
    expect(q.options[q.answer]).toBe(nguyet.meaning); // câu 1: bộ → nghĩa của bộ thứ 2
    r = chonHoi(r, (q.answer + 1) % 4);
    const sau = r.steps.slice(r.at).flatMap((b) => (b.am?.k === 'vi' ? [b.am.text] : []));
    expect(sau.slice(0, 2)).toEqual(['Chưa đúng rồi. Đáp án là', 'bộ Nguyệt, nghĩa là trăng, tháng.']);
  });

  it('lời giảng cần âm (R-AM-6): mọi câu Việt của buổi + đề kiểm tra của các bộ trong buổi; đọc đề kiểm tra bằng lời Việt', () => {
    const l = loiVietBai(buoi2);
    expect(l).toContain('Bộ nào tên là Thuỷ?');
    expect(l).toContain('Bộ nào nghĩa là “nước”?');
    expect(l).toContain('Chữ này có bộ nào?');
    expect(new Set(l).size).toBe(l.length);
    expect(amDeThi({ kind: 'chu-bo' }, thuy)).toEqual({ k: 'vi', text: 'Chữ này có bộ nào?' });
    expect(amDeThi({ kind: 'bo-hanviet' }, thuy)).toEqual({ k: 'vi', text: 'Bộ này tên Hán Việt là gì?' });
  });
});

describe('R-LOP-8: bảng đen Bộ thủ (356 × 240)', () => {
  it('bảng một bộ: gốc 水 + biến thể 氵 vàng + "khi đứng trong chữ", "Thuỷ", "— nước", tên gọi + pinyin, "4 nét"; góc phải bộ đã giảng mờ', () => {
    const tu = veBang({ k: 'tu', tu: thuy, hien: 'tu', chi: 'han', daGiang: [nhat, nguyet], hinh: false, viet: true });
    const s = chu(tu);
    for (const x of ['水', '氵', 'khi đứng', 'trong chữ', 'Thuỷ', '— nước', '三点水', '· sān diǎn shuǐ', '4 nét', '日', 'Nhật', 'Nguyệt']) expect(s).toContain(x);
    expect(s).not.toContain('Chữ ví dụ');
    expect(tu.find((n) => n.k === 'dong' && n.doan[0].s === '水')).toMatchObject({ x: 12, y: 4 });
  });

  it('chữ ví dụ: 河 海 洗 Hán 40, phần bộ tô vàng (vùng trái), pinyin + nghĩa; dòng giảng cuối; bộ hiếm không chữ ví dụ → câu "ít gặp"', () => {
    const cau = veBang({ k: 'tu', tu: thuy, hien: 'cau', chi: 'cau', daGiang: [], hinh: false, viet: true });
    const vd = cau.filter((n): n is Extract<Net, { k: 'dong' }> => n.k === 'dong' && n.y === 142);
    expect(vd.map((n) => n.doan[0].s)).toEqual(['河', '海', '洗']);
    expect(vd[0].doan[0].to).toEqual([[0, 0, 0.36, 1]]);
    expect(chu(cau)).toContain('Chữ ví dụ — bộ tô phấn vàng');
    expect(chu(cau)).toContain('thường dính tới nước.');
    const hiem = veBang({ k: 'tu', tu: tuCuaBo(boTheoMa('duoc')!), hien: 'cau', chi: 'cau', daGiang: [], hinh: false, viet: false });
    expect(chu(hiem)).toContain('Bộ này ít gặp trong chữ thường dùng.');
  });

  it('câu hỏi / kiểm tra bộ: "氵 nghĩa là gì?" · "河 có bộ nào?" (ô Hán + tên Hán Việt) · "Kiểm tra Bộ thủ"; hết buổi "6 bộ mới:"', () => {
    const a = cauHoiBo('chu-nghia', thuy, [], undefined, seededRng(2));
    expect(chu(veBang({ k: 'hoi', q: 1, n: 3, cau: a, tu: thuy, chon: -1, lai: false, may: false, viet: true }))).toContain('氵 | nghĩa là gì?');
    const c = cauHoiBo('chu-bo', thuy, [], undefined, seededRng(2));
    const thi = veBang({ k: 'thi', cap: 0, at: 0, cau: c, tu: thuy, answers: Array(30).fill(-1) });
    expect(chu(thi)).toContain('Kiểm tra Bộ thủ');
    expect(chu(thi)).toContain('có bộ nào?');
    const o = thi.filter((n): n is O => n.k === 'o' && n.id.startsWith('o'));
    expect(o.map((x) => x.phu)).toEqual(c.phu);
    expect(o[c.answer]).toMatchObject({ nhan: '氵', phu: 'Thuỷ', kieu: 'han' });
    const het = veBang({ k: 'het', buoi: 2, ten: 'Trời đất', tu: tuCuaBuoi(buoi2), xu: 10, dung: 3, n: 3, tiep: { buoi: 3, ten: 'Cây cỏ, ruộng vườn' }, thi: null });
    expect(chu(het)).toContain('6 bộ mới:');
    expect(chu(het)).toContain('Thuỷ');
    const sai = veBang({ k: 'hoi', q: 1, n: 3, cau: a, tu: thuy, chon: (a.answer + 1) % 4, lai: true, may: false, viet: true });
    expect(chu(sai)).toContain('Thuỷ  =  nước');
  });
});
