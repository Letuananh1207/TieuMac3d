/**
 * Ghép Học Đường (lớp học trên núi — V-206): thoại Mặc Ông theo tiến độ khoá học (`zones/lopHocThoai.ts` `teacherDialog` —
 * R-LOP-2; chỉ khoá Học Đường Nhập môn · Bộ thủ — V-333, khoá HSK rời sang thầy vùng R-LOP-10) + màn lớp học (`ui/lopHocPanel.ts`, thiết kế 2026-11-22.19 — V-231: chọn cấp / lộ trình / chứng chỉ). Buổi học + bài kiểm
 * tra **vào lớp ngồi án, chữ trên bảng đen 3D** (V-243 — `buoiGiang.ts`, qua `host.vaoLop`); ở đây giữ phần lưu + thưởng: Flutter
 * `getCourse` / `courseAct` (docs/bridge.md, dạng không đổi), không có Flutter → ví thử (R-LOP-7). `main.ts` chỉ gọi `dialog`,
 * `handles` / `act`, `key`, `back`, `frozen`, `load`.
 */
import type { TrialStore } from './bridge/browserStore';
import { courseAct, getCourse } from './bridge/courseBridge';
import type { Dialog, DialogChoice } from './zones/dialogs';
import { maNgayVN } from './zones/gioVN';
import { courseState, freshKhoa, giayDaDat, khoaDangHoc, khoaHocDuong, tenChungChi, type CapView, type CourseAct, type KhoaLuu } from './zones/lopHoc';
import type { KetThuThach, OBaiVung } from './zones/lopVungView';
import { CAP_THUNG_TRUC } from './zones/vongHocThoai';
import type { BuoiRun } from './zones/lopHocBuoi';
import { examQuestions, gradeExam, type CauThi, type ExamRun } from './zones/lopHocThi';
import { THAY_LOP, teacherDialog } from './zones/lopHocThoai';
import { luoiBuoi, type OBuoi } from './zones/lopHocView';
import { courseTrialAct } from './zones/walletRules';
import type { BaiHoc } from './zones/tuVung/bai';
import { LopHocPanel, type LopHocData } from './ui/lopHocPanel';
import type { KetQua } from './ui/lopHocHoc';
import { chungChiMini } from './ui/lopHocTrang';
import { baoNhan } from './ui/thongBao';
import { certDecorId } from './zones/decor';

export interface LopHocHost {
  trial: TrialStore | null;
  /** nhân vật đứng yên (mở màn) */
  halt(): void;
  /** Văn tiền vừa cộng → ví HUD (R-TIEN-5) */
  coins(amount: number, label: string, balance: number): void;
  /** bài đã học đổi (buổi mới) → trang cập nhật từ đã học / Sổ từ (R-VAT-8) */
  learned(lessons: readonly string[]): void;
  /** vào lớp: buổi giảng / bài kiểm tra ngồi án (R-LOP-8/9, R-LOP-4 — `buoiGiang.ts`) */
  vaoLop(v: VaoLop): void;
  /** tên người học (giấy chứng nhận) */
  name(): string;
  /** từ đã gặp (Sổ tiến độ — R-VONG-4) */
  daGap(): ReadonlySet<string>;
  /** màn đóng */
  closed(): void;
}

/** Vào lớp để: nghe giảng buổi [index] / [total] (bài [lesson]) · làm bài kiểm tra cấp [cap] ([vuot] = "Thi ngay"). */
export type VaoLop = { k: 'buoi'; lesson: BaiHoc; index: number; total: number } | { k: 'thi'; cap: number; vuot: boolean };

interface Snapshot {
  khoa: KhoaLuu;
  lessons: string[];
  today: number;
}

/**
 * Báo "Đạt chứng chỉ" (R-LOP-5, R-TIEN-5 — hệ thông báo "vật phẩm bay" V-201): giấy chứng chỉ to giữa màn rồi bay vào Túi đồ (tab
 * Sách), sau đó xu "+50 Văn tiền · Chứng chỉ HSK n" bay như một món.
 */
export function baoDatChungChi(host: Pick<LopHocHost, 'coins'>, cap: number, amount: number, balance: number): void {
  baoNhan({ id: certDecorId(cap), ten: tenChungChi(cap), ve: giayBay });
  if (amount > 0) host.coins(amount, `+${amount} · ${tenChungChi(cap)}`, balance);
}

/** Giấy chứng chỉ mini phóng vừa ô hình [size] px của thông báo. */
function giayBay(size: number): Element {
  const box = document.createElement('span');
  box.style.cssText = `display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px`;
  const g = chungChiMini();
  g.style.transform = `scale(${(size / 72).toFixed(3)})`;
  box.append(g);
  return box;
}

export class LopHoc {
  private snap: Snapshot = { khoa: freshKhoa(), lessons: [], today: maNgayVN(Date.now()) };
  private panel: LopHocPanel | null = null;
  /** đã mở màn rồi đóng → Mặc Ông hỏi "học tiếp" */
  private again = false;
  /** từ đã gặp của bản thử (thiếu → của người học) */
  private gapThu: ReadonlySet<string> | undefined;

