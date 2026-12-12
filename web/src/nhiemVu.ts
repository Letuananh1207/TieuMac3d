/**
 * Ghép tuyến nhiệm vụ theo mục tiêu HSK (V-281, R-NHIEM-1…10) — phần luật + thoại: Mặc Ông hỏi / đổi mục tiêu, nói bước hiện tại,
 * trả chương → danh hiệu; NPC giao / trả việc phụ; câu đố trong thoại. Giao diện (sổ, khung góc màn, dấu "!" / "?", bản đồ, thông báo,
 * danh hiệu dưới tên — thiết kế 2026-12-02.1) ở `nhiemVuHud.ts`, đọc trạng thái qua [luu] / [td] / [ver]. Lưu: Flutter (`getNhiemVu` /
 * `nhiemVuAct`) hoặc ví thử. Console `__hocXaNhiemVu`. Tách khỏi main.ts như doiQua.ts.
 */
import type { TrialStore } from './bridge/browserStore';
import { getTuVat } from './bridge/flutterBridge';
import { getDiem } from './bridge/diemBridge';
import { getNhiemVu, nhiemVuAct } from './bridge/nhiemVuBridge';
import { getTro } from './bridge/troBridge';
import type { Dialog, DialogChoice } from './zones/dialogs';
import { diemXem, type DiemMa } from './zones/diemTro';
import { maNgayVN } from './zones/gioVN';
import { coNoiDay, type CapView } from './zones/lopHoc';
import { CHUONG } from './zones/nhiemVu/chuong';
import { taoCauDo, type CauDo } from './zones/nhiemVu/cauDo';
import { laMucTieu, tenCapNv, tenDayDu, type Buoc, type CapNv } from './zones/nhiemVu/kieu';
import { apNv, docNvAct, nvMoi, type NhiemVuLuu, type NvAct } from './zones/nhiemVu/luu';
import { loiViecHienTai, mucTieuCua, thoaiNhiemVu, viecTaiNpc } from './zones/nhiemVu/thoai';
import { chuongDangLam, danhHieu, dauNpc, maDo, tienDoTrong, viecDaNhan, xemTuyen, xemViec, type TienDo } from './zones/nhiemVu/trangThai';
import { viecTheoMa } from './zones/nhiemVu/viecPhu';
import type { ViecTaiNpc } from './zones/thoaiGon';
import { napCap, tuTheoMa } from './zones/tuVung/tu';

export interface NhiemVuHost {
  /** ví thử khi không có Flutter (R-TIEN-7); `null` = có Flutter */
  trial: TrialStore | null;
  /** mã cảnh đang đứng */
  canh: string;
  /** khoá học (lớp học — `LopHoc.views`) */
  khoa(): readonly CapView[];
  /** mở một khung thoại (câu đố) */
  open(d: Dialog): void;
  /** NPC nói một câu qua khung thoại có sẵn */
  say(npc: string, text: string): void;
  /** tên hiển thị của NPC */
  ten(npc: string): string;
  /** bài giáo trình có dấu ấn (bước `bai` — R-TRUYEN-1) */
  dauAn(): readonly string[];
  /** vừa trả chương [id] (thẻ chương mới khi trả Tuần 1 — R-TRUYEN-7) */
  traXong?(id: string): void;
}

/** Câu đố đang hỏi (R-NHIEM-7). */
interface DangDo {
  npc: string;
  viec: string;
  buoc: number;
  b: Extract<Buoc, { loai: 'do' }>;
  dung: number;
  hoi: Set<string>;
  cau: CauDo | null;
}

const LAM_MOI_MS = 3000;

export class NhiemVu {
  private luu_: NhiemVuLuu = nvMoi();
  private td_: TienDo = tienDoTrong();
  private ver_ = 0;
  private san_ = false;
  private luc = 0;
  private dangLamMoi = false;
  private readonly memo = new Map<string, { key: string; d: Dialog }>();
  private dangDo: DangDo | null = null;

  constructor(private readonly host: NhiemVuHost) {
    (window as unknown as Record<string, unknown>).__hocXaNhiemVu = {
      xem: () => this.tomTat(),
      mucTieu: (cap: number) => (laMucTieu(cap) ? this.ghi({ act: 'muc-tieu', cap }) : Promise.resolve(false)),
      dau: (npc: string) => dauNpc(npc, this.host.canh, this.luu_, this.td_),
      /** thử tay: áp một thao tác `nhiemVuAct` (vd `{act: 'nhan', viec: 'tieu-nhi-goi-mon'}`) */
      ap: (a: unknown) => {
        const act = docNvAct(a);
        return act ? this.ghi(act) : Promise.resolve(false);
      },
    };
  }

