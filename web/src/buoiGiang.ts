/**
 * Ghép buổi giảng Học Đường (R-LOP-8/9, R-LOP-4, R-AM-6 — thiết kế 2026-11-22.25, kế hoạch `docs/tasks/2026-11-22-buoi-giang.md`):
 * "Vào lớp" → Mặc Ông đi vào bục (`buoiGiangThay.ts`), nhân vật tự đi tới án đầu lối giữa rồi ngồi ("Chạm để bỏ qua") → camera
 * cố định nhìn bảng → kịch bản giảng chạy liền mạch (`zones/lopHocBuoi.ts`): chữ trên **bảng đen 3D** (`ui/bangDen.ts`), âm Trung (R-AM-5)
 * + lời Việt tạo sẵn (R-AM-6; chưa có âm → im, chờ theo độ dài chữ) nối tiếp trên **một kênh**; câu hỏi chạm ô trên bảng; hết buổi ghi
 * qua `LopHoc.xongBuoi` (courseAct như cũ — xu bay V-201); học tiếp tại án; bài kiểm tra cũng tại án, chấm khi nộp. Đứng dậy → thầy ra
 * hiên. `main.ts` chỉ gọi `vao`, `update`, `camera`, `tap`, `key`, `back`, `nen`, `frozen` / `locked`.
 */
import * as THREE from 'three';
import { CameraGiang, KenhGiang } from './buoiGiangKhung';
import { hallYaw, toWorldXZ, type HallFrame, type ThayGiang } from './buoiGiangThay';
import type { LopHoc, VaoLop } from './lopHoc';
import type { LectureSpots } from './scene/kien_truc/hoc_duong';
import type { LectureSpec } from './scene/spec';
import { BangDen } from './ui/bangDen';
import { BuoiGiangHud, type BuoiGiangHudView } from './ui/buoiGiangHud';
import type { KetQua } from './ui/lopHocHoc';
import { oTheoSo, veBang, type BangView, type Net } from './zones/bangGiang';
import { tenCap } from './zones/lopHoc';
import { batDauBuoi, buocDang, cauNgheDangHoi, chonHoi, dongHud, ngheLai, soDungHoi, tienBuoc, tuCuaCau, tuDaGiang, type BuoiRun } from './zones/lopHocBuoi';
import { amDeThi, type Am } from './zones/lopHocGiang';
import { KHOA_BO_THU } from './zones/boThu/buoi';
import { batDauThi, cauCuoi, chonThi, hoiNop, sangCau, soDaLam, tuLamSai, xemLai, type ExamRun } from './zones/lopHocThi';
import { phimGiang } from './zones/phimTu';
import { laCauNghe } from './zones/tuVung/cauHoi';
import type { SeatSpot } from './zones/seats';
import type { BaiHoc } from './zones/tuVung/bai';

export interface BuoiGiangHost {
  scene: THREE.Scene;
  frame: HallFrame;
  spots: LectureSpots;
  lecture: LectureSpec;
  thay: ThayGiang | null;
  player: { position: THREE.Vector3; moveTarget: THREE.Vector3 | null; readonly isSitting: boolean };
  /** ngồi vào án (như nút "Ngồi" — R-NGOI-1) */
  sit(s: SeatSpot): void;
  /** đứng dậy (camera ngôi 3 sau lưng) */
  stand(): void;
  lop: LopHoc;
  anh(tu: string): string | null;
  /** bản máy tính (phím 1–4 trên bảng) */
  may(): boolean;
  /** fov camera thường (trả lại khi thôi nghe giảng) */
  fov: number;
}

type Mode =
  | { k: 'off' }
  | { k: 'vao'; v: VaoLop; pts: THREE.Vector3[]; i: number; t: number }
  | { k: 'buoi'; run: BuoiRun; moi: boolean; xu: number }
  | { k: 'thi'; run: ExamRun; kq: KetQua | null };

/** Pha của bước giảng đang chạy: đang viết · đang phát âm · nghỉ / đọc thầm · chờ người học. */
type Pha = 'viet' | 'am' | 'nghi' | 'cho';

