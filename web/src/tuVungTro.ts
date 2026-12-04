/**
 * V-324: trÃ² Long Cung Ã´n giÃ¡o trÃ¬nh ã€Šæ–°HSKæ•™ç¨‹4ã€‹ theo bÃ i â€” mÃ n chá»n bÃ i (khÃ´ng khoÃ¡), vÃ¡n 12 lÆ°á»£t chá»‰ tá»« cá»§a bÃ i, khÃ´ng máº¡ng, sao theo
 * % Ä‘Ãºng láº§n Ä‘áº§u, tÃªn trÃ² má»›i (R-TRO-2/3/4/8/19); luáº­t `games/tuVungTro/bai.ts`.
 * GhÃ©p trÃ² tá»« vá»±ng 2D theo vÃ¹ng (V-262, R-TRO-1â€¦9 â€” káº¿ hoáº¡ch `docs/tasks/2026-11-24-tro-cung-ngoc.md`): Ä‘á»©ng gáº§n NPC chá»§ trÃ² / biá»ƒn chá»— vÃ o
 * trÃ² (`troTuVung` cá»§a Ä‘áº·c táº£ cáº£nh) â†’ nÃºt trÃ²n tráº¯ng + nhÃ£n á»Ÿ cá»™t pháº£i (kiá»ƒu nÃºt Cá»­a hÃ ng) â†’ mÃ n chá»n mÃ n 2D â†’ CÃ¢u cÃ¡ / Cua vá»
 * vá» (V-325) / DÃ¢y ngá»c thÃ nh cÃ¢u (V-325) (R-TRO-6/10/11) â†’ háº¿t vÃ¡n
 * lÆ°u sao + thÆ°á»Ÿng sao má»›i (Flutter `troAct` / vÃ­ thá»­) â†’ tháº» káº¿t quáº£. MÃ n trÃ² phá»§ cáº£nh: cáº£nh dá»«ng váº½ (`cover`), app khoÃ¡ ngang
 * (`setOrientation`). CÃ¹ng táº§ng `main.ts` â€” tÃ¡ch cho `main.ts` chá»‰ vÃ i dÃ²ng. Thá»­: `?tro=cau-ca` má»Ÿ tháº³ng, Console `__hocXaTro`.
 * V-263: tiáº¿ng + nháº¡c ná»n + nÃºt nháº¡c / tiáº¿ng (R-TRO-12 â€” `ui/tro/troAm.ts`), luá»“ng káº¿t thÃºc (R-TRO-14), Ä‘Ã³ng bÄƒng + háº¹n giá» cÃ³ khoÃ¡
 * (R-TRO-15): má»—i vÃ¡n má»™t sá»‘ `van` â€” káº¿t quáº£ / háº¹n giá» cá»§a vÃ¡n cÅ© khÃ´ng lá»t sang vÃ¡n má»›i. Láº·n theo tiáº¿ng tÃ¹ vÃ  (R-TRO-16, V-325 â€” mÃ n `tuVungTroLan.ts`): mÃ n thiáº¿u Ã¢m
 * "Äang biÃªn soáº¡n", loa Ä‘á»c Ã¢m tá»« qua `TroAm.docTu` (háº¡ nháº¡c ná»n).
 */
