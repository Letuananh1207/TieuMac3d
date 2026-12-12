import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkDialog, type Dialog } from '../dialogs';
import { nvMoi, type NhiemVuLuu } from '../nhiemVu/luu';
import { dungNgheThanh, dungThoai, type Nhip } from './canh';
import { CAU } from './cau';
import { su, TEN_NPC_TRUYEN } from './hoi1';
import { loiSauVien, SAU_LE } from './hoi1Sau';
import { CANH_HOI_1, canhTai, canhTuDong, noiVeNha, quyOCong, VIEC_TRUYEN } from './mach';
import { maAmThanh, taoLuot } from './ngheThanh';
import { moRongCanh } from './theCanh';
import { TRUYEN_DIALOGS } from './thoaiNen';
import { VIEN } from './vien';

/** Từ HSK 1 (sổ `data/hsk30/hsk30.tsv`, cấp 1). */
const HSK1 = new Set(
  readFileSync(new URL('../../../../data/hsk30/hsk30.tsv', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('ma_'))
    .map((l) => l.split('\t'))
    .filter((p) => p[3] === '1')
    .flatMap((p) => p[1].split(/[|｜/]/).map((x) => x.trim())),
);
/** Chữ Hán không tách được thành từ HSK 1 (tách tham lam, từ dài trước). */
function ngoaiHsk1(text: string): string[] {
  const out: string[] = [];
  for (const sg of text.match(/[\u4e00-\u9fff]+/g) ?? []) {
    let i = 0;
    while (i < sg.length) {
      let L = Math.min(4, sg.length - i);
      while (L > 0 && !HSK1.has(sg.slice(i, i + L))) L--;
      if (L === 0) out.push(sg[i++]);
      else i += L;
    }
  }
  return out;
}

const rand = () => 0.42;
/** Mọi khung thoại cảnh truyện đã dựng (thoại + Nghe thanh + lời sau chọn viện). */
const KHUNG: Dialog[] = [
  ...CANH_HOI_1.flatMap((c) =>
    c.phan.map((p, i) =>
      p.k === 'thoai'
        ? dungThoai(`${c.id}-${i}`, c.npc, c.npc, p.nhip).dialog
        : p.k === 'nghe'
          ? dungNgheThanh(`${c.id}-${i}`, c.npc, c.npc, taoLuot(rand, p.so, p.amTiet), rand, () => false, p.tag).dialog
          : dungThoai(`${c.id}-${i}`, c.npc, c.npc, [{ k: 'noi', viet: 'chọn viện' }]).dialog,
    ),
  ),
  ...VIEN.map((v) => dungThoai(`sau-${v.ma}`, 'ninh', 'Ninh', loiSauVien(v)).dialog),
];
const chu = (d: Dialog): string[] => d.lines.flatMap((l) => [l.text, ...l.choices.map((c) => c.text)]);

describe('kịch bản Hồi 1 (R-TRUYEN-2…5, V-363)', () => {
  it('R-TRUYEN-2: mọi câu tiếng Trung (câu + chữ Hán trong lời / nút) chỉ dùng từ HSK 1', () => {
    expect(HSK1.size).toBeGreaterThan(400);
    for (const c of Object.values(CAU)) expect(ngoaiHsk1(c.han), c.han).toEqual([]);
    for (const d of KHUNG) for (const t of chu(d)) expect(ngoaiHsk1(t), t).toEqual([]);
    for (const v of VIEC_TRUYEN) for (const t of [v.ten, v.loiNho, v.loiTra ?? '', ...v.buoc.map((b) => ('ten' in b ? b.ten : ''))]) expect(ngoaiHsk1(t), t).toEqual([]);
  });

  it('R-TRUYEN-2 / R-AM-11: câu tiếng Trung có pinyin + nghĩa + mã âm hoi1-…; âm tiết Nghe thanh thanh-<âm><thanh>', () => {
    expect(maAmThanh('ma', 3)).toBe('thanh-ma3');
    for (const c of Object.values(CAU)) {
      expect(c.py.length).toBeGreaterThan(0);
      expect(c.nghia.length).toBeGreaterThan(0);
      expect(c.am).toMatch(/^hoi1-[a-z0-9-]+$/);
    }
  });

  it('R-NPC-2: mỗi câu ≤ 3 lựa chọn, câu tiếp tồn tại, lời không quá dài; không "ngươi" (R-NPC-11)', () => {
    for (const d of KHUNG) {
      const ids = new Set(d.lines.map((l) => l.id));
      expect(ids.has(d.start)).toBe(true);
      for (const l of d.lines) {
        expect(l.choices.length, `${d.npc}/${l.id}`).toBeGreaterThanOrEqual(1);
        expect(l.choices.length, `${d.npc}/${l.id}`).toBeLessThanOrEqual(3);
        expect(l.text.length, l.text).toBeLessThanOrEqual(200);
        for (const c of l.choices) if (c.next !== null) expect(ids.has(c.next), `${l.id} → ${c.next}`).toBe(true);
      }
      for (const t of chu(d)) expect(t).not.toMatch(/\bngươi\b/i);
    }
  });

  it('R-HUD-4: tên NPC Hồi 1 không chữ Hán; thoại nền 10 NPC hợp lệ, xưng "tớ" / không "ngươi"', () => {
    for (const ten of Object.values(TEN_NPC_TRUYEN)) expect(ten).not.toMatch(/[\u4e00-\u9fff]/);
    expect(TRUYEN_DIALOGS.map((d) => d.npc).sort()).toEqual(['cang', 'hoc-sinh-1', 'hoc-sinh-2', 'hoc-sinh-3', 'lam-yen', 'lang-ba', 'me', 'ninh', 'nguoi-buon', 'to-hu'].sort());
    for (const d of TRUYEN_DIALOGS) {
      expect(checkDialog(d)).toEqual([]);
      for (const t of chu(d)) expect(t).not.toMatch(/ngươi/i);
    }
  });

  it('R-TRUYEN-2: chọn sai → câu nhắc → "Chọn lại" về đúng câu hỏi; chọn đúng → câu kế (mang tr.q, tr.dung)', () => {
    const nhip: Nhip[] = [
      { k: 'noi', viet: 'Mở đầu' },
      { k: 'chon', hoi: 'Đáp:', dung: CAU.chao, sai: [CAU.camOn, CAU.tamBiet], nhac: CAU.chao, tag: 'song' },
      { k: 'noi', viet: 'Hết' },
    ];
    const d = dungThoai('x', 'npc', 'NPC', nhip).dialog;
    const hoi = d.lines.find((l) => l.id === 'x-1');
    const dung = hoi?.choices.find((c) => c.tr?.dung);
    const sai = hoi?.choices.filter((c) => c.tr?.dung === false) ?? [];
    expect(dung).toMatchObject({ next: 'x-2', action: 'truyen', tr: { q: 'x-1', dung: true, tag: 'song' } });
    expect(sai).toHaveLength(2);
    for (const s of sai) expect(s.next).toBe('x-1-n');
    expect(d.lines.find((l) => l.id === 'x-1-n')?.choices).toEqual([{ text: 'Chọn lại', next: 'x-1' }]);
    // câu cuối → hết phần
    expect(d.lines.find((l) => l.id === 'x-2')?.choices[0]).toMatchObject({ next: null, action: 'truyen', tr: { het: true } });
    // "Bỏ qua" ở lời kể nhảy tới câu hỏi kế, không qua câu hỏi
    expect(d.lines.find((l) => l.id === 'x-0')?.choices.map((c) => c.next)).toEqual(['x-1']);
  });

  it('R-TRUYEN-6: Mặc Ông — giảng bốn thanh → Nghe thanh 8 lượt qua ≥ 6 → nói theo bốn âm → Ấn Bốn Thanh, nhắc Hang Thác', () => {
    const c = CANH_HOI_1.find((x) => x.id === 'an-bon-thanh');
    expect(c?.npc).toBe('su-phu');
    expect(c?.phan.map((p) => p.k)).toEqual(['thoai', 'nghe', 'thoai']);
    expect(c?.phan[1]).toMatchObject({ k: 'nghe', so: 8, dat: 6 });
    const sau = c?.phan[2];
    if (sau?.k !== 'thoai') throw new Error('thiếu thoại sau');
    expect(sau.nhip[0]).toMatchObject({ k: 'noi-theo', cau: CAU.bonThanh });
    const loi = sau.nhip.map((n) => ('viet' in n ? n.viet : '')).join(' ');
    expect(loi).toContain('Ấn Bốn Thanh');
    expect(loi).toContain('Hang Thác');
  });

  it('R-TRUYEN-4: ba kiểu đáp chỉ đổi lời NPC, cùng đi tiếp một câu', () => {
    const c = CANH_HOI_1.find((x) => x.id === 'do');
    const p = c?.phan[0];
    if (p?.k !== 'thoai') throw new Error('thiếu thoại đò');
    const d = dungThoai('do', 'lai-do', 'Lái đò', p.nhip).dialog;
    const i = p.nhip.findIndex((n) => n.k === 'dap3');
    const hoi = d.lines.find((l) => l.id === `do-${i}`);
    expect(hoi?.choices.map((x) => x.next)).toEqual([`do-${i}-h`, `do-${i}-g`, `do-${i}-t`]);
    const sau = ['h', 'g', 't'].map((m) => d.lines.find((l) => l.id === `do-${i}-${m}`)?.choices[0].next);
    expect(new Set(sau)).toEqual(new Set([`do-${i + 1}`]));
  });
});

describe('mạch Hồi 1 (R-TRUYEN-5/7, R-NPC-16)', () => {
  const t = (luu: NhiemVuLuu, bai: string[] = []) => ({ luu, bai: new Set(bai) });
  const voi = (...ids: string[]): NhiemVuLuu => ({ ...nvMoi(), su: ids.map(su) });

  it('máy mới: cảnh mở lần lượt — người buôn → cá chép → đò (tự mở ở học viện) → cổng', () => {
    expect(canhTai('nguoi-buon', 'lang-que', t(nvMoi()))?.id).toBe('nguoi-buon');
    expect(canhTai('truong-lang', 'lang-que', t(nvMoi()))).toBeNull();
    expect(canhTai('truong-lang', 'lang-que', t(voi('nguoi-buon')))?.id).toBe('ca-chep');
    expect(canhTuDong('tong-mon', t(voi('nguoi-buon')))).toBeNull();
    expect(canhTuDong('tong-mon', t(voi('nguoi-buon', 'ca-chep')))?.id).toBe('do');
    expect(canhTai('quy-thua-tuong', 'tong-mon', t(voi('nguoi-buon', 'ca-chep', 'do')))?.id).toBe('cong');
    expect(quyOCong(voi('nguoi-buon'))).toBe(true);
    expect(quyOCong(voi('nguoi-buon', 'ca-chep', 'do', 'cong'))).toBe(false);
  });

  it('người cũ (đã gặp Mặc Ông / có mục tiêu): bỏ cảnh làng / đò / cổng, vào thẳng bốn thanh; Quy Thừa Tướng không ra cổng', () => {
    const cu: NhiemVuLuu = { ...nvMoi(), mt: 2, gap: ['su-phu@tong-mon'] };
    expect(canhTai('nguoi-buon', 'lang-que', t(cu))).toBeNull();
    expect(canhTuDong('tong-mon', t(cu))).toBeNull();
    expect(canhTai('su-phu', 'tong-mon', t(cu))?.id).toBe('an-bon-thanh');
    expect(quyOCong(cu)).toBe(false);
  });

  it('sau bốn thanh: Tô Hũ → Lễ Bốn Chuông (Ninh) → chọn viện → đêm đầu tự mở ở Nhà của ta (cả gian trong) → lớp đầu', () => {
    const a = voi('nguoi-buon', 'ca-chep', 'do', 'cong', 'an-bon-thanh');
    expect(canhTai('to-hu', 'tong-mon', t(a))?.id).toBe('to-hu');
    const b = { ...a, su: [...a.su, su('to-hu')] };
    expect(canhTai('ninh', 'tong-mon', t(b))?.id).toBe('le-chuong');
    const c = { ...b, vien: 'chep' as const };
    expect(canhTai('ninh', 'tong-mon', t(c))).toBeNull();
    expect(canhTuDong('nha-ta-trong', t(c))?.id).toBe('dem-dau');
    const d = { ...c, su: [...c.su, su('dem-dau')] };
    expect(canhTai('thanh-truc', 'tong-mon', t(d))?.id).toBe('lop-dau');
  });

  it('Tuần 2 mở khi có dấu ấn h1-04; Tuần 3 khi h1-07 — ba bạn mất tiếng rồi Càng làm chứng', () => {
    const v: NhiemVuLuu = { ...voi('lop-dau'), vien: 'rua' };
    expect(canhTai('ninh', 'tong-mon', t(v, ['h1-01']))).toBeNull();
    expect(canhTai('ninh', 'tong-mon', t(v, ['h1-04']))?.id).toBe('chao-co');
    expect(canhTai('hoc-sinh-2', 'tong-mon', t(v, ['h1-07']))?.id).toBe('cam-2');
    expect(canhTai('cang', 'tong-mon', t({ ...v, su: [...v.su, su('cam-1'), su('cam-2')] }, ['h1-07']))).toBeNull();
    expect(canhTai('cang', 'tong-mon', t({ ...v, su: [...v.su, su('cam-1'), su('cam-2'), su('cam-3')] }, ['h1-07']))?.id).toBe('lam-chung');
  });

  it('R-TRUYEN-7: gọi cá ở Hậu Sơn chỉ khi đang làm việc Mũ và đã hỏi 3 người', () => {
    const l: NhiemVuLuu = { ...voi('ca-chep'), phu: { 'mu-truong-lang': 'nhan' }, su: [su('ca-chep'), 'hoi:a', 'hoi:b'] };
    expect(canhTai('cam-nu', 'tong-mon', t(l))).toBeNull();
    expect(canhTai('cam-nu', 'tong-mon', t({ ...l, su: [...l.su, 'hoi:c'] }))?.id).toBe('goi-ca');
  });

  it('R-TRUYEN-5 (L-?1): "Ra bến đò" cuối cảnh cá chép đưa thẳng tới Học Viện (cảnh đò tự mở ở chỗ xuất phát — cổng xuống núi)', () => {
    const ca = CANH_HOI_1.find((c) => c.id === 'ca-chep');
    const p = ca?.phan[ca.phan.length - 1];
    const cuoi = p?.k === 'thoai' ? p.nhip[p.nhip.length - 1] : undefined;
    expect(cuoi && 'nut' in cuoi ? cuoi.nut : undefined).toBe('Ra bến đò');
    expect(ca?.diSau).toBe('tong-mon');
    expect(CANH_HOI_1.filter((c) => c.diSau).map((c) => c.id)).toEqual(['ca-chep']);
  });

  it('R-TRUYEN-3 (L-?1): thẻ cuối cảnh đò mang nút của nhịp — "Lên cổng", không "Tiếp"', () => {
    const c = CANH_HOI_1.find((x) => x.id === 'do');
    const p = c ? moRongCanh(c, 'Người lái đò').phan : [];
    const cuoi = p[p.length - 1];
    expect(cuoi?.k === 'the' && cuoi.the[cuoi.the.length - 1].nut).toBe('Lên cổng');
    expect(p[0]?.k === 'the' && p[0].the.every((x) => x.nut === undefined)).toBe(true);
  });

  it('R-HANH-7 (L-?1): bước Đêm đầu (đã chọn viện, chưa xong đêm đầu) → Về nhà vào thẳng Nhà của ta; khác → không đổi', () => {
    const a = { ...voi('nguoi-buon', 'ca-chep', 'do', 'cong', 'an-bon-thanh', 'to-hu') };
    expect(noiVeNha(t(a))).toBeNull();
    const b = { ...a, vien: 'song' as const };
    expect(noiVeNha(t(b))).toBe('nha-ta');
    expect(noiVeNha(t({ ...b, su: [...b.su, su('dem-dau')] }))).toBeNull();
  });

  it('mỗi cảnh có NPC tên tiếng Việt; mã cảnh không trùng', () => {
    const ids = CANH_HOI_1.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(SAU_LE.length).toBeGreaterThan(5);
  });
});