/** Xa cửa hơn chừng này (mở lộ trình từ Túi đồ…) → vào thẳng chỗ ngồi, không đi bộ. */
const XA_CUA = 14;
/** Đi vào quá lâu (kẹt) → ngồi luôn (R-LOP-9: ≤ 6 s). */
const VAO_TOI_DA = 6;

export class BuoiGiang {
  private mode: Mode = { k: 'off' };
  private readonly bang: BangDen;
  private readonly hud: BuoiGiangHud;
  private nets: Net[] = [];
  private pha: Pha = 'nghi';
  private doi = 0;
  private dangDung = false;
  /** bảng "Dừng buổi học?" đang hiện */
  private hoiDung = false;
  private dangGui = false;
  private readonly ray = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly cam: CameraGiang;
  private readonly kenh = new KenhGiang();
  /** loa phấn / nút HUD đang ở trạng thái "đang đọc" (vẽ lại khi đổi) */
  private docTruoc = false;

  constructor(private readonly host: BuoiGiangHost) {
    const b = host.spots.board;
    this.bang = new BangDen(b.w, b.h, (tu) => host.anh(tu));
    const [x, z] = toWorldXZ(host.frame, b.x, b.z + 0.01);
    this.bang.mesh.position.set(x, host.frame.y0 + b.y, z);
    this.bang.mesh.rotation.y = hallYaw(host.frame);
    host.scene.add(this.bang.mesh);
    this.cam = new CameraGiang(host.frame, host.spots, host.lecture, host.fov);
    this.hud = new BuoiGiangHud({ tamDung: () => this.tamDung(), ngheLai: () => this.ngheLai(), dong: () => this.dong() });
  }

  /** Đang ngồi nghe giảng / làm bài: nhân vật đứng yên, HUD khác ẩn. */
  get frozen(): boolean {
    return this.mode.k === 'buoi' || this.mode.k === 'thi';
  }

  /** Đang tự đi vào lớp: joystick / phím đi bị bỏ qua. */
  get locked(): boolean {
    return this.mode.k === 'vao';
  }

  get active(): boolean {
    return this.mode.k !== 'off';
  }

  /** Vào lớp (R-LOP-9): thầy đi vào bục, nhân vật đi tới án (xa → tới ngay), ngồi rồi bắt đầu buổi / bài kiểm tra. */
  vao(v: VaoLop): void {
    if (this.mode.k !== 'off') return;
    const h = this.host;
    const w = (x: number, z: number, y: number): THREE.Vector3 => {
      const [wx, wz] = toWorldXZ(h.frame, x, z);
      return new THREE.Vector3(wx, h.frame.y0 + y, wz);
    };
    const floor = h.spots.seat.y;
    const pts = h.spots.studentIn.map(([x, z]) => w(x, z, floor));
    const xa = h.player.position.distanceTo(pts[0]) > XA_CUA;
    this.mode = { k: 'vao', v, pts, i: 0, t: xa ? VAO_TOI_DA : 0 };
    this.hud.active = true;
    this.hud.show(null);
    this.hud.skip(true);
    h.thay?.vao();
    if (xa) h.thay?.toiNgay();
  }

  update(dt: number): void {
    const m = this.mode;
    if (m.k === 'vao') return this.diVao(m, dt);
    if (m.k === 'off') return;
    this.bang.update(dt);
    if (this.dangDoc() !== this.docTruoc) {
      if (m.k === 'buoi' && !this.hoiDung) this.veBuoi(false);
      else if (m.k === 'thi' && !this.hoiDung) this.veThi(false, false);
      else this.docTruoc = this.dangDoc();
    }
    if (m.k !== 'buoi' || this.dangDung || this.hoiDung) return;
    if (this.pha === 'viet' && !this.bang.viet) this.phatAm();
    else if (this.pha === 'nghi') {
      this.doi -= dt;
      if (this.doi <= 0) this.xongBuoc();
    }
  }

  /** Camera nghe giảng (ngoại lệ R-DIEU-4 — R-LOP-9): ngồi án trong buổi → cố định nhìn bảng. `false` = không áp. */
  camera(cam: THREE.PerspectiveCamera): boolean {
    return this.cam.ap(cam, this.frozen && this.host.player.isSitting);
  }