  /** Bản lưu hiện tại (đọc — giao diện). */
  get luu(): NhiemVuLuu {
    return this.luu_;
  }

  /** Bản chụp tiến độ học gần nhất. */
  get td(): TienDo {
    return this.td_;
  }

  /** Đã nạp bản lưu + tiến độ lần đầu (giao diện chỉ báo sự kiện sau mốc này). */
  get san(): boolean {
    return this.san_;
  }

  /** Số đổi mỗi lần bản lưu / tiến độ đổi (giao diện so để vẽ lại). */
  get ver(): number {
    return this.ver_;
  }

  /** Đeo danh hiệu đã có (R-NHIEM-8 — sổ nhiệm vụ tab Danh hiệu); `null` = mặc định cao nhất. */
  deo(id: string | null): Promise<boolean> {
    return this.ghi({ act: 'deo', danhHieu: id });
  }

  /** Vào cảnh: nạp bản lưu, ghi "đã đến" cảnh này (R-NHIEM-3), chụp tiến độ. */
  async init(): Promise<void> {
    const t = this.host.trial;
    this.luu_ = t ? t.wallet.nv : ((await getNhiemVu()) ?? this.luu_);
    if (!this.luu_.den.includes(this.host.canh)) await this.ghi({ act: 'den', canh: this.host.canh });
    await this.lamMoi();
    this.san_ = true;
  }

  /** Thoại của NPC thêm phần nhiệm vụ (gọi mỗi khung — có nhớ đệm; tự chụp lại tiến độ mỗi ~3 s). */
  wrap(d: Dialog): Dialog {
    if (performance.now() - this.luc > LAM_MOI_MS) void this.lamMoi();
    const start = d.lines.find((l) => l.id === d.start);
    const key = `${this.ver_}|${start?.text ?? ''}|${start?.choices.map((c) => c.text).join('·') ?? ''}`;
    const hit = this.memo.get(d.npc);
    if (hit && hit.key === key) return hit.d;
    const out = thoaiNhiemVu(d, this.host.canh, this.luu_, this.td_);
    this.memo.set(d.npc, { key, d: out });
    return out;
  }

  /** Trạng thái nhiệm vụ ở NPC cho thoại gọn (R-NPC-2, V-315 — `viecTaiNpc`). */
  viecTai(npc: string): ViecTaiNpc {
    return viecTaiNpc(npc, this.host.canh, this.luu_, this.td_);
  }

  /** Bắt đầu nói chuyện với NPC → ghi "đã gặp" (R-NHIEM-3). */
  gap(npc: string): void {
    if (!this.luu_.gap.includes(`${npc}@${this.host.canh}`)) void this.ghi({ act: 'gap', npc, canh: this.host.canh });
  }

  /**
   * Người chơi chọn [c] trong thoại của [npc]: ghi sự kiện (bán măng — R-NHIEM-3) và trả việc làm sau khi khung đóng (lựa chọn
   * nhiệm vụ); `null` = không phải lựa chọn nhiệm vụ.
   */
  chon(c: DialogChoice | undefined, npc: string): (() => void) | null {
    if (c?.action === 'mini' && c.mini === 'mang-ban') void this.ghi({ act: 'su', su: 'ban-mang' });
    if (c?.action !== 'nhiem-vu' || !c.nv) return null;
    const nv = c.nv;
    const mt = mucTieuCua(c);
    if (mt !== null) return () => void this.chonMucTieu(mt);
    if (nv.loai === 'tra-chuong' && nv.viec) return () => void this.traChuong(nv.viec ?? '');
    if (nv.loai === 'nhan' && nv.viec) return () => void this.ghi({ act: 'nhan', viec: nv.viec ?? '' });
    if (nv.loai === 'tra' && nv.viec) return () => void this.traViec(nv.viec ?? '', npc);
    if (nv.loai === 'do' && nv.viec !== undefined && nv.buoc !== undefined) return () => void this.batDauDo(npc, nv.viec ?? '', nv.buoc ?? 0);
    if (nv.loai === 'dap' && nv.i !== undefined) return () => void this.dap(nv.i ?? -1);
    if (nv.loai === 'cau-tiep') return () => void this.hoiTiep();
    return null;
  }

