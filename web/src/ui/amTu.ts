/**
 * Phát âm từ trong trang (R-AM-5): file âm đóng gói (V-149 — `design/am/tu-vung/`, `npm run am` chép + ghi
 * `zones/tuVung/am.g.ts`) nằm ở `am/tu/<mã điểm>.mp3`, `am/cau/<mã điểm>.mp3` cạnh `index.html` (Flutter phục vụ qua
 * localhost server / web nạp thẳng asset — offline). Từ chưa có âm (`am` false) → im lặng, không tải gì.
 *
 * Một `<audio>` dùng lại: phát âm mới → âm đang phát dừng (mỗi lúc một âm). WebView chặn tiếng khi chưa chạm → giữ âm chờ,
 * phát ở lần chạm kế tiếp (như tiếng mõ R-AM-1). App xuống nền → `dungAm()`.
 */
import { amCauPath, amTuPath } from '../zones/tuVung/am';
import type { Tu } from '../zones/tuVung/tu';

let audio: HTMLAudioElement | null = null;
let pending: string | null = null;
let unlockBound = false;
/** âm đang phát (nút loa "Đang phát" — thiết kế 2026-12-02.3 `NutLoa-trang-thai`) / âm vừa yêu cầu phát */
let dang: string | null = null;
let muon: string | null = null;

/** Âm đang phát (đường dẫn) — nút loa cùng âm vẽ "Đang phát". */
export const amDangPhat = (): string | null => dang;

/** Đánh dấu nút loa (`.tv-nghe[data-am]`) đang phát: mỗi lúc một âm — loa khác về "Chờ" (R-AM-5). */
function datDang(src: string | null): void {
  if (dang === src) return;
  dang = src;
  if (typeof document === 'undefined') return;
  for (const b of document.querySelectorAll<HTMLElement>('.tv-nghe[data-am]')) b.classList.toggle('dang', b.dataset.am === src);
}

/** Đường dẫn âm sẽ phát cho từ (hoặc câu ví dụ); chưa có âm → `null` (loa mờ — R-AM-5). Thuần, test được. */
export function amCuaTu(t: Pick<Tu, 'id' | 'am' | 'amCau'>, cau = false): string | null {
  if (cau ? !t.amCau : !t.am) return null;
  return cau ? amCauPath(t.id) : amTuPath(t.id);
}

function play(src: string): void {
  if (typeof Audio === 'undefined') return; // môi trường không có âm thanh (test node) → im
  if (!audio) {
    const a = new Audio();
    a.addEventListener('playing', () => datDang(muon));
    a.addEventListener('ended', () => datDang(null));
    a.addEventListener('error', () => datDang(null));
    audio = a;
  }
  muon = src;
  audio.pause();
  audio.src = src;
  audio.currentTime = 0;
  void audio.play().catch(() => {
    // bị chặn (chưa chạm) → phát ở lần chạm kế tiếp
    if (muon === src) datDang(null);
    pending = src;
    if (unlockBound) return;
    unlockBound = true;
    window.addEventListener(
      'pointerdown',
      () => {
        unlockBound = false;
        const p = pending;
        pending = null;
        if (p) play(p);
      },
      { once: true },
    );
  });
}

/** Phát âm từ [t] (hoặc câu ví dụ); chưa có âm → không làm gì, trả `false`. */
export function phatTu(t: Pick<Tu, 'id' | 'am' | 'amCau'>, cau = false): boolean {
  const src = amCuaTu(t, cau);
  if (!src) return false;
  play(src);
  return true;
}

/** Phát âm theo đường dẫn (âm thoại truyện — R-AM-11): dùng chung `<audio>` với âm từ, mỗi lúc một âm. */
export function phatAm(src: string): void {
  play(src);
}

/** Dừng âm đang phát (app xuống nền, đóng màn). */
export function dungAm(): void {
  pending = null;
  muon = null;
  audio?.pause();
  datDang(null);
}