import type { TrialStore } from './bridge/browserStore';
import { getTro, setOrientation, troAct } from './bridge/troBridge';
import { baiDung, chonTuVan, LUOT_VAN, SO_BAI, tuCuaBaiGT } from './games/tuVungTro/bai';
import { nghiaNgan } from './games/tuVungTro/de';
import { chonCauDay } from './games/tuVungTro/dayNgoc';
import { baiDuAm, cauNgheChu } from './games/tuVungTro/lanTuVa';
import { GIAO_TRINH_HSK4 } from './zones/giaoTrinh/hskK4';
import { CuaVeVoCanh } from './tuVungTroCua';
import { LanTuVaCanh } from './tuVungTroLan';
import { DayNgocCanh } from './tuVungTroDay';
import type { KetQuaVan } from './games/tuVungTro/van';
import type { TroTuVungSpec } from './scene/spec';
import { CauChuCanh } from './tuVungTroCau';
import { ChonManCanh } from './tuVungTroVe';
import { CuaHangButton } from './ui/cuaHangButton';
import { ganPhim } from './ui/phimNho';
import { ANH_NUT_TRO, napTroArt, type TroArt } from './ui/tro/troArt';
import { troAm } from './ui/tro/troAm';
import { TroCanvas } from './ui/tro/troCanvas';
import { HenGio, KET_THUC } from './ui/tro/troHieuUng';
import { moHopRoiVan, moTheKetQua, theBienSoan, vienDiem, type TuDong } from './ui/tro/troKetQua';
import { TroNutAm } from './ui/tro/troNutAm';
import type { AmTro } from './ui/tro/troBoAm';
import { GUIDE_RANGE } from './zones/gameGuides';
import { capLuuTro, laTroMa, NHAN_NUT_TRO, TEN_TRO, TRO_MA, troCap, type TroActReply, type TroLuu, type TroMa } from './zones/troLuu';
import { DIEM_TRAN_NGAY, diemLine, diemXem, donDiem } from './zones/diemTro';
import { getDiem } from './bridge/diemBridge';
import { maNgayVN } from './zones/gioVN';
import { napCap, TU_SO, tuTheoMa, type Tu } from './zones/tuVung/tu';
import { troTrialAct } from './zones/walletRules';

export interface TroHost {
  /** vÃ­ thá»­ (khÃ´ng cÃ³ Flutter â€” R-TIEN-7); `null` = cÃ³ Flutter */
  trial: TrialStore | null;
  /** mÃ n trÃ² má»Ÿ: cáº£nh dá»«ng váº½, nhÃ¢n váº­t Ä‘á»©ng yÃªn (R-TRO-1) */
  cover(): void;
  uncover(): void;
}

interface Dang {
  spot: TroTuVungSpec;
  game: TroMa;
  /** tá»« cá»§a tá»«ng bÃ i giÃ¡o trÃ¬nh (chá»‰ sá»‘ 0 = bÃ i 1 â€” R-TRO-2) */
  man: Tu[][];
  /** tiáº¿n Ä‘á»™ Ä‘ang giá»¯; `null` = Flutter báº£n cÅ© (chá»‰ xem, khÃ´ng lÆ°u) */
  luu: TroLuu | null;
}

/** Tá»« cá»§a vÃ¡n Ä‘ang chÆ¡i theo thá»© tá»± cÃ¢u (danh sÃ¡ch tá»« trÃªn tháº» káº¿t quáº£ â€” R-TRO-14). */
interface VanTu {
  tu: Tu[];
}

export class TuVungTro {
  /** má»™t nÃºt má»—i trÃ² (cÃ¹ng chá»— á»Ÿ cá»™t pháº£i â€” chá»‰ nÃºt cá»§a biá»ƒn Ä‘ang Ä‘á»©ng gáº§n hiá»‡n) */
  private readonly btn: Record<TroMa, CuaHangButton>;
  private readonly canvas: TroCanvas;
  private art: TroArt | null = null;
  private near: TroTuVungSpec | null = null;
  /** Ã´ phÃ­m E trÃªn cÃ¡c nÃºt vÃ o trÃ² (R-DIEU-10) */
  readonly phimE: HTMLElement[];
  private dang: Dang | null = null;
  private goThe: (() => void) | null = null;
  /** há»™p "Rá»i vÃ¡n?" Ä‘ang má»Ÿ (gá»¡) */
  private goHop: (() => void) | null = null;
  /** lá»›p DOM cá»§a mÃ n chá»n mÃ n (viÃªn Ä‘iá»ƒm, tháº» "Äang biÃªn soáº¡n") */
  private goChonMan: (() => void) | null = null;
  /** Ä‘iá»ƒm cá»§a trÃ² Ä‘ang má»Ÿ (viÃªn Ä‘iá»ƒm mÃ n chá»n mÃ n â€” R-DIEM-7); `null` = chÆ°a biáº¿t */
  private diem: { tong: number; homNay: number } | null = null;
  private rand: () => number = Math.random;
  private dangChoi: { thuTra(dung: boolean): void; tienDo(): [number, number] } | null = null;
  private readonly am = troAm();
  private readonly hen = new HenGio();
  /** sá»‘ vÃ¡n: tÄƒng má»—i láº§n vÃ o vÃ¡n / rá»i vÃ¡n â€” káº¿t quáº£ chá» cá»§a vÃ¡n cÅ© bá» (R-TRO-15) */
  private van = 0;
  private vanTu: VanTu | null = null;
  /** tá»« Ä‘Ã£ há»i theo trÃ² + bÃ i trong láº§n má»Ÿ trÃ² nÃ y (Æ°u tiÃªn tá»« chÆ°a há»i â€” R-TRO-4; khÃ´ng Ã´n láº¡i tá»« sai) */
  private daHoi = new Map<string, Set<string>>();
  /** bÃ i chÆ¡i gáº§n nháº¥t theo trÃ² (Tiá»ƒu Máº·c Ä‘á»©ng â€” R-TRO-3) */
  private ganNhat = new Map<TroMa, number>();