  /** Chạm màn (toạ độ client): đi vào → tới chỗ ngay; trong buổi → ô trên bảng. `true` = đã dùng. */
  tap(x: number, y: number, cam: THREE.Camera): boolean {
    const m = this.mode;
    if (m.k === 'off') return false;
    if (m.k === 'vao') {
      this.toiNgay();
      return true;
    }
    this.ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    this.ray.setFromCamera(this.ndc, cam);
    const hit = this.ray.intersectObject(this.bang.mesh, false)[0];
    const id = hit?.uv ? this.bang.hit(hit.uv) : null;
    if (id) this.chon(id);
    return true;
  }

  /** Phím (R-DIEU-9): Space · R · 1–4 · ← → · Esc. Trong buổi nuốt mọi phím. */
  key(key: string): boolean {
    const m = this.mode;
    if (m.k === 'off') return false;
    if (m.k === 'vao') {
      if (key) this.toiNgay();
      return true;
    }
    const a = phimGiang(key.toLowerCase());
    if (a === 'tamDung') this.tamDung();
    else if (a === 'ngheLai') this.ngheLai();
    else if (a === 'dong') this.dong();
    else if (a === 'truoc' || a === 'sau') {
      if (m.k === 'thi' && !m.kq && !m.run.nop) this.chon(a);
    } else if (a) {
      const id = oTheoSo(this.nets, a);
      if (id) this.chon(id);
    }
    return true;
  }

  /** Nút quay lại của máy / Esc. */
  back(): boolean {
    if (this.mode.k === 'off') return false;
    if (this.mode.k === 'vao') this.toiNgay();
    else this.dong();
    return true;
  }

  /** App xuống nền → tạm dừng (R-AM-6). */
  nen(hidden: boolean): void {
    if (hidden && this.mode.k === 'buoi' && !this.dangDung) this.tamDung();
    if (hidden) this.kenh.dung();
  }

  /**
   * Thử / chụp so thiết kế (`?lop=6&buoc=giang|tam-dung|hoi|sai|het|nghe|nghe-dung|nghe-sai` · `?lop=thi[&buoc=nghe]`): ngồi ngay rồi
   * tua tới trạng thái (`nghe*` = câu hỏi 2 — câu nghe, thiết kế 2026-12-02.3). Chỉ gỡ lỗi — app không gọi.
   */
  thu(v: VaoLop, buoc: string | null): void {
    this.vao(v);
    this.toiNgay();
    const m = this.mode;
    if (m.k === 'thi') {
      if (buoc === 'nghe') {
        const i = m.run.qs.findIndex((q) => q.kind === 'nghe-nghia');
        for (let k = 0; k < i; k++) m.run = sangCau(chonThi(m.run, (k * 3) % 4), 1);
        this.veThi(false, true);
        return;
      }
      for (let i = 0; i < 6; i++) m.run = sangCau(chonThi(m.run, (i * 3) % 4), 1);
      m.run = chonThi(m.run, 0);
      this.veThi(false, false);
      return;
    }
    if (m.k !== 'buoi') return;
    const toi = (ok: (r: BuoiRun) => boolean): void => {
      for (let n = 0; n < 600 && !ok(m.run); n++) {
        const b = buocDang(m.run);
        if (b.bang.k === 'hoi' && b.cho) m.run = chonHoi(m.run, m.run.quiz[b.bang.q].answer);
        else if (b.cho) return;
        else m.run = tienBuoc(m.run);
      }
    };
    const nghe = buoc?.startsWith('nghe');
    if (nghe) {
      toi((r) => { const b = buocDang(r); return b.bang.k === 'hoi' && b.bang.q === 1 && !!b.cho; });
      if (buoc !== 'nghe') {
        const q = m.run.quiz[1];
        m.run = chonHoi(m.run, buoc === 'nghe-dung' ? q.answer : (q.answer + 1) % q.options.length);
        if (buoc === 'nghe-sai') m.run = tienBuoc(m.run);
      }
      this.dungAmThanh();
      this.vaoBuoc();
      return;
    }
    if (buoc === 'hoi' || buoc === 'sai') toi((r) => buocDang(r).bang.k === 'hoi' && !!buocDang(r).cho);
    else if (buoc === 'het') toi((r) => buocDang(r).bang.k === 'het');
    else toi((r) => { const b = buocDang(r).bang; return b.k === 'tu' && b.i === 2 && b.chi === 'cau'; });
    if (buoc === 'sai') {
      const q = m.run.quiz[0];
      m.run = chonHoi(m.run, (q.answer + 1) % q.options.length);
      m.run = tienBuoc(m.run);
    }
    this.dungAmThanh();
    this.veBuoi(false);
    this.host.thay?.datDong(buocDang(m.run).dong);
    if (buocDang(m.run).bang.k === 'het') m.xu = 10;
    this.veBuoi(false);
    this.pha = 'cho';
    if (buoc === 'tam-dung') this.tamDung();
  }

