/**
 * Ghép trò từ vựng 2D theo vùng (V-262, R-TRO-1…9 — kế hoạch `docs/tasks/2026-11-24-tro-cung-ngoc.md`): đứng gần biển chỗ vào
 * trò (`troTuVung` của đặc tả cảnh) → nút tròn trắng + nhãn ở cột phải (kiểu nút Cửa hàng) → màn chọn màn 2D → Câu cá → hết ván
 * lưu sao + thưởng sao mới (Flutter `troAct` / ví thử) → thẻ kết quả. Màn trò phủ cảnh: cảnh dừng vẽ (`cover`), app khoá ngang
 * (`setOrientation`). Cùng tầng `main.ts` — tách cho `main.ts` chỉ vài dòng. Thử: `?tro=cau-ca` mở thẳng, Console `__hocXaTro`.
 */
import type { TrialStore } from './bridge/browserStore';
import { getTro, setOrientation, troAct } from './bridge/troBridge';
import { chiaMan } from './games/tuVungTro/man';
import { cauNghiaChu, nghiaNgan, thuTuCau, tuCuaCap } from './games/tuVungTro/de';
import type { KetQuaVan } from './games/tuVungTro/van';
import type { TroTuVungSpec } from './scene/spec';
import { CauCaCanh, ChonManCanh } from './tuVungTroVe';
import { CuaHangButton } from './ui/cuaHangButton';
import { ANH_NUT_CAU_CA, napTroArt, type TroArt } from './ui/tro/troArt';
import { TroCanvas } from './ui/tro/troCanvas';
import { moTheKetQua } from './ui/tro/troKetQua';
import { GUIDE_RANGE } from './zones/gameGuides';
import { laTroMa, TEN_TRO, troCap, troRewardLabel, type TroActReply, type TroLuu, type TroMa } from './zones/troLuu';
import { napCap, TU_SO, tuTheoMa, type Tu } from './zones/tuVung/tu';
import { troTrialAct } from './zones/walletRules';

export interface TroHost {
  /** ví thử (không có Flutter — R-TIEN-7); `null` = có Flutter */
  trial: TrialStore | null;
  /** màn trò mở: cảnh dừng vẽ, nhân vật đứng yên (R-TRO-1) */
  cover(): void;
  uncover(): void;
  /** tiền vừa cộng (R-TIEN-5 — hiện khi về cảnh) */
  coins(amount: number, label: string, balance: number): void;
}

interface Dang {
  spot: TroTuVungSpec;
  game: TroMa;
  man: Tu[][];
  /** tiến độ đang giữ; `null` = Flutter bản cũ (chỉ xem, không lưu) */
  luu: TroLuu | null;
}

export class TuVungTro {
  private readonly btn: CuaHangButton;
  private readonly canvas: TroCanvas;
  private art: TroArt | null = null;
  private near: TroTuVungSpec | null = null;
  private dang: Dang | null = null;
  private goThe: (() => void) | null = null;
  private rand: () => number = Math.random;
  private cauCa: CauCaCanh | null = null;

  constructor(
    private readonly host: TroHost,
    private readonly spots: readonly TroTuVungSpec[],
  ) {
    this.canvas = new TroCanvas(() => this.art);
    this.btn = new CuaHangButton(() => this.near && void this.open(this.near), {
      id: 'troBtn',
      img: ANH_NUT_CAU_CA,
      label: TEN_TRO['cau-ca'],
      title: `Chơi ${TEN_TRO['cau-ca']}`,
    });
    (window as unknown as Record<string, unknown>).__hocXaTro = {
      mo: (game = 'cau-ca') => {
        const s = this.spots.find((x) => x.game === game);
        if (s) void this.open(s);
      },
      dong: () => this.close(),
      /** rng cố định cho ảnh chụp so mẫu */
      seed: (n: number) => this.seed(n),
      /** chạm cá đúng / sai ở màn Câu cá đang chơi */
      tra: (dung = true) => this.cauCa?.thuTra(dung),
    };
  }

  /** rng cố định (thử / ảnh chụp so mẫu — `?tro-seed=3`). */
  seed(n: number): void {
    let s = n;
    this.rand = () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  }

  /** Màn trò đang mở. */
  get active(): boolean {
    return this.canvas.open;
  }

