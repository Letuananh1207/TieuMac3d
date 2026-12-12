/**
 * Ghép vườn rau Nhà của ta (R-VUON-1…9): nạp vườn (`getGarden`; không có Flutter → ví thử, R-TIEN-7), vẽ dáng cây theo giờ
 * thật (`zones/vuon.ts` + `Date.now()`; ví thử có `?vuon=<hệ số>` lớn nhanh), tìm luống gần nhất
 * (R-VUON-2), làm thao tác (`gardenAct` hoặc ví thử) rồi báo ví HUD; **cửa hàng gia viên** (R-VUON-14, V-121 — thay thùng
 * thu mua): nút giỏ mép phải + bảng mua hạt / phân, bán nông sản (`ui/cuaHangPanel.ts`). File gốc như `homeDecor.ts` —
 * `main.ts` chỉ tạo khi cảnh có `garden`.
 *
 * HUD (thiết kế 2026-11-15.29 + 2026-11-16.4): vòng công cụ quanh luống + lưới hạt (`ui/gardenRing.ts`), chữ nổi
 * (`ui/gardenFloat.ts`), nhãn đang lớn + hàng dấu luống (`ui/gardenHud.ts`), báo nhận món / luống chín (`ui/thongBao.ts`, V-201), chữ
 * + số ở `zones/vuonHud.ts`, `zones/vuonVongHud.ts`, `zones/cuaHang.ts`. Bảng mở → nhân vật đứng yên (`active`). Chế
 * độ gỡ lỗi `?debug` vẫn có `window.__hocXaVuon` (state / act / spot) để thử trong Console.
 */
import * as THREE from 'three';
import type { TrialStore } from './bridge/browserStore';
import { getGarden, type FlutterBridge } from './bridge/flutterBridge';
import { GardenWork } from './gardenWork';
import { HomeRuong } from './homeRuong';
import type { RicePlots3D } from './scene/ruongNha';
import type { Character } from './player/character';
import type { PlayerController } from './player/controller';
import type { CropStage, PlotShow } from './scene/cayTrong';
import type { GardenSpec } from './scene/spec';
import type { Garden3D } from './scene/vuonLuong';
import { GardenFloat } from './ui/gardenFloat';
import { GardenHud, type MarkAt } from './ui/gardenHud';
import { baoNhan, baoTin } from './ui/thongBao';
import { datGoiY } from './ui/goiY';
import { itemPicture } from './ui/nongArt';
import { hinhImg } from './ui/hinh';
import { CuaHangButton } from './ui/cuaHangButton';
import { CuaHangPanel, type CuaHangHost } from './ui/cuaHangPanel';
import { ChoQuePanel } from './ui/choQuePanel';
import { laSapCho } from './zones/choQue';
import type { FarmRow, SellCard } from './zones/cuaHang';
import { freshNong, type FarmGood, type NongProduct, type NongState } from './zones/nong';
import { seedCrop, type ShopEntry } from './zones/shopView';
import { FERT_ITEM } from './zones/vuonCham';
import { GardenRing } from './ui/gardenRing';
import { VuonSound } from './ui/vuonSound';
import { maNgayVN } from './zones/gioVN';
import { cropOf, freshGarden, plotOf, plotState, ripeCount, type CropId, type Garden, type GardenAct, type GardenResult } from './zones/vuon';
import {
  gardenHudShown,
  shopBtnShown,
  lookText,
  MARK_RANGE,
  nearestPlot,
  plotLook,
  seedLabel,
  sellLabel,
  pickSpot,
  ripeText,
  seedCards,
  type GardenBusy,
  type GardenSpot,
} from './zones/vuonHud';
import { fertLabel } from './zones/vuonCham';
import { plotBadges, RING_GAP_PX, ringLiftM, RING_SIZES } from './zones/vuonVongHud';
import { gardenTrialAct } from './zones/walletRules';

