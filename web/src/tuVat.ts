/**
 * Ghép học từ vựng từ vật xung quanh (R-VAT-1…7, V-148 — thiết kế 2026-11-21.3, kế hoạch `docs/tasks/2026-11-21-hoc-tu-vat.md`):
 * chỗ gắn từ theo đặc tả (`scene/vatTu.ts`) + đồ trang trí đang đặt → bong bóng / chấm loa (`ui/tuVatBong.ts`), thẻ từ + Nói theo
 * (`ui/theTu.ts`), "nghe rồi tìm" với Mặc Ông (`ui/cuonTim.ts`), Sổ từ (`ui/soTuPanel.ts`). Lưu: Flutter (`getTuVat` / `tuVatAct`)
 * hoặc ví thử (R-TIEN-7). Hình minh hoạ = hình Gemini của từ (`ui/hinh.ts` `hinhTu`, thiết kế 2026-11-21.5) → thiếu thì ảnh chụp
 * chính vật (`anhVat.ts`, V-153) → không có thì pinyin. Nút Sổ từ trên thanh công cụ: chấm son = từ mới
 * nhặt chưa xem (`moi`). Tách khỏi main.ts như walletRoom.ts — main chỉ gọi vài dòng.
 */
import * as THREE from 'three';
import type { AnhVat } from './anhVat';
import type { TrialStore } from './bridge/browserStore';
import type { Npc } from './player/npc';
import { getTuVat, type FlutterBridge } from './bridge/flutterBridge';
import { HOME_SCENE, loadScene, REGION_SCENES } from './scene/loadSpec';
import type { SceneSpec } from './scene/spec';
import { boxNeo, spotGan, spotNeo, type NeoBox, type NeoSource } from './scene/vatNeo';
import { waterSurfaceAt } from './scene/water';
import { decorVat, vatTuSpots, type VatTuSpot } from './scene/vatTu';
import { CuonTim } from './ui/cuonTim';
import { hinhTuUrl } from './ui/hinh';
import { SoTuPanel } from './ui/soTuPanel';
import { TheTu } from './ui/theTu';
import { TuVatBong } from './ui/tuVatBong';
import { DECOR_ITEMS } from './zones/decor';
import type { Dialog, DialogChoice } from './zones/dialogs';
import { maNgayVN } from './zones/gioVN';
import { freshTuVat, nhatLabel, timLabel, tuVatOn, type TuVatAct, type TuVatState } from './zones/tuVat';
import { dauXa, loiMacOng, loiTim, MAC_ONG, macOngCoTim, soTu, tuCoVat, vatQuanh, vatTaiDiem, type NoiTu, type VatPick, type VatSpot } from './zones/tuVatView';
import { tuTheoMa, type Tu } from './zones/tuVung/tu';
import { tuVatTrialAct } from './zones/walletRules';
import { soTuMoi } from './zones/thanhCongCu';
import { trangTu, tuKe } from './zones/soTuTrang';
import { danhSo, phimSo } from './zones/phimTu';
import { dangBanMay } from './input/cheDoNhap';

/** số từ đã nhặt lúc mở Sổ từ lần cuối (chấm son nút Sổ từ — trong máy) */
const SO_TU_XEM_KEY = 'hocXa.soTuXem';

/** Đồ trang trí dời / đặt, model nạp xong, thuyền dập dềnh → tính lại chỗ gắn từ sau mỗi bấy nhiêu giây. */
const DECOR_REFRESH = 0.5;
/** Xong lượt nghe rồi tìm: cuộn còn hiện bấy nhiêu giây (dấu son cuối) rồi cuộn lại. */
const CUON_XONG_GIAY = 3;

/** Món trang trí đang đặt (`PlacedDecor`). */
export interface DecorHere {
  item: string;
  x: number;
  z: number;
  rot: number;
}

