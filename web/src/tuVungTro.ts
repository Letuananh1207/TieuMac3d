/**
 * Ghép trò từ vựng 2D theo vùng (V-262, R-TRO-1…9 — kế hoạch `docs/tasks/2026-11-24-tro-cung-ngoc.md`): đứng gần biển chỗ vào
 * trò (`troTuVung` của đặc tả cảnh) → nút tròn trắng + nhãn ở cột phải (kiểu nút Cửa hàng) → màn chọn màn 2D → Câu cá / Đưa cá
 * về hang / Xâu chuỗi ngọc (R-TRO-6/10/11) → hết ván
 * lưu sao + thưởng sao mới (Flutter `troAct` / ví thử) → thẻ kết quả. Màn trò phủ cảnh: cảnh dừng vẽ (`cover`), app khoá ngang
 * (`setOrientation`). Cùng tầng `main.ts` — tách cho `main.ts` chỉ vài dòng. Thử: `?tro=cau-ca` mở thẳng, Console `__hocXaTro`.
 */
import type { TrialStore } from './bridge/browserStore';
import { getTro, setOrientation, troAct } from './bridge/troBridge';
import { chiaMan } from './games/tuVungTro/man';
import { cauChuNghia, cauNghiaChu, nghiaNgan, thuTuCau, tuCuaCap } from './games/tuVungTro/de';
import { chonCauXau } from './games/tuVungTro/xauChuoi';
import { DuaCaCanh } from './tuVungTroKeo';
import { XauNgocCanh } from './tuVungTroXau';
import type { KetQuaVan } from './games/tuVungTro/van';
import type { TroTuVungSpec } from './scene/spec';
import { CauCaCanh, ChonManCanh } from './tuVungTroVe';
import { CuaHangButton } from './ui/cuaHangButton';
import { ANH_NUT_TRO, napTroArt, type TroArt } from './ui/tro/troArt';
import { TroCanvas } from './ui/tro/troCanvas';
import { moTheKetQua } from './ui/tro/troKetQua';
import { GUIDE_RANGE } from './zones/gameGuides';
import { laTroMa, NHAN_NUT_TRO, TEN_TRO, TRO_MA, troCap, troRewardLabel, type TroActReply, type TroLuu, type TroMa } from './zones/troLuu';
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
  /** một nút mỗi trò (cùng chỗ ở cột phải — chỉ nút của biển đang đứng gần hiện) */
  private readonly btn: Record<TroMa, CuaHangButton>;
  private readonly canvas: TroCanvas;
  private art: TroArt | null = null;
  private near: TroTuVungSpec | null = null;
  private dang: Dang | null = null;
  private goThe: (() => void) | null = null;
  private rand: () => number = Math.random;
  private dangChoi: { thuTra(dung: boolean): void } | null = null;

  constructor(
    private readonly host: TroHost,
    private readonly spots: readonly TroTuVungSpec[],
  ) {
    this.canvas = new TroCanvas(() => this.art);
    this.btn = Object.fromEntries(
      TRO_MA.map((g) => [
        g,
        new CuaHangButton(() => this.near && void this.open(this.near), {
          id: g === 'cau-ca' ? 'troBtn' : `troBtn-${g}`,
          img: ANH_NUT_TRO[g],
          label: NHAN_NUT_TRO[g],
          title: `Chơi ${TEN_TRO[g]}`,
        }),
      ]),
    ) as Record<TroMa, CuaHangButton>;
    (window as unknown as Record<string, unknown>).__hocXaTro = {
      mo: (game = 'cau-ca') => {
        const s = this.spots.find((x) => x.game === game);
        if (s) void this.open(s);
      },
      dong: () => this.close(),
      /** rng cố định cho ảnh chụp so mẫu */
      seed: (n: number) => this.seed(n),
      /** trả lời đúng / sai ở màn đang chơi (chạm cá, thả cá vào hang, xâu ngọc) */
      tra: (dung = true) => this.dangChoi?.thuTra(dung),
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
    for (const g of TRO_MA) this.btn[g].set(best?.game === g);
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
    // Xâu chuỗi tách câu theo sổ cấp 1–4 → nạp đủ các cấp đó
    const [art, , luu] = await Promise.all([napTroArt(), Promise.all([1, 2, 3, 4, spot.cap].map(napCap)), this.docLuu()]);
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
    const xong = (kq: KetQuaVan) => void this.xong(man, kq);
    const dong = () => this.close();
    let canh: CauCaCanh | DuaCaCanh | XauNgocCanh;
    if (d.game === 'dua-ca') {
      const cau = thuTuCau(tu, saiTruoc, this.rand).map((t) => cauChuNghia(t, pool, this.rand));
      canh = new DuaCaCanh(art, { man, cau, xong, dong });
    } else if (d.game === 'xau-chuoi') {
      const tuDien = new Set(TU_SO.filter((t) => t.cap >= 1 && t.cap <= 4).map((t) => t.han));
      canh = new XauNgocCanh(art, { cau: chonCauXau(tu, saiTruoc, tuDien, this.rand), xong, dong });
    } else {
      const cau = thuTuCau(tu, saiTruoc, this.rand).map((t) => cauNghiaChu(t, pool, this.rand));
      canh = new CauCaCanh(art, { ten: TEN_TRO[d.game], man, cau, xong, dong }, this.rand);
    }
    this.dangChoi = canh;
    this.canvas.set(canh);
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
        anh: ANH_NUT_TRO[d.game],
        thuaChu: d.game === 'cau-ca' ? 'Hết mồi câu' : 'Hết ngọc hộ mệnh',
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