/** Nhãn đang lớn trên luống (m trên mặt luống). */
const PLOT_ANCHOR_Y = 0.55;
/** Hàng dấu luống nổi trên mặt luống (m); xa hơn [MARK_FULL] m → chỉ dấu đầu (đặc tả "xa / đông"). */
const MARK_Y = 0.5;
const MARK_FULL = 12;
/** Chữ nổi bắt đầu trên mặt luống (m). */
const FLOAT_Y = 0.9;

/** Kiểm đổi dáng mỗi chừng này (s) — cây lớn theo phút, không cần mỗi khung. */
const TICK_S = 1;

export interface HomeGardenDeps {
  garden: Garden3D;
  bridge: FlutterBridge;
  /** ví thử (không có Flutter — R-TIEN-7) */
  trial: TrialStore | null;
  /** hệ số lớn nhanh `?vuon=` (chỉ ví thử) */
  speed: number;
  /** tiền vừa đổi ([amount] âm = trừ) + nhãn (R-TIEN-5: xu to / dòng thông tin — V-201); [balance] = số dư mới */
  coins(amount: number, label: string, balance: number): void;
  /** số dư hiện tại (hộp mở ô — đang có / còn lại) */
  balance(): number;
  /** bảng vườn vừa mở: dừng joystick / bỏ đích đi */
  onOpen(): void;
  /** `?debug`: `window.__hocXaVuon` để thử trong Console */
  debug: boolean;
  /** làm vườn kiểu 摩尔 (V-73): nhân vật tự đi tới luống + diễn (`gardenWork.ts`) */
  player: PlayerController;
  character: Character;
  /** đặc tả vườn (rào / vườn không rào V-82, cạnh luống) — `gardenWork.ts` */
  spec: GardenSpec;
  /** 6 thửa ruộng nhà mình (Thôn Hạnh Hoa — R-LANG-7/8): vòng công cụ ruộng `homeRuong.ts`; cảnh không ruộng → thiếu / `null` */
  rice?: RicePlots3D | null;
}

/**
 * Móc nông trại (R-NONG-5/7/11 — `nongTrai.ts`): thẻ bán ở cửa hàng gia viên, bán ([count] cái; `null` = hết), nhổ cỏ → cỏ khô,
 * (mua vật nuôi / cá giống / thức ăn cá: Cửa hàng nông trại — V-131, `nongTrai.ts`).
 */
export interface FarmHooks {
  rows(): FarmRow[];
  sell(item: NongProduct | null, count?: number): Promise<boolean>;
  weeded(): void;
  /** nông trại hiện tại + mua con giống (bảng Chợ quê — R-LANG-5) */
  state(): NongState;
  buy(item: FarmGood, count: number): Promise<boolean>;
}

export class HomeGarden {
  private farm: FarmHooks | null = null;
  private g: Garden = freshGarden();
  /** Flutter có mặt mà không trả vườn (bản cũ / lỗi) → chỉ xem (bridge.md `getGarden`) */
  private readOnly = false;
  private acc = TICK_S;
  private busy = false;
  private player = { x: 0, z: 0 };
  private readonly hud: GardenHud;
  /** cửa hàng gia viên (R-VUON-14) */
  private readonly shop: CuaHangPanel;
  /** bảng Chợ quê ba sạp (R-LANG-5, thiết kế 2026-12-12.6) — mở từ thoại NPC sạp */
  private readonly cho: ChoQuePanel;
  private readonly shopBtn: CuaHangButton;
  private noShopBtn = false;
  private readonly ring: GardenRing;
  private readonly floats = new GardenFloat();
  private camera: THREE.Camera | null = null;
  private readonly anchor = new THREE.Vector3();
  private readonly v = new THREE.Vector3();
  private readonly marks: (MarkAt | null)[];
  /** cầm nông cụ, hàng đợi, đi tới + diễn (V-73) */
  readonly work: GardenWork;
  /** thửa ruộng nhà mình (2026-12-06.7) — dùng chung vòng / hàng dấu / chữ nổi với luống */
  private readonly rice: HomeRuong | null;
  private readonly sound: VuonSound | null;
  /** dáng luống lần vẽ trước — luống vừa chín lúc đang ở vườn → nảy + "ting" (R-VUON-13, R-AM-4) */
  private stages: (string | null)[] = [];
  private busyNow = false;
  private ripeIdx: number[] = [];

