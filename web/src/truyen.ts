/**
 * Ghép mạch truyện Hồi 1 (R-TRUYEN-1…7, R-VIEN-1…4, V-363 — kế hoạch `docs/tasks/2026-12-12-hoi-1-thu-kin.md` nhiệm vụ 9, 11): NPC có cảnh
 * đang chờ → "Nói chuyện" mở **thẳng cảnh** (bỏ qua thoại gọn); cảnh tự mở khi vào cảnh 3D (đò, đêm đầu); phần thoại (lời, câu tiếng
 * Trung, câu chọn, nói theo, ba kiểu đáp) trên **khung thoại tiếng Trung** `ui/thoaiTrung.ts` (thiết kế 2026-12-12.3); Nghe thanh / chọn
 * viện **bản tạm trên khung thoại có sẵn** (thiết kế đợt B chờ); hỏi "请问" / chào "你好" thêm vào thoại NPC Học Viện khi đang làm việc truyện;
 * trả Tuần 1 → thẻ chương "Năm 1 · Chương 1 — Chép Ruộng". Ghi qua `nhiemVu.ap` (sự kiện `truyen:<cảnh>`, nhận việc, chọn viện) — không
 * lưu câu sai (V-206). Âm thoại (R-AM-11): câu có âm đóng gói (`zones/truyen/am.g.ts`) tự phát một lần khi hiện (`hien`), mỗi lúc một âm;
 * thiếu âm → chỉ hiện chữ. `main.ts` gọi vài hàm.
 */
import type { TrialStore } from './bridge/browserStore';
import { getNhiemVu } from './bridge/nhiemVuBridge';
import type { NhiemVu } from './nhiemVu';
import type { NpcSpec, SceneSpec } from './scene/spec';
import { phatAm } from './ui/amTu';
import { ThoaiTrung } from './ui/thoaiTrung';
import type { Dialog, DialogChoice, DialogLine } from './zones/dialogs';
import type { Nhip } from './zones/truyen/canh';
import { maNgayVN } from './zones/gioVN';
import type { NvAct } from './zones/nhiemVu/luu';
import { amThoaiPath, coAmThoai } from './zones/truyen/am';
import { dungNgheThanh, type ThoaiTruyen } from './zones/truyen/canh';
import { su, TEN_NPC_TRUYEN, type CanhTruyen, type Phan } from './zones/truyen/hoi1';
import { loiChao, loiChonVien, loiHoi, loiSauVien, NUT_CHAO, NUT_HOI, nutVien, THE_CHUONG } from './zones/truyen/hoi1Sau';
import { canhTai, canhTuDong, demSu, HOI_CAN, quyOCong, TIEN_CHAO, TIEN_HOI, VIEC_CHAO, VIEC_MU, type TrangTruyen } from './zones/truyen/mach';
import { cham, taoLuot, type Luot } from './zones/truyen/ngheThanh';
import { moRongCanh, type TheCanh } from './zones/truyen/theCanh';
import { CHAO_CAN, demLoiChao, diemChuong, haiGoiY, laVien, vienTheoMa, type KetQuaLe, type VienMa } from './zones/truyen/vien';

/** Học Viện — nơi hỏi / chào tính (R-TRUYEN-7, R-VIEN-4). */
const HOC_VIEN = 'tong-mon';
/** Cảnh tự mở chờ sau khi vào cảnh (ms) — để màn tải / mở đầu xong. */
const TU_MO_MS = 1200;

/** Quy Thừa Tướng ngồi giữa lối Cổng Học Viện, nhìn ra phía người chơi lên từ bến (R-NPC-16) — giữa hai làn đi của Lão Canh. */
const QUY_O_CONG: NpcSpec = { id: 'quy-thua-tuong', x: 0, z: 38, rotY: 0 };

/**
 * Đặc tả Học Viện khi đang Hồi 1 (R-NPC-16): máy mới chưa qua cảnh cổng → Quy Thừa Tướng đứng ở Cổng Học Viện (như Trưởng làng dời ra
 * ngõ — `specMoDau`). Đọc bản lưu nhiệm vụ (ví thử / Flutter) lúc vào cảnh; lỗi → như cũ. Trả đặc tả mới, không sửa đặc tả gốc.
 */
export async function specTruyen(spec: SceneSpec, canh: string, trialAsk: Promise<TrialStore | null>): Promise<SceneSpec> {
  if (canh !== HOC_VIEN || spec.npcs.some((n) => n.id === QUY_O_CONG.id)) return spec;
  const trial = await trialAsk;
  const luu = trial ? trial.wallet.nv : await getNhiemVu().catch(() => null);
  return luu && quyOCong(luu) ? { ...spec, npcs: [...spec.npcs, QUY_O_CONG] } : spec;
}

