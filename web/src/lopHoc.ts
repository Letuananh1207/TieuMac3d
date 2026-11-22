/**
 * Ghép Học Đường (lớp học trên núi — V-206): thoại Mặc Ông theo tiến độ khoá học (`zones/lopHocThoai.ts` `teacherDialog` —
 * R-LOP-2) + màn lớp học (`ui/lopHocPanel.ts`, thiết kế 2026-11-22.19 — V-231). Màn dựng **HTML trên cảnh** (không phải màn Flutter):
 * khung là sổ Sổ từ / túi đồ (web), buổi học là trang từ Sổ từ (web), phím tắt ô phím `phimNho.ts`; Flutter vẫn là nguồn lưu + thưởng
 * qua `getCourse` / `courseAct` (docs/bridge.md), không có Flutter → ví thử (R-LOP-7). `main.ts` chỉ gọi `dialog`, `handles` / `act`,
 * `key`, `back`, `frozen`, `load`.
 */
import type { TrialStore } from './bridge/browserStore';
import { courseAct, getCourse } from './bridge/courseBridge';
import type { Dialog, DialogChoice } from './zones/dialogs';
import { maNgayVN } from './zones/gioVN';
import { courseState, freshKhoa, khoaDangHoc, tenChungChi, type CapView, type CourseAct, type KhoaLuu } from './zones/lopHoc';
import type { BuoiRun } from './zones/lopHocBuoi';
import { examQuestions, gradeExam, type ExamRun } from './zones/lopHocThi';
import { THAY_LOP, teacherDialog } from './zones/lopHocThoai';
import { courseTrialAct } from './zones/walletRules';
import type { Tu } from './zones/tuVung/tu';
import { LopHocPanel, type LopHocData } from './ui/lopHocPanel';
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
  /** "Giống rồi" ở Nói theo → sao Sổ từ (R-VAT-4) */
  said(t: Tu): void;
  /** hình của từ (như Sổ từ) */
  anh(word: string): string | null;
  /** tên người học (giấy chứng nhận) */
  name(): string;
  /** màn đóng */
  closed(): void;
}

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

  get views(): CapView[] {
    return courseState(this.snap.khoa, this.snap.lessons, this.snap.today);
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

  /** Lựa chọn của Mặc Ông: "Đăng ký khoá học" → trang chọn cấp · "Học buổi tiếp" → buổi học · "Làm bài kiểm tra" / "Thi vượt cấp" → hộp thi. */
  act(c: DialogChoice): void {
    const p = this.mo();
    const views = this.views;
    const dang = khoaDangHoc(views);
    if (c.lop === 'hoc-buoi' && dang) p.moBuoiKe(dang.cap);
    else if (c.lop === 'thi' && dang) p.moThi(dang.cap, false);
    else if (c.lop === 'vuot-cap') {
      const cap = views.find((v) => v.canSkip && v.status !== 'dang-hoc' && v.status !== 'cho-thi')?.cap ?? views.find((v) => v.canSkip)?.cap;
      if (cap) p.moThi(cap, true);
      else p.moCap();
    } else p.moCap(views.find((v) => v.status === 'mo')?.cap);
  }

  /** Xem giấy chứng nhận cấp [cap] (túi đồ · tab Sách — R-LOP-5): mở màn ở tab cấp đó. */
  xemChungChi(cap: number): void {
    this.mo().moCap(cap);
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
      data: (): LopHocData => ({ views: this.views, lessons: new Set(this.snap.lessons), khoa: this.snap.khoa, today: this.snap.today }),
      name: () => this.host?.name() ?? '',
      anh: (w) => this.host?.anh(w) ?? null,
      said: (t) => this.host?.said(t),
      dangKy: async (cap) => !!(await this.doAct({ act: 'dang-ky', cap })),
      xongBuoi: (r) => this.xongBuoi(r),
      nopBai: (r) => this.nopBai(r),
      deThi: (cap) => examQuestions(cap, (Date.now() ^ (cap * 7919)) >>> 0),
      closed: () => {
        this.again = true;
        this.host?.closed();
      },
    });
    return this.panel;
  }

  private async xongBuoi(r: BuoiRun): Promise<{ amount: number } | null> {
    const res = await this.doAct({ act: 'hoc-buoi', lesson: r.lesson.id, words: r.words.map((t) => t.id), title: r.lesson.ten });
    return res ? { amount: res.amount } : null;
  }

  private async nopBai(r: ExamRun): Promise<{ correct: number; passed: boolean; retakeDay: number } | null> {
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