  constructor(
    private readonly host: TroHost,
    private readonly spots: readonly TroTuVungSpec[],
  ) {
    this.canvas = new TroCanvas(() => this.art, new TroNutAm(() => this.art, this.am, () => this.canvas.veLai()));
    document.addEventListener('visibilitychange', () => (document.hidden ? this.hen.tam() : this.hen.tiep()));
    this.btn = Object.fromEntries(
      TRO_MA.map((g) => [
        g,
        new CuaHangButton(() => this.near && void this.open(this.near), {
          id: g === 'cau-ca' ? 'troBtn' : `troBtn-${g}`,
          img: ANH_NUT_TRO[g],
          label: NHAN_NUT_TRO[g],
          title: `ChÆ¡i ${TEN_TRO[g]}`,
        }),
      ]),
    ) as Record<TroMa, CuaHangButton>;
    // Ã´ phÃ­m E trÃªn nÃºt vÃ o trÃ² (R-DIEU-10)
    this.phimE = TRO_MA.map((g) => ganPhim(this.btn[g].el.querySelector('button') ?? this.btn[g].el, 'hanhDong'));
    (window as unknown as Record<string, unknown>).__hocXaTro = {
      mo: (game = 'cau-ca') => {
        const s = this.spots.find((x) => x.game === game);
        if (s) void this.open(s);
      },
      dong: () => this.close(),
      /** rng cá»‘ Ä‘á»‹nh cho áº£nh chá»¥p so máº«u */
      seed: (n: number) => this.seed(n),
      /** tráº£ lá»i Ä‘Ãºng / sai á»Ÿ mÃ n Ä‘ang chÆ¡i (cháº¡m cÃ¡, tháº£ cÃ¡ vÃ o hang, báº¯n ngá»c) */
      tra: (dung = true) => this.dangChoi?.thuTra(dung),
      /** [Ä‘Ã£ xong, tá»•ng] cá»§a vÃ¡n Ä‘ang chÆ¡i (áº£nh chá»¥p tá»± Ä‘á»™ng) */
      tienDo: () => this.dangChoi?.tienDo() ?? null,
    };
  }

  /** rng cá»‘ Ä‘á»‹nh (thá»­ / áº£nh chá»¥p so máº«u â€” `?tro-seed=3`). */
  seed(n: number): void {
    let s = n;
    this.rand = () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  }

  /** MÃ n trÃ² Ä‘ang má»Ÿ. */
  get active(): boolean {
    return this.canvas.open;
  }

  /** Má»—i khung: nÃºt vÃ o trÃ² khi Ä‘á»©ng dÆ°á»›i 2,5 m trÆ°á»›c NPC chá»§ trÃ² / biá»ƒn, khÃ´ng báº­n (R-TRO-1). */
  update(o: { x: number; z: number; busy: boolean }): void {
    let best: TroTuVungSpec | null = null;
    if (!o.busy && !this.active) {
      let d = GUIDE_RANGE;
      for (const s of this.spots) {
        const k = Math.hypot(o.x - s.x, o.z - s.z);
        if (k < d) {
          d = k;
          best = s;
        }
      }
    }
    this.near = best;
    for (const g of TRO_MA) this.btn[g].set(best?.game === g);
  }