  constructor(private readonly d: HomeGardenDeps) {
    this.hud = new GardenHud(d.garden.plots.length + (d.rice?.plots.length ?? 0));
    const host: CuaHangHost = {
      balance: () => d.balance(),
      bag: () => ({ ...this.g.seeds, [FERT_ITEM]: this.g.fert }),
      garden: () => this.g,
      farm: () => this.farm?.rows() ?? [],
      today: () => maNgayVN(this.now),
      buy: (entry, count) => this.buy(entry, count),
      sell: (card) => this.sellCard(card),
      closed: () => undefined,
    };
    this.shop = new CuaHangPanel(host);
    this.cho = new ChoQuePanel({ ...host, nong: () => this.farm?.state() ?? freshNong(), buyGood: async (item, count) => (await this.farm?.buy(item, count)) ?? false });
    this.shopBtn = new CuaHangButton(() => this.openShop());
    this.marks = [...d.garden.plots, ...(d.rice?.plots ?? [])].map(() => null);
    this.sound = typeof window.AudioContext === 'function' ? new VuonSound() : null;
    this.work = new GardenWork({
      garden: d.garden,
      player: d.player,
      character: d.character,
      spec: d.spec,
      sound: this.sound,
      state: () => this.g,
      now: () => this.now,
      speed: () => this.speed,
      act: (a) => this.act(a),
      harvested: (crop, got) => {
        const c = cropOf(crop);
        if (!c) return;
        baoNhan({ id: c.id, ten: c.name, n: got, ve: (s) => itemPicture(c.id, s) }); // R-VUON-6: bay vào Túi đồ (V-201)
      },
      float: (t, i) => {
        const at = this.screenOf(i, FLOAT_Y);
        if (at) this.floats.show(t, at);
      },
      reason: (why, slot) => this.ring.reason(why, slot),
    });
    this.rice = d.rice
      ? new HomeRuong({
          rice: d.rice,
          spec: d.spec,
          player: d.player,
          character: d.character,
          sound: this.sound,
          state: () => this.g,
          now: () => this.now,
          speed: () => this.speed,
          act: (a) => this.act(a),
          harvested: (crop, got) => {
            const c = cropOf(crop);
            if (c) baoNhan({ id: c.id, ten: c.name, n: got, ve: (s) => itemPicture(c.id, s) }); // bông lúa bay vào Túi đồ (2026-12-06.7)
          },
          float: (t, at) => this.floats.show(t, at),
          reason: (why, slot) => this.ring.reason(why, slot),
        })
      : null;
    this.ring = new GardenRing({
      slot: (id) => (this.rice?.work.ring() ? this.rice.work.choose(id) : this.work.choose(id)),
      seed: (crop) => this.work.chooseSeed(crop),
      back: () => void (this.work.back() || this.rice?.work.back()),
    });
    // thử vòng công cụ khi chưa có HUD (V-73): luôn có trong Console; `?debug` thêm state / act / spot như cũ
    const w = this.work;
    Object.assign(window, {
      __hocXaVuon: {
        vong: (n: number) => w.openRing(`o-${n}`),
        ruong: (n: number) => this.rice?.work.openRing(`r-${n}`) ?? false, // thử vòng ruộng (đứng trong vùng ruộng)
        chon: (k: number) => w.key(k),
        dong: () => w.closeRing(),
        ring: () => w.ring(),
        xem: () => this.d.garden.plots.map((p) => lookText(this.g, p.id, this.now, this.speed)),
        ...(d.debug
          ? {
              state: () => this.g,
              act: (a: GardenAct) => this.act(a),
              spot: () => this.spot(),
              // nhảy tới mép nam luống [n] (thử nhanh)
              toi: (n = 1) => {
                const p = d.garden.plots[n - 1];
                d.player.position.set(p.x, d.player.position.y, p.z + 1.2);
                d.player.snapToGround();
              },
            }
          : {}),
      },
    });
  }

