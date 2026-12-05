import { describe, expect, it } from 'vitest';
import { HOME_HERE_TEXT, THANH_AN_GOI_Y, THANH_AN_KEY, THANH_AN_LUU, docThanhAn, luuThanhAn, taiThanh, TOOL_NAMES, TOOL_ORDER, soTuMoi, toolAria, toolForKey, toolStep, toolbarView, type ToolContext } from './thanhCongCu';

const base: ToolContext = {
  loading: false,
  crane: false,
  covered: false,
  travelMap: false,
  areaMap: false,
  talking: false,
  gameTable: false,
  decorating: false,
  garden: false,
  chatTyping: false,
  panel: null,
  sitting: false,
  air: false,
  atHome: false,
  soTuMoi: null,
};
const at = (o: Partial<ToolContext>): ToolContext => ({ ...base, ...o });

describe('thanh công cụ (R-THANH-1)', () => {
  it('R-THANH-1: 5 nút theo thứ tự, tên tiếng Việt (ô cuối Sổ từ — V-153); 2 từ mới chưa xem → hiện, Sổ từ chấm 2', () => {
    expect(TOOL_ORDER.map((id) => TOOL_NAMES[id])).toEqual(['Bản đồ', 'Về nhà', 'Biểu cảm', 'Túi đồ', 'Sổ từ']);
    for (const id of TOOL_ORDER) expect(TOOL_NAMES[id]).not.toMatch(/\p{Script=Han}/u); // R-HUD-4
    const v = toolbarView(at({ soTuMoi: 2 }));
    expect(v.visible).toBe(true);
    expect(v.badge).toBe(2);
    expect(Object.values(v.on).every(Boolean)).toBe(true);
    expect(toolbarView(at({ soTuMoi: 0 })).badge).toBe(0);
    expect(toolbarView(at({ soTuMoi: null })).badge).toBe(0);
  });

  it('R-THANH-1: ẩn khi màn tải, hạc, màn phủ, bản đồ, thoại, bàn chơi, trang trí, vườn, ô nhập — đóng là hiện lại', () => {
    const hides: (keyof ToolContext)[] = ['loading', 'crane', 'covered', 'travelMap', 'areaMap', 'talking', 'gameTable', 'decorating', 'garden', 'chatTyping'];
    for (const k of hides) {
      const v = toolbarView(at({ [k]: true }));
      expect(v.visible, k).toBe(false);
      expect(Object.values(v.on).some(Boolean), k).toBe(false);
      expect(toolStep('banDo', at({ [k]: true })), k).toBe('none');
    }
    // nói chuyện với Tiểu Mặc → ẩn; đóng khung → hiện lại
    expect(toolbarView(at({ talking: true })).visible).toBe(false);
    expect(toolbarView(at({ talking: false })).visible).toBe(true);
    // bản máy tính: ô nhập nằm trên thanh → đang gõ thanh vẫn hiện
    expect(toolbarView(at({ chatTyping: true, chatDocked: true })).visible).toBe(true);
    expect(toolbarView(at({ chatTyping: false, chatDocked: true })).visible).toBe(true);
    // đang ngồi / đang nhảy → thanh vẫn hiện
    expect(toolbarView(at({ sitting: true })).visible).toBe(true);
    expect(toolbarView(at({ air: true })).visible).toBe(true);
  });

  it('R-THANH-1: Túi đồ mở → thanh ẩn (tấm che); bảng Biểu cảm mở → thanh hiện, nút Biểu cảm "đang mở"', () => {
    expect(toolbarView(at({ panel: 'tuiDo' })).visible).toBe(false);
    expect(toolbarView(at({ soTuOpen: true })).visible).toBe(false); // Sổ từ cùng khung túi đồ (V-153)
    const emo = toolbarView(at({ panel: 'bieuCam' }));
    expect(emo.visible).toBe(true);
    expect(emo.active).toBe('bieuCam');
    expect(toolbarView(base).active).toBeNull();
    // bị ẩn vì việc khác → không nút nào "đang mở"
    expect(toolbarView(at({ panel: 'bieuCam', talking: true })).active).toBeNull();
  });

  it('R-THANH-1: chấm son Sổ từ = từ nhặt sau lần xem Sổ từ cuối; trợ năng "Sổ từ, n từ mới"', () => {
    expect(soTuMoi(5, 3)).toBe(2);
    expect(soTuMoi(5, 5)).toBe(0); // mở Sổ từ → hết chấm
    expect(soTuMoi(2, 5)).toBe(0);
    expect(soTuMoi(5, null)).toBe(0); // chưa biết lần xem → không chấm
    expect(toolAria('soTu', 2)).toBe('Sổ từ, 2 từ mới');
    expect(toolAria('soTu', 0)).toBe('Sổ từ');
    expect(toolAria('tuiDo', 2)).toBe('Túi đồ');
  });

  it('R-THANH-1: phím M H G B J (quy ước PC: Map, Home, Gesture, Bag, Journal = Sổ từ)', () => {
    expect(['m', 'H', 'g', 'B', 'j'].map(toolForKey)).toEqual(['banDo', 'veNha', 'bieuCam', 'tuiDo', 'soTu']);
    expect(['t', 'i', 'n'].map(toolForKey)).toEqual([null, null, null]); // T / I cũ bỏ; N là bản đồ lớn (R-BANDO-5)
  });
});