  /* ---------- việc ---------- */

  private async chonMucTieu(cap: 1 | 2 | 3 | 4 | 5 | 6 | 7): Promise<void> {
    const doi = this.luu_.mt !== null && this.luu_.mt !== cap;
    await this.ghi({ act: 'gap', npc: 'su-phu', canh: this.host.canh });
    await this.ghi({ act: 'muc-tieu', cap });
    await this.lamMoi();
    // V-363: chọn mục tiêu không còn tự trả chương đầu (Tuần 1 trả như chương thường — R-NHIEM-5, R-TRUYEN-1)
    const loi = doi ? `Lão ghi rồi: mục tiêu mới của cháu là ${tenCapNv(cap)}.` : `Được. Mục tiêu của cháu là ${tenCapNv(cap)} — lão sẽ chỉ đường từng chương.`;
    this.host.say('su-phu', `${loi} ${loiViecHienTai(chuongDangLam(xemTuyen(this.luu_, this.td_)), this.luu_.mt)}`);
  }

  private async traChuong(id: string): Promise<void> {
    await this.lamMoi();
    const c = xemTuyen(this.luu_, this.td_).find((x) => x.chuong.id === id);
    if (!c?.duTra) return;
    if (!(await this.ghi({ act: 'tra', viec: id, chuong: true }))) return;
    const ke = chuongDangLam(xemTuyen(this.luu_, this.td_));
    const tiep = ke ? loiViecHienTai(ke, this.luu_.mt) : `Cháu đã tới mục tiêu ${tenCapNv(this.luu_.mt ?? 1)}! Muốn đi xa hơn thì nói lão đổi mục tiêu.`;
    this.host.say('su-phu', `Giỏi lắm! Xong chương ${c.chuong.ten}, lão trao cháu danh hiệu "${c.chuong.danhHieu}". ${tiep}`);
    this.host.traXong?.(id);
  }

  private async traViec(id: string, npc: string): Promise<void> {
    await this.lamMoi();
    const v = viecTheoMa(id);
    if (!v || !xemViec(v, this.luu_, this.td_).duTra) return;
    if (await this.ghi({ act: 'tra', viec: id })) this.host.say(npc, v.loiTra);
  }

  /* ---------- câu đố (R-NHIEM-7) ---------- */

  private async batDauDo(npc: string, viec: string, buoc: number): Promise<void> {
    const b = viecTheoMa(viec)?.buoc[buoc];
    if (!b || b.loai !== 'do') return;
    if (b.cap >= 3) await napCap(b.cap);
    this.dangDo = { npc, viec, buoc, b, dung: 0, hoi: new Set(), cau: null };
    this.hoiTiep();
  }

  private hoiTiep(): void {
    const q = this.dangDo;
    if (!q) return;
    q.cau = taoCauDo(q.b.cap as CapNv, q.b.nhom, this.td_.nhat, q.hoi);
    if (!q.cau) {
      this.dangDo = null;
      this.host.say(q.npc, 'Để lần sau nhé — hôm nay chưa nghĩ ra câu nào.');
      return;
    }
    q.hoi.add(q.cau.tu.id);
    const d: Dialog = {
      npc: q.npc,
      name: this.host.ten(q.npc),
      start: 'do',
      lines: [{ id: 'do', text: `Câu ${q.dung + 1} / ${q.b.so}: ${q.cau.hoi}`, choices: q.cau.chon.map((t, i) => ({ text: t, next: null, action: 'nhiem-vu', nv: { loai: 'dap', i } })) }],
    };
    this.host.open(d);
  }