  /** Nông trại gắn vào (bảng kho có thêm hàng sản phẩm, nhổ cỏ → cỏ khô — R-NONG-5/7). */
  attachFarm(hooks: FarmHooks): void {
    this.farm = hooks;
  }

  /**
   * Khu nông trại không có nút "Cửa hàng gia viên" (gia viên = trồng trọt, nông trại = chăn nuôi — R-VUON-14). V-335: khu nhà gộp
   * nông trại → gọi mỗi khung theo chỗ đứng (trong khu chuồng = ẩn, ở sân = hiện); ao làng = ẩn luôn.
   */
  hideShopButton(on = true): void {
    this.noShopBtn = on;
  }

  /** Chữ nổi tại điểm cảnh [at] (nông trại). */
  floatAt(t: Parameters<GardenFloat['show']>[0], at: THREE.Vector3): void {
    const p = this.project(at);
    if (p) this.floats.show(t, p);
  }

  /** Vườn mới từ thao tác ngoài vườn (rắc thóc trừ 1 Lúa — R-NONG-2). */
  adopt(g: Garden): void {
    this.g = g;
    this.redraw();
  }

  private project(at: THREE.Vector3): { x: number; y: number } | null {
    const cam = this.camera;
    if (!cam) return null;
    const v = this.v.copy(at).project(cam);
    if (v.z > 1) return null;
    return { x: ((v.x + 1) / 2) * window.innerWidth, y: ((1 - v.y) / 2) * window.innerHeight };
  }

  /** Bảng vườn / cửa hàng đang mở → nhân vật đứng yên, không joystick (đặc tả "Vườn rau", R-VUON-14). */
  get active(): boolean {
    return this.shop.isOpen || this.cho.isOpen;
  }

  /** Mở bảng Chợ quê ở tab sạp [sap] (thoại NPC sạp — R-LANG-5); mã sạp lạ → `false`. */
  openCho(sap: unknown): boolean {
    if (!laSapCho(sap)) return false;
    this.work.closeRing();
    this.d.onOpen();
    this.cho.open(sap);
    return true;
  }

  /** Chạm cảnh khi bảng mở → đóng bảng; `true` = đã nhận chạm. Bảng đóng: chạm luống → vòng công cụ (V-73). */
  tap(point?: { x: number; z: number } | null): boolean {
    if (this.shop.isOpen || this.cho.isOpen) {
      this.shop.close();
      this.cho.close();
      return true;
    }
    const a = this.work.tapAt(point ?? null);
    const b = this.rice?.work.tapAt(point ?? null) ?? false;
    return a || b;
  }

  /** Nút quay lại / Esc: đóng hộp xác nhận / cửa hàng / bảng; `true` = đã xử lý. */
  back(): boolean {
    return this.active ? this.tap() : this.work.back() || !!this.rice?.work.back();
  }

  /** Phím 1…6: ô vòng công cụ / loại hạt trong lưới (V-73); vòng đóng → `false`. */
  key(n: number): boolean {
    return !this.active && (this.work.key(n) || !!this.rice?.work.key(n));
  }

  /** Phím E: gần luống (< 1,6 m) → mở vòng công cụ luống đó; không → `false` (E về việc khác). */
  use(): boolean {
    return !this.active && (this.work.use() || !!this.rice?.work.use());
  }

  /** Chạm cảnh cần dò luống (vòng công cụ): trong vườn, hoặc vườn không rào — chạm luống từ xa tự đi tới (V-82). */
  get picks(): boolean {
    return this.work.picks || !!this.rice?.work.picks;
  }

  /** Vườn đang có (sau `load`). */
  get state(): Garden {
    return this.g;
  }

  private get now(): number {
    return Date.now();
  }

