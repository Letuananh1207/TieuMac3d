/**
 * Ảnh minh hoạ từ = chính vật trong cảnh (R-VAT-3/5/6, V-153): giữ ảnh nhỏ đã chụp theo mã từ, chụp **một lần** khi gặp vật lần
 * đầu (bong bóng hiện), xếp hàng chạy ngoài vòng lặp khung, mỗi lượt một vật. Ảnh lưu trong máy (localStorage, vài KB / ảnh —
 * bộ nhớ đệm, không phải tiến độ) để Sổ từ mở ở cảnh khác vẫn có hình; không lưu được → chụp lại khi gặp lại. Chụp thật:
 * `scene/chupVat.ts` (nơi ghép truyền vào).
 */
import type { VatChup } from './scene/chupVat';

/** khoá lưu — đổi số khi cách chụp đổi để chụp lại */
export const ANH_VAT_KEY = 'hocXa.anhVat.1';
/** cách giữa hai lần chụp (ms) */
const GAP_MS = 250;

export interface KhoAnh {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

function khoMay(): KhoAnh | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export class AnhVat {
  private readonly anh = new Map<string, string>();
  /** đã chụp / đang chờ trong phiên — không chụp lại (kể cả chụp hỏng) */
  private readonly tried = new Set<string>();
  private readonly queue: { word: string; v: VatChup }[] = [];
  private busy = false;
  private readonly listeners: ((word: string) => void)[] = [];

  constructor(
    private readonly chup: (v: VatChup) => string | null,
    private readonly kho: KhoAnh | null = khoMay(),
    private readonly later: (f: () => void, ms: number) => void = (f, ms) => void setTimeout(f, ms),
  ) {
    try {
      const raw = this.kho?.getItem(ANH_VAT_KEY);
      const o: unknown = raw ? JSON.parse(raw) : null;
      if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (typeof v === 'string' && v.startsWith('data:image/')) this.anh.set(k, v);
    } catch {
      /* hỏng → bắt đầu trống */
    }
  }

  /** Ảnh của từ [word]; chưa có → `null` (UI dùng pinyin / "?"). */
  get(word: string): string | null {
    return this.anh.get(word) ?? null;
  }

  /** Báo khi có ảnh mới (thẻ / cuộn / Sổ từ đang mở vẽ lại). */
  onChange(f: (word: string) => void): void {
    this.listeners.push(f);
  }

  /** Gặp vật của từ [word] ở chân [v] → chụp nếu chưa có ảnh (một lần / phiên). */
  want(word: string, v: VatChup): void {
    if (this.anh.has(word) || this.tried.has(word)) return;
    this.tried.add(word);
    this.queue.push({ word, v });
    if (!this.busy) this.next();
  }

  private next(): void {
    this.busy = true;
    this.later(() => {
      const job = this.queue.shift();
      if (!job) {
        this.busy = false;
        return;
      }
      let url: string | null = null;
      try {
        url = this.chup(job.v);
      } catch {
        url = null;
      }
      if (url) {
        this.anh.set(job.word, url);
        this.save();
        for (const f of this.listeners) f(job.word);
      }
      if (this.queue.length) this.next();
      else this.busy = false;
    }, GAP_MS);
  }

  private save(): void {
    try {
      this.kho?.setItem(ANH_VAT_KEY, JSON.stringify(Object.fromEntries(this.anh)));
    } catch {
      /* đầy / bị chặn → chỉ giữ trong phiên */
    }
  }
}