export interface TuVatHost {
  spec: SceneSpec;
  groundAt(x: number, z: number): number;
  trial: TrialStore | null;
  bridge: Pick<FlutterBridge, 'tuVatAct'>;
  /** đồ trang trí đang đặt ở cảnh này (Nhà của ta) */
  decorHere(): readonly DecorHere[];
  /**
   * hộp bao thế giới vật mang từ theo khoá chỗ gắn (`World.vatNeo` — L-?1); không có dấu → `null` (theo đặc tả); `parts` = phần
   * thấy được lúc chạy của khu (luống đang có rau)
   */
  neo: NeoSource;
  /** hộp bao thế giới của món trang trí đang đặt (`DecorLayer.boxOf`) */
  decorBox(it: DecorHere): THREE.Box3 | null;
  /** một câu NPC qua khung thoại */
  say(npc: string, text: string, onClose: () => void): void;
  /** xu to "+n Văn tiền" giữa màn (V-201) — [balance] số dư mới */
  coins(amount: number, label: string, balance: number): void;
  /** Sổ từ mở: dừng đi */
  halt(): void;
  /** ảnh chụp chính vật (V-153) — không có (Canvas 3D / thử) → không hình */
  anh?: AnhVat;
  /** NPC trong cảnh: từ chỉ người đi theo NPC (V-202, `NPC_VAT`) — không có → không hiện từ trên NPC */
  npcs?: readonly Npc[];
  /** NPC [id] đang thoại (khung thoại với NPC đó / bong bóng trò chuyện trên đầu) → ẩn từ trên NPC (R-VAT-2) */
  npcNoi?(id: string): boolean;
}

/** Nửa bề ngang NPC (m) — vùng chạm / khoảng tới mép. */
const NPC_R = 0.4;
/** Bong bóng từ trên NPC nâng thêm (m) so với đỉnh đầu — chừa nhãn tên + nút "Nói chuyện" của NPC. */
const NPC_NANG = 1.1;

export interface TuVatFrame {
  dt: number;
  camera: THREE.Camera;
  player: { x: number; z: number };
  /** bong bóng ẩn (R-VAT-2): trang trí, kho / túi / bảng mở, thoại, bài học, bản đồ, ngồi, bàn chơi, màn tải, cưỡi hạc */
  busy: boolean;
}

export class TuVatRoom {
  private s: TuVatState = freshTuVat();
  private readonly specSpots: VatTuSpot[];
  /** từ theo khu (vườn, nước, ao cá, luống chè): neo theo phần tử thấy được gần người chơi mỗi khung (L-?1) */
  private readonly khuSpots: VatTuSpot[];
  /** chỗ gắn cố định (vật + đồ trang trí) */
  private spots: VatSpot[];
  /** mọi chỗ gắn đang có ở khung vừa rồi (cố định + khu có phần thấy được) — từ cho nghe rồi tìm */
  private here: VatSpot[];
  private decorKey = '';
  private decorSpots: VatTuSpot[] = [];
  private decorItems: readonly DecorHere[] = [];
  private decorT = 0;
  private bubbles: VatPick[] = [];
  /** thứ tự số của bong bóng đang hiện (bản máy tính — R-DIEU-9, V-215): số = vị trí + 1, ổn định khi đứng yên */
  private thuTu: string[] = [];
  private readonly bong: TuVatBong;
  private readonly the: TheTu;
  private readonly cuon = new CuonTim();
  private readonly so: SoTuPanel;
  private places: NoiTu[] | null = null;
  /** giây còn hiện cuộn sau khi xong lượt */
  private cuonXong = 0;
  /** tab + mặt Sổ từ đang mở (vẽ lại khi có ảnh mới / sao mới) */
  private soTab: number | null = null;
  private soPage: number | null = null;
  /** số từ đã nhặt lúc xem Sổ từ lần cuối; `null` = chưa biết (lấy lúc nạp) */
  private xem: number | null = docXem();
  /** hình của từ (R-VAT-3): hình Gemini → ảnh chụp vật → `null` (pinyin) */
  private readonly anhOf = (w: string): string | null => hinhTuUrl(w) ?? this.h.anh?.get(w) ?? null;

