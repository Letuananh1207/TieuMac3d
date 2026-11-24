/**
 * Ghép trò từ vựng 2D theo vùng (V-262, R-TRO-1…9 — kế hoạch `docs/tasks/2026-11-24-tro-cung-ngoc.md`): đứng gần NPC chủ trò / biển chỗ vào
 * trò (`troTuVung` của đặc tả cảnh) → nút tròn trắng + nhãn ở cột phải (kiểu nút Cửa hàng) → màn chọn màn 2D → Câu cá / Đưa cá
 * về hang / Xâu chuỗi ngọc (R-TRO-6/10/11) → hết ván
 * lưu sao + thưởng sao mới (Flutter `troAct` / ví thử) → thẻ kết quả. Màn trò phủ cảnh: cảnh dừng vẽ (`cover`), app khoá ngang
 * (`setOrientation`). Cùng tầng `main.ts` — tách cho `main.ts` chỉ vài dòng. Thử: `?tro=cau-ca` mở thẳng, Console `__hocXaTro`.
 * V-263: tiếng + nhạc nền + nút nhạc / tiếng (R-TRO-12 — `ui/tro/troAm.ts`), luồng kết thúc (R-TRO-14), đóng băng + hẹn giờ có khoá
 * (R-TRO-15): mỗi ván một số `van` — kết quả / hẹn giờ của ván cũ không lọt sang ván mới. Mò ngọc trai (R-TRO-16): màn thiếu âm
 * "Đang biên soạn", loa đọc âm từ qua `TroAm.docTu` (hạ nhạc nền).
 */
import type { TrialStore } from './bridge/browserStore';
import { getTro, setOrientation, troAct } from './bridge/troBridge';
import { chiaMan } from './games/tuVungTro/man';
import { cauChuNghia, cauNghiaChu, nghiaNgan, thuTuCau, tuCuaCap } from './games/tuVungTro/de';
import { chonCauXau } from './games/tuVungTro/xauChuoi';
import { cauNgheChu, chonTuMo, manDuAm } from './games/tuVungTro/moNgoc';
import { DuaCaCanh } from './tuVungTroKeo';
import { MoNgocCanh } from './tuVungTroMo';
import { XauNgocCanh } from './tuVungTroXau';
import type { KetQuaVan } from './games/tuVungTro/van';
import type { TroTuVungSpec } from './scene/spec';
import { CauCaCanh, ChonManCanh } from './tuVungTroVe';
import { CuaHangButton } from './ui/cuaHangButton';
import { ANH_NUT_TRO, napTroArt, type TroArt } from './ui/tro/troArt';
import { TroAm } from './ui/tro/troAm';
import { TroCanvas } from './ui/tro/troCanvas';
import { HenGio, KET_THUC } from './ui/tro/troHieuUng';
import { moTheKetQua, type TuDong } from './ui/tro/troKetQua';
import { TroNutAm } from './ui/tro/troNutAm';
import type { TroTieng } from './ui/tro/troSound';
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

type DapAn = { han: string; pinyin: string; nghia: string };

/** Từ của ván đang chơi theo thứ tự câu + đáp án câu thứ i (ô "Đáp án câu vừa rồi" — R-TRO-14). */
interface VanTu {
  tu: Tu[];
  dapAn(i: number): DapAn | null;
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
  private readonly am = new TroAm();
  private readonly hen = new HenGio();
  /** số ván: tăng mỗi lần vào ván / rời ván — kết quả chờ của ván cũ bỏ (R-TRO-15) */
  private van = 0;
  private vanTu: VanTu | null = null;
  /** Mò ngọc: từ đã hỏi theo màn trong lần mở trò này (ưu tiên từ chưa hỏi — R-TRO-16) */
  private daHoi = new Map<number, Set<string>>();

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

  /** Mỗi khung: nút vào trò khi đứng dưới 2,5 m trước NPC chủ trò / biển, không bận (R-TRO-1). */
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

