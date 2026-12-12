/**
 * Ghép nông trại Nhà của ta (R-NONG-1…8 — thiết kế 2026-11-18.11, concept `design/concept/nong-trai-nha/`): nạp nông trại
 * (`getNong`; không Flutter → ví thử, R-TIEN-7), bật / tắt vật trong cảnh theo trạng thái (thóc, trứng, cỏ, sữa, dây giàn),
 * nút nổi ở công trình gần nhất (`ui/nongHud.ts`, phím E), câu cá (đi tới đệm, ngồi — V-123 — phao nhấp → chìm → "Giật cần!"; con trong ao — V-130),
 * bảng ao (chạm ao / nút "Xem ao" ở biển — R-NONG-9: lưới cá, thẻ tiến độ lớn từng con khi lướt / chạm — V-144), thùng thức ăn chung
 * (chạm thùng / nút "Thùng thức ăn" — R-NONG-14, V-145) + thẻ gà / bò con khi chạm / lướt (`vatNuoiThe.ts` — R-NONG-15), Cửa hàng nông trại + Kho nông trại (2 nút mép phải —
 * R-NONG-11/12/13, V-131: mua vật nuôi / cá giống / thức ăn cá, chạm con trong kho = thả vào sân gà / chuồng bò / ao), thao tác `nongAct`
 * rồi báo ví / báo nhận món · lỗi (`ui/thongBao.ts`, V-201) / chữ nổi qua HUD vườn (`homeGarden.ts`), bán ở cửa hàng gia viên (móc `attachFarm`). File gốc như
 * `haiMang.ts` — `main.ts` tạo ở cảnh có vườn / nông trại (V-137: nông trại là cảnh riêng `nong-trai`; ở sân nhà không có công
 * trình 3D — chỉ móc cửa hàng gia viên + nhổ cỏ → cỏ khô). Thử trên Console: `__hocXaNong.state()`, `.bam()`.
 */
import * as THREE from 'three';
import type { TrialStore } from './bridge/browserStore';
import { getNong, type FlutterBridge } from './bridge/flutterBridge';
import type { HomeGarden } from './homeGarden';
import type { PlayerController } from './player/controller';
import type { AnimalKind, Farm3D } from './scene/nongTrai';
import { BangAoCa } from './ui/bangAoCa';
import { CamCauHop } from './ui/camCauHop';
import { CuaHangNongPanel } from './ui/cuaHangNongPanel';
import { baoLoi, baoNhan, baoTin } from './ui/thongBao';
import { datGoiY } from './ui/goiY';
import { itemPicture } from './ui/nongArt';
import { goodImg } from './ui/khoNongArt';
import { KhoNongButtons } from './ui/khoNongButtons';
import { KhoNongPanel } from './ui/khoNongPanel';
import { NongHud } from './ui/nongHud';
import { ThungThucAn } from './thungThucAn';
import { VatNuoiThe } from './vatNuoiThe';
import { VuotVe } from './vuotVe';
import { chaoVe, DatDiDao } from './datDiDao';
import { boughtSub, farmBuyLabel, goodName, releasedText, releaseRefusedText, shortText } from './zones/khoNong';
import { addHay, freshNong, NONG_NAMES, penReady, penReadyCount, vineStage, type Animal, type FarmGood, type NongAct, type NongProduct, type NongResult, type NongState } from './zones/nong';
import { FEEDS, justAte, settleNong, type Feed } from './zones/nongNo';
import { pondView } from './zones/aoCa';
import { castPhase, doneFloat, FEEDER_TAP, farmButton, LOCK_ASK, SIGN_TAP, farmSpotAt, farmStoreRows, fishSpotAt, fishTick, rectDist, refuseToast, type FarmSpot, type FishPhase } from './zones/nongHud';
import { sellLabel } from './zones/vuonHud';
import { nongTrialAct, nongTrialStart } from './zones/walletRules';

