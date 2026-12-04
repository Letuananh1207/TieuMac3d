/**
 * Biển tên trò chơi ở Kỳ Văn Uyển + nội dung **bảng cách chơi** (R-GIAO-2, thiết kế 2026-11-13.35): đứng gần biển → nút
 * "Cách chơi" → bảng (`ui/guidePanel.ts`). Chữ theo `design/l10n/vi.arb` `guide*`, nói đúng R-GIAO-1, R-CO-1…3.
 * `**…**` = chữ đậm. Thuần, không three, không DOM.
 */
/** Hai biển lệch cao hơn khoảng này (m) = khác tầng → không hiện nút (như chỗ ngồi, R-VA-4). */
const FLOOR_GAP = 1;

/** R-GIAO-2: đứng cách biển dưới khoảng này (m) thì hiện nút "Cách chơi". */
export const GUIDE_RANGE = 2.5;

/** Biển tên trò trong đặc tả cảnh (cùng dạng `gameTables[].sign` + `kind`, `npc` của bàn — zones không import scene). */
export interface GameSign {
  kind: string;
  npc: string;
  x: number;
  z: number;
  han: string;
  name: string;
  /** độ cao chân biển (biển trên lầu); không có = trên mặt đất, không xét tầng */
  y?: number;
}

/** Bàn chơi trong đặc tả cảnh (chỉ phần cần). */
export interface TableLike {
  kind: string;
  npc: string;
  sign?: { x: number; z: number; han: string; name: string };
}

/** Một mục đánh số của bảng. */
export interface GuideSection {
  title: string;
  body: string;
}

/** Nội dung bảng cách chơi một trò. */
export interface GameGuide {
  /** tên bảng: "Cách chơi" (nhãn trợ năng, "Cách chơi Ngũ Tử Kỳ") */
  label: string;
  /** dòng chữ nhỏ trên đầu bảng */
  eyebrow: string;
  /** tên Việt (Lora, đầu bảng — không kèm chữ Hán, R-HUD-4) */
  name: string;
  intro: string;
  /** hình minh hoạ: lưới cờ; `none` = chưa có hình (trò Trúc Lâm — chờ thiết kế), chỉ dòng chú thích */
  figure: 'co' | 'none';
  caption: string;
  /** 4 mục: Mục tiêu · Mỗi lượt · Thắng · thua · hoà · Vào bàn · rời bàn */
  sections: GuideSection[];
  /** mã NPC cho mẹo (chân dung + tên) */
  tipBy: string;
  /** đầu ô mẹo; không có → "Mẹo của <tên NPC>" */
  tipTitle?: string;
  tip: string;
}

const EYEBROW = 'Kỳ Văn Uyển · Cách chơi';

/** Mục 4 chung (guideSeatBody). */
const SEAT: GuideSection = {
  title: 'Vào bàn · rời bàn',
  body: 'Đứng gần một bồ đoàn → nút **"Vào bàn"**. Muốn đứng dậy: bấm **"Rời bàn"** góc trên trái — ván đang chơi bỏ, không tính.',
};

const GUIDES: Record<string, GameGuide> = {
  co: {
    label: 'Cách chơi',
    eyebrow: EYEBROW,
    name: 'Ngũ Tử Kỳ',
    intro: 'Cờ năm quân — đấu với Kỳ Muội.',
    figure: 'co',
    caption: '**5 quân đen liền chéo** sáng lên — đen thắng. Ngang, dọc hay chéo đều được.',
    sections: [
      { title: 'Mục tiêu', body: 'Xếp **5 quân đen liền nhau** — ngang, dọc hoặc chéo — trước Kỳ Muội.' },
      {
        title: 'Mỗi lượt',
        body: 'Bàn 13 × 13 giao điểm. Đạo hữu cầm **quân đen, đi trước**; Kỳ Muội cầm trắng. Tới lượt: **chạm một giao điểm trống** để đặt quân.',
      },
      {
        title: 'Thắng · thua · hoà',
        body: 'Ai có 5 quân trở lên liền nhau trước thì thắng. Đầy bàn mà chưa ai đủ 5 → **hoà**. Hết ván, 5 quân thắng sáng lên rồi ván mới bắt đầu — đạo hữu lại đi trước.',
      },
      SEAT,
      { title: 'Quân cờ', body: 'Hết ván được **Quân cờ**: thắng 3 · hoà 2 · thua 1, tối đa 30 mỗi ngày. Đổi quà ở **Kỳ Muội** cạnh biển.' },
    ],
    tipBy: 'quan-su',
    tip: 'Hàng 4 của em, tỷ luôn chặn! Muốn thắng phải mở **hai đường** cùng lúc.',
  },
};

