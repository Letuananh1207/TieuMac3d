/**
 * Ghép tuyến nhiệm vụ theo mục tiêu HSK (V-281, R-NHIEM-1…10) — đợt 1–2, **không giao diện mới**: mọi việc qua khung thoại có sẵn
 * (Mặc Ông hỏi / đổi mục tiêu, nói bước hiện tại, trả chương → danh hiệu; NPC giao / trả việc phụ; câu đố trong thoại). Sổ nhiệm vụ,
 * khung nhiệm vụ góc màn, dấu "!" / "?", đánh dấu bản đồ, thông báo, danh hiệu dưới tên **chờ thiết kế**
 * (`docs/phieu_thiet_ke/2026-12-02-nhiem-vu.md`). Lưu: Flutter (`getNhiemVu` / `nhiemVuAct`) hoặc ví thử. Console `__hocXaNhiemVu`.
 * Tách khỏi main.ts như doiQua.ts.
 */
import type { TrialStore } from './bridge/browserStore';
import { getTuVat } from './bridge/flutterBridge';
import { getDiem } from './bridge/diemBridge';
import { getNhiemVu, nhiemVuAct } from './bridge/nhiemVuBridge';
import { getTro } from './bridge/troBridge';
import type { Dialog, DialogChoice } from './zones/dialogs';
import { diemXem, type DiemMa } from './zones/diemTro';
import { maNgayVN } from './zones/gioVN';
import type { CapView } from './zones/lopHoc';
import { CHUONG, chuongTheoMa } from './zones/nhiemVu/chuong';
import { taoCauDo, type CauDo } from './zones/nhiemVu/cauDo';
import { laMucTieu, tenCapNv, type Buoc, type CapNv } from './zones/nhiemVu/kieu';
import { apNv, nvMoi, type NhiemVuLuu, type NvAct } from './zones/nhiemVu/luu';
import { loiViecHienTai, mucTieuCua, thoaiNhiemVu } from './zones/nhiemVu/thoai';
import { chuongDangLam, danhHieu, dauNpc, maDo, tienDoTrong, viecDaNhan, xemTuyen, xemViec, type TienDo } from './zones/nhiemVu/trangThai';
import { viecTheoMa } from './zones/nhiemVu/viecPhu';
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
  private luu: NhiemVuLuu = nvMoi();
  private td: TienDo = tienDoTrong();
  private ver = 0;
  private luc = 0;
  private dangLamMoi = false;
  private readonly memo = new Map<string, { key: string; d: Dialog }>();
  private dangDo: DangDo | null = null;

  constructor(private readonly host: NhiemVuHost) {
    (window as unknown as Record<string, unknown>).__hocXaNhiemVu = {
      xem: () => this.tomTat(),
      mucTieu: (cap: number) => (laMucTieu(cap) ? this.ghi({ act: 'muc-tieu', cap }) : Promise.resolve(false)),
      dau: (npc: string) => dauNpc(npc, this.host.canh, this.luu, this.td),
    };
  }

  /** Vào cảnh: nạp bản lưu, ghi "đã đến" cảnh này (R-NHIEM-3), chụp tiến độ. */
  async init(): Promise<void> {
    const t = this.host.trial;
    this.luu = t ? t.wallet.nv : ((await getNhiemVu()) ?? this.luu);
    if (!this.luu.den.includes(this.host.canh)) await this.ghi({ act: 'den', canh: this.host.canh });
    await this.lamMoi();
  }

  /** Thoại của NPC thêm phần nhiệm vụ (gọi mỗi khung — có nhớ đệm; tự chụp lại tiến độ mỗi ~3 s). */
  wrap(d: Dialog): Dialog {
    if (performance.now() - this.luc > LAM_MOI_MS) void this.lamMoi();
    const start = d.lines.find((l) => l.id === d.start);
    const key = `${this.ver}|${start?.text ?? ''}|${start?.choices.map((c) => c.text).join('·') ?? ''}`;
    const hit = this.memo.get(d.npc);
    if (hit && hit.key === key) return hit.d;
    const out = thoaiNhiemVu(d, this.host.canh, this.luu, this.td);
    this.memo.set(d.npc, { key, d: out });
    return out;
  }

  /** Bắt đầu nói chuyện với NPC → ghi "đã gặp" (R-NHIEM-3). */
  gap(npc: string): void {
    if (!this.luu.gap.includes(`${npc}@${this.host.canh}`)) void this.ghi({ act: 'gap', npc, canh: this.host.canh });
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
    const doi = this.luu.mt !== null && this.luu.mt !== cap;
    await this.ghi({ act: 'gap', npc: 'su-phu', canh: this.host.canh });
    await this.ghi({ act: 'muc-tieu', cap });
    await this.lamMoi();
    let loi = doi ? `Lão ghi rồi: mục tiêu mới của cháu là ${tenCapNv(cap)}.` : `Được. Mục tiêu của cháu là ${tenCapNv(cap)} — lão sẽ chỉ đường từng chương.`;
    if (this.luu.chuong['nhap-mon'] === undefined) {
      await this.ghi({ act: 'tra', viec: 'nhap-mon', chuong: true });
      loi += ` Từ hôm nay cháu là "${chuongTheoMa('nhap-mon')?.danhHieu}".`;
    }
    this.host.say('su-phu', `${loi} ${loiViecHienTai(chuongDangLam(xemTuyen(this.luu, this.td)), this.luu.mt)}`);
  }

  private async traChuong(id: string): Promise<void> {
    await this.lamMoi();
    const c = xemTuyen(this.luu, this.td).find((x) => x.chuong.id === id);
    if (!c?.duTra) return;
    if (!(await this.ghi({ act: 'tra', viec: id, chuong: true }))) return;
    const ke = chuongDangLam(xemTuyen(this.luu, this.td));
    const tiep = ke ? loiViecHienTai(ke, this.luu.mt) : `Cháu đã tới mục tiêu ${tenCapNv(this.luu.mt ?? 1)}! Muốn đi xa hơn thì nói lão đổi mục tiêu.`;
    this.host.say('su-phu', `Giỏi lắm! Xong chương ${c.chuong.ten}, lão trao cháu danh hiệu "${c.chuong.danhHieu}". ${tiep}`);
  }

  private async traViec(id: string, npc: string): Promise<void> {
    await this.lamMoi();
    const v = viecTheoMa(id);
    if (!v || !xemViec(v, this.luu, this.td).duTra) return;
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
    q.cau = taoCauDo(q.b.cap as CapNv, q.b.nhom, this.td.nhat, q.hoi);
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
      if (v && xemViec(v, this.luu, this.td).duTra && (await this.ghi({ act: 'tra', viec: v.id }))) this.host.say(q.npc, `Đúng đủ ${q.b.so} câu! ${v.loiTra}`);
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

  /** Ghi một thao tác (ví thử hoặc Flutter); `true` = đã ghi. */
  private async ghi(a: NvAct): Promise<boolean> {
    const t = this.host.trial;
    if (t) {
      const r = apNv(t.wallet.nv, a, maNgayVN(Date.now()));
      if (!r.ok) return false;
      t.update((w) => ({ ...w, nv: r.luu }));
      this.luu = r.luu;
    } else {
      const r = await nhiemVuAct(a);
      if (!r?.ok) return false;
      this.luu = r.luu;
    }
    this.ver++;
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
        this.host.khoa().map((v) => [v.cap, { dangKy: v.registered, done: v.done, dat: v.status === 'dat', coBai: v.status !== 'bien-soan' }]),
      );
      const diemTong: Partial<Record<DiemMa, number>> = {};
      for (const [k, v] of Object.entries(diem ?? {})) diemTong[k as DiemMa] = v?.tong ?? 0;
      this.td = { khoa, nhat, nhatCap, tro: tro ?? {}, diem: diemTong };
      this.ver++;
    } finally {
      this.dangLamMoi = false;
    }
  }

  /** Tóm tắt cho Console (`__hocXaNhiemVu.xem()`). */
  private tomTat(): unknown {
    const dh = danhHieu(this.luu);
    return {
      mucTieu: this.luu.mt === null ? null : tenCapNv(this.luu.mt),
      danhHieu: dh.deo?.danhHieu ?? null,
      daCo: dh.daCo.map((c) => c.danhHieu),
      tuyen: xemTuyen(this.luu, this.td).map((c) => ({
        chuong: `${c.chuong.so} · ${c.chuong.ten}`,
        tt: c.tt,
        duTra: c.duTra,
        buoc: c.buoc.map((b) => `${b.tt === 'xong' ? '✓' : b.tt === 'sap-co' ? '…' : '·'} ${b.ten}`),
      })),
      viecPhu: viecDaNhan(this.luu, this.td).map((v) => ({ viec: v.viec.ten, npc: v.viec.npc, tt: v.tt, duTra: v.duTra })),
      chuongCo: CHUONG.length,
    };
  }
}
