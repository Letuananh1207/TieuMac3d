import { decorItem, type DecorItem, type PlacedDecor } from '../zones/decor';
import { parseGender, type Gender } from '../zones/gioiTinh';
import { docTen } from '../zones/tenNhanVat';
import { parseIntro } from '../zones/moDau';
import type { BaiHoc } from '../zones/tuVung/bai';
import type { Tu } from '../zones/tuVung/tu';
import type { GameKind, GameOutcome } from '../zones/wallet';
import { parseDiemCong, type DiemCong } from '../zones/diemTro';
import { parseActReply, parseGarden, type Garden, type GardenAct } from '../zones/vuon';
import { parseMang, parseMangReply, type MangAct, type MangState } from '../zones/mang';
import { parseNong, parseNongReply, type NongAct, type NongState } from '../zones/nong';
import { parseTuVat, parseTuVatReply, type TuVatAct, type TuVatState } from '../zones/tuVat';
import { parseAlms, type AlmsRecord, type AlmsResult } from '../zones/walletRules';

/** Sự kiện qua cầu nối — hợp đồng ở `docs/bridge.md`. */
export interface SceneEvent {
  type: string;
  payload: Record<string, unknown>;
}

/** `window.flutter_inappwebview` do gói flutter_inappwebview chèn vào trang khi chạy trong app. */
interface InAppWebViewHost {
  callHandler(name: string, ...args: unknown[]): Promise<unknown>;
}

declare global {
  interface Window {
    flutter_inappwebview?: InAppWebViewHost;
    /** Flutter gọi `window.scene.handle({type, payload})` bằng evaluateJavascript. */
    scene?: { handle(e: unknown): boolean };
  }
}

/** Việc trang làm khi Flutter gửi sự kiện sang. */
export interface BridgeHandlers {
  /** `resume`: Flutter đóng màn bài học → cảnh chạy tiếp; `stand` = trang từ đã học đóng bằng "Xuất định" → đứng dậy (R-HANH-3) */
  onResume(stand: boolean): void;
  /** `lifecycle`: app xuống nền (`false`) / hiện lại (`true`) */
  onVisible(visible: boolean): void;
  /** `debug`: bật / tắt bảng gỡ lỗi */
  onDebug(on: boolean): void;
  /** `back`: nút quay lại của máy — `true` = trang đã xử lý (đóng bản đồ), `false` = để Flutter thoát */
  onBack(): boolean;
}

/** Tên handler Flutter đăng ký (`addJavaScriptHandler`). */
export const HANDLER = 'sceneEvent';

/** Chờ cầu nối sẵn sàng lúc trang mới tải tối đa bấy nhiêu ms (trình duyệt thường: không bao giờ sẵn sàng). */
const READY_WAIT_MS = 800;

/** Tiến độ Flutter trả về cho `getProgress` (docs/bridge.md). Không khoá vùng (R-HANH-1) — không có vùng mở / mốc. */
export interface JourneyProgress {
  /** mã bài đã học (R-TU-1) */
  lessons: string[];
  /** mã từ đã học (= từ của các bài đã học) */
  words: string[];
  /** số dư Văn tiền (R-TIEN-1); `null` = Flutter không gửi (bản cũ / không có ví) → ví ẩn */
  coins: number | null;
  /** đã cho Tiểu Líu Lo (R-NPC-6, R-TIEN-8); Flutter bản cũ không gửi → chưa cho lần nào */
  alms: AlmsRecord;
  /** giới tính nhân vật chính (R-NV-1…3): `null` = máy mới chưa chọn; Flutter bản cũ không gửi → `'nam'` */
  gender: Gender | null;
  /** tên nhân vật chính (R-NV-7/8): `null` = chưa đặt; Flutter bản cũ không gửi → `null` */
  name: string | null;
  /** đã mở đầu ở Thôn Hạnh Hoa (R-LANG-4); Flutter bản cũ không gửi → `true` */
  intro: boolean;
}

/** Cầu nối có sẵn chưa; chưa thì đợi sự kiện `flutterInAppWebViewPlatformReady` (tối đa `READY_WAIT_MS`). */
function hostReady(): Promise<InAppWebViewHost | null> {
  const now = window.flutter_inappwebview;
  if (now && typeof now.callHandler === 'function') return Promise.resolve(now);
  return new Promise((done) => {
    const finish = (): void => {
      window.removeEventListener('flutterInAppWebViewPlatformReady', finish);
      clearTimeout(timer);
      const h = window.flutter_inappwebview;
      done(h && typeof h.callHandler === 'function' ? h : null);
    };
    const timer = setTimeout(finish, READY_WAIT_MS);
    window.addEventListener('flutterInAppWebViewPlatformReady', finish);
  });
}

