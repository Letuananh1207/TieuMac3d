/**
 * Ghép ngâm đọc bia Vườn Bia (R-AM-8, V-329): lại gần bia (`props` kind `bia` / `bia-rua`) → phát bản ghi giọng người thật
 * (giấy phép mở — `design/am/bia/NGUON.md`) của câu trên bia, một lần mỗi lần lại gần; đi xa thì nhỏ dần rồi dừng. Theo nút
 * "Tiếng" (chung với trò — `troAm()`), màn che / tải / đổi cảnh → dừng, app xuống nền / tab ẩn → dừng. Bia chưa có bản ghi → im.
 * Đứng trong tầm bia có tiếng → nút loa nổi trên bia (`ui/biaLoaButton.ts`) — chạm / phím E (R-DIEU-10) nghe lại; đang phát → "Đang phát".
 * Luật chọn bia / tầm / không lặp: `zones/biaNgam.ts` (thuần, có test).
 */
import type * as THREE from "three";
import { BIA_CAO, BIA_SCALE, BIA_THAN_DE } from "./scene/vat_bia";
import { BiaLoaButton } from "./ui/biaLoaButton";
import type { SceneSpec } from "./scene/spec";
import { troAm } from "./ui/tro/troAm";
import { amBia, NgamBia, type BiaNghe } from "./zones/biaNgam";

export interface BiaNgamFrame {
  player: { x: number; z: number };
  camera: THREE.Camera;
  /** màn che, màn tải, đổi cảnh → dừng, không phát mới */
  covered: boolean;
}

export class BiaNgam {
  private readonly theo = new NgamBia();
  private audio: HTMLAudioElement | null = null;
  /** âm bị WebView chặn (chưa chạm) → phát ở lần chạm kế tiếp nếu còn trong tầm */
  private cho: string | null = null;
  private chay = true;
  private readonly nut = new BiaLoaButton(() => this.ngheLai());
  /** độ cao đặt nút loa của từng bia */
  private readonly cao = new Map<BiaNghe, number>();

  private constructor(
    private readonly list: BiaNghe[],
    cao: number[],
  ) {
    list.forEach((b, i) => this.cao.set(b, cao[i]));
    window.addEventListener(
      "pointerdown",
      () => {
        const src = this.cho;
        this.cho = null;
        if (src) this.phat(src);
      },
      { passive: true },
    );
  }

  /** Bia của đặc tả; không có bia nào có bản ghi → `null` (không gắn gì). */
  static create(
    spec: SceneSpec,
    groundAt: (x: number, z: number) => number,
  ): BiaNgam | null {
    const list: BiaNghe[] = [];
    const cao: number[] = [];
    for (const p of spec.props ?? []) {
      if (p.kind !== "bia" && p.kind !== "bia-rua") continue;
      const [w, d] = BIA_THAN_DE[p.kind];
      const k = BIA_SCALE[p.kind] * (p.scale ?? 1);
      list.push({ x: p.x, z: p.z, r: ((w + d) / 4) * k, am: amBia(p.text) });
      cao.push(groundAt(p.x, p.z) + BIA_CAO[p.kind] * k + 0.3);
    }
    return list.some((b) => b.am) ? new BiaNgam(list, cao) : null;
  }

  /** App xuống nền / tab ẩn → dừng ngay. */
  setRunning(on: boolean): void {
    this.chay = on;
    if (!on) this.dung();
  }

  /** Nút loa đang hiện (phím E — R-DIEU-10): chỗ bia + ô phím; ẩn → `null`. */
  /** Đang ngâm một bia — nhạc vùng hạ xuống cho nghe rõ (R-NHAC-4). */
  get dangNgam(): boolean {
    return !!this.audio && !this.audio.paused;
  }

  get nutE(): { x: number; z: number; phim: HTMLElement } | null {
    const s = this.nut.current;
    return s ? { x: s.x, z: s.z, phim: this.nut.phim } : null;
  }

  /** Chạm nút loa / phím E: nghe lại câu bia đang đứng gần. */
  ngheLai(): boolean {
    const s = this.nut.current;
    const b = s && this.list.find((x) => x.x === s.x && x.z === s.z);
    if (!b) return false;
    const lenh = this.theo.phatLai(b);
    if (lenh && "phat" in lenh) this.phat(lenh.phat);
    return true;
  }

  update(f: BiaNgamFrame): void {
    const che = f.covered || !this.chay || !troAm().tiengBat;
    const { lenh, vol, gan } = this.theo.buoc(
      this.list,
      f.player.x,
      f.player.z,
      che,
    );
    if (lenh && "phat" in lenh) this.phat(lenh.phat);
    else if (lenh) this.dung();
    if (this.audio && !this.audio.paused)
      this.audio.volume = Math.max(0, Math.min(1, vol));
    this.nut.set(
      gan?.am
        ? { x: gan.x, y: this.cao.get(gan) ?? 0, z: gan.z, am: gan.am }
        : null,
    );
    this.nut.setDang(
      !!gan && this.theo.dangPhat === gan && !!this.audio && !this.audio.paused,
    );
    this.nut.follow(f.camera);
  }

  private phat(src: string): void {
    if (typeof Audio === "undefined") return;
    if (!this.audio) {
      const a = new Audio();
      a.preload = "auto";
      a.addEventListener("ended", () => this.theo.het());
      a.addEventListener("error", () => this.theo.het());
      this.audio = a;
    }
    const a = this.audio;
    a.pause();
    a.src = src;
    a.currentTime = 0;
    a.volume = 1;
    this.cho = null;
    void a.play().catch(() => {
      this.cho = src; // WebView chặn tiếng khi chưa chạm
    });
  }

  private dung(): void {
    this.cho = null;
    this.audio?.pause();
  }
}