  /** NÃºt vÃ o trÃ² Ä‘ang hiá»‡n â†’ khoáº£ng cÃ¡ch (m) tá»« (x, z) tá»›i chá»§ trÃ² / biá»ƒn; khÃ´ng â†’ null (phÃ­m E â€” R-DIEU-10). */
  khoangNut(x: number, z: number): number | null {
    return this.near ? Math.hypot(x - this.near.x, z - this.near.z) : null;
  }

  /** PhÃ­m E: vÃ o trÃ² cá»§a nÃºt Ä‘ang hiá»‡n. */
  vaoNut(): boolean {
    if (!this.near) return false;
    void this.open(this.near);
    return true;
  }

  /** Lá»±a chá»n "ChÆ¡i â€¦" trong lá»i chá»§ trÃ² (V-264): má»Ÿ mÃ n chá»n mÃ n cá»§a trÃ² [game] á»Ÿ cáº£nh nÃ y. */
  openGame(game: string): void {
    const s = this.spots.find((x) => x.game === game);
    if (s) void this.open(s);
  }

  /** NÃºt quay láº¡i / Esc: há»™p "Rá»i vÃ¡n?" Ä‘ang má»Ÿ â†’ á»ž láº¡i; giá»¯a vÃ¡n â†’ há»i "Rá»i vÃ¡n?"; cÃ²n láº¡i Ä‘Ã³ng mÃ n trÃ² (R-TRO-1). */
  back(): boolean {
    if (!this.active) return false;
    if (this.goHop) this.oLai();
    else this.yeuCauRoi();
    return true;
  }

  /** Cháº¡m Ã— / Esc: giá»¯a vÃ¡n (chÆ°a háº¿t, chÆ°a cÃ³ tháº» káº¿t quáº£) â†’ há»™p "Rá»i vÃ¡n?" (thiáº¿t káº¿ 2026-12-02.2); khÃ´ng thÃ¬ Ä‘Ã³ng nhÆ° cÅ©. */
  private yeuCauRoi(): void {
    const c = this.dangChoi;
    const d = this.dang;
    if (!c || !d || this.goThe || this.goHop) return this.goHop ? undefined : this.close();
    const [x, y] = c.tienDo();
    const dongTu = d.game === 'dua-ca' ? 'ghÃ©p' : d.game === 'xau-chuoi' ? 'ná»‘i' : d.game === 'mo-ngoc' ? 'láº·n' : 'cÃ¢u';
    this.am.play('tap');
    this.canvas.dongBang('hop', true);
    this.goHop = moHopRoiVan(this.canvas, `Äang ${dongTu} Ä‘Æ°á»£c ${x} / ${y} â€” sao vÃ  Ä‘iá»ƒm sáº½ máº¥t.`, {
      oLai: () => this.oLai(),
      roi: () => this.close(),
    });
  }

  private oLai(): void {
    this.am.play('tap');
    this.goHop?.();
    this.goHop = null;
    this.canvas.dongBang('hop', false);
  }

  /** Má»Ÿ mÃ n chá»n bÃ i cá»§a trÃ² á»Ÿ [spot]; [man] (thá»­ â€” `?tro=cau-ca&man=3`) = vÃ o tháº³ng bÃ i Ä‘Ã³. */
  async open(spot: TroTuVungSpec, man?: number): Promise<void> {
    if (this.active || !laTroMa(spot.game)) return;
    this.host.cover();
    setOrientation('ngang');
    this.canvas.show(() => this.back());
    this.am.nhac(spot.game);
    // DÃ¢y ngá»c tÃ¡ch cÃ¢u theo sá»• cáº¥p 1â€“4 â†’ náº¡p Ä‘á»§ cÃ¡c cáº¥p Ä‘Ã³
    const [art, , luu, diem] = await Promise.all([napTroArt(), Promise.all([1, 2, 3, 4, spot.cap].map(napCap)), this.docLuu(), this.docDiem(spot.game)]);
    this.diem = diem;
    if (!this.canvas.open) return;
    this.art = art;
    this.dang = { spot, game: spot.game, man: GIAO_TRINH_HSK4.map((b) => tuCuaBaiGT(b, tuTheoMa)), luu };
    this.chonMan();
    this.daHoi.clear();
    if (man && man >= 1 && man <= this.dang.man.length && !this.bienSoan(man)) this.choi(man);
  }