/* ---------- trò Trúc Lâm (V-66 B4 — R-MANG-1…5, R-CAM-1…4) ---------- */

const TRUC = 'Thung Trúc Gió Hát · Cách chơi';

/** Bảng Trúc Lâm — chữ theo thiết kế 2026-11-16.13 `CachChoi-doc-{hai-mang,dan-cam}` (chuỗi `guideTrucLam`). */
const TRUC_LAM_GUIDES: Record<string, GameGuide> = {
  'hai-mang': {
    label: 'Cách chơi',
    eyebrow: TRUC,
    name: 'Hái măng sau mưa',
    intro: 'Măng nhú mỗi ngày hai lứa trong rừng trúc.',
    figure: 'none',
    caption: 'Mỗi lứa có **một măng to** — hái được 2 Măng to.',
    sections: [
      { title: 'Hai lứa mỗi ngày', body: '**5:00** sáng 8 măng · **15:00** chiều 6 măng, sau 10 phút mưa phùn. Nửa đêm măng cũ héo.' },
      { title: 'Hái', body: 'Đi tới gần búp măng → nút **"Hái"**. Mỗi búp hái được một lần.' },
      { title: 'Măng to', body: 'Mỗi lứa một **măng to** vỏ vàng sẫm, cao gấp đôi: hái được **2 Măng to**.' },
      { title: 'Bán', body: 'Mang ra Trúc Lư bán cho **Măng bà bà**: Măng 3, Măng to 8 Văn tiền / cái.' },
    ],
    tipBy: 'truc-ong',
    tipTitle: 'Mẹo của Măng bà bà',
    tip: 'Mưa vừa tạnh là măng chiều nhú. Cháu đi chậm mà nhìn dưới gốc trúc nhé.',
  },
  'dan-cam': {
    label: 'Cách chơi',
    eyebrow: TRUC,
    name: 'Đàn cầm',
    intro: 'Ngồi tảng đá bãi giữa, gảy đàn năm âm.',
    figure: 'none',
    caption: 'Nốt rơi theo 5 làn — chạm làn khi nốt chạm **vạch vàng**.',
    sections: [
      { title: 'Ngồi đàn', body: 'Đứng gần tảng đá đàn → nút **"Ngồi đàn"**, chọn "Đàn tự do" hoặc "Theo bài".' },
      { title: 'Đàn tự do', body: '10 phím: 5 dây Cung · Thương · Giốc · Chuỷ · Vũ, hàng trầm và hàng bổng. Gảy gì cũng êm, không chấm điểm.' },
      { title: 'Theo bài', body: 'Chạm đúng lúc: lệch ít là **"Hay"**, hơi lệch là **"Được"**. Bỏ lỡ thì bài vẫn chạy.' },
      { title: 'Nốt nhạc', body: 'Tri âm (≥ 85 %) +3 · Thanh nhã (≥ 60 %) +2 · Tập đàn +1 **Nốt nhạc**, tối đa 30 mỗi ngày. Đổi quà ở **Cầm Nương**.' },
    ],
    tipBy: 'cam-nu',
    tipTitle: 'Mẹo của Cầm Nương',
    tip: 'Nhìn nốt từ xa, chạm khi nốt vừa đè vạch — đừng chạm sớm.',
  },
};