describe('chạm nút khi đang làm việc khác (R-THANH-2)', () => {
  it('R-THANH-2: đang ngồi → Bản đồ / Về nhà / Túi đồ / Sổ từ đứng dậy rồi làm; Biểu cảm mờ', () => {
    const sit = at({ sitting: true });
    for (const id of ['banDo', 'veNha', 'tuiDo', 'soTu'] as const) expect(toolStep(id, sit)).toBe('standThen');
    expect(toolbarView(sit).on.bieuCam).toBe(false);
    expect(toolStep('bieuCam', sit)).toBe('none');
  });

  it('R-THANH-2: đang nhảy → nút vẫn sáng, chạm thì làm khi chạm đất; Biểu cảm mờ (R-BIEU-1)', () => {
    const air = at({ air: true });
    expect(toolbarView(air).on.banDo).toBe(true);
    expect(toolStep('banDo', air)).toBe('afterLand');
    expect(toolStep('soTu', air)).toBe('afterLand');
    expect(toolbarView(air).on.bieuCam).toBe(false);
  });

  it('R-THANH-2: đứng / đi → làm luôn', () => {
    for (const id of TOOL_ORDER) expect(toolStep(id, base)).toBe('now');
  });
});

describe('Về nhà một chạm (R-HANH-7)', () => {
  it('R-HANH-7: ngoài làng / khu nhà → đi ngay; ở làng hoặc khu nhà → nút mờ, chạm → dòng "Bạn đang ở Thôn Hạnh Hoa" (V-335)', () => {
    expect(toolStep('veNha', base)).toBe('now');
    const home = at({ atHome: true });
    expect(toolbarView(home).on.veNha).toBe(false);
    expect(toolStep('veNha', home)).toBe('homeHere');
    expect(toolStep('veNha', at({ atHome: true, sitting: true }))).toBe('homeHere'); // ngồi ở nhà: không phải đứng dậy
    expect(HOME_HERE_TEXT).toBe('Bạn đang ở Thôn Hạnh Hoa');
    // các nút khác ở nhà vẫn sáng
    expect(toolbarView(home).on.banDo).toBe(true);
  });
});

const TOOL_KEYS_FOR_TEST = { banDo: 'm', veNha: 'h', bieuCam: 'g', tuiDo: 'b', soTu: 'j' } as const;

describe('thu gọn thanh công cụ (R-THANH-3)', () => {
  it('R-THANH-3: nhớ qua lần mở sau — chỉ "1" là thu gọn, thiếu / hỏng → mở; vòng đọc-ghi khớp', () => {
    expect(docThanhAn(null)).toBe(false);
    expect(docThanhAn(undefined)).toBe(false);
    expect(docThanhAn('abc')).toBe(false);
    expect(docThanhAn(luuThanhAn(true))).toBe(true);
    expect(docThanhAn(luuThanhAn(false))).toBe(false);
    expect(THANH_AN_LUU).toContain('thanhCongCu');
  });

  it('R-THANH-3: tai ‹ khi mở, › khi thu; chấm son chỉ khi thu + có từ mới; trợ năng nói số từ', () => {
    expect(taiThanh(false, 3)).toEqual({ mui: '‹', aria: 'Thu gọn thanh công cụ', cham: false });
    expect(taiThanh(true, 0)).toEqual({ mui: '›', aria: 'Mở thanh công cụ', cham: false });
    expect(taiThanh(true, 2)).toEqual({ mui: '›', aria: 'Mở thanh công cụ, 2 từ mới', cham: true });
  });

  it('R-THANH-3: phím bật / tắt là ` — không trùng phím nút nào; thu gọn không đổi luật nút (phím nút vẫn chạy)', () => {
    expect(toolForKey(THANH_AN_KEY)).toBeNull();
    expect(TOOL_ORDER.map((id) => toolForKey(TOOL_KEYS_FOR_TEST[id]))).toEqual([...TOOL_ORDER]);
    expect(toolStep('tuiDo', base)).toBe('now'); // luật nút không có tham số "thu gọn"
  });
});

describe('chỉ dẫn phím thu gọn (R-THANH-4)', () => {
  it('R-THANH-4: nhãn rê chuột ghi rõ phím ` và chỗ của nó (cạnh số 1), chỉ tiếng Việt', () => {
    expect(THANH_AN_GOI_Y).toBe('Phím ` (cạnh số 1)');
    expect(THANH_AN_GOI_Y).toContain(THANH_AN_KEY);
    expect(THANH_AN_GOI_Y).not.toMatch(/\p{Script=Han}/u);
  });
});
