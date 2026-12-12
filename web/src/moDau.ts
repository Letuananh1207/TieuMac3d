/**
 * Ghép mở đầu người chơi mới ở Thôn Hạnh Hoa (R-LANG-3/4, ngoại lệ R-NPC-2 — thiết kế 2026-12-06.6; kế hoạch
 * `docs/tasks/2026-12-05-lang-que.md` đợt 3): (1) chọn cảnh lúc vào — máy chưa mở đầu → gian trong nhà mình (`canhLucVao`), sau màn
 * Chọn đệ tử (`gioiTinh.ts`); (2) tỉnh dậy: mở mắt + tên nơi, HUD ẩn 2,4 s; "Ra sân thôi" giữ tới khi ra khỏi gian (mũi tên ngọc theo bước
 * Chương 0 — R-LANG-10, `nhiemVuHud.ts`); (3) ở làng: Trưởng làng chờ ngay ngoài cổng ngõ, tới gần → tự mở lời (khung thoại dạng trang),
 * xong / "Bỏ qua" = đã gặp, → ghi **đã mở đầu** (`setIntro` / ví thử) + thẻ "Việc đầu tiên" bay vào khung nhiệm vụ góc màn.
 * Dáng **ngồi dậy** chờ model / hoạt cảnh — tạm chỉ mở mắt. `main.ts` chỉ gọi vài hàm ở đây.
 */
import type { TrialStore } from './bridge/browserStore';
import type { JourneyProgress } from './bridge/flutterBridge';
import { setIntro } from './bridge/introBridge';
import type { SceneSpec } from './scene/spec';
import type { Gender } from './zones/gioiTinh';
import { CANH_TINH_DAY, canhLucVao, choTruongLang, ketThucMoDau, LANG_QUE, moDauCho, trangMoDau, TRUONG_LANG, TU_MO_M } from './zones/moDau';
import { LOI_ME } from './zones/langThoai';
import { LANG_QUE_CO_CANH } from './zones/nhiemVu/chuong';
import { GoiYRaSan, MoMat, theViecDau, ThoaiTrang } from './ui/moDau';

/** Chuỗi (l10n `intro*` — design/l10n/vi.arb). */
const CHU = {
  noi: 'Thôn Hạnh Hoa',
  noiPhu: 'Nhà mình · sáng sớm',
  raSan: 'Ra sân thôi',
  raSanPhu: 'Trưởng làng đang đợi ngoài ngõ',
  viecNhan: 'Việc đầu tiên',
  viecChuong: 'Tuần 1',
  viec: 'Ra chợ quê',
  viecCach: 'Chạm con trâu ngoài ruộng, rồi chào người buôn phương xa ở chợ.',
  congLang: 'Chợ quê',
} as const;
const TEN_TRUONG_LANG = 'Trưởng làng';
const TEN_ME = 'Mẹ';
/** HUD ẩn tới 2,4 s kể từ lúc mắt bắt đầu mở (thiết kế A). */
const HUD_AN_MS = 2400;

/** Đã mở đầu chưa (R-LANG-4): ví thử → `moDau`; Flutter → `getProgress.intro` (bản cũ / lỗi → đã mở đầu). */
async function docIntro(progressAsk: Promise<JourneyProgress | null>, trialAsk: Promise<TrialStore | null>): Promise<boolean> {
  const trial = await trialAsk;
  if (trial) return trial.wallet.moDau;
  return (await progressAsk)?.intro ?? true;
}

/** Cảnh vào lúc mở app + đang mở đầu không. `?vung=` có sẵn → không chờ cầu nối (cảnh theo URL). */
export async function moDauLucVao(
  search: string,
  progressAsk: Promise<JourneyProgress | null>,
  trialAsk: Promise<TrialStore | null>,
): Promise<{ canh: string | null; dangMoDau: boolean }> {
  if (!LANG_QUE_CO_CANH) return { canh: null, dangMoDau: false };
  const intro = await docIntro(progressAsk, trialAsk);
  return { canh: canhLucVao(search, intro, true), dangMoDau: moDauCho(intro, search) };
}

/** Đặc tả cảnh khi đang mở đầu: ở làng, Trưởng làng dời ra ngay ngoài cổng ngõ (R-LANG-3). */
export function specMoDau(spec: SceneSpec, canh: string, dangMoDau: boolean): SceneSpec {
  return dangMoDau && canh === LANG_QUE ? { ...spec, npcs: choTruongLang(spec.npcs, spec.portals) } : spec;
}