  constructor(private readonly host: LopHocHost | null = null) {}

  /** Nạp khoá học (vào cảnh, sau `resume`): Flutter `getCourse`; chế độ thử → ví thử. */
  async load(): Promise<void> {
    const t = this.host?.trial;
    if (t) {
      this.snap = { khoa: t.wallet.course, lessons: [...t.wallet.lessons], today: maNgayVN(Date.now()) };
      return;
    }
    const s = await getCourse();
    if (s) this.snap = { khoa: s.khoa, lessons: s.lessons, today: s.today };
  }

  /** Mọi khoá (cả HSK — nhiệm vụ, túi đồ dùng); màn lớp + thoại chỉ dùng khoá Học Đường (`khoaHocDuong`). */
  get views(): CapView[] {
    return courseState(this.snap.khoa, this.snap.lessons, this.snap.today);
  }

  /** Bài (buổi) đã học. */
  get lessons(): ReadonlySet<string> {
    return new Set(this.snap.lessons);
  }

  /** Khoá học đã lưu (túi đồ: chứng chỉ — R-TUI-1; trang trí: món chứng chỉ — R-LOP-5). */
  get khoa(): KhoaLuu {
    return this.snap.khoa;
  }

  get isOpen(): boolean {
    return !!this.panel?.isOpen;
  }

  /** Nhân vật đứng yên khi màn mở. */
  get frozen(): boolean {
    return this.isOpen;
  }

  /** Thoại Mặc Ông theo tiến độ (R-LOP-2); NPC khác / không có thoại → như `base`. */
  dialog(npcId: string, base: Dialog | undefined): Dialog | undefined {
    return base && base.npc === npcId && npcId === THAY_LOP ? teacherDialog(this.views, this.again) : base;
  }

  handles(c: DialogChoice | undefined): boolean {
    return c?.action === 'lop';
  }

  /**
   * Lựa chọn của Mặc Ông: "Đăng ký khoá học" → trang chọn cấp · "Vào lớp — Buổi n" → buổi giảng · "Làm bài kiểm tra" → vào lớp làm
   * bài trên bảng · "Thi ngay" → hộp xác nhận rồi vào lớp (R-LOP-2, V-243).
   */
  act(c: DialogChoice): void {
    if (c.lop === 'vung') return this.moLopVung();
    const views = khoaHocDuong(this.views);
    const dang = khoaDangHoc(views);
    if (c.lop === 'hoc-buoi' && dang) {
      const o = this.buoiKe(dang.cap);
      if (o) return this.vaoBuoi(o);
    } else if (c.lop === 'thi' && dang) return this.host?.vaoLop({ k: 'thi', cap: dang.cap, vuot: false });
    const p = this.mo();
    if (c.lop === 'thi-ngay') {
      const cap = views.find((v) => v.canSkip && v.status !== 'dang-hoc' && v.status !== 'cho-thi')?.cap ?? views.find((v) => v.canSkip)?.cap;
      if (cap !== undefined) p.moThi(cap, true);
      else p.moCap();
    } else p.moCap(views.find((v) => v.status === 'mo')?.cap);
  }

  /** Xem giấy chứng nhận cấp [cap] (túi đồ · tab Sách — R-LOP-5): mở thẳng trang giấy, không cột tab. */
  xemChungChi(cap: number): void {
    const v = giayDaDat(this.views, cap);
    if (v) this.mo().moGiay(v);
  }

  /** Màn lớp thầy vùng (Lão Trúc) ở tab [cap] (V-353 — R-VONG-1); lối mở "Vào lớp" từ thoại Lão Trúc (`LOP_VUNG_MO` ở `vongHoc.ts`). */
  moLopVung(cap?: number): void {
    this.mo().moVung(cap);
  }

  /** Trang kết thử thách (R-VONG-2/3) — bảng thử thách chờ học đường tre; hôm nay chỉ bản thử. */
  moKetThuThach(r: KetThuThach): void {
    this.mo().moKet(r);
  }

  /** Lớp Mặc Ông ở tab [cap] (bản thử). */
  moLop(cap?: number): void {
    this.mo().moCap(cap);
  }

  /** Thay khoá học + từ đã gặp đang giữ (bản thử `?lop-vung=…` — không lưu). */
  thuKhoa(khoa: KhoaLuu, lessons: readonly string[], daGap?: ReadonlySet<string>): void {
    this.snap = { ...this.snap, khoa, lessons: [...lessons] };
    this.gapThu = daGap;
  }

  /** Buổi kế của cấp [cap]: buổi chưa học đầu tiên; [sau] > 0 → buổi [sau] + 1 nếu mở được ("Học tiếp" cuối buổi giảng); không có → `null`. */
  buoiKe(cap: number, sau = 0): OBuoi | null {
    const v = this.views.find((c) => c.cap === cap);
    if (!v) return null;
    const ds = luoiBuoi(v, new Set(this.snap.lessons));
    return (sau > 0 ? ds.find((x) => x.index === sau + 1 && x.state !== 'khoa') : ds.find((x) => x.state === 'ke')) ?? null;
  }