/** Trò từ vựng 2D ở Long Cung (R-TRO-1…19, V-262 → V-324: ôn giáo trình theo bài, không mạng, sao theo %). */
const TRO_GUIDES: Record<string, GameGuide> = {
  'cau-ca': {
    label: 'Cách chơi',
    eyebrow: 'Long Cung · Cách chơi',
    name: 'Câu chữ ghép từ',
    intro: 'Nhìn nghĩa, tự nhớ ra từ rồi câu từng chữ — ôn từ giáo trình HSK 4 theo bài.',
    figure: 'none',
    caption: 'Ô trên cùng ghi **nghĩa**, dưới là **ô trống** bằng số chữ của từ — câu **từng chữ đúng thứ tự** cho đầy ô.',
    sections: [
      { title: 'Bài', body: 'Chọn **một bài** trong giáo trình HSK 4 (20 bài, 4A · 4B) — **bài nào cũng mở**. Mỗi ván **12 từ**, chỉ từ của bài đó.' },
      { title: 'Quăng câu', body: '**Chạm nước** để quăng lưỡi tới đó (hoặc giữ ngón kéo để ngắm, nhấc ngón là quăng; máy tính: phím **1–8** chọn cá, **Space** quăng). Cá gần lưỡi nhất cắn câu và được kéo lên.' },
      { title: 'Ghép chữ', body: 'Câu đúng **chữ kế tiếp** → chữ bay vào ô. Câu nhầm chữ hoặc **sai thứ tự** → cá quẫy thoát, từ đó không còn tính đúng lần đầu. Đủ ô → nghe đọc cả từ. Càng về sau cá càng nhiều, bơi càng nhanh.' },
      { title: 'Sao · Vảy cá', body: 'Không mất mạng — ván luôn chơi hết. Ghép đúng ngay lần đầu **≥ 90 % = 3 sao**, ≥ 70 % = 2, ≥ 50 % = 1. Hết ván được **Vảy cá** = số sao, sao mới thêm 1 (tối đa 30 / ngày).' },
    ],
    tipBy: '',
    tipTitle: 'Mẹo',
    tip: 'Lúc cá chưa bơi ra, nghĩ ra đủ các chữ trước — nhớ ra được mới là thuộc.',
  },
  'dua-ca': {
    label: 'Cách chơi',
    eyebrow: 'Long Cung · Cách chơi',
    name: 'Cua về vỏ',
    intro: 'Đưa chú cua ký cư mang chữ về đúng vỏ ốc — ôn từ giáo trình HSK 4 theo bài.',
    figure: 'none',
    caption: 'Mỗi vỏ ốc ghi một **nghĩa** (nửa sau ván: **pinyin**) — kéo cua mang chữ vào **vỏ đúng**.',
    sections: [
      { title: 'Bài', body: 'Chọn **một bài** trong giáo trình HSK 4 (20 bài, 4A · 4B) — **bài nào cũng mở**. Mỗi ván **12 lượt**, chỉ từ của bài đó.' },
      { title: 'Ghép', body: 'Bốn cua bên trái, bốn vỏ bên phải. **Kéo cua vào vỏ** (hoặc chạm cua rồi chạm vỏ; máy tính: phím 1–4). Đúng → cua chui vào vỏ, cua mới bò vào. Sai → cua bị đẩy ra, cua đó không còn tính đúng lần đầu.' },
      { title: 'Thuỷ triều', body: 'Cột nước bên phải dâng dần, càng về cuối càng nhanh. Nước đầy → **Sóng tràn**: mất chuỗi liên tiếp, vỏ đổi chỗ — không thua, ván vẫn tiếp.' },
      { title: 'Sao · Bọt biển', body: 'Không mất mạng — ván luôn chơi hết. Đúng ngay lần đầu **≥ 90 % = 3 sao**, ≥ 70 % = 2, ≥ 50 % = 1. Hết ván được **Bọt biển** = số sao, sao mới thêm 1 (tối đa 30 / ngày).' },
    ],
    tipBy: '',
    tipTitle: 'Mẹo',
    tip: 'Đọc chữ trước, nghĩ ra nghĩa rồi mới tìm vỏ — ghép nhanh để nước không kịp dâng.',
  },
  'xau-chuoi': {
    label: 'Cách chơi',
    eyebrow: 'Long Cung · Cách chơi',
    name: 'Dây ngọc thành câu',
    intro: 'Bắn ngọc chữ vào dây câu đang trôi — dùng từ giáo trình HSK 4 trong câu ví dụ.',
    figure: 'none',
    caption: 'Ô trên cùng ghi **nghĩa của câu**; dây ngọc là câu chữ Hán còn **một khe trống** — bắn **từ đúng** vào khe.',
    sections: [
      { title: 'Bài', body: 'Chọn **một bài** trong giáo trình HSK 4 (20 bài, 4A · 4B) — **bài nào cũng mở**. Mỗi ván **8 câu** lấy từ câu ví dụ của từ trong bài.' },
      { title: 'Bắn ngọc', body: 'Long Nữ giơ vỏ sò có 3 ngọc. **Chạm ngọc** để chọn, rồi **chạm / kéo lên dây** để ngắm, nhấc ngón là bắn (máy tính: **↑ ↓** hoặc **1 2 3** chọn ngọc, **← →** ngắm, **Space** bắn). Đúng → dây sáng, Long Nữ đọc câu. Sai → ngọc thành đá rơi xuống, dây trôi nhanh hơn.' },
      { title: 'Đổi chỗ', body: 'Hai câu cuối không có khe: **một từ nằm sai chỗ** — chạm **2 hạt** để đổi lại cho đúng câu.' },
      { title: 'Xoáy nước', body: 'Dây trôi dần về **xoáy nước** bên phải, càng về cuối càng nhanh. Dây chạm xoáy thì bị **kéo về đầu**, mất chuỗi liên tiếp — không thua.' },
      { title: 'Sao · Hạt ngọc', body: 'Không mất mạng — ván luôn chơi hết. Đúng ngay lần đầu **≥ 90 % = 3 sao**, ≥ 70 % = 2, ≥ 50 % = 1. Hết ván được **Hạt ngọc** = số sao, sao mới thêm 1 (tối đa 30 / ngày).' },
    ],
    tipBy: '',
    tipTitle: 'Mẹo',
    tip: 'Đọc cả câu và nghĩa trước, đoán từ còn thiếu rồi mới nhìn ngọc — nhớ ra được mới là thuộc.',
  },
  'mo-ngoc': {
    label: 'Cách chơi',
    eyebrow: 'Long Cung · Cách chơi',
    name: 'Lặn theo tiếng tù và',
    intro: 'Nghe tù và, lặn xuyên đúng bong bóng chữ — luyện nghe từ giáo trình HSK 4 theo bài.',
    figure: 'none',
    caption: 'Tôm Binh thổi tù và rồi **đọc một từ** — lái Tiểu Mặc **xuyên bong bóng mang đúng chữ**.',
    sections: [
      { title: 'Bài', body: 'Chọn **một bài** trong giáo trình HSK 4 (20 bài, 4A · 4B) — **bài nào cũng mở**. Mỗi ván **12 lượt**, chỉ từ có âm của bài đó.' },
      { title: 'Lái làn', body: 'Tiểu Mặc tự bơi; **vuốt lên / xuống** hoặc **chạm vào làn** để đổi trong 3 làn (máy tính: **↑ ↓** hoặc **W S**). Chạm **loa** để nghe lại.' },
      { title: 'Bong bóng · Sứa', body: 'Bơi vào bong bóng sai thì bóng vỡ, nghe lại từ đó. Chạm **sứa** thì bị giật lùi, chậm lại một chút.' },
      { title: 'Khí bọt', body: 'Hàng **khí bọt** cạn dần; đúng thì thêm khí. Hết khí Tiểu Mặc **nổi lên lấy hơi** rồi lặn tiếp — không thua.' },
      { title: 'Sao · Ngọc trai', body: 'Ván luôn chơi hết. Đúng ngay lần đầu **≥ 90 % = 3 sao**, ≥ 70 % = 2, ≥ 50 % = 1. Hết ván được **Ngọc trai** = số sao, sao mới thêm 1 (tối đa 30 / ngày).' },
    ],
    tipBy: '',
    tipTitle: 'Mẹo',
    tip: 'Nghe kỹ thanh điệu — chữ khác nhau thường khác thanh. Đổi làn sớm khi cột bong bóng còn xa.',
  },
};