  /* ---------- vào lớp ---------- */

  private diVao(m: Extract<Mode, { k: 'vao' }>, dt: number): void {
    m.t += dt;
    const p = this.host.player;
    const dich = m.pts[m.i];
    if (dich && Math.hypot(p.position.x - dich.x, p.position.z - dich.z) < 0.4) m.i++;
    if (m.i >= m.pts.length || m.t >= VAO_TOI_DA) return this.ngoi(m.v);
    if (p.moveTarget !== m.pts[m.i]) p.moveTarget = m.pts[m.i];
  }

  private toiNgay(): void {
    const m = this.mode;
    if (m.k !== 'vao') return;
    this.host.thay?.toiNgay();
    this.ngoi(m.v);
  }

  private ngoi(v: VaoLop): void {
    const h = this.host;
    h.player.moveTarget = null;
    const s = h.spots.seat;
    const [x, z] = toWorldXZ(h.frame, s.x, s.z);
    h.sit({ x, y: h.frame.y0 + s.y, z, rotY: s.rotY + hallYaw(h.frame), kind: 'ngoi' });
    this.hud.skip(false);
    if (v.k === 'buoi') this.batDauBuoi(v.lesson, v.index, v.total);
    else this.batDauThi(v.cap, v.vuot);
  }

  /** Đứng dậy (R-LOP-9): thôi buổi, nhân vật đứng tại án, thầy ra hiên. */
  private dungDay(): void {
    this.dungAmThanh();
    this.mode = { k: 'off' };
    this.dangDung = this.hoiDung = false;
    this.bang.mesh.visible = false;
    this.hud.show(null);
    this.hud.skip(false);
    this.hud.active = false;
    this.host.stand();
    this.host.thay?.ra();
  }

  /* ---------- buổi giảng ---------- */

  private batDauBuoi(lesson: BaiHoc, index: number, total: number): void {
    const run = batDauBuoi(lesson, index, total);
    const moi = !this.host.lop.lessons.has(lesson.id);
    this.mode = { k: 'buoi', run, moi, xu: 0 };
    this.dangDung = this.hoiDung = false;
    this.bang.mesh.visible = true;
    this.vaoBuoc();
  }

  /** Chạy bước hiện tại: vẽ bảng, động tác thầy, viết dần → âm → nghỉ. */
  private vaoBuoc(): void {
    const m = this.mode;
    if (m.k !== 'buoi') return;
    const b = buocDang(m.run);
    this.dungAmThanh();
    this.pha = b.viet ? 'viet' : 'nghi'; // trước khi vẽ: trạng thái "đang đọc" của loa phấn tính theo pha mới
    this.veBuoi(b.viet);
    this.host.thay?.datDong(b.dong);
    if (b.bang.k === 'het') void this.ghiBuoi(m);
    if (b.viet) this.pha = 'viet';
    else this.phatAm();
  }