/**
 * Có Flutter không (chờ cầu nối như `getProgress`, tối đa `READY_WAIT_MS`). Không có → trang chạy chế độ thử trình duyệt
 * (R-TIEN-7). Flutter bản cũ (không gửi `coins`) vẫn là "có Flutter".
 */
export async function hasFlutter(): Promise<boolean> {
  return (await hostReady()) !== null;
}

/**
 * Hỏi Flutter tiến độ học (`getProgress`). `null` = không có Flutter / lỗi → trang dùng mặc định.
 * Hàm rời (không cần `FlutterBridge`) để gọi sớm, song song với nạp font.
 */
export async function getProgress(): Promise<JourneyProgress | null> {
  const host = await hostReady();
  if (!host) return null;
  const event: SceneEvent = { type: 'getProgress', payload: {} };
  try {
    return parseProgress(await host.callHandler(HANDLER, event));
  } catch {
    return null;
  }
}

/**
 * Hỏi Flutter vườn rau đã lưu (`getGarden` — R-VUON-1). `null` = không có Flutter / lỗi / bản cũ → trang coi vườn mới chỉ
 * xem. Có → vườn đã đọc (`zones/vuon.ts` `parseGarden`).
 */
export async function getGarden(): Promise<Garden | null> {
  const host = await hostReady();
  if (!host) return null;
  try {
    const r = await host.callHandler(HANDLER, { type: 'getGarden', payload: {} } satisfies SceneEvent);
    if (!r || typeof r !== 'object' || !('garden' in r)) return null;
    return parseGarden((r as { garden: unknown }).garden);
  } catch {
    return null;
  }
}

/**
 * Hỏi Flutter nông trại Nhà của ta đã lưu (`getNong` — R-NONG-1…8). `null` = không có Flutter / lỗi / bản cũ → trống, chỉ xem.
 */
export async function getNong(): Promise<NongState | null> {
  const host = await hostReady();
  if (!host) return null;
  try {
    const r = await host.callHandler(HANDLER, { type: 'getNong', payload: {} } satisfies SceneEvent);
    if (!r || typeof r !== 'object' || !('nong' in r)) return null;
    return parseNong((r as { nong: unknown }).nong);
  } catch {
    return null;
  }
}

/**
 * Hỏi Flutter măng Trúc Lâm đã lưu (`getMang` — R-MANG-1…5). `null` = không có Flutter / lỗi / bản cũ → túi trống, chỉ xem.
 */
export async function getMang(): Promise<MangState | null> {
  const host = await hostReady();
  if (!host) return null;
  try {
    const r = await host.callHandler(HANDLER, { type: 'getMang', payload: {} } satisfies SceneEvent);
    if (!r || typeof r !== 'object' || !('mang' in r)) return null;
    return parseMang((r as { mang: unknown }).mang);
  } catch {
    return null;
  }
}

/**
 * Hỏi Flutter học từ vật đã lưu (`getTuVat` — R-VAT-7). `null` = không có Flutter / lỗi / bản cũ → chưa nhặt gì, chỉ xem.
 */
export async function getTuVat(): Promise<TuVatState | null> {
  const host = await hostReady();
  if (!host) return null;
  try {
    const r = await host.callHandler(HANDLER, { type: 'getTuVat', payload: {} } satisfies SceneEvent);
    if (!r || typeof r !== 'object' || !('tuVat' in r)) return null;
    return parseTuVat((r as { tuVat: unknown }).tuVat);
  } catch {
    return null;
  }
}

/**
 * Hỏi Flutter nhà của ta đã lưu (`getHome` — R-NHA-3). Trả nguyên câu trả lời (`{items, owned, placed?}`) để `zones/decor.ts`
 * `cleanHome` làm sạch theo cảnh; `null` = không có Flutter / lỗi → nhà trống.
 */
export async function getHome(): Promise<unknown> {
  const host = await hostReady();
  if (!host) return null;
  const event: SceneEvent = { type: 'getHome', payload: {} };
  try {
    return await host.callHandler(HANDLER, event);
  } catch {
    return null;
  }
}

/** Đọc câu trả lời `getProgress`; sai dạng → `null`. */
export function parseProgress(v: unknown): JourneyProgress | null {
  if (typeof v !== 'object' || v === null) return null;
  // trường của luồng đã bỏ (`due`, `dueSteps`, `daily`, `book` — V-206) Flutter bản cũ còn gửi: bỏ qua
  const { lessons, words, coins, alms, gender, name } = v as Record<string, unknown>;
  const strs = (a: unknown): string[] => (Array.isArray(a) ? a.filter((x): x is string => typeof x === 'string') : []);
  return {
    lessons: strs(lessons),
    words: strs(words),
    coins: typeof coins === 'number' && Number.isFinite(coins) ? Math.max(0, coins) : null,
    alms: parseAlms(alms),
    gender: 'gender' in v ? parseGender(gender) : 'nam',
    name: docTen(name),
    intro: parseIntro(v as Record<string, unknown>),
  };
}