  /** Hệ số lớn nhanh chỉ ở ví thử — Flutter kiểm giờ thật. */
  private get speed(): number {
    return this.d.trial ? this.d.speed : 1;
  }

  /**
   * Nạp vườn đã lưu (R-VUON-1). [arrive] = vừa vào Nhà của ta → có luống chín thì dòng thông tin "Vườn rau: n luống đã chín"
   * (R-VUON-6); nạp lại sau `resume` (Tạp hoá vừa bán hạt) thì không báo lại.
   */
  async load(arrive = true): Promise<void> {
    const t = this.d.trial;
    if (t) this.g = t.wallet.garden;
    else {
      const g = await getGarden();
      this.readOnly = g === null;
      this.g = g ?? freshGarden();
    }
    this.redraw();
    const ripe = ripeCount(this.g, this.now, this.speed);
    if (arrive && ripe > 0) baoTin(ripeText(ripe), (s) => hinhImg('dau-lap-lanh', s)); // R-VUON-6 (V-201)
  }

  /**
   * Mỗi khung (sau `update`): vòng công cụ neo theo luống, nhãn / nút "Bán" ở chỗ đứng khi vòng đóng, hàng dấu luống, ẩn khi
   * bận (R-VUON-2). [busy] theo đặc tả (trang trí, bản đồ, thoại, ngồi, màn Flutter, màn tải).
   */
  frame(camera: THREE.Camera, busy: GardenBusy, dt = 0): void {
    this.camera = camera;
    const free = gardenHudShown(busy) && !this.active;
    if (!gardenHudShown(busy) && this.shop.isOpen) this.shop.close();
    this.busyNow = !gardenHudShown(busy) || this.active;
    this.shopBtn.set(shopBtnShown(free, this.noShopBtn)); // nút giỏ mép phải (R-VUON-14)
    this.sound?.setMuted(busy.covered || busy.loading);
    const ring = free ? this.work.ring() : null;
    const i = ring ? this.d.garden.plots.findIndex((p) => p.id === ring.plot) : -1;
    const riceRing = free && !ring ? (this.rice?.ringFrame(camera) ?? null) : null;
    this.ring.render(
      riceRing ?? {
        view: ring ? { ...ring, grid: ring.grid ? seedCards(this.g) : null } : null,
        anchor: ring ? this.ringAnchor(i) : null,
        target: ring ? this.screenOf(i, 0) : null,
        corners: ring ? this.cornersOf(i, camera) : null,
      },
      dt,
    );
    // gợi ý thao tác (V-201): trong rào, vòng đóng → "E Mở vòng · Click Chọn luống" (cảm ứng "Chạm luống để chăm"); vòng mở → "1–6 Chọn · Esc Đóng"
    datGoiY('vuon', !free ? null : ring ? 'vuonVong' : riceRing ? 'ruongVong' : this.work.inFence ? 'vuon' : null);
    this.rice?.frameLabel(camera, this.g, this.player, free && !ring && !riceRing);
    const s = free && !ring ? this.spot() : null;
    this.hud.set(s, s ? this.anchorOf(s) : null);
    this.hud.follow(camera);
    const fertLit = ring?.slots.some((x) => x.id === 'phan' && x.lit) ?? false;
    this.hud.marksFollow(camera, this.markList(ring?.plot ?? null, fertLit), !(busy.covered || busy.loading || busy.map));
  }

  /** Mỗi khung: vị trí người chơi (tìm luống gần); mỗi giây vẽ lại dáng nếu đổi. */
  update(dt: number, player: { x: number; z: number }): void {
    this.player = player;
    this.d.garden.crops.tick(dt); // nảy khi luống đổi dáng (cây chum)
    this.work.update(dt, player, this.busyNow, this.ripeIdx);
    this.rice?.update(dt, player, this.busyNow);
    this.acc += dt;
    if (this.acc < TICK_S) return;
    this.acc = 0;
    this.redraw();
  }