  close(): void {
    if (!this.active) return;
    this.am.play('tap');
    this.am.nhac(null);
    this.boVan();
    this.canvas.hide();
    this.dang = null;
    setOrientation(null);
    this.host.uncover();
  }

  /** Äiá»ƒm cá»§a trÃ² (vÃ­ thá»­ / Flutter `getDiem`) cho viÃªn Ä‘iá»ƒm mÃ n chá»n mÃ n; lá»—i / báº£n cÅ© â†’ `null` (khÃ´ng viÃªn). */
  private async docDiem(game: TroMa): Promise<{ tong: number; homNay: number } | null> {
    const w = this.host.trial?.wallet;
    const xem = w ? diemXem(w.diem, maNgayVN(Date.now())) : await getDiem();
    return xem ? (xem[game] ?? { tong: 0, homNay: 0 }) : null;
  }

  private async docLuu(): Promise<TroLuu | null> {
    if (this.host.trial) return this.host.trial.wallet.tro;
    return (await getTro())?.tro ?? null;
  }

  /** Bá» vÃ¡n / tháº» Ä‘ang cÃ³: gá»¡ tháº», xoÃ¡ sáº¡ch háº¹n giá», káº¿t quáº£ chá» cá»§a vÃ¡n cÅ© khÃ´ng cÃ²n hiá»‡u lá»±c (R-TRO-15). */
  private boVan(): void {
    this.van++;
    this.hen.xoaHet();
    this.goThe?.();
    this.goThe = null;
    this.goHop?.();
    this.goHop = null;
    this.canvas.dongBang('hop', false);
    this.goChonMan?.();
    this.goChonMan = null;
    this.dangChoi = null;
    this.vanTu = null;
  }

  private sao(): readonly number[] {
    const d = this.dang;
    return d?.luu ? troCap(d.luu, d.game, capLuuTro(d.spot.cap)).sao : [];
  }

  /** BÃ i chÆ°a chÆ¡i Ä‘Æ°á»£c: Láº·n theo tiáº¿ng cáº§n â‰¥ 3 tá»« cÃ³ Ã¢m (R-TRO-16); DÃ¢y ngá»c cáº§n tá»« cÃ³ cÃ¢u vÃ­ dá»¥. */
  private bienSoan(man: number): boolean {
    const d = this.dang;
    const tu = d?.man[man - 1] ?? [];
    if (d?.game === 'mo-ngoc') return !baiDuAm(tu);
    if (d?.game === 'xau-chuoi') return !tu.some((t) => t.example.han);
    return false;
  }

  /** BÃ i Tiá»ƒu Máº·c Ä‘á»©ng: bÃ i chÆ¡i gáº§n nháº¥t trong láº§n má»Ÿ app, chÆ°a cÃ³ â†’ bÃ i cao nháº¥t Ä‘Ã£ cÃ³ sao, chÆ°a cÃ³ â†’ bÃ i 1 (R-TRO-3). */
  private baiDung(): number {
    const d = this.dang;
    const g = d && this.ganNhat.get(d.game);
    if (g) return baiDung(g);
    const sao = this.sao();
    let cao = 0;
    sao.forEach((s, i) => s > 0 && (cao = i + 1));
    return baiDung(cao);
  }

