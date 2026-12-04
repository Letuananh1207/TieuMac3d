/**
 * V-324: trò Long Cung ôn giáo trình 《新HSK教程4》 theo bài — màn chọn bài (không khoá), ván 12 lượt chỉ từ của bài, không mạng, sao theo
 * % đúng lần đầu, tên trò mới (R-TRO-2/3/4/8/19); luật `games/tuVungTro/bai.ts`.
 * Ghép trò từ vựng 2D theo vùng (V-262, R-TRO-1…9 — kế hoạch `docs/tasks/2026-11-24-tro-cung-ngoc.md`): đứng gần NPC chủ trò / biển chỗ vào
 * trò (`troTuVung` của đặc tả cảnh) → nút tròn trắng + nhãn ở cột phải (kiểu nút Cửa hàng) → màn chọn màn 2D → Câu cá / Cua về
 * vỏ (V-325) / Dây ngọc thành câu (V-325) (R-TRO-6/10/11) → hết ván
 * lưu sao + thưởng sao mới (Flutter `troAct` / ví thử) → thẻ kết quả. Màn trò phủ cảnh: cảnh dừng vẽ (`cover`), app khoá ngang
 * (`setOrientation`). Cùng tầng `main.ts` — tách cho `main.ts` chỉ vài dòng. Thử: `?tro=cau-ca` mở thẳng, Console `__hocXaTro`.
 * V-263: tiếng + nhạc nền + nút nhạc / tiếng (R-TRO-12 — `ui/tro/troAm.ts`), luồng kết thúc (R-TRO-14), đóng băng + hẹn giờ có khoá
 * (R-TRO-15): mỗi ván một số `van` — kết quả / hẹn giờ của ván cũ không lọt sang ván mới. Lặn theo tiếng tù và (R-TRO-16, V-325 — màn `tuVungTroLan.ts`): màn thiếu âm
 * "Đang biên soạn", loa đọc âm từ qua `TroAm.docTu` (hạ nhạc nền).
 */
import type { TrialStore } from './bridge/browserStore';
import { getTro, setOrientation, troAct } from './bridge/troBridge';
import { baiDung, chonTuVan, LUOT_VAN, SO_BAI, tuCuaBaiGT } from './games/tuVungTro/bai';
import { cauNghiaChu, nghiaNgan } from './games/tuVungTro/de';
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
  /** ví thử (không có Flutter — R-TIEN-7); `null` = có Flutter */
  trial: TrialStore | null;
  /** màn trò mở: cảnh dừng vẽ, nhân vật đứng yên (R-TRO-1) */
  cover(): void;
  uncover(): void;
}

interface Dang {
  spot: TroTuVungSpec;
  game: TroMa;
  /** từ của từng bài giáo trình (chỉ số 0 = bài 1 — R-TRO-2) */
  man: Tu[][];
  /** tiến độ đang giữ; `null` = Flutter bản cũ (chỉ xem, không lưu) */
  luu: TroLuu | null;
}

/** Từ của ván đang chơi theo thứ tự câu (danh sách từ trên thẻ kết quả — R-TRO-14). */
interface VanTu {
  tu: Tu[];
}