  private redraw(): void {
    const { garden } = this.d;
    const now = this.now;
    const shows: (PlotShow | null)[] = garden.plots.map((p) => {
      const st = plotState(this.g, p.id, now, this.speed);
      const crop = plotOf(this.g, p.id).crop;
      return crop && st !== 'trong' ? { crop, stage: st as CropStage } : null;
    });
    garden.crops.show(shows);
    // đất khô / ẩm, sâu, cỏ (R-VUON-5/10/11 — V-73); sâu / cỏ đang bay khỏi luống giữ ẩn tới khi luật ghi xong
    const doing = this.work.doing;
    const looks = garden.plots.map((p) => plotLook(this.g, p.id, now, this.speed));
    looks.forEach((l, i) => garden.beds.setSoil(i, l.soil));
    garden.pests.show(
      looks.map((l, i) => {
        const hide = doing?.i === i && doing.popped;
        return {
          bug: l.bug && !(hide && doing.work === 'bat'),
          weeds: hide && doing.work === 'nho' ? 0 : l.weeds,
        };
      }),
    );
    // vừa chín lúc đang ở vườn → nảy + "ting" (lần vẽ đầu không tính)
    const first = this.stages.length === 0;
    shows.forEach((s, i) => {
      const was = this.stages[i];
      if (!first && s?.stage === 'chin' && was !== 'chin' && was != null) {
        garden.crops.bounce(i);
        this.sound?.play('ting');
      }
    });
    this.stages = shows.map((s) => s?.stage ?? null);
    this.ripeIdx = shows.flatMap((s, i) => (s?.stage === 'chin' ? [i] : []));
    this.rice?.redraw(this.g);
  }

  /** Việc ở chỗ đứng (R-VUON-2): nhãn luống đang lớn gần nhất; không gần gì → `null`. */
  spot(): GardenSpot | null {
    const { x, z } = this.player;
    return pickSpot(this.g, nearestPlot(this.d.garden.plots, x, z), this.now, this.speed);
  }

  /** Điểm neo: trên luống đang lớn. */
  private anchorOf(s: GardenSpot): THREE.Vector3 {
    const { garden } = this.d;
    const i = garden.plots.findIndex((p) => p.id === s.plot);
    const p = garden.plots[i];
    return this.anchor.set(p.x, garden.beds.topY(i) + PLOT_ANCHOR_Y, p.z);
  }

  /** Tâm vòng: đỉnh cây (≥ 0,6 m trên mặt luống) rồi dịch lên một bán kính vòng → vòng nổi trên cây, không che cây / người. */
  private ringAnchor(i: number): { x: number; y: number } | null {
    const p = this.screenOf(i, ringLiftM(this.d.garden.crops.topOf(i)));
    return p && { x: p.x, y: p.y - RING_SIZES.outer - RING_GAP_PX };
  }

  /** Điểm màn của tâm mặt luống [i] (+ [up] m); ra sau camera → `null`. */
  private screenOf(i: number, up: number): { x: number; y: number } | null {
    const cam = this.camera;
    const p = this.d.garden.plots[i];
    if (!cam || !p) return null;
    const v = this.v.set(p.x, this.d.garden.beds.topY(i) + up, p.z).project(cam);
    if (v.z > 1) return null;
    return { x: ((v.x + 1) / 2) * window.innerWidth, y: ((1 - v.y) / 2) * window.innerHeight };
  }