export interface TruyenHost {
  canh: string;
  nv: NhiemVu;
  /** mở một khung thoại (đã thay xưng hô) */
  open(d: Dialog): void;
  /** NPC nói một câu qua khung thoại có sẵn */
  say(npc: string, text: string): void;
  /** tên hiển thị NPC */
  ten(npc: string): string;
  /** mở thoại thường của NPC (Mặc Ông hỏi mục tiêu sau bốn thanh — R-TRUYEN-6) */
  moThuong(npc: string): void;
  /** mở màn lớp Lão Trúc (bài h1-01 — R-VONG-5) */
  vaoLop(): void;
  /** chuỗi thẻ cảnh chuyển (R-TRUYEN-3 — `ui/theCanh.ts`); đóng (hết / "Bỏ qua") → [xong] */
  theCanh(the: readonly TheCanh[], xong: () => void): void;
  /** thẻ chương (thẻ "Việc đầu tiên" có sẵn — R-TRUYEN-7) */
  theChuong(v: { nhan: string; chuong: string; ten: string; cach: string; noi: string }): void;
  /** đang bận (thoại khác, màn tải, mở đầu) → chưa tự mở cảnh */
  ban(): boolean;
  /** khung thoại tiếng Trung mở với [npc] / đóng (`null`) — đứng yên, ẩn HUD như thoại thường */
  noiTrung(npc: string | null): void;
  /** thay xưng hô trong lời Việt (R-NPC-11) */
  xung(text: string): string;
}

/** Cảnh đang chơi: phần hiện tại, câu trả lời lần đầu (chấm Nghe thanh / bốn chuông), lượt Nghe thanh. */
interface Dang {
  c: CanhTruyen;
  phan: number;
  dau: Map<string, { dung: boolean; tag?: string }>;
  luot: Luot[];
}

export class Truyen {
  private dang: Dang | null = null;
  /** mã âm từng câu của khung đang mở + câu đã tự phát (R-AM-11 — mỗi câu một lần) */
  private am: Readonly<Record<string, string>> = {};
  private daPhat = new Set<string>();
  /** khung thoại tiếng Trung (thiết kế 2026-12-12.3) — phần thoại của cảnh; Nghe thanh / chọn viện vẫn khung có sẵn (chờ thiết kế) */
  private trung_: ThoaiTrung | null = null;

  constructor(private readonly host: TruyenHost) {
    (window as unknown as Record<string, unknown>).__hocXaTruyen = {
      /** thử tay: ghi sự kiện cảnh [id] đã xong (`truyen:<id>`) */
      xong: (id: string) => this.ghi({ act: 'su', su: su(id) }),
      dang: () => this.dang?.c.id ?? null,
    };
  }

  private get trang(): TrangTruyen {
    return { luu: this.host.nv.luu, bai: this.host.nv.td.bai };
  }

  private ghi(a: NvAct): Promise<boolean> {
    return this.host.nv.ap(a);
  }

  private ten(npc: string): string {
    return TEN_NPC_TRUYEN[npc] ?? this.host.ten(npc);
  }

  /** Bấm "Nói chuyện" với [npc]: cảnh đang chờ → mở thẳng cảnh (thay thoại gọn); `false` = không có cảnh. */
  moTai(npc: string): boolean {
    const c = canhTai(npc, this.host.canh, this.trang);
    if (!c) return false;
    this.dang = { c: moRongCanh(c, this.ten(c.npc)), phan: 0, dau: new Map(), luot: [] };
    this.mo();
    return true;
  }

  /** Vào cảnh (gọi sau khi nạp bản lưu nhiệm vụ): cảnh tự mở (đò, đêm đầu) — chờ hết bận. */
  vaoCanh(): void {
    const c = canhTuDong(this.host.canh, this.trang);
    if (!c) return;
    const thu = (): void => {
      if (this.host.ban()) {
        window.setTimeout(thu, TU_MO_MS);
        return;
      }
      this.dang = { c: moRongCanh(c, this.ten(c.npc)), phan: 0, dau: new Map(), luot: [] };
      this.mo();
    };
    window.setTimeout(thu, TU_MO_MS);
  }

  /** Thêm "请问" / "你好" vào thoại NPC Học Viện khi đang làm việc truyện (R-TRUYEN-7, R-VIEN-4); ≤ 3 lựa chọn (R-NPC-2). */
  them(d: Dialog): Dialog {
    if (this.host.canh !== HOC_VIEN) return d;
    const luu = this.host.nv.luu;
    const nut: DialogChoice[] = [];
    if (luu.phu[VIEC_MU] === 'nhan' && demSu(luu.su, TIEN_HOI) < HOI_CAN && !luu.su.includes(`${TIEN_HOI}${d.npc}`))
      nut.push({ text: NUT_HOI, next: null, action: 'truyen', tr: { hoi: true } });
    if (luu.phu[VIEC_CHAO] === 'nhan' && !luu.su.includes(`${TIEN_CHAO}${d.npc}`)) nut.push({ text: NUT_CHAO, next: null, action: 'truyen', tr: { chao: true } });
    if (!nut.length) return d;
    return {
      ...d,
      lines: d.lines.map((l) => {
        if (l.id !== d.start) return l;
        const dong = l.choices[l.choices.length - 1];
        const giua = l.choices.slice(0, -1);
        const choices = [...nut, ...giua].slice(0, 2);
        return { ...l, choices: [...choices, dong] };
      }),
    };
  }