  /** Lựa chọn "Chơi …" trong lời chủ trò (V-264): mở màn chọn màn của trò [game] ở cảnh này. */
  openGame(game: string): void {
    const s = this.spots.find((x) => x.game === game);
    if (s) void this.open(s);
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
    this.am.nhac(spot.game);
    // Xâu chuỗi tách câu theo sổ cấp 1–4 → nạp đủ các cấp đó
    const [art, , luu] = await Promise.all([napTroArt(), Promise.all([1, 2, 3, 4, spot.cap].map(napCap)), this.docLuu()]);
    if (!this.canvas.open) return;
    this.art = art;
    this.dang = { spot, game: spot.game, man: chiaMan(tuCuaCap(TU_SO, spot.cap)), luu };
    this.chonMan();
    this.daHoi.clear();
    if (man && man >= 1 && man <= this.dang.man.length && (man === 1 || (this.sao()[man - 2] ?? 0) > 0) && !this.bienSoan(man)) this.choi(man);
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

  private async docLuu(): Promise<TroLuu | null> {
    if (this.host.trial) return this.host.trial.wallet.tro;
    return (await getTro())?.tro ?? null;
  }

  /** Bỏ ván / thẻ đang có: gỡ thẻ, xoá sạch hẹn giờ, kết quả chờ của ván cũ không còn hiệu lực (R-TRO-15). */
  private boVan(): void {
    this.van++;
    this.hen.xoaHet();
    this.goThe?.();
    this.goThe = null;
    this.vanTu = null;
  }

  private sao(): readonly number[] {
    const d = this.dang;
    return d?.luu ? troCap(d.luu, d.game, d.spot.cap).sao : [];
  }

  /** Màn chưa chơi được: Mò ngọc cần âm cả màn (R-TRO-16). */
  private bienSoan(man: number): boolean {
    const d = this.dang;
    return d?.game === 'mo-ngoc' && !manDuAm(d.man[man - 1] ?? []);
  }

  private chonMan(): void {
    const d = this.dang;
    const art = this.art;
    if (!d || !art) return;
    this.boVan();
    this.canvas.set(
      new ChonManCanh(art, {
        ten: `${TEN_TRO[d.game]} · HSK ${d.spot.cap}`,
        soMan: d.man.length,
        sao: () => this.sao(),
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
    const so = this.van;
    const tu = d.man[man - 1] ?? [];
    const pool = d.man.flat();
    const saiTruoc = d.luu ? (troCap(d.luu, d.game, d.spot.cap).sai[String(man)] ?? []) : [];
    const xong = (kq: KetQuaVan) => void this.xong(man, kq, so);
    const dong = () => this.close();
    const am = (id: TroTieng) => this.am.play(id);
    const dapTu = (t: Tu | undefined): DapAn | null => (t ? { han: t.han, pinyin: t.pinyin, nghia: nghiaNgan(t.meaning) } : null);
    let canh: CauCaCanh | DuaCaCanh | XauNgocCanh | MoNgocCanh;
    if (d.game === 'dua-ca') {
      const cau = thuTuCau(tu, saiTruoc, this.rand).map((t) => cauChuNghia(t, pool, this.rand));
      this.vanTu = { tu: cau.map((c) => c.tu), dapAn: (i) => dapTu(cau[i]?.tu) };
      canh = new DuaCaCanh(art, { man, cau, xong, dong, am });
    } else if (d.game === 'mo-ngoc') {
      const hoi = this.daHoi.get(man) ?? new Set<string>();
      const chon = chonTuMo(tu, saiTruoc, hoi, this.rand);
      for (const t of chon) hoi.add(t.id);
      this.daHoi.set(man, hoi.size >= tu.length ? new Set() : hoi);
      const cau = chon.map((t) => cauNgheChu(t, pool, this.rand));
      this.vanTu = { tu: cau.map((c) => c.tu), dapAn: (i) => dapTu(cau[i]?.tu) };
      canh = new MoNgocCanh(art, { cau, xong, dong, am, doc: (t) => void this.am.docTu(t) });
    } else if (d.game === 'xau-chuoi') {
      const tuDien = new Set(TU_SO.filter((t) => t.cap >= 1 && t.cap <= 4).map((t) => t.han));
      const cau = chonCauXau(tu, saiTruoc, tuDien, this.rand);
      const dapCau = (i: number): DapAn | null => {
        const ex = cau[i]?.tu.example;
        return ex ? { han: ex.han, pinyin: ex.pinyin, nghia: ex.meaning } : null;
      };
      this.vanTu = { tu: cau.map((c) => c.tu), dapAn: dapCau };
      canh = new XauNgocCanh(art, { cau, xong, dong, am });
    } else {
      const cau = thuTuCau(tu, saiTruoc, this.rand).map((t) => cauNghiaChu(t, pool, this.rand));
      this.vanTu = { tu: cau.map((c) => c.tu), dapAn: (i) => dapTu(cau[i]?.tu) };
      canh = new CauCaCanh(art, { ten: TEN_TRO[d.game], man, cau, xong, dong, am }, this.rand);
    }
    this.dangChoi = canh;
    this.canvas.set(canh);
  }

  private async xong(man: number, kq: KetQuaVan, so: number): Promise<void> {
    const d = this.dang;
    if (!d || so !== this.van) return;
    const v = { game: d.game, cap: d.spot.cap, man, sao: kq.sao, sai: kq.sai };
    const saoMoi = Math.max(0, kq.sao - (this.sao()[man - 1] ?? 0));
    let r: TroActReply | null;
    const trial = this.host.trial;
    if (trial) {
      const t = troTrialAct(trial.wallet, v, new Date());
      trial.update(() => t.wallet);
      r = t.reply;
    } else r = d.luu ? await troAct(v) : null;
    if (!this.dang || so !== this.van) return;
    if (r?.ok) {
      d.luu = r.tro;
      if (r.amount > 0) this.host.coins(r.amount, troRewardLabel(d.game, man, r.amount), r.balance);
    }
    // luồng kết thúc (R-TRO-14): đồng hồ đóng băng, tiếng thắng / thua, tiếng sao sau 600 ms
    this.canvas.dongBang('the', true);
    this.am.play(kq.thua ? 'thua' : 'thang');
    if (!kq.thua && kq.sao > 0) this.hen.dat('sao', KET_THUC.amSaoMs, () => this.am.play('sao'));
    const saiSet = new Set(kq.sai);
    const vt = this.vanTu;
    const daGap = vt ? vt.tu.slice(0, kq.thua ? kq.xong + 1 : vt.tu.length) : kq.sai.map((id) => tuTheoMa(id)).filter((t): t is Tu => !!t);
    const tuDong: TuDong[] = daGap.map((t) => ({ han: t.han, pinyin: t.pinyin, nghia: nghiaNgan(t.meaning), sai: saiSet.has(t.id), tu: t }));
    this.goThe = moTheKetQua(
      this.canvas.layer,
      {
        ten: TEN_TRO[d.game],
        man,
        anh: ANH_NUT_TRO[d.game],
        thuaChu: d.game === 'cau-ca' ? 'Hết mồi câu' : d.game === 'mo-ngoc' ? 'Hết ngọc trai' : 'Hết ngọc hộ mệnh',
        sao: kq.sao,
        thua: kq.thua,
        dung: kq.dungLanDau,
        tong: kq.tong,
        tu: tuDong,
        dapAn: kq.thua ? (vt?.dapAn(kq.xong) ?? null) : null,
        thuong: r?.ok ? { amount: r.amount, du: r.capped && r.amount < saoMoi } : null,
        coManSau: man < d.man.length,
      },
      { manSau: () => this.choi(man + 1), choiLai: () => this.choi(man), chonMan: () => this.chonMan(), tap: () => this.am.play('tap') },
      this.rand,
    );
  }
}
