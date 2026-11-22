/**
 * Ghép trang phục lên nhân vật (R-TP-3, R-TP-6 — kế hoạch `docs/tasks/2026-11-22-trang-phuc.md` nhiệm vụ 11): đọc đồ đang mặc
 * (Flutter `getOutfit`, không có Flutter → ví thử của trình duyệt — R-TIEN-7) lúc khởi động và sau `resume`, áp lên nhân vật
 * chính + thẻ nhân vật trong túi (`wear` của `player/trangPhucRig.ts`). Món = danh mục `zones/trangPhuc.ts` + file
 * `design/models/do/<mã>.glb` (cắt bằng `scripts/model-tach.mjs`); món chưa có file / đồ nhập môn → lưới gốc. Theo giới (R-TP-6, V-251):
 * món chưa có bản của giới đang chơi không mặc lên người (Thân / Chân về lưới gốc); bản nữ của món lưới = `do/<mã>-nu.glb`.
 * Console (`?debug`): `__hocXaPhuc.wear('than', 'ao-giao-linh')` mặc thử (chỉ nhìn, không lưu, không cần đã mua),
 * `__hocXaPhuc.wear('dau', null)` cởi, `__hocXaPhuc.tai()` về đồ đã lưu. `?phuc=<mã>+<mã>` mặc thử lúc tải (đo hiệu năng).
 */
import type { TrialStore } from './bridge/browserStore';
import { getOutfit } from './bridge/outfitBridge';
import { canWear, type Character } from './player/character';
import type { DoMac } from './player/trangPhucRig';
import type { Gender } from './zones/gioiTinh';
import { DEFAULT_WORN, OUTFIT_SLOTS, fitsGender, modelFor, outfitItem, type OutfitSlot } from './zones/trangPhuc';

/** File món đóng gói vào bản build (chạy offline): `do/<mã>.glb` → url. */
const FILES = import.meta.glob('../../design/models/do/*.glb', { query: '?url', import: 'default', eager: true });
const URLS = new Map(Object.entries(FILES).map(([k, url]) => [`do/${k.split('/').pop()}`, url as string]));

type Mac = Partial<Record<OutfitSlot, string>>;

/** Món để gắn của mã [id] cho giới [g]; đồ nhập môn / mã lạ / chưa có bản của giới / chưa có file → `null` (lưới gốc). */
export function doMacOf(id: string | null | undefined, g: Gender = 'nam'): DoMac | null {
  const item = id ? outfitItem(id) : undefined;
  if (!item || !fitsGender(item, g)) return null;
  const model = modelFor(item, g);
  const url = model ? URLS.get(model) : undefined;
  if (!url) return null;
  return { id: item.id, kieu: item.kieu, url, che: item.che };
}

/** Áp bộ đang mặc [mac] lên [c] giới [g] (mọi vị trí — vị trí trống cởi về lưới gốc). Nhân vật không mặc được → bỏ qua. */
export async function apDo(c: Character, mac: Mac, g: Gender = 'nam'): Promise<void> {
  if (!canWear(c)) return;
  await Promise.all(OUTFIT_SLOTS.map((slot) => c.wear(slot, doMacOf(mac[slot], g))));
}

export class TrangPhuc {
  private mac: Mac = { ...DEFAULT_WORN };
  /** nhân vật thứ hai (thẻ nhân vật trong túi) — mặc / cởi đổi theo ngay (R-TP-3) */
  private readonly phu = new Set<Character>();

  constructor(
    private readonly character: Character,
    private readonly trial: TrialStore | null,
    /** giới tính nhân vật chính (R-NV-4) */
    private readonly gioi: Gender = 'nam',
  ) {}

  /** Đọc đồ đang mặc đã lưu rồi áp (khởi động, sau `resume`). Lỗi cầu nối → giữ như cũ. */
  async tai(): Promise<void> {
    const o = this.trial ? this.trial.wallet.outfit : (await getOutfit())?.outfit;
    if (o) await this.ap(o.mac);
    // `?phuc=ao-giao-linh+non-la` — thử / đo hiệu năng (`npm run bench -- --q phuc=…`): mặc thêm các món này, không lưu
    const thu = new URLSearchParams(location.search).get('phuc');
    if (thu) await this.ap({ ...this.mac, ...Object.fromEntries(thu.split(/[+ ,]/).flatMap((id) => (outfitItem(id) ? [[outfitItem(id)!.slot, id]] : [])) as [OutfitSlot, string][]) });
  }

  /** Áp bộ [mac] lên nhân vật chính + nhân vật thẻ túi (sau `outfitAct` thành công — mặc ở lưới, cởi ở thẻ nhân vật). */
  async ap(mac: Mac): Promise<void> {
    this.mac = { ...mac };
    await Promise.all([this.character, ...this.phu].map((c) => apDo(c, this.mac, this.gioi)));
  }

  /** Nhân vật thứ hai (thẻ nhân vật trong túi — R-TUI-1) mặc đúng bộ đang mặc, và đổi theo mỗi lần `ap`. */
  async macCho<C extends Character>(c: C): Promise<C> {
    this.phu.add(c);
    await apDo(c, this.mac, this.gioi);
    return c;
  }

  /** Console: mặc thử một món (chỉ nhìn — không lưu, không cần đã mua); `null` = cởi. */
  wear(slot: OutfitSlot, id: string | null): Promise<void> {
    return this.ap({ ...this.mac, [slot]: id ?? undefined });
  }
}