/** Bảng cách chơi của trò [kind]; trò chưa có bảng → `null`. */
export function gameGuide(kind: string): GameGuide | null {
  return GUIDES[kind] ?? TRUC_LAM_GUIDES[kind] ?? TRO_GUIDES[kind] ?? null;
}

/** Chỗ vào trò từ vựng 2D trong đặc tả cảnh (chỉ phần cần — zones không import scene). */
export interface TroLike {
  game: string;
  x: number;
  z: number;
  name: string;
  /** chủ trò NPC (V-264): cách chơi thành lời NPC — không nút "Cách chơi" trên biển */
  npc?: string;
}

/** Biển chỗ vào trò từ vựng (R-TRO-1): nút "Cách chơi" ghi tên trò (bảng của trò), đứng trước biển; chỗ có NPC chủ trò thì không. */
export function troSigns(list: readonly TroLike[]): GameSign[] {
  return list.flatMap((t) => {
    if (t.npc) return [];
    const g = gameGuide(t.game);
    return g ? [{ kind: t.game, npc: '', x: t.x, z: t.z, han: '', name: g.name }] : [];
  });
}

/** Trò nhỏ Trúc Lâm trong đặc tả cảnh (chỉ phần cần — zones không import scene): chỗ đặt nút "Cách chơi". */
export interface MiniGameLike {
  kind: string;
  guide?: [number, number];
  host?: string;
  buyer?: string;
}