  private chonMan(): void {
    const d = this.dang;
    const art = this.art;
    if (!d || !art) return;
    this.boVan();
    // trÃ² chÆ°a cÃ³ mÃ n chÆ¡i Ä‘Æ°á»£c (má»i mÃ n thiáº¿u Ã¢m â€” R-TRO-16): mÃ n chá»n mÃ n rá»—ng + tháº» "Äang biÃªn soáº¡n â€” sáº¯p cÃ³"
    const rong = d.man.length > 0 && d.man.every((_, i) => this.bienSoan(i + 1));
    const go: (() => void)[] = [];
    if (this.diem) go.push(vienDiem(this.canvas.khung, d.game, donDiem(d.game), this.diem.tong, this.diem.homNay, DIEM_TRAN_NGAY));
    if (rong) go.push(theBienSoan(this.canvas.khung, `BÃ i ${TEN_TRO[d.game]} Ä‘ang Ä‘Æ°á»£c soáº¡n Ã¢m. ChÆ¡i trÃ² khÃ¡c á»Ÿ Long Cung trong lÃºc chá» nhÃ©!`));
    this.goChonMan = () => go.forEach((f) => f());
    this.canvas.set(
      new ChonManCanh(art, {
        ten: `${TEN_TRO[d.game]} Â· GiÃ¡o trÃ¬nh HSK 4`,
        soMan: Math.min(d.man.length, SO_BAI),
        rong,
        sao: () => this.sao(),
        dung: () => this.baiDung(),
        tenMan: (man) => GIAO_TRINH_HSK4[man - 1]?.ten ?? '',
        nhanTrang: (p) => (p === 0 ? '4A' : '4B'),
        chon: (man) => this.choi(man),
        dong: () => this.close(),
        am: (id) => this.am.play(id),
        bienSoan: (man) => this.bienSoan(man),
      }),
    );
  }

  private choi(man: number): void {
    const d = this.dang;
    const art = this.art;
    if (!d || !art) return;
    this.boVan();
    this.am.vanMoi();
    const so = this.van;
    this.ganNhat.set(d.game, man);
    // chá»‰ tá»« cá»§a bÃ i (Ä‘Ã¡p Ã¡n láº«n nhiá»…u â€” R-TRO-2); tá»« chÆ°a há»i trong láº§n má»Ÿ trÃ² nÃ y trÆ°á»›c, khÃ´ng láº·p, khÃ´ng Ã´n láº¡i tá»« sai (R-TRO-4)
    const tu = d.man[man - 1] ?? [];
    const pool = tu;
    const khoa = `${d.game}:${man}`;
    const hoi = this.daHoi.get(khoa) ?? new Set<string>();
    const ghiHoi = (chon: readonly Tu[], soDung: number): void => {
      for (const t of chon) hoi.add(t.id);
      this.daHoi.set(khoa, hoi.size >= soDung ? new Set() : hoi);
    };
    const xong = (kq: KetQuaVan) => void this.xong(man, kq, so);
    const dong = () => this.yeuCauRoi();
    const am = (id: AmTro, toc?: number) => this.am.play(id, toc);
    let canh: CauChuCanh | CuaVeVoCanh | DayNgocCanh | LanTuVaCanh;
    if (d.game === 'dua-ca') {
      const chon = chonTuVan(tu, hoi, this.rand);
      ghiHoi(chon, tu.length);
      // Cua vá» vá» (R-TRO-10): 12 cáº·p ghÃ©p Ä‘Ã´i, vá» mang nghÄ©a / pinyin cá»§a chÃ­nh cÃ¡c cua trÃªn bÃ n
      this.vanTu = { tu: chon };
      canh = new CuaVeVoCanh(art, { tu: chon, rand: this.rand, xong, dong, am, doc: (t) => void this.am.docTu(t), catChuoi: () => this.am.vanMoi() });
    } else if (d.game === 'mo-ngoc') {
      const coAm = (t: Tu) => t.am;
      const chon = chonTuVan(tu, hoi, this.rand, LUOT_VAN, coAm);
      ghiHoi(chon, tu.filter(coAm).length);
      const cau = chon.map((t) => cauNgheChu(t, pool, this.rand));
      this.vanTu = { tu: cau.map((c) => c.tu) };
      // Láº·n theo tiáº¿ng tÃ¹ vÃ  (R-TRO-16, V-325): lÃ¡i 3 lÃ n xuyÃªn bong bÃ³ng mang chá»¯ vá»«a nghe
      canh = new LanTuVaCanh(art, { cau, rand: this.rand, xong, dong, am, doc: (t) => void this.am.docTu(t) });
    } else if (d.game === 'xau-chuoi') {
      const tuDien = new Set(TU_SO.filter((t) => t.cap >= 1 && t.cap <= 4).map((t) => t.han));
      const cau = chonCauDay(tu, hoi, tuDien, this.rand);
      ghiHoi(cau.map((c) => c.tu), tu.filter((t) => t.example.han).length);
      this.vanTu = { tu: cau.map((c) => c.tu) };
      // DÃ¢y ngá»c thÃ nh cÃ¢u (R-TRO-11, V-325): dÃ¢y cÃ¢u trÃ´i vá» xoÃ¡y, báº¯n ngá»c vÃ o khe / Ä‘á»•i chá»— 2 háº¡t
      canh = new DayNgocCanh(art, { cau, xong, dong, am, doc: (t, c) => void this.am.docTu(t, c), catChuoi: () => this.am.vanMoi() });
    } else {
      const chon = chonTuVan(tu, hoi, this.rand);
      ghiHoi(chon, tu.length);
      // CÃ¢u chá»¯ ghÃ©p tá»« (R-TRO-6): 12 tá»« cá»§a bÃ i, chá»¯ nhiá»…u tá»« tá»« khÃ¡c cÃ¹ng bÃ i
      this.vanTu = { tu: chon };
      canh = new CauChuCanh(art, { tu: chon, pool, rand: this.rand, xong, dong, am, doc: (t) => void this.am.docTu(t) });
    }
    this.dangChoi = canh;
    this.canvas.set(canh);
  }