  /**
   * Câu nghe đang đọc (thiết kế 2026-12-02.3): buổi giảng — câu hỏi xen dạng b / e, đang phát âm hoặc nghỉ giữa hai lần đọc đề (sau khi
   * trả lời: chỉ lúc phát âm); bài kiểm tra — câu nghe, đang phát âm. Loa phấn hiện sóng vàng, nút HUD vòng chạy.
   */
  private dangDoc(): boolean {
    const m = this.mode;
    if (this.dangDung || this.hoiDung) return false;
    if (m.k === 'thi') return !m.kq && !m.run.nop && laCauNghe(m.run.qs[m.run.at].kind) && this.pha === 'am';
    if (m.k !== 'buoi') return false;
    const bang = buocDang(m.run).bang;
    if (bang.k !== 'hoi' || !laCauNghe(m.run.quiz[bang.q]?.kind ?? 'chu-nghia')) return false;
    return this.pha === 'am' || (this.pha === 'nghi' && cauNgheDangHoi(m.run));
  }

  private veBuoi(viet: boolean): void {
    const m = this.mode;
    if (m.k !== 'buoi') return;
    this.docTruoc = this.dangDoc();
    this.nets = veBang(this.hoiDung ? { k: 'dung' } : this.viewBuoi(m));
    this.bang.set(this.nets, viet && !this.hoiDung);
    this.veHud();
  }

  private viewBuoi(m: Extract<Mode, { k: 'buoi' }>): BangView {
    const r = m.run;
    const b = buocDang(r);
    const bang = b.bang;
    if (bang.k === 'mo') return { k: 'mo', buoi: r.index, ten: r.lesson.ten, soTu: r.words.length, bo: r.lesson.cap === KHOA_BO_THU };
    if (bang.k === 'tu') {
      const tu = r.words[bang.i];
      return { k: 'tu', tu, hien: bang.hien, chi: bang.chi, daGiang: tuDaGiang(r, bang.i), hinh: !!this.host.anh(tu.id), viet: b.viet };
    }
    if (bang.k === 'hoi') {
      const q = bang.q;
      return { k: 'hoi', q: q + 1, n: r.quiz.length, cau: r.quiz[q], tu: tuCuaCau(r, q), chon: r.picked[q], lai: !!bang.lai, may: this.host.may(), viet: b.viet, doc: this.docTruoc };
    }
    const ke = this.host.lop.buoiKe(r.lesson.cap, r.index);
    const v = this.host.lop.views.find((c) => c.cap === r.lesson.cap);
    return {
      k: 'het',
      buoi: r.index,
      ten: r.lesson.ten,
      tu: r.words,
      xu: m.xu,
      dung: soDungHoi(r),
      n: r.quiz.length,
      tiep: ke ? { buoi: ke.index, ten: ke.lesson.ten } : null,
      thi: !ke && v?.canExam ? tenCap(v.cap) : null,
    };
  }

  /** Tới bảng "Hết buổi" lần đầu (R-LOP-3): ghi buổi; lần đầu học → +10 (xu bay — host LopHoc). */
  private async ghiBuoi(m: Extract<Mode, { k: 'buoi' }>): Promise<void> {
    const r = m.run;
    const res = await this.host.lop.xongBuoi(r);
    if (this.mode !== m) return;
    m.xu = m.moi && res ? res.amount : 0;
    this.veBuoi(false);
  }

  private phatAm(): void {
    const m = this.mode;
    if (m.k !== 'buoi') return;
    const b = buocDang(m.run);
    if (!b.am) return this.nghi(b.nghi);
    this.phat(b.am, b.nghi);
  }

  /** Phát âm [a] trên kênh giảng; xong → nghỉ [nghi] giây (chưa có file → đọc thầm theo độ dài chữ). */
  private phat(a: Am, nghi: number): void {
    if (this.kenh.phat(a, nghi, (giay) => this.nghi(giay))) this.pha = 'am';
  }

  private nghi(s: number): void {
    this.pha = 'nghi';
    this.doi = s;
  }

  private dungAmThanh(): void {
    this.kenh.dung();
  }

  private xongBuoc(): void {
    const m = this.mode;
    if (m.k === 'thi') {
      this.pha = 'cho';
      return;
    }
    if (m.k !== 'buoi') return;
    const b = buocDang(m.run);
    if (b.cho) {
      this.pha = 'cho';
      return;
    }
    m.run = tienBuoc(m.run);
    this.vaoBuoc();
  }