/** Câu trả lời `shopAct` (docs/bridge.md — mua 1 cái ở sách Tạp hoá, R-TIEN-4): được → số dư + số cái; không → lý do (+ số thiếu). */
export type ShopReply = { ok: true; balance: number; owned: Record<string, number>; amount: number } | { ok: false; reason: 'short' | 'invalid' | 'bad'; short?: number; balance: number };

/** Đọc câu trả lời `shopAct`; sai dạng → `null`. `owned` chỉ giữ số nguyên ≥ 1 của vật trong danh mục; lý do lạ → `bad`. */
export function parseShopReply(v: unknown): ShopReply | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (typeof o.balance !== 'number' || !Number.isFinite(o.balance)) return null;
  if (o.ok === true) {
    if (!o.owned || typeof o.owned !== 'object') return null;
    const owned: Record<string, number> = {};
    for (const [id, n] of Object.entries(o.owned as Record<string, unknown>)) if (decorItem(id) && typeof n === 'number' && n >= 1) owned[id] = Math.floor(n);
    return { ok: true, balance: o.balance, owned, amount: typeof o.amount === 'number' ? o.amount : 0 };
  }
  const reason = o.reason === 'short' || o.reason === 'invalid' ? o.reason : 'bad';
  return { ok: false, reason, ...(reason === 'short' && typeof o.short === 'number' ? { short: o.short } : {}), balance: o.balance };
}

/**
 * Cầu nối JS ↔ Flutter. Không có Flutter (trình duyệt thường, Canvas 3D) thì mọi yêu cầu trả `false` để trang tự
 * lo (ví thử — R-TIEN-7).
 */
export class FlutterBridge {
  constructor(private readonly on: BridgeHandlers) {
    window.scene = { handle: (e) => this.handle(e) };
  }

  /**
   * Nhờ Flutter mở **màn bài từ** của bài `b` (R-HANH-3, docs/bridge.md `openWordLesson`). "Đã lĩnh hội" → Flutter ghi bài đã
   * học rồi `resume`. `false` = không có Flutter. Trang chưa gọi — giữ làm nền buổi học của lớp (kế hoạch V-206 A/C3).
   */
  openWordLesson(b: BaiHoc, index: number, total: number, words: Tu[], learned: boolean, region: string): Promise<boolean> {
    return this.ask({ type: 'openWordLesson', payload: { lesson: { id: b.id, title: b.ten, index, total }, words, learned, region } });
  }

  /**
   * Ghi cả danh sách món nhà của ta (`setHome` — R-NHA-2/3, V-69). `false` = không có Flutter (giữ trong bộ nhớ trang) hoặc Flutter
   * không ghi (vượt số cái / sai dạng — trang hỏi lại `getHome`).
   */
  setHome(items: readonly PlacedDecor[]): Promise<boolean> {
    return this.ask({ type: 'setHome', payload: { items: items.map(({ item, scene, x, z, rot }) => ({ item, scene, x, z, rot })) } });
  }

  /**
   * Hết một ván cờ / một bài Đàn cầm (R-DIEM-2/3): Flutter cộng điểm của trò (trần 30 / ngày) và ghi ngay — không Văn tiền.
   * `null` = không có Flutter / lỗi / bản cũ → không dòng điểm.
   */
  async earnGame(game: GameKind, outcome: GameOutcome, song?: string): Promise<DiemCong | null> {
    const host = window.flutter_inappwebview;
    if (!host || typeof host.callHandler !== 'function') return null;
    try {
      // `song`: mã bài Đàn cầm (chỉ để ghi — R-CAM-4) — chỉ gửi khi có
      return parseDiemCong(await host.callHandler(HANDLER, { type: 'earnGame', payload: { game, outcome, ...(song ? { song } : {}) } }));
    } catch {
      return null;
    }
  }

  /**
   * Một thao tác nông trại (`nongAct` — R-NONG-1…8): Flutter tính theo `nong.dart` và ghi ngay. `null` = không có Flutter
   * / lỗi / bản cũ → không làm gì.
   */
  async nongAct(a: NongAct): Promise<ReturnType<typeof parseNongReply>> {
    const host = window.flutter_inappwebview;
    if (!host || typeof host.callHandler !== 'function') return null;
    try {
      return parseNongReply(await host.callHandler(HANDLER, { type: 'nongAct', payload: a }), parseGarden);
    } catch {
      return null;
    }
  }