  /** Vào lớp nghe giảng buổi [o] (R-LOP-9). */
  vaoBuoi(o: OBuoi): void {
    const v = this.views.find((c) => c.cap === o.lesson.cap);
    this.host?.halt();
    this.host?.vaoLop({ k: 'buoi', lesson: o.lesson, index: o.index, total: v?.total ?? 25 });
  }

  /** Đề bài kiểm tra cấp [cap] (hạt theo giờ — thi lại hôm khác đổi đề). */
  deThi(cap: number): CauThi[] {
    return examQuestions(cap, (Date.now() ^ (cap * 7919)) >>> 0);
  }

  key(key: string, shift: boolean): boolean {
    return !!this.panel?.key(key, shift);
  }

  back(): boolean {
    return !!this.panel?.back();
  }

  private mo(): LopHocPanel {
    this.host?.halt();
    this.panel ??= new LopHocPanel({
      data: (): LopHocData => ({ views: khoaHocDuong(this.views), lessons: new Set(this.snap.lessons), khoa: this.snap.khoa, today: this.snap.today }),
      name: () => this.host?.name() ?? '',
      dangKy: async (cap) => !!(await this.doAct({ act: 'dang-ky', cap })),
      vaoBuoi: (o) => this.vaoBuoi(o),
      vaoThi: (cap, vuot) => this.host?.vaoLop({ k: 'thi', cap, vuot }),
      closed: () => {
        this.again = true;
        this.host?.closed();
      },
      vung: {
        data: () => ({ views: this.views.filter((v) => CAP_THUNG_TRUC.includes(v.cap)), daGap: this.gapThu ?? this.host?.daGap() ?? new Set() }),
        ngheGiang: (o) => void this.ngheGiangVung(o),
        // trò (R-TRO-20) + bảng thử thách (R-VONG-2): chưa có màn → "Sắp có"
      },
    });
    return this.panel;
  }

  /** "Nghe giảng" bài vòng học: chưa đăng ký cấp → đăng ký trước (R-LOP-2), rồi vào buổi giảng (R-VONG-1). */
  private async ngheGiangVung(o: OBaiVung): Promise<void> {
    const v = this.views.find((c) => c.cap === o.bai.cap);
    if (v && !v.registered && v.status !== 'dat' && !(await this.doAct({ act: 'dang-ky', cap: o.bai.cap }))) return;
    this.host?.halt();
    this.host?.vaoLop({ k: 'buoi', lesson: o.bai, index: o.index, total: v?.total ?? 40 });
  }

  /** Nghe hết buổi giảng (R-LOP-3): ghi bài + thưởng (+10 lần đầu); `null` = không ghi được. */
  async xongBuoi(r: BuoiRun): Promise<{ amount: number } | null> {
    const res = await this.doAct({ act: 'hoc-buoi', lesson: r.lesson.id, words: r.words.map((t) => t.id), title: r.lesson.ten });
    return res ? { amount: res.amount } : null;
  }

  /** Nộp bài kiểm tra (R-LOP-4): chấm + ghi; `null` = không ghi được. */
  async nopBai(r: ExamRun): Promise<KetQua | null> {
    const g = gradeExam(r.qs, r.answers);
    const res = await this.doAct({ act: 'thi', cap: r.cap, correct: g.correct, total: g.total, ...(r.vuot ? { vuot: true } : {}) });
    if (!res) return null;
    return { correct: g.correct, passed: g.passed, retakeDay: this.snap.today + 1 };
  }

  /** Một thao tác: ví thử tự tính; có Flutter → `courseAct`. Được → cập nhật khoá + thưởng vào ví HUD. */
  private async doAct(a: CourseAct): Promise<{ amount: number } | null> {
    const t = this.host?.trial;
    let res: { ok: true; khoa: KhoaLuu; amount: number; lesson?: string; passed?: boolean; balance: number } | null = null;
    if (t) {
      const r = courseTrialAct(t.wallet, a, Date.now());
      t.update(() => r.wallet);
      if (r.result.ok) res = { ...r.result, balance: r.wallet.coins };
    } else {
      const r = await courseAct(a);
      if (r?.ok) res = r;
    }
    if (!res) return null;
    this.snap = { ...this.snap, khoa: res.khoa, lessons: res.lesson ? [...this.snap.lessons, res.lesson] : this.snap.lessons };
    if (res.lesson) this.host?.learned(this.snap.lessons);
    if (a.act === 'hoc-buoi' && res.amount > 0) this.host?.coins(res.amount, `+${res.amount} · Học bài ${a.title ?? ''}`.trim(), res.balance); // R-TIEN-5 lý do "Học bài <chủ đề>"
    if (a.act === 'thi' && res.passed && this.host) baoDatChungChi(this.host, a.cap, res.amount, res.balance);
    return { amount: res.amount };
  }
}