  /* ---------- HUD / nút ---------- */

  private tamDung(): void {
    const m = this.mode;
    if (m.k !== 'buoi' || this.hoiDung) return;
    this.dangDung = !this.dangDung;
    if (this.dangDung) {
      this.dungAmThanh();
      this.bang.xong();
    } else if (this.pha === 'am') this.phatAm(); // tiếp tục: nói lại câu đang dở từ đầu câu
    this.veHud();
  }

  private ngheLai(): void {
    const m = this.mode;
    if (this.hoiDung) return;
    if (m.k === 'thi') return this.docDeThi();
    if (m.k !== 'buoi') return;
    this.dangDung = false;
    m.run = ngheLai(m.run);
    this.vaoBuoc();
  }

  /** Nút đóng / Esc: bảng "Dừng buổi học?"; đang hiện → nghe tiếp. Sau kết quả bài kiểm tra → đứng dậy. */
  private dong(): void {
    const m = this.mode;
    if (m.k === 'thi' && m.kq) return this.dungDay();
    if (this.hoiDung) return this.ngheTiep();
    this.hoiDung = true;
    this.dungAmThanh();
    this.bang.xong();
    this.nets = veBang({ k: 'dung' });
    this.bang.set(this.nets, true);
    this.veHud();
  }

  private ngheTiep(): void {
    this.hoiDung = false;
    const m = this.mode;
    if (m.k === 'buoi') {
      this.dangDung = false;
      this.vaoBuoc();
    } else if (m.k === 'thi') this.veThi(false);
  }

  private chon(id: string): void {
    const m = this.mode;
    if (this.hoiDung) {
      if (id === 'tiep') this.ngheTiep();
      else if (id === 'dung') this.dungDay(); // dừng giữa buổi = chưa học; giữa bài kiểm tra = không tính lượt (R-LOP-4)
      return;
    }
    if (m.k === 'buoi') return this.chonBuoi(m, id);
    if (m.k === 'thi') this.chonThi(m, id);
  }

  private chonBuoi(m: Extract<Mode, { k: 'buoi' }>, id: string): void {
    if (id === 'loa') return this.ngheLai(); // chạm loa phấn = đọc lại (câu nghe)
    const b = buocDang(m.run);
    if (b.bang.k === 'hoi' && b.cho && id.startsWith('o')) {
      const r = chonHoi(m.run, Number(id.slice(1)));
      if (r === m.run) return;
      m.run = r;
      this.dangDung = false;
      return this.vaoBuoc();
    }
    if (b.bang.k !== 'het') return;
    if (id === 'dung') return this.dungDay();
    if (id === 'tiep') {
      const ke = this.host.lop.buoiKe(m.run.lesson.cap, m.run.index);
      if (ke) this.batDauBuoi(ke.lesson, ke.index, m.run.total);
    } else if (id === 'thi') this.batDauThi(m.run.lesson.cap, false);
  }

  private veHud(): void {
    const m = this.mode;
    if (m.k === 'buoi') {
      const r = m.run;
      const doc = this.docTruoc && cauNgheDangHoi(r);
      const v: BuoiGiangHudView = { tieuDe: `Buổi ${r.index} · ${r.lesson.ten}`, dong: dongHud(r, this.dangDung, doc), dangDung: this.dangDung, nghe: doc ? 'Đang đọc đề' : 'Nghe lại', coDung: true, doc };
      return this.hud.show(v);
    }
    if (m.k === 'thi') {
      const doc = this.docTruoc;
      const nghe = laCauNghe(m.run.qs[m.run.at].kind);
      const duoi = doc ? 'đang đọc đề' : nghe ? 'chạm loa để nghe lại' : 'cần đúng 24';
      const dong = m.kq ? `Kết quả · đúng ${m.kq.correct} / ${m.run.qs.length}` : `Câu ${m.run.at + 1} / ${m.run.qs.length} · ${duoi}`;
      return this.hud.show({ tieuDe: `Bài kiểm tra ${tenCap(m.run.cap)}`, dong, dangDung: false, nghe: 'Nghe đề', coDung: false, doc });
    }
    this.hud.show(null);
  }