  /** Mỗi khung: nút vào trò khi đứng dưới 2,5 m trước biển, không bận (R-TRO-1). */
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
    this.btn.set(!!best);
  }

  /** Nút quay lại / Esc: đóng màn trò (R-TRO-1). */
  back(): boolean {
    if (!this.active) return false;
    this.close();
    return true;
  }

  /** Mở màn chọn màn của trò ở [spot]; [man] (thử — `?tro=cau-ca&man=3`) = vào thẳng màn đó nếu đã mở. */
  async open(spot: TroTuVungSpec, man?: number): Promise<void> {
    if (this.active || !laTroMa(spot.game)) return;
    this.host.cover();
    setOrientation('ngang');
    this.canvas.show(() => this.close());
    const [art, , luu] = await Promise.all([napTroArt(), napCap(spot.cap), this.docLuu()]);
    if (!this.canvas.open) return;
    this.art = art;
    this.dang = { spot, game: spot.game, man: chiaMan(tuCuaCap(TU_SO, spot.cap)), luu };
    this.chonMan();
    if (man && man >= 1 && man <= this.dang.man.length && (man === 1 || (this.sao()[man - 2] ?? 0) > 0)) this.choi(man);
  }

  close(): void {
    if (!this.active) return;
    this.goThe?.();
    this.goThe = null;
    this.canvas.hide();
    this.dang = null;
    setOrientation(null);
    this.host.uncover();
  }

  private async docLuu(): Promise<TroLuu | null> {
    if (this.host.trial) return this.host.trial.wallet.tro;
    return (await getTro())?.tro ?? null;
  }

  private sao(): readonly number[] {
    const d = this.dang;
    return d?.luu ? troCap(d.luu, d.game, d.spot.cap).sao : [];
  }

  private chonMan(): void {
    const d = this.dang;
    const art = this.art;
    if (!d || !art) return;
    this.goThe?.();
    this.goThe = null;
    this.canvas.set(
      new ChonManCanh(art, {
        ten: `${TEN_TRO[d.game]} · HSK ${d.spot.cap}`,
        soMan: d.man.length,
        sao: () => this.sao(),
        chon: (man) => this.choi(man),
        dong: () => this.close(),
      }),
    );
  }

  private choi(man: number): void {
    const d = this.dang;
    const art = this.art;
    if (!d || !art) return;
    this.goThe?.();
    this.goThe = null;
    const tu = d.man[man - 1] ?? [];
    const pool = d.man.flat();
    const saiTruoc = d.luu ? (troCap(d.luu, d.game, d.spot.cap).sai[String(man)] ?? []) : [];
    const cau = thuTuCau(tu, saiTruoc, this.rand).map((t) => cauNghiaChu(t, pool, this.rand));
    this.cauCa = new CauCaCanh(art, { ten: TEN_TRO[d.game], man, cau, xong: (kq) => void this.xong(man, kq), dong: () => this.close() }, this.rand);
    this.canvas.set(this.cauCa);
  }

  private async xong(man: number, kq: KetQuaVan): Promise<void> {
    const d = this.dang;
    if (!d) return;
    const v = { game: d.game, cap: d.spot.cap, man, sao: kq.sao, sai: kq.sai };
    const saoMoi = Math.max(0, kq.sao - (this.sao()[man - 1] ?? 0));
    let r: TroActReply | null;
    const trial = this.host.trial;
    if (trial) {
      const t = troTrialAct(trial.wallet, v, new Date());
      trial.update(() => t.wallet);
      r = t.reply;
    } else r = d.luu ? await troAct(v) : null;
    if (!this.dang) return;
    if (r?.ok) {
      d.luu = r.tro;
      if (r.amount > 0) this.host.coins(r.amount, troRewardLabel(d.game, man, r.amount), r.balance);
    }
    const sai = kq.sai.map((id) => tuTheoMa(id)).filter((t): t is Tu => !!t);
    this.goThe = moTheKetQua(
      this.canvas.layer,
      {
        ten: TEN_TRO[d.game],
        man,
        anh: ANH_NUT_CAU_CA,
        sao: kq.sao,
        thua: kq.thua,
        dung: kq.dungLanDau,
        tong: kq.tong,
        sai: sai.map((t) => ({ han: t.han, pinyin: t.pinyin, nghia: nghiaNgan(t.meaning) })),
        thuong: r?.ok ? { amount: r.amount, du: r.capped && r.amount < saoMoi } : null,
        coManSau: man < d.man.length,
      },
      { manSau: () => this.choi(man + 1), choiLai: () => this.choi(man), chonMan: () => this.chonMan() },
    );
  }
}
