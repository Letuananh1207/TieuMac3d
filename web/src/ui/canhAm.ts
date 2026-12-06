/**
 * Tiếng cảnh **bản thu thật** (V-354 — R-AM-3/4/9/10): tiếng vườn, con vật, nền theo vùng, "rắc" hái măng, xu khi mua / bán. File
 * đóng gói `web/src/nhac/canh/*.mp3` (Mixkit — `nhac/LICENSES.md`), Vite chép vào bản build, không tải mạng lúc chạy. Một
 * `AudioContext` chung: mở ở lần chạm / phím đầu (WebView chặn tiếng khi chưa chạm), giải mã tiếng ngắn ngay lúc mở, nền khi cần.
 * Giải mã lỗi → `phat` trả `'thieu'` / `nen` trả `false` để nơi gọi dùng bản tự tổng hợp cũ (dự phòng). App xuống nền / tab ẩn →
 * `setRunning(false)` dừng ngữ cảnh; tiếng lỡ không phát bù.
 */

const URLS = import.meta.glob('../nhac/canh/*.mp3', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const url = (id: string): string | undefined => URLS[`../nhac/canh/${id}.mp3`];

/** Tiếng nền lặp (dài 11–24 s, nối mờ — lặp liền). */
export const NEN_FILE = ['chim-vuon', 'chim-rung', 'de-men', 'gio-truc', 'gio-nui', 'nuoc', 'mua'] as const;
export type NenFile = (typeof NEN_FILE)[number];

/** Kết quả phát: `ok` đã phát · `chan` chưa mở tiếng / tab ẩn (bỏ, không bù) · `thieu` file không giải mã được → dùng bản tổng hợp. */
export type KetQuaPhat = 'ok' | 'chan' | 'thieu';

/** Cùng một tiếng không phát lại trong chừng này giây (mua → báo nhận + ví trừ cùng lúc chỉ nghe một tiếng xu). */
const CACH_LAI = 0.25;

interface Nen {
  g: GainNode;
  src: AudioBufferSourceNode | null;
  level: number;
}

export class CanhAm {
  private ctx: AudioContext | null = null;
  private readonly bufs = new Map<string, AudioBuffer>();
  private readonly loading = new Map<string, Promise<void>>();
  /** file không giải mã được (hoặc không có) */
  private readonly hong = new Set<string>();
  private readonly nens = new Map<NenFile, Nen>();
  private readonly lanCuoi = new Map<string, number>();
  private running = true;

  constructor() {
    const unlock = (): void => {
      if (!this.ctx) this.open();
      this.resume();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
  }

  /** Phát một lần tiếng [id] (âm lượng 0…1, lệch tai −1…1, tốc độ phát ~ cao độ). */
  phat(id: string, vol = 1, pan = 0, rate = 1): KetQuaPhat {
    const ctx = this.ctx;
    if (this.hong.has(id) || !url(id)) return 'thieu';
    if (!ctx || ctx.state !== 'running' || document.hidden || !this.running) return 'chan';
    const buf = this.bufs.get(id);
    if (!buf) {
      void this.load(id);
      return 'chan';
    }
    if (!(vol > 0)) return 'ok';
    const now = ctx.currentTime;
    if (now - (this.lanCuoi.get(id) ?? -1) < CACH_LAI) return 'ok';
    this.lanCuoi.set(id, now);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.value = Math.min(1, vol);
    src.connect(g);
    let tail: AudioNode = g;
    if (pan !== 0 && typeof ctx.createStereoPanner === 'function') {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(p);
      tail = p;
    }
    tail.connect(ctx.destination);
    src.start();
    return 'ok';
  }

  /**
   * Mức tiếng nền [id] (0…1, nơi gọi đã làm mượt). Lần đầu > 0 thì nạp + bắt đầu lặp; 0 → im (nguồn vẫn chạy, không tốn giải mã lại).
   * Trả `false` khi file hỏng / không có → nơi gọi dùng bản tổng hợp.
   */
  nen(id: NenFile, level: number): boolean {
    if (this.hong.has(id) || !url(id)) return false;
    const lv = Math.min(1, Math.max(0, level));
    let n = this.nens.get(id);
    if (!n) {
      if (!(lv > 0) || !this.ctx) return true;
      const ctx = this.ctx;
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(ctx.destination);
      n = { g, src: null, level: 0 };
      this.nens.set(id, n);
    }
    n.level = lv;
    n.g.gain.value = lv;
    if (!n.src && lv > 0) this.batNen(id, n);
    return true;
  }

  /** App xuống nền / tab ẩn → dừng ngữ cảnh; trở lại → mở lại (đã từng được người dùng mở). */
  setRunning(on: boolean): void {
    this.running = on;
    if (on) this.resume();
    else if (this.ctx?.state === 'running') void this.ctx.suspend().catch(() => {});
  }

  private resume(): void {
    if (this.ctx?.state === 'suspended' && !document.hidden && this.running) void this.ctx.resume().catch(() => {});
  }

  private batNen(id: NenFile, n: Nen): void {
    const ctx = this.ctx;
    const buf = this.bufs.get(id);
    if (!ctx) return;
    if (!buf) {
      void this.load(id).then(() => {
        if (!n.src && this.bufs.has(id)) this.batNen(id, n);
      });
      return;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(n.g);
    // mỗi nền bắt đầu ở một chỗ ngẫu nhiên — hai lần vào cảnh không nghe y một đoạn
    src.start(0, Math.random() * buf.duration);
    n.src = src;
  }

  private load(id: string): Promise<void> {
    const have = this.loading.get(id);
    if (have) return have;
    const u = url(id);
    const ctx = this.ctx;
    if (!u || !ctx) return Promise.resolve();
    const p = fetch(u)
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b))
      .then((buf) => {
        this.bufs.set(id, buf);
      })
      .catch(() => {
        this.hong.add(id); // giải mã lỗi → dự phòng tổng hợp
      });
    this.loading.set(id, p);
    return p;
  }

  private open(): void {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    try {
      this.ctx = Ctor ? new Ctor() : null;
    } catch {
      this.ctx = null;
    }
    if (!this.ctx) return;
    // tiếng ngắn (~6–16 KB mỗi file) giải mã sẵn để lần đầu bấm đã có tiếng; nền nạp khi cảnh cần
    for (const k of Object.keys(URLS)) {
      const id = k.slice('../nhac/canh/'.length, -'.mp3'.length);
      if (!(NEN_FILE as readonly string[]).includes(id)) void this.load(id);
    }
    for (const [id, n] of this.nens) if (n.level > 0) this.batNen(id, n);
  }
}

let mot: CanhAm | null = null;

/** Bộ tiếng cảnh dùng chung (một `AudioContext`). Không có Web Audio → `null`. */
export function canhAm(): CanhAm | null {
  if (typeof window === 'undefined' || typeof (window.AudioContext ?? (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext) !== 'function') return null;
  return (mot ??= new CanhAm());
}