  private async dap(i: number): Promise<void> {
    const q = this.dangDo;
    if (!q?.cau) return;
    const dung = i === q.cau.dung;
    if (dung) q.dung++;
    if (q.dung >= q.b.so) {
      this.dangDo = null;
      await this.ghi({ act: 'su', su: maDo(q.viec, q.buoc) });
      await this.lamMoi();
      const v = viecTheoMa(q.viec);
      if (v && xemViec(v, this.luu_, this.td_).duTra && (await this.ghi({ act: 'tra', viec: v.id }))) this.host.say(q.npc, `Đúng đủ ${q.b.so} câu! ${v.loiTra}`);
      else this.host.say(q.npc, `Đúng đủ ${q.b.so} câu rồi!`);
      return;
    }
    const d: Dialog = {
      npc: q.npc,
      name: this.host.ten(q.npc),
      start: 'kq',
      lines: [
        {
          id: 'kq',
          text: dung ? `Đúng rồi! ${q.cau.nhac}.` : `Chưa đúng. ${q.cau.nhac}. Thử câu khác nhé.`,
          choices: [{ text: 'Câu tiếp', next: null, action: 'nhiem-vu', nv: { loai: 'cau-tiep' } }, { text: 'Thôi', next: null }],
        },
      ],
    };
    this.host.open(d);
  }

  /* ---------- lưu + tiến độ ---------- */

  /** Ghi một thao tác từ ngoài (truyện Hồi 1 — `truyen.ts`: sự kiện, nhận việc, chọn viện); `true` = đã ghi. */
  ap(a: NvAct): Promise<boolean> {
    return this.ghi(a);
  }

  /** Ghi một thao tác (ví thử hoặc Flutter); `true` = đã ghi. */
  private async ghi(a: NvAct): Promise<boolean> {
    const t = this.host.trial;
    if (t) {
      const r = apNv(t.wallet.nv, a, maNgayVN(Date.now()));
      if (!r.ok) return false;
      t.update((w) => ({ ...w, nv: r.luu }));
      this.luu_ = r.luu;
    } else {
      const r = await nhiemVuAct(a);
      if (!r?.ok) return false;
      this.luu_ = r.luu;
    }
    this.ver_++;
    return true;
  }

  /** Chụp lại tiến độ học (khoá, Sổ từ, sao trò, điểm trò). */
  async lamMoi(): Promise<void> {
    if (this.dangLamMoi) return;
    this.dangLamMoi = true;
    this.luc = performance.now();
    try {
      const t = this.host.trial;
      const today = maNgayVN(Date.now());
      const [tuVat, tro, diem] = t
        ? [t.wallet.tuVat, t.wallet.tro, diemXem(t.wallet.diem, today)]
        : await Promise.all([getTuVat(), getTro().then((r) => r?.tro ?? null), getDiem()]);
      const nhat = new Set(tuVat?.nhat ?? []);
      const nhatCap: Record<number, number> = {};
      for (const id of nhat) {
        const cap = tuTheoMa(id)?.cap;
        if (cap !== undefined) nhatCap[cap] = (nhatCap[cap] ?? 0) + 1;
      }
      const khoa: TienDo['khoa'] = Object.fromEntries(
        this.host.khoa().map((v) => [v.cap, { dangKy: v.registered, done: v.done, dat: v.status === 'dat', coBai: v.status !== 'bien-soan' && coNoiDay(v.cap) }]),
      );
      const diemTong: Partial<Record<DiemMa, number>> = {};
      for (const [k, v] of Object.entries(diem ?? {})) diemTong[k as DiemMa] = v?.tong ?? 0;
      this.td_ = { khoa, nhat, nhatCap, tro: tro ?? {}, diem: diemTong, bai: new Set(this.host.dauAn()) };
      this.ver_++;
    } finally {
      this.dangLamMoi = false;
    }
  }

  /** Tóm tắt cho Console (`__hocXaNhiemVu.xem()`). */
  private tomTat(): unknown {
    const dh = danhHieu(this.luu_);
    return {
      mucTieu: this.luu_.mt === null ? null : tenCapNv(this.luu_.mt),
      danhHieu: dh.deo?.danhHieu ?? null,
      daCo: dh.daCo.map((c) => c.danhHieu),
      tuyen: xemTuyen(this.luu_, this.td_).map((c) => ({
        chuong: tenDayDu(c.chuong),
        tt: c.tt,
        duTra: c.duTra,
        buoc: c.buoc.map((b) => `${b.tt === 'xong' ? '✓' : b.tt === 'sap-co' ? '…' : '·'} ${b.ten}`),
      })),
      viecPhu: viecDaNhan(this.luu_, this.td_).map((v) => ({ viec: v.viec.ten, npc: v.viec.npc, tt: v.tt, duTra: v.duTra })),
      chuongCo: CHUONG.length,
    };
  }
}