  /* ---------- bài kiểm tra trên bảng (R-LOP-4) ---------- */

  private batDauThi(cap: number, vuot: boolean): void {
    const qs = this.host.lop.deThi(cap);
    if (!qs.length) return this.dungDay();
    this.mode = { k: 'thi', run: batDauThi(cap, vuot, qs), kq: null };
    this.dangDung = this.hoiDung = false;
    this.bang.mesh.visible = true;
    this.host.thay?.datDong('chi');
    this.veThi(true);
  }

  private veThi(moi: boolean, doc = moi): void {
    const m = this.mode;
    if (m.k !== 'thi') return;
    const r = m.run;
    const q = r.qs[r.at];
    if (doc && !m.kq && !r.nop) this.docDeThi(false);
    this.docTruoc = this.dangDoc();
    const v: BangView = m.kq
      ? { k: 'kq', cap: r.cap, correct: m.kq.correct, passed: m.kq.passed, retakeDay: m.kq.retakeDay, sai: tuLamSai(r) }
      : r.nop
        ? { k: 'nop', lam: soDaLam(r) }
        : { k: 'thi', cap: r.cap, at: r.at, cau: q, tu: q.word, answers: r.answers, doc: this.docTruoc };
    this.nets = veBang(v);
    this.bang.set(this.nets, moi);
    this.veHud();
  }

  /**
   * Thầy đọc đề (không giảng, không gợi ý): âm từ (câu chữ, câu nghe) hoặc "Chữ nào nghĩa là …?"; bộ thủ → câu Việt theo dạng đề.
   * [ve] = vẽ lại bảng / HUD theo trạng thái đọc (loa phấn, "Đang đọc đề").
   */
  private docDeThi(ve = true): void {
    const m = this.mode;
    if (m.k !== 'thi' || m.kq || m.run.nop) return;
    const q = m.run.qs[m.run.at];
    this.dungAmThanh();
    this.pha = 'nghi';
    this.phat(amDeThi(q, q.word), 0);
    if (ve && this.dangDoc() !== this.docTruoc) this.veThi(false, false);
  }

  private chonThi(m: Extract<Mode, { k: 'thi' }>, id: string): void {
    const r = m.run;
    if (m.kq) {
      if (id === 've') this.dungDay();
      else if (id === 'cert') {
        this.dungDay();
        this.host.lop.xemChungChi(r.cap);
      }
      return;
    }
    if (r.nop) {
      if (id === 'lai') {
        m.run = xemLai(r);
        this.veThi(false);
      } else if (id === 'nop') void this.nop(m);
      return;
    }
    if (id === 'loa') return this.docDeThi(); // chạm loa phấn = đọc lại đề
    if (id.startsWith('o')) {
      m.run = chonThi(r, Number(id.slice(1)));
      return this.veThi(false, false);
    }
    if (id === 'sau' && cauCuoi(r)) {
      m.run = hoiNop(r);
      return this.veThi(true);
    }
    if (id === 'truoc' || id === 'sau') {
      const n = sangCau(r, id === 'sau' ? 1 : -1);
      if (n.at === r.at) return;
      m.run = n;
      // câu nghe: mở lần đầu tự đọc 1 lần; lật lại câu đã chọn đáp án → không tự đọc (thiết kế 2026-12-02.3)
      const daLam = laCauNghe(n.qs[n.at].kind) && n.answers[n.at] >= 0;
      if (daLam) {
        this.dungAmThanh();
        this.pha = 'nghi';
      }
      this.veThi(true, !daLam);
    }
  }

  private async nop(m: Extract<Mode, { k: 'thi' }>): Promise<void> {
    if (this.dangGui) return;
    this.dangGui = true;
    const kq = await this.host.lop.nopBai(m.run).finally(() => (this.dangGui = false));
    if (this.mode !== m) return;
    if (!kq) return this.dungDay();
    m.kq = kq;
    this.dungAmThanh();
    this.veThi(true, false);
  }
}