interface ManTai {
  watch(fn: (percent: number, done: boolean) => void): () => void;
  hold(on: boolean): void;
}

export interface MoDauHost {
  canh: string;
  dangMoDau: boolean;
  /** tới qua cổng (`?qua=`) → không tỉnh dậy lại */
  quaCong: boolean;
  gioi: Gender;
  trial: TrialStore | null;
  loading: ManTai;
  /** đã gặp NPC (R-NHIEM-3 — `nhiemVu.gap`) */
  gap(npc: string): void;
  /** đang thoại: nhân vật đứng yên, ẩn nút nổi (như thoại thường) */
  ban(on: boolean): void;
  /** tạm không hiện dòng thông tin nhiệm vụ (thẻ "Việc đầu tiên" thay) */
  imTin(ms: number): void;
  /** khung nhiệm vụ góc màn: đích bay của thẻ + quầng son khi tới */
  khungDich(): Element | null;
  quangKhung(): void;
}

export class MoDau {
  private goiY: GoiYRaSan | null = null;
  private thoai: ThoaiTrang | null = null;
  private xong = false;

  constructor(private readonly host: MoDauHost) {
    const h = host;
    if (!h.dangMoDau) return;
    if (h.canh === CANH_TINH_DAY) {
      this.goiY = new GoiYRaSan(CHU.raSan, CHU.raSanPhu);
      if (h.quaCong) this.goiY.shown = true;
      else this.tinhDay();
    }
    if (h.canh === LANG_QUE) this.thoai = new ThoaiTrang(TEN_TRUONG_LANG, TRUONG_LANG, trangMoDau(h.gioi), (c) => void this.ketThuc(c));
  }

  /** Đang mở lời Trưởng làng. */
  get dangThoai(): boolean {
    return !!this.thoai?.isOpen;
  }

  /** (A) tỉnh dậy: màn tối có ngay dưới màn tải; màn tải xong → mở mắt; HUD + đi lại sau 2,4 s; rồi "Ra sân thôi". */
  private tinhDay(): void {
    const mat = new MoMat(CHU.noi, CHU.noiPhu);
    this.host.loading.hold(true);
    const bo = this.host.loading.watch((_p, done) => {
      if (!done) return;
      bo();
      void mat.mo();
      window.setTimeout(() => {
        this.host.loading.hold(false);
        // V-363: lời Mẹ (một trang) rồi mới "Ra sân thôi"
        this.host.ban(true);
        new ThoaiTrang(TEN_ME, 'me', LOI_ME, () => {
          this.host.ban(false);
          if (this.goiY) this.goiY.shown = true;
        }).open();
      }, HUD_AN_MS);
    });
  }

  /** Mỗi khung (ở làng): tới gần Trưởng làng → tự mở lời giới thiệu. */
  update(player: { x: number; z: number }, npcs: readonly { id: string; root: { position: { x: number; z: number } } }[], busy: boolean): void {
    const t = this.thoai;
    if (!t || this.xong || t.isOpen || busy) return;
    const n = npcs.find((q) => q.id === TRUONG_LANG);
    if (!n || Math.hypot(n.root.position.x - player.x, n.root.position.z - player.z) >= TU_MO_M) return;
    this.host.ban(true);
    t.open();
  }

  /** Đọc hết / "Bỏ qua": ghi đã mở đầu, thẻ "Việc đầu tiên" bay vào khung nhiệm vụ (R-LANG-3). */
  private async ketThuc(cach: 'het' | 'bo-qua'): Promise<void> {
    this.xong = true;
    this.host.ban(false);
    // nghe lời (hay bỏ qua) = đã chào Trưởng làng (bước 1 Chương 0 — R-LANG-10); thẻ "Việc đầu tiên" thay dòng "Xong: …"
    this.host.imTin(5000);
    this.host.gap(TRUONG_LANG);
    const kq = ketThucMoDau(cach);
    if (kq.ghiDaMoDau) {
      if (this.host.trial) this.host.trial.setIntro();
      else void setIntro();
    }
    if (kq.theViecDau)
      theViecDau(
        { nhan: CHU.viecNhan, chuong: CHU.viecChuong, ten: CHU.viec, cach: CHU.viecCach, noi: CHU.congLang },
        () => this.host.khungDich(),
        () => this.host.quangKhung(),
      );
  }
}