  /**
   * Người chơi chọn [c] trong thoại của [npc]: ghi câu trả lời lần đầu (chấm — không lưu sai); hết phần / chọn viện / hỏi / chào → việc
   * làm sau khi khung đóng. `null` = không phải lựa chọn truyện, hoặc không cần làm gì khi đóng.
   */
  chon(c: DialogChoice | undefined, npc: string): (() => void) | null {
    if (c?.action !== 'truyen' || !c.tr) return null;
    const tr = c.tr;
    if (tr.hoi) return () => void this.hoi(npc);
    if (tr.chao) return () => void this.chao(npc);
    const d = this.dang;
    if (d && tr.q && tr.dung !== undefined && !d.dau.has(tr.q)) d.dau.set(tr.q, { dung: tr.dung, ...(tr.tag ? { tag: tr.tag } : {}) });
    if (tr.vien && laVien(tr.vien)) {
      const v = tr.vien;
      return () => void this.chonVien(v);
    }
    if (tr.het) return () => void this.hetPhan();
    return null;
  }

  /** Trả chương xong (`nhiemVu.ts`): Tuần 1 → thẻ chương mới (R-TRUYEN-7). */
  traXong(id: string): void {
    if (id === 'tuan-1') this.host.theChuong(THE_CHUONG);
  }

  /* ---------- cảnh ---------- */

  private phanHien(): Phan | undefined {
    const d = this.dang;
    return d?.c.phan[d.phan];
  }

  /** Khung thoại có sẵn của phần Nghe thanh / chọn viện (phần thoại → `moTrung`). */
  private khung(): Dialog | null {
    const d = this.dang;
    const p = this.phanHien();
    if (!d || !p || p.k === 'the' || p.k === 'thoai') return null;
    const ma = `${d.c.id}-${d.phan}`;
    const ten = this.ten(d.c.npc);
    let t: ThoaiTruyen;
    if (p.k === 'nghe') {
      d.luot = taoLuot(Math.random, p.so, p.amTiet);
      t = dungNgheThanh(ma, d.c.npc, ten, d.luot, Math.random, coAmThoai, p.tag);
    } else t = this.khungVien(ma, d);
    this.am = t.am;
    this.daPhat = new Set();
    return t.dialog;
  }

  /**
   * Câu [line] của khung thoại NPC [npc] vừa hiện (`main.ts` gọi khi mở / chọn): câu có âm đóng gói → tự phát một lần (R-AM-11); thiếu
   * âm hoặc không phải khung truyện → im.
   */
  hien(npc: string, line: DialogLine | null): void {
    if (!line || this.dang?.c.npc !== npc || this.daPhat.has(line.id)) return;
    const ma = this.am[line.id];
    const src = ma ? amThoaiPath(ma) : null;
    if (!src) return;
    this.daPhat.add(line.id);
    phatAm(src);
  }

  private mo(): void {
    const d = this.dang;
    const p = this.phanHien();
    if (d && p?.k === 'the') {
      // thẻ cảnh chuyển: hết / "Bỏ qua" → phần kế (R-TRUYEN-3)
      this.host.theCanh(p.the, () => {
        if (this.dang !== d) return;
        d.phan++;
        this.moSau();
      });
      return;
    }
    if (d && p?.k === 'thoai') return this.moTrung(`${d.c.id}-${d.phan}`, d, p.nhip);
    const k = this.khung();
    if (k) this.host.open(k);
  }

  /** Mở khung thoại tiếng Trung cho [nhip]: câu trả lời lần đầu ghi vào `dau` (không lưu sai — V-206); hết → hết phần; đóng giữa chừng → cảnh chưa xong. */
  private moTrung(ma: string, d: Dang, nhip: readonly Nhip[]): void {
    this.trung_ ??= new ThoaiTrung((npc) => this.host.noiTrung(npc));
    this.trung_.mo(
      { ma, npc: d.c.npc, ten: this.ten(d.c.npc), nhip, tenMinh: null, xung: (s) => this.host.xung(s) },
      {
        traLoi: (q, dung, tag) => {
          if (!d.dau.has(q)) d.dau.set(q, { dung, ...(tag ? { tag } : {}) });
        },
        het: () => void this.hetPhan(),
        dong: () => {},
      },
    );
  }