  constructor(private readonly h: TuVatHost) {
    const all = vatTuSpots(h.spec);
    this.specSpots = all.filter((s) => !s.khu);
    this.khuSpots = all.filter((s) => !!s.khu);
    this.spots = this.specSpots.map((s) => this.lift(s, this.h.neo));
    this.here = this.spots;
    this.bong = new TuVatBong((p) => void this.pick(p));
    this.the = new TheTu({
      said: (t) => void this.doAct({ act: 'noi', id: t.id }),
      openSoTu: () => this.openSoTu(),
      closed: () => {},
    });
    this.so = new SoTuPanel({
      close: () => this.dongSo(),
      pickTab: (i) => this.drawSo(i, 0),
      pickPage: (p) => this.drawSo(this.soTab, p),
      ke: (w, d, per) => tuKe(this.cur.nhat, this.soTab ?? 0, w, d, per),
      trang: (w) => trangTu(this.cur, w, (this.places ??= allPlaces()), this.h.spec.site.name),
      said: (t) => void this.doAct({ act: 'noi', id: t.id }),
    });
    h.anh?.onChange((w) => {
      this.the.setAnh(w, this.anhOf(w));
      if (this.so.isOpen) this.drawSo(this.soTab, this.soPage);
    });
  }

  /** Trạng thái mới nhất (ví thử: bài HTML vừa học đã nhặt từ thẳng vào ví — R-VAT-8). */
  private nhatDs: readonly string[] | null = null;
  private nhatS: ReadonlySet<string> = new Set();
  /** Từ đã nhặt (dấu xa mờ — R-VAT-2); dựng lại chỉ khi danh sách đổi. */
  private nhatSet(): ReadonlySet<string> {
    const ds = this.cur.nhat;
    if (ds !== this.nhatDs) {
      this.nhatDs = ds;
      this.nhatS = new Set(ds);
    }
    return this.nhatS;
  }

  private get cur(): TuVatState {
    return this.h.trial?.wallet.tuVat ?? this.s;
  }

  /** Hình của từ (như Sổ từ) — trang từ của buổi học (R-HANH-3). */
  anhTu(word: string): string | null {
    return this.anhOf(word);
  }

  /** "Giống rồi" ở Nói theo ngoài Sổ từ (buổi học) → sao (R-VAT-4). */
  noiDuoc(t: Tu): void {
    void this.doAct({ act: 'noi', id: t.id });
  }

  /** Sổ từ đang mở (thanh công cụ ẩn như túi đồ — R-THANH-1). */
  get soTuOpen(): boolean {
    return this.so.isOpen;
  }

  /** Chấm son nút Sổ từ: số từ mới nhặt chưa xem (R-THANH-1). */
  get moi(): number {
    return soTuMoi(this.cur.nhat.length, this.xem);
  }

  /** Sổ từ đang mở → nhân vật đứng yên (R-VAT-6). */
  get frozen(): boolean {
    return this.so.isOpen;
  }

  /** Dải "n/N" cho ô Sổ từ trong túi đồ (R-TUI-1). */
  get ribbon(): string {
    return soTu(this.cur, [], '', null).ribbon;
  }

  /** Nạp trạng thái đã lưu (vào cảnh, sau `resume`). */
  async load(): Promise<void> {
    const t = this.h.trial;
    this.s = t ? t.wallet.tuVat : ((await getTuVat()) ?? this.s);
    if (this.xem === null) this.ghiXem(); // lần đầu có chấm: từ nhặt trước đây coi như đã xem
  }

