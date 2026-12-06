/**
 * Ghép nhạc nền vùng (R-NHAC-3/4, V-352): bộ bài của cảnh đang đứng (`zones/nhacVung.ts`), phát bằng `AmbientMusic` (đài phát theo
 * giờ thật, lên / xuống mượt ~1,5 s, chặn tự phát → thử lại lần chạm kế). `main.ts` chỉ dựng + gọi `update` mỗi khung, `stopNow`
 * khi app xuống nền. File đóng gói (`nhac/vung/*.mp3`), không tải mạng.
 */
import { AmbientMusic } from './ui/ambientMusic';
import { boNhacVung, NHAC_VUNG_VOL, nhacVungDich, type NhacVungCanh } from './zones/nhacVung';

/** file nhạc vùng: `./nhac/vung/<file>` → URL sau build */
const URLS = import.meta.glob('./nhac/vung/*.mp3', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

export class NhacVung {
  private readonly music: AmbientMusic;

  constructor(sceneId: string) {
    this.music = new AmbientMusic(boNhacVung(sceneId), (f) => URLS[`./nhac/${f}`], undefined, NHAC_VUNG_VOL);
  }

  /** Mỗi khung: nhường trà lâu / đàn / ngâm bia, tắt khi trò chơi / màn che / đổi vùng (R-NHAC-4). */
  update(dt: number, c: NhacVungCanh): void {
    this.music.update(dt, nhacVungDich(c));
  }

  /** App xuống nền / tab ẩn → dừng ngay. */
  stopNow(): void {
    this.music.stopNow();
  }
}