export interface NongTraiDeps {
  /** công trình 3D của cảnh nông trại; `null` = cảnh không có: không nút nổi / câu / bảng ao. V-335: khu nhà = chuồng (không ao), ao làng = chỉ ao */
  farm: Farm3D | null;
  /** khu chuồng trong cảnh [x0, z0, x1, z1] (V-335 — khu nhà gộp nông trại): đứng trong → cột Cửa hàng nông trại + Kho, ẩn nút Cửa hàng gia viên; `null` = cả cảnh */
  farmZone?: readonly [number, number, number, number] | null;
  garden: HomeGarden;
  bridge: FlutterBridge;
  trial: TrialStore | null;
  /** hệ số lớn nhanh `?vuon=` (chỉ ví thử — giàn) */
  speed: number;
  player: PlayerController;
  /** kho mở / đóng → ẩn người + camera bao quát (V-147, R-NONG-12) */
  overview?(on: boolean): void;
  /** số dư Văn tiền hiện tại (thẻ Cửa hàng nông trại) */
  balance(): number;
  coins(amount: number, label: string, balance: number): void;
  /** camera bám nhân vật (dắt đi dạo: chạm chỉ báo → camera quay về con — R-NONG-20) */
  cam?: { yaw: number };
}

const ANCHOR_Y = 1.6;
/** dáng ngồi khi câu ở đệm (V-123): Ngồi nghỉ xếp bằng có sẵn (R-BIEU-2) — đi / kéo joystick là đứng dậy */
const SIT_EMOTE = 'ngoi-nghi';

export class NongTrai {
  private s: NongState = freshNong();
  private readOnly = false;
  private busy = false;
  private fish: FishPhase = { kind: 'idle' };
  private spot: FarmSpot | null = null;
  /** chỗ câu đang đứng gần (chỉ số `farm.fishing`, −1 = không) / chỗ đang thả phao / có đang ngồi đệm câu */
  private near = -1;
  private fishAt = 0;
  private fishSit = false;
  private readonly hud: NongHud;
  private readonly ao: BangAoCa;
  /** hộp "Cấm câu để cá lớn?" (R-NONG-16) */
  private readonly ask = new CamCauHop(LOCK_ASK);
  private aoPage = 0;
  private aoClock = 0;
  private readonly anchor = new THREE.Vector3();
  /** Cửa hàng + Kho nông trại + 2 nút mép phải — chỉ cảnh có công trình nông trại */
  private shop: CuaHangNongPanel | null = null;
  private kho: KhoNongPanel | null = null;
  private btns: KhoNongButtons | null = null;
  /** thùng thức ăn chung + thẻ gà / bò con (V-145) */
  private thung: ThungThucAn | null = null;
  private the: VatNuoiThe | null = null;
  /** vuốt ve con vật (R-NONG-19 — V-196) */
  private vuot: VuotVe | null = null;
  /** dắt đi dạo (R-NONG-20 — V-225) */
  private dat: DatDiDao | null = null;
  private herdKey = '';

  constructor(private readonly d: NongTraiDeps) {
    this.hud = new NongHud(() => void this.press(), () => this.toggleLock());
    this.ao = new BangAoCa({ close: () => this.ao.close(), page: (n) => this.pageAo(n) });
    d.garden.attachFarm({
      rows: () => farmStoreRows(this.s),
      sell: (item, count) => this.sell(item, count),
      state: () => this.s,
      buy: (item, count) => this.buy(item, count), // Sạp con giống ở chợ quê (R-LANG-5)
      weeded: () => {
        this.s = addHay(this.s, 1); // Flutter / ví thử đã ghi — trang giữ bản sao (R-NONG-5)
        baoNhan({ id: 'co-kho', ten: NONG_NAMES['co-kho'], ve: (s) => itemPicture('co-kho', s) }); // R-NONG-5: bay vào Túi đồ (V-201)
      },
    });
    // thử trên Console: trạng thái, bấm nút, nhảy tới công trình (`toi('ga' | 'bo' | 'ben' | 'ao')`)
    const f = d.farm;
    if (!f) return;
    d.garden.hideShopButton(); // khu nông trại không có nút Cửa hàng gia viên (R-VUON-14); khu nhà: đổi theo chỗ đứng (update)
    if (f.coop && f.pen) this.pens(f, d);
    const fs = f.fishing[0]?.stand;
    const to: Partial<Record<FarmSpot, [number, number]>> = {
      ...(f.coop ? { ga: [f.coop.rect.x1 + 1, (f.coop.rect.z0 + f.coop.rect.z1) / 2] as [number, number] } : {}),
      ...(f.pen ? { bo: [f.pen.trough.x + f.pen.out.x * 1.45, f.pen.trough.z + f.pen.out.z * 1.45] as [number, number] } : {}),
      ...(fs ? { ben: [fs.x, fs.z] as [number, number] } : {}),
      ...(f.pondSign ? { ao: [f.pondSign.rect.x0 - 0.6, (f.pondSign.rect.z0 + f.pondSign.rect.z1) / 2] as [number, number] } : fs ? { ao: [fs.x, fs.z] as [number, number] } : {}),
      ...(f.feeder ? { thung: [(f.feeder.rect.x0 + f.feeder.rect.x1) / 2, f.feeder.rect.z1 + 0.8] as [number, number] } : {}),
    };
    this.sync(); // bỏ đàn mẫu của đặc tả (Canvas 3D) ngay — chưa nạp xong = trống, không con ảo (L-32)
    this.console(f, d, to);
  }