  update(f: TuVatFrame): void {
    this.decorT -= f.dt;
    if (this.decorT <= 0) {
      this.decorT = DECOR_REFRESH;
      this.refreshDecor();
    }
    const show = !f.busy && !this.so.isOpen;
    this.here = [...this.spots, ...this.khuAt(f.player)];
    const { bubbles, dots } = vatQuanh(this.here, f.player.x, f.player.z, this.h.spec.tuVat);
    this.thuTu = show ? danhSo(this.thuTu, bubbles) : [];
    const xep = this.thuTu.flatMap((w) => bubbles.filter((b) => b.word === w));
    this.bubbles = xep;
    // gặp vật lần đầu → chụp ảnh minh hoạ (một lần, ngoài khung — anhVat.ts); từ đã có hình Gemini thì khỏi chụp
    const anh = this.h.anh;
    if (anh) for (const b of bubbles) if (!hinhTuUrl(b.word)) anh.want(b.word, { x: b.spot.x, z: b.spot.z, ground: this.h.groundAt(b.spot.x, b.spot.z), top: b.spot.y, r: b.spot.r });
    // thẻ đóng khi bận hoặc đi xa khỏi vật (R-VAT-3) — trừ thẻ mở từ Sổ từ (không gắn vật, R-VAT-6)
    const word = this.the.word;
    if (word && !this.the.trenSo && (!show || !bubbles.some((b) => b.word === word))) this.the.close();
    const luot = tuVatOn(this.s, maNgayVN(Date.now())).tim;
    const left = new Set(luot ? luot.words.filter((w) => !luot.found.includes(w)) : []);
    this.bong.update(show, xep, dauXa(dots, this.nhatSet()), f.camera, left, dangBanMay());
    if (this.cuonXong > 0) this.cuonXong -= f.dt;
    this.cuon.set(luot && (!luot.paid || this.cuonXong > 0) ? luot : null, show, this.anhOf);
  }

  /** Chạm cảnh ở điểm đất [ground]: trúng vật đang có bong bóng → như chạm bong bóng; thẻ đang mở → đóng. `true` = đã dùng chạm. */
  tap(ground: { x: number; z: number } | null): boolean {
    const hit = ground ? vatTaiDiem(this.bubbles, ground.x, ground.z) : null;
    if (hit) {
      void this.pick(hit);
      return true;
    }
    if (this.the.isOpen) {
      this.the.close();
      return true;
    }
    return false;
  }

  /**
   * Phím học từ trên bản máy tính (R-DIEU-9) — Keyboard hỏi trước phím thường; [key] = `KeyboardEvent.key` (`''` = phím giữ lặp).
   * Sổ từ mở → phím của sổ; thẻ từ mở → phím của thẻ; còn lại phím số 1…9 ([code] Digit / Numpad) mở bong bóng số đó (V-215). Thẻ /
   * sổ mở thì nuốt phím đi / hành động (cả phím giữ lặp). `true` = đã dùng phím. Ô nhập chat đang gõ: Keyboard không hỏi tới đây.
   */
  key(key: string, shift: boolean, code = ''): boolean {
    if (!dangBanMay()) return false;
    const k = key.toLowerCase();
    if (this.so.isOpen && !this.the.isOpen) return k === '' || this.so.key(k, shift);
    if (this.the.isOpen) {
      if (k === '' || this.the.key(k)) return true;
    }
    if (this.the.isOpen) return false;
    const n = phimSo(k, code);
    const p = n ? this.bubbles[n - 1] : undefined;
    if (!p) return false;
    void this.pick(p);
    return true;
  }

  /** Đóng Sổ từ (bấm lại nút Sổ từ / phím J). */
  closeSoTu(): void {
    this.dongSo();
  }

  /** Nút quay lại / Esc: trang từ của Sổ từ (về lưới), rồi Sổ từ, rồi thẻ từ. */
  back(): boolean {
    if (this.so.xemTu) {
      this.so.quayLai();
      return true;
    }
    if (this.so.isOpen) {
      this.dongSo();
      return true;
    }
    if (this.the.isOpen) {
      this.the.close();
      return true;
    }
    return false;
  }