  /**
   * Một thao tác học từ vật (`tuVatAct` — R-VAT-3/4): Flutter tính theo `tu_vat.dart` và ghi ngay. `null` = không có Flutter /
   * lỗi / bản cũ → không làm gì.
   */
  async tuVatAct(a: TuVatAct): Promise<ReturnType<typeof parseTuVatReply>> {
    const host = window.flutter_inappwebview;
    if (!host || typeof host.callHandler !== 'function') return null;
    try {
      return parseTuVatReply(await host.callHandler(HANDLER, { type: 'tuVatAct', payload: a }));
    } catch {
      return null;
    }
  }

  /**
   * Một thao tác măng Trúc Lâm (`mangAct` — R-MANG-3/5): Flutter tính theo `mang.dart` và ghi ngay. `null` = không có Flutter
   * / lỗi / bản cũ → không làm gì.
   */
  async mangAct(a: MangAct): Promise<ReturnType<typeof parseMangReply>> {
    const host = window.flutter_inappwebview;
    if (!host || typeof host.callHandler !== 'function') return null;
    try {
      return parseMangReply(await host.callHandler(HANDLER, { type: 'mangAct', payload: a }));
    } catch {
      return null;
    }
  }

  /**
   * Cho Tiểu Líu Lo 5 văn (R-TIEN-8): Flutter tính (mỗi ngày giờ VN một lần, ví ≥ 5) và ghi ngay. `null` = không có Flutter /
   * lỗi / bản cũ → không cho được.
   */
  async giveAlms(): Promise<AlmsResult | null> {
    const host = window.flutter_inappwebview;
    if (!host || typeof host.callHandler !== 'function') return null;
    try {
      return parseAlmsReply(await host.callHandler(HANDLER, { type: 'giveAlms', payload: {} }));
    } catch {
      return null;
    }
  }

  /**
   * Một thao tác ở vườn rau (`gardenAct` — R-VUON-1…9): Flutter tính theo `garden.dart` và ghi ngay. `null` = không có
   * Flutter / lỗi / bản cũ → không làm gì (không có Flutter thì trang tự tính trên ví thử, không gọi tới đây).
   */
  async gardenAct(a: GardenAct): Promise<ReturnType<typeof parseActReply>> {
    const host = window.flutter_inappwebview;
    if (!host || typeof host.callHandler !== 'function') return null;
    try {
      return parseActReply(await host.callHandler(HANDLER, { type: 'gardenAct', payload: a }));
    } catch {
      return null;
    }
  }

  /**
   * Mua 1 cái [item] ở sách Tạp hoá (`shopAct` — R-TIEN-4, V-343): Flutter tính theo `wallet.dart` `buyDecor` và ghi ngay; giá lấy từ
   * `zones/decor.ts` (một nguồn giá). `null` = không có Flutter / lỗi / bản cũ (không có Flutter thì trang mua bằng ví thử, không gọi tới đây).
   */
  async shopAct(item: DecorItem): Promise<ShopReply | null> {
    const host = window.flutter_inappwebview;
    if (!host || typeof host.callHandler !== 'function') return null;
    try {
      return parseShopReply(await host.callHandler(HANDLER, { type: 'shopAct', payload: { act: 'buy', item: item.id, price: item.price } } satisfies SceneEvent));
    } catch {
      return null;
    }
  }

  private async ask(event: SceneEvent): Promise<boolean> {
    const host = window.flutter_inappwebview;
    if (!host || typeof host.callHandler !== 'function') return false;
    try {
      return (await host.callHandler(HANDLER, event)) === true;
    } catch {
      return false;
    }
  }

  private handle(e: unknown): boolean {
    if (typeof e !== 'object' || e === null) return false;
    const { type, payload } = e as Partial<SceneEvent>;
    const p = typeof payload === 'object' && payload !== null ? payload : {};
    if (type === 'resume') this.on.onResume(p.stand === true);
    else if (type === 'lifecycle' && (p.state === 'hidden' || p.state === 'visible')) this.on.onVisible(p.state === 'visible');
    else if (type === 'debug') this.on.onDebug(p.on === true);
    else if (type === 'back') return this.on.onBack();
    return false;
  }
}

/** Đọc câu trả lời `giveAlms` (docs/bridge.md); sai dạng → `null`. */
export function parseAlmsReply(v: unknown): AlmsResult | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const balance = typeof o.balance === 'number' && Number.isFinite(o.balance) && o.balance >= 0 ? o.balance : null;
  if (balance === null) return null;
  if (o.ok === true) {
    const alms = parseAlms(o.alms);
    return alms.lastDay >= 0 ? { ok: true, balance, alms } : null;
  }
  if (o.ok === false && (o.reason === 'given' || o.reason === 'short')) return { ok: false, reason: o.reason, balance };
  return null;
}