  /** Chọn viện (R-VIEN-2): chấm bốn chuông từ câu trả lời lần đầu → hai chuông gợi ý. */
  private khungVien(ma: string, d: Dang): ThoaiTruyen {
    const dem = (tag: string): readonly [number, number] => {
      const ds = [...d.dau.values()].filter((x) => x.tag === tag);
      return [ds.filter((x) => x.dung).length, ds.length];
    };
    const kq: KetQuaLe = { rua: dem('rua'), song: dem('song'), chep: dem('chep'), thac: dem('thac')[1] > 0 };
    const [a, b] = haiGoiY(diemChuong(kq)).map(vienTheoMa);
    const nut = (v: typeof a): DialogChoice => ({ text: nutVien(v), next: null, action: 'truyen', tr: { vien: v.ma } });
    return { dialog: { npc: d.c.npc, name: this.ten(d.c.npc), start: `${ma}-0`, lines: [{ id: `${ma}-0`, text: loiChonVien(a, b), choices: [nut(a), nut(b)] }] }, am: {} };
  }

  /** Hết một phần: Nghe thanh trượt → chơi lại; còn phần → mở phần sau; hết cảnh → ghi sự kiện + việc kèm. */
  private async hetPhan(): Promise<void> {
    const d = this.dang;
    const p = this.phanHien();
    if (!d || !p) return;
    if (p.k === 'nghe') {
      const ma = `${d.c.id}-${d.phan}`;
      const chon = d.luot.map((l, i) => (d.dau.get(`${ma}-${i}`)?.dung ? l.thanh : null));
      const kq = cham(d.luot, chon, p.dat);
      if (!kq.qua) {
        // trượt → chơi lại ngay (R-TRO-21), không lưu sai
        for (let i = 0; i < d.luot.length; i++) d.dau.delete(`${ma}-${i}`);
        this.host.say(d.c.npc, `Đúng ${kq.dung} / ${d.luot.length} — cần ${p.dat}. Nghe lại nhé!`);
        this.moKhiRanh();
        return;
      }
      if (p.dat > 0) {
        this.host.say(d.c.npc, `Đúng ${kq.dung} / ${d.luot.length}. Qua!`);
        d.phan++;
        this.moSau();
        return;
      }
    }
    d.phan++;
    this.moSau();
  }

  /** Sau một câu "say" (khung đóng) → mở phần kế; hết phần → xong cảnh. */
  private moSau(): void {
    const d = this.dang;
    if (!d) return;
    if (d.phan < d.c.phan.length) {
      this.moKhiRanh();
      return;
    }
    void this.xongCanh(d.c);
  }

  /** Mở phần kế khi khung thoại trước đã đóng (câu "say" có thể đang hiện). */
  private moKhiRanh(): void {
    const thu = (): void => {
      if (this.host.ban()) {
        window.setTimeout(thu, 120);
        return;
      }
      this.mo();
    };
    window.setTimeout(thu, 60);
  }

  private async chonVien(v: VienMa): Promise<void> {
    const d = this.dang;
    if (!d) return;
    await this.ghi({ act: 'vien', vien: v });
    // lời sau chọn viện → hết phần → xong cảnh Lễ Bốn Chuông
    d.phan = d.c.phan.length - 1;
    window.setTimeout(() => this.moTrung(`${d.c.id}-sau`, d, loiSauVien(vienTheoMa(v))), 60);
  }

  private async xongCanh(c: CanhTruyen): Promise<void> {
    this.dang = null;
    await this.ghi({ act: 'su', su: su(c.id) });
    if (c.id === 'ca-chep') await this.ghi({ act: 'nhan', viec: VIEC_MU });
    if (c.id === 'an-bon-thanh' && this.host.nv.luu.mt === null) this.moThuongKhiRanh(c.npc);
    if (c.id === 'lop-dau') this.host.vaoLop();
    await this.host.nv.lamMoi();
  }

  private moThuongKhiRanh(npc: string): void {
    const thu = (): void => {
      if (this.host.ban()) {
        window.setTimeout(thu, 120);
        return;
      }
      this.host.moThuong(npc);
    };
    window.setTimeout(thu, 60);
  }

  /* ---------- hỏi / chào ---------- */

  private async hoi(npc: string): Promise<void> {
    await this.ghi({ act: 'su', su: `${TIEN_HOI}${npc}` });
    this.host.say(npc, loiHoi(demSu(this.host.nv.luu.su, TIEN_HOI), HOI_CAN));
  }

  private async chao(npc: string): Promise<void> {
    await this.ghi({ act: 'su', su: `${TIEN_CHAO}${npc}` });
    const minh = demSu(this.host.nv.luu.su, TIEN_CHAO);
    this.host.say(npc, loiChao(demLoiChao(minh, maNgayVN(Date.now())), minh, CHAO_CAN));
  }
}