  /** Thoại Mặc Ông thêm "Chơi nghe rồi tìm" (R-VAT-5); NPC khác → `undefined`. */
  dialog(npcId: string, base: Dialog | undefined): Dialog | undefined {
    return npcId === MAC_ONG && base ? macOngCoTim(base) : undefined;
  }

  handles(c: DialogChoice | undefined): boolean {
    return c?.action === 'vat';
  }

  /** "Chơi nghe rồi tìm": giao lượt mới (từ có vật ở cảnh này) / nhắc còn mấy vật / hẹn mai. */
  act(_c: DialogChoice): void {
    const l = loiTim(tuVatOn(this.s, maNgayVN(Date.now())), tuCoVat(this.here));
    this.h.say(MAC_ONG, loiMacOng(l), () => {});
    if (l.kind === 'giao') void this.doAct({ act: 'nhan', words: l.words });
  }

  /** Mở Sổ từ (R-VAT-6) — cấp thấp nhất còn từ chưa nhặt, mặt có ô chưa nhặt đầu tiên. Đang mở (nút "Sổ từ" trên thẻ) → giữ trang. */
  openSoTu(): void {
    this.the.close();
    if (this.so.isOpen) return;
    this.h.halt();
    this.drawSo(null, null);
    this.so.show(true);
    this.ghiXem();
  }

  /** Đóng Sổ từ. */
  private dongSo(): void {
    this.so.show(false);
  }

  private drawSo(tab: number | null, page: number | null): void {
    this.places ??= allPlaces();
    this.s = this.cur;
    const v = soTu(this.s, this.places, this.h.spec.site.name, tab, page, this.so.perFace);
    this.soTab = v.tab;
    this.soPage = v.page;
    this.so.render(v, this.anhOf);
  }

  private ghiXem(): void {
    this.xem = this.cur.nhat.length;
    try {
      localStorage.setItem(SO_TU_XEM_KEY, String(this.xem));
    } catch {
      /* bị chặn → chỉ trong phiên */
    }
  }

  /** Chạm bong bóng / vật: phát âm + thẻ từ; lần đầu nhặt (+2); thuộc lượt nghe rồi tìm → đóng dấu (R-VAT-3, R-VAT-5). */
  private async pick(p: VatPick): Promise<void> {
    const t = tuTheoMa(p.word);
    if (!t) return;
    this.the.open(t, this.s.noi.includes(t.id), this.anhOf(t.id));
    if (!this.s.nhat.includes(t.id)) await this.doAct({ act: 'nhat', id: t.id });
    const luot = tuVatOn(this.s, maNgayVN(Date.now())).tim;
    if (luot && luot.words.includes(t.id) && !luot.found.includes(t.id)) await this.doAct({ act: 'tim', id: t.id });
  }

  /** Một thao tác: ví thử tự tính; có Flutter → `tuVatAct`. Thưởng → ví HUD. */
  private async doAct(a: TuVatAct): Promise<void> {
    const t = this.h.trial;
    let res: { ok: true; tuVat: TuVatState; amount: number } | { ok: false } | null;
    let balance = 0;
    if (t) {
      const r = tuVatTrialAct(t.wallet, a, Date.now());
      t.update(() => r.wallet);
      res = r.result;
      balance = r.wallet.coins;
    } else {
      const r = await this.h.bridge.tuVatAct(a);
      res = r;
      balance = r?.balance ?? 0;
    }
    if (!res?.ok) return;
    this.s = res.tuVat;
    if (this.so.isOpen) this.drawSo(this.soTab, this.soPage); // sao mới trên ô / trang từ
    if (a.act === 'tim' && res.tuVat.tim?.paid && res.amount > 0) this.cuonXong = CUON_XONG_GIAY;
    if (res.amount > 0) this.h.coins(res.amount, a.act === 'tim' ? timLabel(res.amount) : nhatLabel(res.amount), balance);
  }