  /** Chuồng + vật nuôi (khu có chuồng): Cửa hàng / Kho nông trại + 2 nút mép phải, thùng thức ăn, thẻ con, vuốt ve, dắt đi dạo. */
  private pens(f: Farm3D, d: NongTraiDeps): void {
    this.shop = new CuaHangNongPanel({ close: () => this.shop?.close(), buy: (item, count) => this.buy(item, count) });
    this.kho = new KhoNongPanel({ close: () => this.kho?.close(), release: (item) => void this.release(item) });
    this.btns = new KhoNongButtons({ shop: () => this.openShop(), kho: () => this.openKho() });
    // thùng thức ăn (V-145): mở → thu cần, đóng bảng khác, ẩn thẻ con
    const beforeOpen = (): void => { this.stopForPanel(); this.shop?.close(); this.kho?.close(); this.the?.hide(); };
    this.thung = new ThungThucAn({ state: () => this.s, garden: d.garden, balance: d.balance, act: (a) => this.act(a), beforeOpen });
    this.the = new VatNuoiThe(f, () => this.s);
    this.vuot = new VuotVe({ farm: f, the: this.the, player: d.player, state: () => this.s, float: (text, at) => d.garden.floatAt({ text, sub: null }, at) });
    this.dat = new DatDiDao({ farm: f, the: this.the, player: d.player, state: () => this.s, column: () => this.btns?.shopEl ?? null, cam: d.cam });
  }

  /** Thử trên Console: trạng thái, bấm nút, nhảy tới công trình (`toi('ga' | 'bo' | 'ben' | 'ao')`). */
  private console(f: Farm3D, d: NongTraiDeps, to: Partial<Record<FarmSpot, [number, number]>>): void {
    Object.assign(window, {
      __hocXaNong: {
        state: () => this.s,
        bam: () => this.press(),
        ao: () => this.openAo(),
        cuaHang: () => this.openShop(),
        khoNong: () => this.openKho(),
        thung: () => this.thung?.open(),
        doVao: (item: Feed, n: number) => this.thung?.drop(item, n),
        con: (k: AnimalKind, i: number) => this.the?.showAt(k, i),
        vuot: (k: AnimalKind, i: number) => this.vuot?.go({ k, i }),
        dat: (k?: AnimalKind, i = 0) => (k ? this.dat?.set({ k, i }) : this.dat?.walking),
        mua: (item: FarmGood, n = 1) => this.buy(item, n),
        spot: () => this.spot,
        nut: () => document.querySelector('#farmBtn:not([hidden]) button')?.textContent ?? null,
        vat: () => f.animals(),
        toi: (k: FarmSpot | [number, number]) => {
          const at = Array.isArray(k) ? k : to[k];
          if (!at) return;
          d.player.position.set(at[0], d.player.position.y, at[1]);
          d.player.snapToGround();
        },
      },
    });
  }

  /** Kho nông trại (túi đồ — R-NONG-8). */
  get store(): NongState['kho'] {
    return this.s.kho;
  }

  /** Bảng nông trại đang mở (ao, kho, cửa hàng, thùng) — bong bóng học từ ẩn (R-VAT-2). */
  get panelOpen(): boolean {
    return this.ask.isOpen || this.ao.isOpen || !!this.kho?.isOpen || !!this.shop?.isOpen || !!this.thung?.isOpen;
  }

  private get now(): number {
    return Date.now();
  }

  private get speed(): number {
    return this.d.trial ? this.d.speed : 1;
  }