  /** 4 góc mặt luống [i] trên màn (viền vàng khi vòng mở). */
  private cornersOf(i: number, camera: THREE.Camera): { x: number; y: number }[] | null {
    const p = this.d.garden.plots[i];
    if (!p) return null;
    const half = this.d.spec.size / 2;
    const y = this.d.garden.beds.topY(i);
    const out: { x: number; y: number }[] = [];
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const v = this.v.set(p.x + dx * half, y, p.z + dz * half).project(camera);
      if (v.z > 1) return null;
      out.push({ x: ((v.x + 1) / 2) * window.innerWidth, y: ((1 - v.y) / 2) * window.innerHeight });
    }
    return out;
  }

  /** Hàng dấu từng luống trong tầm 25 m (≤ 3 — sâu · cỏ · khô; chín một mình; "bón được" ở luống đang mở vòng). */
  private markList(open: string | null, fertLit: boolean): (MarkAt | null)[] {
    const { x, z } = this.player;
    const now = this.now;
    this.d.garden.plots.forEach((p, i) => {
      const dist = Math.hypot(p.x - x, p.z - z);
      if (dist > MARK_RANGE) {
        this.marks[i] = null;
        return;
      }
      const ripe = plotState(this.g, p.id, now, this.speed) === 'chin';
      const badges = plotBadges(plotLook(this.g, p.id, now, this.speed), ripe, fertLit && p.id === open, dist > MARK_FULL);
      this.marks[i] = { x: p.x, y: this.d.garden.beds.topY(i) + MARK_Y, z: p.z, badges };
    });
    if (this.rice) this.rice.marks(this.g, this.player).forEach((m, k) => (this.marks[this.d.garden.plots.length + k] = m)); // dấu thửa ruộng
    return this.marks;
  }

  /* ---------- thao tác từ HUD ---------- */

  /** Mở cửa hàng gia viên (R-VUON-14): vòng công cụ đóng, nhân vật đứng yên. */
  private openShop(): void {
    this.work.closeRing();
    this.d.onOpen();
    this.shop.open();
  }

  /** Mua [count] hạt / bao phân ở cửa hàng (R-VUON-9 — luật + giá ở `vuon.ts` / Flutter `gardenAct buy`). */
  private async buy(entry: ShopEntry, count: number): Promise<boolean> {
    const c = seedCrop(entry);
    const r = await this.act(c ? { act: 'buy', crop: c.id, count } : { act: 'buy', item: FERT_ITEM, count });
    return !!r?.ok;
  }

  /**
   * Bán ở tab Bán (R-VUON-7, R-NONG-7): thẻ → 1 cái (nông sản vườn theo trần / sản phẩm nông trại); `null` = "Bán hết" cả hai.
   */
  private async sellCard(card: SellCard | null): Promise<boolean> {
    if (!card) {
      const r = await this.act({ act: 'sell', crop: null });
      const f = this.farm ? await this.farm.sell(null) : false;
      return !!r?.ok || f;
    }
    if (card.farm) return (await this.farm?.sell(card.id as NongProduct, 1)) ?? false;
    return !!(await this.act({ act: 'sell', crop: card.id as CropId, count: 1 }))?.ok;
  }

  /** Làm một thao tác: ví thử tự tính; có Flutter → `gardenAct`. Được → vẽ lại + báo ví HUD. */
  async act(a: GardenAct): Promise<GardenResult | null> {
    if (this.busy) return null;
    const t = this.d.trial;
    let r: GardenResult | null;
    let balance = 0;
    if (t) {
      const out = gardenTrialAct(t.wallet, a, this.now, this.speed);
      t.update(() => out.wallet);
      r = out.result;
      balance = out.wallet.coins;
    } else if (this.readOnly) {
      r = { ok: false, reason: 'locked', short: 0 };
    } else {
      this.busy = true;
      const reply = await this.d.bridge.gardenAct(a);
      this.busy = false;
      r = reply;
      balance = reply?.balance ?? 0;
    }
    if (r?.ok) {
      this.g = r.garden;
      this.redraw();
      if (a.act === 'weed') this.farm?.weeded(); // nhổ cỏ → +1 Cỏ khô (R-NONG-5)
      if (r.amount !== 0) this.d.coins(r.amount, this.label(a, r.amount), balance);
    }
    return r;
  }

  /** Nhãn ví (R-TIEN-5): hạt / bán. */
  private label(a: GardenAct, amount: number): string {
    if (a.act === 'sell') return sellLabel(amount);
    if (a.act !== 'buy') return `${amount}`;
    if ('item' in a) return fertLabel(a.count ?? 1);
    const c = cropOf(a.crop);
    return c ? seedLabel(c, a.count ?? 1) : `${amount}`;
  }
}