export class TuVungTro {
  /** một nút mỗi trò (cùng chỗ ở cột phải — chỉ nút của biển đang đứng gần hiện) */
  private readonly btn: Record<TroMa, CuaHangButton>;
  private readonly canvas: TroCanvas;
  private art: TroArt | null = null;
  private near: TroTuVungSpec | null = null;
  /** ô phím E trên các nút vào trò (R-DIEU-10) */
  readonly phimE: HTMLElement[];
  private dang: Dang | null = null;
  private goThe: (() => void) | null = null;
  /** hộp "Rời ván?" đang mở (gỡ) */
  private goHop: (() => void) | null = null;
  /** lớp DOM của màn chọn màn (viên điểm, thẻ "Đang biên soạn") */
  private goChonMan: (() => void) | null = null;
  /** điểm của trò đang mở (viên điểm màn chọn màn — R-DIEM-7); `null` = chưa biết */
  private diem: { tong: number; homNay: number } | null = null;
  private rand: () => number = Math.random;
  private dangChoi: { thuTra(dung: boolean): void; tienDo(): [number, number] } | null = null;
  private readonly am = troAm();
  private readonly hen = new HenGio();
  /** số ván: tăng mỗi lần vào ván / rời ván — kết quả chờ của ván cũ bỏ (R-TRO-15) */
  private van = 0;
  private vanTu: VanTu | null = null;
  /** từ đã hỏi theo trò + bài trong lần mở trò này (ưu tiên từ chưa hỏi — R-TRO-4; không ôn lại từ sai) */
  private daHoi = new Map<string, Set<string>>();
  /** bài chơi gần nhất theo trò (Tiểu Mặc đứng — R-TRO-3) */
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
          title: `Chơi ${TEN_TRO[g]}`,
        }),
      ]),
    ) as Record<TroMa, CuaHangButton>;
    // ô phím E trên nút vào trò (R-DIEU-10)
    this.phimE = TRO_MA.map((g) => ganPhim(this.btn[g].el.querySelector('button') ?? this.btn[g].el, 'hanhDong'));
    (window as unknown as Record<string, unknown>).__hocXaTro = {
      mo: (game = 'cau-ca') => {
        const s = this.spots.find((x) => x.game === game);
        if (s) void this.open(s);
      },
      dong: () => this.close(),
      /** rng cố định cho ảnh chụp so mẫu */
      seed: (n: number) => this.seed(n),
      /** trả lời đúng / sai ở màn đang chơi (chạm cá, thả cá vào hang, bắn ngọc) */
      tra: (dung = true) => this.dangChoi?.thuTra(dung),
      /** [đã xong, tổng] của ván đang chơi (ảnh chụp tự động) */
      tienDo: () => this.dangChoi?.tienDo() ?? null,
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

  /** Nút vào trò đang hiện → khoảng cách (m) từ (x, z) tới chủ trò / biển; không → null (phím E — R-DIEU-10). */
  khoangNut(x: number, z: number): number | null {
    return this.near ? Math.hypot(x - this.near.x, z - this.near.z) : null;
  }

  /** Phím E: vào trò của nút đang hiện. */
  vaoNut(): boolean {
    if (!this.near) return false;
    void this.open(this.near);
    return true;
  }

  /** Lựa chọn "Chơi …" trong lời chủ trò (V-264): mở màn chọn màn của trò [game] ở cảnh này. */
  openGame(game: string): void {
    const s = this.spots.find((x) => x.game === game);
    if (s) void this.open(s);
  }

  /** Nút quay lại / Esc: hộp "Rời ván?" đang mở → Ở lại; giữa ván → hỏi "Rời ván?"; còn lại đóng màn trò (R-TRO-1). */
  back(): boolean {
    if (!this.active) return false;
    if (this.goHop) this.oLai();
    else this.yeuCauRoi();
    return true;
  }

  /** Chạm × / Esc: giữa ván (chưa hết, chưa có thẻ kết quả) → hộp "Rời ván?" (thiết kế 2026-12-02.2); không thì đóng như cũ. */
  private yeuCauRoi(): void {
    const c = this.dangChoi;
    const d = this.dang;
    if (!c || !d || this.goThe || this.goHop) return this.goHop ? undefined : this.close();
    const [x, y] = c.tienDo();
    const dongTu = d.game === 'dua-ca' ? 'ghép' : d.game === 'xau-chuoi' ? 'nối' : d.game === 'mo-ngoc' ? 'lặn' : 'câu';
    this.am.play('tap');
    this.canvas.dongBang('hop', true);
    this.goHop = moHopRoiVan(this.canvas, `Đang ${dongTu} được ${x} / ${y} — sao và điểm sẽ mất.`, {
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

  /** Mở màn chọn bài của trò ở [spot]; [man] (thử — `?tro=cau-ca&man=3`) = vào thẳng bài đó. */
  async open(spot: TroTuVungSpec, man?: number): Promise<void> {
    if (this.active || !laTroMa(spot.game)) return;
    this.host.cover();
    setOrientation('ngang');
    this.canvas.show(() => this.back());
    this.am.nhac(spot.game);
    // Dây ngọc tách câu theo sổ cấp 1–4 → nạp đủ các cấp đó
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

  /** Điểm của trò (ví thử / Flutter `getDiem`) cho viên điểm màn chọn màn; lỗi / bản cũ → `null` (không viên). */
  private async docDiem(game: TroMa): Promise<{ tong: number; homNay: number } | null> {
    const w = this.host.trial?.wallet;
    const xem = w ? diemXem(w.diem, maNgayVN(Date.now())) : await getDiem();
    return xem ? (xem[game] ?? { tong: 0, homNay: 0 }) : null;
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

  /** Bài chưa chơi được: Lặn theo tiếng cần ≥ 3 từ có âm (R-TRO-16); Dây ngọc cần từ có câu ví dụ. */
  private bienSoan(man: number): boolean {
    const d = this.dang;
    const tu = d?.man[man - 1] ?? [];
    if (d?.game === 'mo-ngoc') return !baiDuAm(tu);
    if (d?.game === 'xau-chuoi') return !tu.some((t) => t.example.han);
    return false;
  }

  /** Bài Tiểu Mặc đứng: bài chơi gần nhất trong lần mở app, chưa có → bài cao nhất đã có sao, chưa có → bài 1 (R-TRO-3). */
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
    // trò chưa có màn chơi được (mọi màn thiếu âm — R-TRO-16): màn chọn màn rỗng + thẻ "Đang biên soạn — sắp có"
    const rong = d.man.length > 0 && d.man.every((_, i) => this.bienSoan(i + 1));
    const go: (() => void)[] = [];
    if (this.diem) go.push(vienDiem(this.canvas.khung, d.game, donDiem(d.game), this.diem.tong, this.diem.homNay, DIEM_TRAN_NGAY));
    if (rong) go.push(theBienSoan(this.canvas.khung, `Bài ${TEN_TRO[d.game]} đang được soạn âm. Chơi trò khác ở Long Cung trong lúc chờ nhé!`));
    this.goChonMan = () => go.forEach((f) => f());
    this.canvas.set(
      new ChonManCanh(art, {
        ten: `${TEN_TRO[d.game]} · Giáo trình HSK 4`,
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
    // chỉ từ của bài (đáp án lẫn nhiễu — R-TRO-2); từ chưa hỏi trong lần mở trò này trước, không lặp, không ôn lại từ sai (R-TRO-4)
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
      // Cua về vỏ (R-TRO-10): 12 cặp ghép đôi, vỏ mang nghĩa / pinyin của chính các cua trên bàn
      this.vanTu = { tu: chon };
      canh = new CuaVeVoCanh(art, { tu: chon, rand: this.rand, xong, dong, am, doc: (t) => void this.am.docTu(t), catChuoi: () => this.am.vanMoi() });
    } else if (d.game === 'mo-ngoc') {
      const coAm = (t: Tu) => t.am;
      const chon = chonTuVan(tu, hoi, this.rand, LUOT_VAN, coAm);
      ghiHoi(chon, tu.filter(coAm).length);
      const cau = chon.map((t) => cauNgheChu(t, pool, this.rand));
      this.vanTu = { tu: cau.map((c) => c.tu) };
      // Lặn theo tiếng tù và (R-TRO-16, V-325): lái 3 làn xuyên bong bóng mang chữ vừa nghe
      canh = new LanTuVaCanh(art, { cau, rand: this.rand, xong, dong, am, doc: (t) => void this.am.docTu(t) });
    } else if (d.game === 'xau-chuoi') {
      const tuDien = new Set(TU_SO.filter((t) => t.cap >= 1 && t.cap <= 4).map((t) => t.han));
      const cau = chonCauDay(tu, hoi, tuDien, this.rand);
      ghiHoi(cau.map((c) => c.tu), tu.filter((t) => t.example.han).length);
      this.vanTu = { tu: cau.map((c) => c.tu) };
      // Dây ngọc thành câu (R-TRO-11, V-325): dây câu trôi về xoáy, bắn ngọc vào khe / đổi chỗ 2 hạt
      canh = new DayNgocCanh(art, { cau, xong, dong, am, doc: (t, c) => void this.am.docTu(t, c), catChuoi: () => this.am.vanMoi() });
    } else {
      const chon = chonTuVan(tu, hoi, this.rand);
      ghiHoi(chon, tu.length);
      // Câu chữ ghép từ (R-TRO-6): 12 từ của bài, chữ nhiễu từ từ khác cùng bài
      this.vanTu = { tu: chon };
      canh = new CauChuCanh(art, { tu: chon, pool, rand: this.rand, xong, dong, am, doc: (t) => void this.am.docTu(t) });
    }
    this.dangChoi = canh;
    this.canvas.set(canh);
  }

  private async xong(man: number, kq: KetQuaVan, so: number): Promise<void> {
    const d = this.dang;
    if (!d || so !== this.van) return;
    // không lưu từ sai để ôn (R-TRO-8 — V-324)
    const v = { game: d.game, cap: capLuuTro(d.spot.cap), man, sao: kq.sao, sai: [] };
    let r: TroActReply | null;
    const trial = this.host.trial;
    if (trial) {
      const t = troTrialAct(trial.wallet, v, Date.now());
      trial.update(() => t.wallet);
      r = t.reply;
    } else r = d.luu ? await troAct(v) : null;
    if (!this.dang || so !== this.van) return;
    if (r?.ok) d.luu = r.tro; // điểm của trò ghi trên thẻ kết quả, không Văn tiền (R-TRO-7, R-DIEM-7)
    if (r?.ok && r.diem) this.diem = { tong: r.diem.tong, homNay: r.diem.homNay }; // viên điểm màn chọn màn
    this.dangChoi = null; // hết ván: × không hỏi "Rời ván?" nữa
    this.goHop?.();
    this.goHop = null;
    this.canvas.dongBang('hop', false);
    // luồng kết thúc (R-TRO-14): đồng hồ đóng băng, tiếng hoàn thành, tiếng sao sau 600 ms (không còn thua — R-TRO-4)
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
