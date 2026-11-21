/**
 * Thu giọng người học vài giây để nghe lại (R-VAT-4, R-TU-3 — người dùng 2026-11-21: "thu âm rồi nghe lại", không chấm bằng
 * máy). `MediaRecorder` của WebView; bản thu chỉ ở bộ nhớ trang (URL blob), **không gửi đi đâu, không lưu** — `bo()` thu hồi.
 * Không có `getUserMedia` / `MediaRecorder`, hoặc người dùng từ chối quyền (Flutter: `app/lib/scene/micro.dart`) → `micOk`
 * thành `false`, thẻ từ quay về cách cũ (phát mẫu → chờ → phát lại).
 */
export class ThuAm {
  private denied = false;
  private player: HTMLAudioElement | null = null;
  /** đang thu → gọi để dừng sớm (phím R — R-DIEU-9) */
  private xongSom: (() => void) | null = null;

  /** Đang thu. */
  get dangThu(): boolean {
    return this.xongSom !== null;
  }

  /** Dừng thu sớm: bản thu tới lúc này vẫn trả về như hết giờ. */
  dungThu(): void {
    this.xongSom?.();
  }

  /** Máy có thể thu (có API, chưa bị từ chối trong phiên này). */
  get micOk(): boolean {
    return !this.denied && typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  }

  /** Thu [ms] mili giây → URL blob bản thu; không thu được → `null` (và từ đó `micOk` = false). */
  async thu(ms: number): Promise<string | null> {
    if (!this.micOk) return null;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      this.denied = true;
      return null;
    }
    try {
      const rec = new MediaRecorder(stream);
      const parts: Blob[] = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) parts.push(e.data);
      };
      const stopped = new Promise<void>((done) => (rec.onstop = () => done()));
      rec.start();
      await new Promise<void>((r) => {
        const het = setTimeout(r, ms);
        this.xongSom = () => {
          clearTimeout(het);
          r();
        };
      });
      this.xongSom = null;
      if (rec.state !== 'inactive') rec.stop();
      await stopped;
      return parts.length ? URL.createObjectURL(new Blob(parts, { type: rec.mimeType || 'audio/webm' })) : null;
    } catch {
      this.denied = true;
      return null;
    } finally {
      this.xongSom = null;
      for (const t of stream.getTracks()) t.stop();
    }
  }

  /** Phát bản thu [url]; xong (hoặc lỗi) thì trả về. */
  nghe(url: string): Promise<void> {
    this.player ??= new Audio();
    const a = this.player;
    a.pause();
    a.src = url;
    return new Promise((done) => {
      a.onended = () => done();
      a.onerror = () => done();
      void a.play().catch(() => done());
    });
  }

  /** Bỏ bản thu (đóng thẻ): dừng phát + thu hồi URL. */
  bo(url: string | null): void {
    this.player?.pause();
    if (url) URL.revokeObjectURL(url);
  }
}