  async load(): Promise<void> {
    const t = this.d.trial;
    if (t) {
      t.update((w) => nongTrialStart(w, this.now)); // ví thử chưa có ao → tặng 3 cá (R-NONG-10)
      this.s = t.wallet.nong;
    } else {
      const s = await getNong();
      this.readOnly = s === null;
      this.s = s ?? freshNong();
    }
    this.sync();
    // vừa rời Nông trại lúc đang dắt (R-NONG-20): chữ nổi trên đầu nhân vật khi màn tải đã tan
    if (!this.d.farm) setTimeout(() => chaoVe((text) => baoTin(text)), 1500); // dòng thông tin (V-201)
  }

  /** Phím T: dắt đi dạo / thả về (R-NONG-20). `true` = đã dùng phím. */
  walkKey(): boolean {
    return !!this.dat?.key();
  }

  /** Sắp rời map (qua vòng / bản đồ): đang dắt → nơi đến báo "{Tên} về chuồng rồi" (R-NONG-20). */
  leaving(): void {
    this.dat?.leaving();
  }

  /** Vật trong cảnh theo trạng thái: thóc / cỏ khi có con vừa ăn, trứng / sữa chờ, lớp thức ăn trong thùng, dây giàn (R-NONG-15). */
  private sync(): void {
    const f = this.d.farm;
    if (!f) return;
    const now = this.now;
    const s = settleNong(this.s, now);
    f.setCoop(s.gaLife.some((l) => justAte(l, now)), penReadyCount(s, 'ga') > 0);
    f.setPen(s.boLife.some((l) => justAte(l, now)), penReadyCount(s, 'bo') > 0);
    f.feeder?.set(FEEDS.map((k) => (s.thung[k] ?? 0) > 0) as [boolean, boolean, boolean]);
    f.setPondLock(!!s.camCau);
    const thu = { vit: this.s.thu.vit?.length ?? 0, ngong: this.s.thu.ngong?.length ?? 0, tho: this.s.thu.tho?.length ?? 0 };
    const ca = this.s.pond?.length ?? 0;
    const herd = `${this.s.ga.join(',')}|${this.s.bo}|${thu.vit},${thu.ngong},${thu.tho}|${ca}`;
    if (herd !== this.herdKey) {
      this.herdKey = herd; // con mới thả / câu / bán hiện ngay (R-NONG-13/17); đúng số thật, 0 = trống (L-32)
      f.setHerd(this.s.ga.map((c) => c === 'nau'), this.s.bo, thu);
      f.setPondFish(ca);
    }
    for (const v of ['bau', 'dua-leo'] as const) f.setVine(v, vineStage(this.s, v, this.now, this.speed));
  }

  /** Mỗi khung: công trình gần, nút nổi, câu cá. [hidden] = HUD vườn đang ẩn (trang trí, bản đồ, thoại, ngồi, màn phủ, bảng vườn). */
  update(dt: number, pos: { x: number; z: number }, camera: THREE.Camera, hidden: boolean): void {
    const f = this.d.farm;
    if (!f) return;
    this.d.overview?.(!!this.kho?.isOpen);
    const fish = f.fishing.map((s) => s.rect);
    const area = { coop: f.coop?.rect ?? null, pen: f.pen?.rect ?? null, fish, trellis: f.trellis?.rect ?? null, trellisX: f.trellis ? (f.trellis.rect.x0 + f.trellis.rect.x1) / 2 : 0, sign: f.pondSign?.rect, feeder: f.feeder?.rect };
    const panel = this.ask.isOpen || this.ao.isOpen || !!this.kho?.isOpen || !!this.shop?.isOpen || !!this.thung?.isOpen;
    this.spot = hidden || panel ? null : farmSpotAt(pos, area);
    // khu nhà gộp nông trại (V-335): trong khu chuồng → cột Cửa hàng nông trại + Kho; ở sân → nút Cửa hàng gia viên như cũ (R-VUON-14)
    const z = this.d.farmZone;
    const inFarm = !z || (pos.x >= z[0] && pos.x <= z[2] && pos.z >= z[1] && pos.z <= z[3]);
    if (this.btns) this.d.garden.hideShopButton(inFarm);
    this.btns?.set(inFarm && !hidden && !this.ao.isOpen && !this.shop?.isOpen && !this.thung?.isOpen); // kho mở vẫn thấy 2 nút (như mẫu kho.png)
    this.the?.update(camera, this.now, hidden || panel);
    this.vuot?.update(hidden || panel || !!this.spot || this.fish.kind !== 'idle'); // đứng gần con → thẻ + ô phím E (R-NONG-19)
    this.dat?.update(dt, camera, hidden || panel); // con đang dắt theo sau, nút trên thẻ, dấu chân (R-NONG-20)
    if (this.ao.isOpen && (this.aoClock += dt) >= 1) this.paintAo(); // tiến độ lớn từng con (thẻ cá) theo phút
    this.near = this.spot === 'ben' ? fishSpotAt(pos, fish) : -1;
    // rời chỗ câu / đứng dậy khỏi đệm (joystick) / bị che giữa lúc câu → thu cần, không tính (R-NONG-3)
    if (this.fish.kind !== 'idle' && (this.near !== this.fishAt || (this.fishSit && !this.d.player.emoting))) this.setFish({ kind: 'idle' });
    if (this.fish.kind !== 'idle') {
      const r = fishTick(this.fish, dt);
      if (r.missed) this.d.garden.floatAt({ text: 'Cá đã chạy', sub: null }, this.float());
      this.setFish(r.phase);
    }
    this.sync();
    const b = this.spot ? farmButton(this.spot, this.s, this.now, this.fish, this.speed) : null;
    this.hud.set(b && this.spot ? { ...b, side: b.side?.label, at: this.anchorOf(this.spot) } : null);
    // gợi ý thao tác (V-201): đứng ở đệm câu → "E Câu cá · Space Nhảy"; đang ngồi câu → "E Giật cần · W A S D Thôi câu"
    datGoiY('cau', hidden || panel ? null : this.fish.kind !== 'idle' ? 'cau' : this.spot === 'ben' ? 'benCau' : null);
    this.hud.follow(camera);
  }