  private async xong(man: number, kq: KetQuaVan, so: number): Promise<void> {
    const d = this.dang;
    if (!d || so !== this.van) return;
    // khÃ´ng lÆ°u tá»« sai Ä‘á»ƒ Ã´n (R-TRO-8 â€” V-324)
    const v = { game: d.game, cap: capLuuTro(d.spot.cap), man, sao: kq.sao, sai: [] };
    let r: TroActReply | null;
    const trial = this.host.trial;
    if (trial) {
      const t = troTrialAct(trial.wallet, v, Date.now());
      trial.update(() => t.wallet);
      r = t.reply;
    } else r = d.luu ? await troAct(v) : null;
    if (!this.dang || so !== this.van) return;
    if (r?.ok) d.luu = r.tro; // Ä‘iá»ƒm cá»§a trÃ² ghi trÃªn tháº» káº¿t quáº£, khÃ´ng VÄƒn tiá»n (R-TRO-7, R-DIEM-7)
    if (r?.ok && r.diem) this.diem = { tong: r.diem.tong, homNay: r.diem.homNay }; // viÃªn Ä‘iá»ƒm mÃ n chá»n mÃ n
    this.dangChoi = null; // háº¿t vÃ¡n: Ã— khÃ´ng há»i "Rá»i vÃ¡n?" ná»¯a
    this.goHop?.();
    this.goHop = null;
    this.canvas.dongBang('hop', false);
    // luá»“ng káº¿t thÃºc (R-TRO-14): Ä‘á»“ng há»“ Ä‘Ã³ng bÄƒng, tiáº¿ng hoÃ n thÃ nh, tiáº¿ng sao sau 600 ms (khÃ´ng cÃ²n thua â€” R-TRO-4)
    this.canvas.dongBang('the', true);
    this.am.play('thang');
    if (kq.sao > 0) this.hen.dat('sao', KET_THUC.amSaoMs, () => this.am.play('sao'));
    const saiSet = new Set(kq.sai);
    const vt = this.vanTu;
    const daGap = vt ? vt.tu : kq.sai.map((id) => tuTheoMa(id)).filter((t): t is Tu => !!t);
    const tuDong: TuDong[] = daGap.map((t) => ({ han: t.han, pinyin: t.pinyin, nghia: nghiaNgan(t.meaning), sai: saiSet.has(t.id), tu: t }));
    this.goThe = moTheKetQua(
      { layer: this.canvas.layer, khung: this.canvas.khung },
      {
        ten: TEN_TRO[d.game],
        man,
        sao: kq.sao,
        dung: kq.dungLanDau,
        tong: kq.tong,
        tu: tuDong,
        diem: r?.ok ? diemLine(r.diem, r.saoMoi) : null,
        coManSau: man < d.man.length,
      },
      { manSau: () => this.choi(man + 1), choiLai: () => this.choi(man), chonMan: () => this.chonMan(), tap: () => this.am.play('tap') },
      this.rand,
    );
  }
}