/** Biển "Cách chơi" của các trò Trúc Lâm có `guide` (R-GIAO-2). */
export function miniGameSigns(list: readonly MiniGameLike[]): GameSign[] {
  return list.flatMap((m) => {
    const g = gameGuide(m.kind);
    return m.guide && g ? [{ kind: m.kind, npc: m.host ?? m.buyer ?? '', x: m.guide[0], z: m.guide[1], han: '', name: g.name }] : [];
  });
}

/** Tách "a **b** c" thành phần thường / đậm (dựng DOM bằng textContent, không innerHTML). */
export function boldParts(text: string): { text: string; bold: boolean }[] {
  return text
    .split('**')
    .map((t, i) => ({ text: t, bold: i % 2 === 1 }))
    .filter((p) => p.text.length > 0);
}

/** Các biển trong đặc tả cảnh (bàn có `sign`). */
export function gameSigns(tables: readonly TableLike[]): GameSign[] {
  return tables.flatMap((t) => (t.sign ? [{ kind: t.kind, npc: t.npc, ...t.sign }] : []));
}

/**
 * Biển gần nhất trong tầm nút "Cách chơi" (dưới [GUIDE_RANGE] m); không có → `null` (R-GIAO-2).
 * [y] = chân nhân vật: bỏ biển khác tầng (biển có `y`, lệch cao > 1 m).
 */
export function signInRange(signs: readonly GameSign[], x: number, z: number, y?: number): GameSign | null {
  let best: GameSign | null = null;
  let bestD = GUIDE_RANGE;
  for (const s of signs) {
    if (y !== undefined && s.y !== undefined && Math.abs(s.y - y) > FLOOR_GAP) continue;
    const d = Math.hypot(x - s.x, z - s.z);
    if (d < bestD) {
      best = s;
      bestD = d;
    }
  }
  return best;
}