  private setFish(p: FishPhase): void {
    this.fish = p;
    this.d.farm?.bobber.set(p.kind === 'idle' ? 'off' : p.kind === 'bite' ? 'bite' : 'float', this.fishAt);
  }

  private float(): THREE.Vector3 {
    const at = this.d.farm?.fishing[this.fishAt]?.float;
    if (!at) return this.anchor;
    return this.anchor.copy(at).setY(at.y + 0.4);
  }

  private anchorOf(s: FarmSpot): THREE.Vector3 {
    const f = this.d.farm;
    if (!f) return this.anchor;
    if (s === 'ga') return f.coop ? this.anchor.copy(f.coop.nest).setY(f.coop.nest.y + 1.2) : this.anchor;
    if (s === 'bo') return f.pen ? this.anchor.copy(f.pen.trough).setY(f.pen.trough.y + ANCHOR_Y) : this.anchor;
    if (s === 'ao') return this.anchor.copy(f.pondSign?.at ?? f.fishing[0].stand);
    if (s === 'thung') return f.feeder ? this.anchor.copy(f.feeder.at) : this.anchor;
    if (s === 'ben') {
      const st = f.fishing[Math.max(0, this.near)].stand;
      return this.anchor.copy(st).setY(st.y + 2.1);
    }
    const r = f.trellis?.roots[s];
    if (!r) return this.anchor;
    return this.anchor.copy(r).setY(r.y + ANCHOR_Y);
  }

  /** Phím E: có nút ở công trình gần → bấm; không → `false` (E về việc khác). */
  use(): boolean {
    if (!this.spot) return this.fish.kind === 'idle' && !!this.vuot?.use(); // không nút công trình: E = vuốt con gần (R-NONG-19)
    void this.press();
    return true;
  }