  /** Chỗ gắn theo hình thật: vật cảnh (model nạp xong / thuyền động) + món trang trí (dời / xoay / đặt / cất). */
  private refreshDecor(): void {
    const items = this.h.decorHere();
    const key = items.map((i) => `${i.item}@${i.x},${i.z},${i.rot}`).join('|');
    if (key !== this.decorKey) {
      this.decorKey = key;
      this.decorSpots = decorVat(items);
      this.decorItems = items;
    }
    const decor = {
      get: (k: string): NeoBox | null => {
        const it = this.decorItems[Number(k.slice('decor:'.length))];
        const b = it ? this.h.decorBox(it) : null;
        return b ? boxNeo(b) : null;
      },
    };
    this.spots = [...this.specSpots.map((s) => this.lift(s, this.h.neo)), ...this.decorSpots.map((s) => this.lift(s, decor))];
  }

  /** Từ theo khu ở chỗ người chơi: phần tử thấy được gần nhất; khu không có gì thấy được (luống trống) → bỏ (R-VAT-2, L-?1). */
  private khuAt(player: { x: number; z: number }): VatSpot[] {
    const out: VatSpot[] = [];
    for (const s of this.khuSpots) {
      const n = spotGan(s, player, this.neoKhu, this.h.groundAt, this.surfaceAt);
      if (n) out.push(n);
    }
    return out;
  }

  /** cao đầu NPC trên chân (m), đo một lần lúc NPC hiện (model nạp xong) */
  private readonly npcCao = new Map<string, number>();

  /** Nguồn neo cho từ theo khu: thêm phần lúc chạy của NPC (`npc:<id>` — đi theo NPC, ẩn khi thoại / NPC ẩn — V-202). */
  private readonly neoKhu: NeoSource = {
    get: (k) => this.h.neo.get(k),
    parts: (k) => (k.startsWith('npc:') ? this.npcParts(k.slice('npc:'.length)) : (this.h.neo.parts?.(k) ?? null)),
  };

  private npcParts(id: string): NeoBox[] {
    const n = this.h.npcs?.find((x) => x.id === id);
    if (!n || !n.root.visible || this.h.npcNoi?.(id)) return [];
    const p = n.root.position;
    let cao = this.npcCao.get(id);
    if (cao === undefined) {
      const b = new THREE.Box3().setFromObject(n.root);
      if (b.isEmpty()) return [];
      cao = b.max.y - p.y;
      this.npcCao.set(id, cao);
    }
    return [{ x: p.x, z: p.z, top: p.y + cao + NPC_NANG, r: NPC_R }];
  }

  private readonly surfaceAt = (x: number, z: number): number | null => waterSurfaceAt(this.h.spec.water, x, z, this.h.groundAt);

  private lift(s: VatTuSpot, neo: { get(key: string): NeoBox | null }): VatSpot {
    return spotNeo(s, s.key ? neo.get(s.key) : null, this.h.groundAt);
  }
}

/** Từ có vật ở từng cảnh (đặc tả + đồ trang trí đặt được ở đó) — tab Sổ từ theo nơi (R-VAT-6). Tính lúc mở Sổ từ lần đầu. */
function allPlaces(): NoiTu[] {
  return [HOME_SCENE, ...REGION_SCENES].map((id) => {
    const sp = loadScene(id).spec;
    const where = sp.decorArea?.where;
    const decor = where ? decorVat(DECOR_ITEMS.filter((i) => i.where === where).map((i) => ({ item: i.id, x: 0, z: 0 }))) : [];
    return { name: sp.site.name, words: tuCoVat([...vatTuSpots(sp), ...decor]) };
  });
}

function docXem(): number | null {
  try {
    const v = localStorage.getItem(SO_TU_XEM_KEY);
    return v === null ? null : Number(v) || 0;
  } catch {
    return null;
  }
}