  /** Bấm nút nổi (R-NONG-2…6). */
  async press(): Promise<void> {
    const spot = this.spot;
    if (!spot || this.busy) return;
    const b = farmButton(spot, this.s, this.now, this.fish, this.speed);
    const f = this.d.farm;
    if (!b.act || !f) return;
    if (b.act === 'view') {
      this.openAo();
      return;
    }
    if (b.act === 'thung') {
      this.thung?.open();
      return;
    }
    if (b.act === 'cast') {
      // đi tới chỗ câu (đầu bến / đệm), quay mặt ra phao; đệm → ngồi xếp bằng (V-123); rồi quăng (cần của đệm hiện ra lúc câu)
      const i = Math.max(0, this.near);
      const s = f.fishing[i];
      const p = this.d.player;
      const go = (): void => {
        this.fishAt = i;
        this.fishSit = s.sit && (p.emoting || p.emote(SIT_EMOTE, Infinity, true));
        this.setFish(castPhase(Math.random()));
      };
      const seated = s.sit && p.emoting && Math.hypot(p.position.x - s.stand.x, p.position.z - s.stand.z) < 0.25;
      if (seated || !p.walkTo(s.stand.x, s.stand.z, s.float.x, s.float.z, go)) go();
      return;
    }
    if (b.act === 'early') {
      this.setFish({ kind: 'idle' });
      this.d.garden.floatAt({ text: 'Sớm quá — cá chạy mất', sub: null }, this.float());
      return;
    }
    if (b.act === 'hook') {
      this.setFish({ kind: 'idle' });
      await this.run(spot, { act: 'fish' });
      return;
    }
    this.d.player.bow(); // cúi người (dáng riêng chưa có — như hái măng)
    await this.run(spot, b.act);
  }

  /**
   * Chạm cảnh: trúng gà / bò con → thẻ con (R-NONG-15); thùng thức ăn (≤ 0,6 m) → bảng thùng (R-NONG-14); ao (mặt nước / bờ) → bảng ao
   * (R-NONG-9). [ground] = điểm đất chạm trúng, ([x], [y]) = điểm màn. `true` = đã nhận chạm.
   */
  tap(ground: THREE.Vector3 | null, x = NaN, y = NaN): boolean {
    const f = this.d.farm;
    if (!f || this.ao.isOpen || this.thung?.isOpen) return false;
    const hit = this.the?.tap(x, y);
    if (hit) {
      if (this.fish.kind === 'idle') this.vuot?.go(hit); // chạm con = thẻ + đi tới vuốt ve (R-NONG-19)
      return true;
    }
    if (ground && f.pondSign && Math.hypot(ground.x - f.pondSign.at.x, ground.z - f.pondSign.at.z) <= SIGN_TAP) {
      this.toggleLock(); // chạm biển "Ao cá" = cấm / mở câu (R-NONG-16)
      return true;
    }
    if (ground && f.feeder && this.thung && rectDist(f.feeder.rect, ground.x, ground.z) <= FEEDER_TAP) {
      this.thung.open();
      return true;
    }
    const p = f.pond;
    if (!ground || !p || Math.hypot(ground.x - p.x, ground.z - p.z) > p.r + 0.8) return false;
    this.openAo();
    return true;
  }

  /** Cấm câu (hỏi "Cấm câu để cá lớn?") / mở câu (không hỏi) — nút nhỏ cạnh "Xem ao" hoặc chạm biển (R-NONG-16). */
  private toggleLock(): void {
    if (this.busy || this.ask.isOpen) return;
    const go = (act: 'cam' | 'mo'): void => void this.run('ao', { act });
    if (this.s.camCau) go('mo');
    else {
      if (this.fish.kind !== 'idle') this.setFish({ kind: 'idle' });
      this.d.player.moveTarget = null;
      this.ask.open(() => go('cam'));
    }
  }

  /** Mở bảng ao; đang câu → thu cần (R-NONG-9). */
  private openAo(): void {
    if (this.fish.kind !== 'idle') this.setFish({ kind: 'idle' });
    this.d.player.moveTarget = null;
    this.aoPage = 0;
    this.ao.open(pondView(this.s, this.now, 0));
    this.aoClock = 0;
  }

  private paintAo(): void {
    this.aoClock = 0;
    const v = pondView(this.s, this.now, this.aoPage);
    this.aoPage = v.page;
    this.ao.set(v);
  }

  private pageAo(delta: number): void {
    this.aoPage = Math.max(0, this.aoPage + delta);
    this.paintAo();
  }

  private async run(spot: FarmSpot, a: NongAct): Promise<void> {
    const parts = a.act === 'take' ? penReady(settleNong(this.s, this.now), a.pen) : []; // chuồng chung: từng loại sản phẩm (R-NONG-17)
    const r = await this.act(a);
    if (!r) return;
    const at = spot === 'ben' ? this.float() : this.anchorOf(spot).clone().setY(this.anchorOf(spot).y - 0.6);
    if (!r.ok) {
      const t = refuseToast(spot, r.reason);
      if (t) baoLoi(t.title, t.sub, (s) => itemPicture(t.item === 'lua' ? 'lua' : t.item, s)); // R-NONG-3: dòng báo lỗi (V-201)
      return;
    }
    // nhận món → báo bay vào Túi đồ (mọi món, kể cả món nông trại — V-201); nhặt chuồng chung: mỗi loại một báo (R-NONG-17)
    const item = a.act === 'take' ? (a.pen === 'ga' ? 'trung' : 'sua') : a.act === 'pick' ? a.vine : a.act === 'fish' ? r.item : undefined;
    const got = parts.length ? parts : item ? [{ item, n: a.act === 'fish' ? 1 : r.got }] : [];
    for (const g of got) baoNhan({ id: g.item, ten: NONG_NAMES[g.item], n: g.n, ve: (sz) => itemPicture(g.item, sz) });
    if (got.length) return;
    const text = doneFloat(a, r.got, r.item);
    if (text) this.d.garden.floatAt({ text, sub: null }, at); // "Đã gieo", "Đã cấm câu", "+n … vào thùng": chữ nổi tại chỗ
  }

  /** Mở Cửa hàng / Kho nông trại (nút mép phải): đang câu → thu cần, nhân vật đứng yên, bảng kia đóng. */
  private stopForPanel(): void {
    if (this.fish.kind !== 'idle') this.setFish({ kind: 'idle' });
    this.d.player.moveTarget = null;
    this.ao.close();
    this.thung?.close();
  }

  private openShop(): void {
    this.stopForPanel();
    this.kho?.close();
    this.shop?.open(this.s, this.d.balance());
  }

  private openKho(): void {
    this.stopForPanel();
    this.shop?.close();
    this.kho?.open(this.s);
  }

  /** Mua [count] món (R-NONG-11, hộp × 1 · × 5 · × 10): ví "−n · {tên}", vật nuôi vào Kho nông trại; thiếu tiền → báo trong quầy. */
  private async buy(item: FarmGood, count: number): Promise<boolean> {
    const r = await this.act({ act: 'buy', item, count });
    if (!r) return false;
    if (r.ok) {
      this.d.coins(r.amount, farmBuyLabel(item, r.amount), r.balance);
      // đã mua: báo nhận món trên quầy, không bay (V-201)
      baoNhan({ id: item, ten: goodName(item), n: r.got ?? count, ve: () => goodImg(item, ''), taiCho: true, lyDo: boughtSub(item) });
    } else baoLoi(r.reason === 'short' ? shortText(r.short ?? 0) : 'Chưa mua được'); // noticeErrNoCoin — dòng báo lỗi
    this.shop?.set(this.s, r.balance);
    return r.ok;
  }

  /** Chạm con vật trong Kho nông trại → thả (R-NONG-13); sân / chuồng / ao đầy → báo, giữ trong kho. */
  private async release(item: Animal): Promise<void> {
    const before = this.s;
    const r = await this.act({ act: 'tha', item });
    if (!r) return;
    this.kho?.tell(r.ok ? releasedText(item) : releaseRefusedText(before, item, r.reason));
    this.kho?.set(this.s);
  }

  /** Bán (cửa hàng gia viên — R-NONG-7): [count] cái (`null` item = hết); xu to "+n Văn tiền" / "Bán nông sản" (V-201). `true` = bán được. */
  private async sell(item: NongProduct | null, count?: number): Promise<boolean> {
    const r = await this.act(count === undefined ? { act: 'sell', item } : { act: 'sell', item, count });
    if (!r?.ok) return false;
    this.d.coins(r.amount, sellLabel(r.amount), r.balance);
    return true;
  }

  /** Một thao tác: ví thử tự tính; có Flutter → `nongAct`. Được → giữ trạng thái mới + vẽ lại. */
  private async act(a: NongAct): Promise<(NongResult & { balance: number }) | null> {
    if (this.busy) return null;
    const t = this.d.trial;
    let r: (NongResult & { balance: number }) | null;
    if (t) {
      const out = nongTrialAct(t.wallet, a, this.now, this.speed);
      t.update(() => out.wallet);
      r = { ...out.result, balance: out.wallet.coins };
    } else if (this.readOnly) {
      return null;
    } else {
      this.busy = true;
      r = await this.d.bridge.nongAct(a);
      this.busy = false;
    }
    if (r?.ok) {
      this.s = r.nong;
      this.sync();
    }
    return r;
  }
}
