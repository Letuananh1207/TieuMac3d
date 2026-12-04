/**
 * **Màn chọn bài** (trước: màn chọn màn) của trò từ vựng 2D (V-262 → V-324 — R-TRO-3) trên `ui/tro/troCanvas.ts` theo ảnh mẫu 2026-11-24.2
 * (`TroCungNgoc-chon-man-ngang.png` — giữ nền cũ khi 4 màn chơi đổi sang bộ v2, V-268). Ghép luật `games/tuVungTro/` với hình cắt từ
 * ảnh mẫu (`ui/tro/troArt.ts`); chỉ chữ / số / dây do code vẽ. Cùng tầng `main.ts` (ghép lớp). Màn chơi: `tuVungTroCau.ts`, `tuVungTroCua.ts`,
 * `tuVungTroDay.ts`, `tuVungTroLan.ts`.
 */
import { BAI_MOI_TRANG } from './games/tuVungTro/bai';
import { NUT_MOI_HANG, oNut, saoCuaMan, soTrang, trangCuaMan } from './games/tuVungTro/man';
import type { TroArt } from './ui/tro/troArt';
import { VI_TRI } from './ui/tro/troArt';
import { FONT_VIET, taiTam, veHinh, vietChu, type TroCanh } from './ui/tro/troCanvas';
import type { PhanHoi } from './ui/tro/troHieuUng';
import type { AmTro } from './ui/tro/troBoAm';

/* ---------- chung: khung đề, ô điểm, nút đóng (cùng chỗ mọi màn — ảnh mẫu) ---------- */

export const MAU_CHU = '#7A4A2E';
const NUT_DONG_R = 26;

/** Chạm trúng nút son × (góc trên phải). */
export function trungNutDong(x: number, y: number): boolean {
  const [nx, ny, nw, nh] = VI_TRI['nut-dong'];
  return Math.hypot(x - (nx + nw / 2), y - (ny + nh / 2)) < NUT_DONG_R;
}

/** Ô đề + ô điểm + nút đóng; [o.ph] = phản hồi đúng / sai lúc [o.t] (rung, viền, chữ đề hiện dần, ô điểm nảy — R-TRO-13). */
export function veDauMan(g: CanvasRenderingContext2D, art: TroArt, de: string, diem: string, o: { font?: string; ph?: PhanHoi; t?: number } = {}): void {
  const [kx, ky, kw, kh] = VI_TRI['khung-de'];
  const t = o.t ?? 0;
  const dx = o.ph?.deDx(t) ?? 0;
  veHinh(g, art['khung-de'], [kx + dx, ky, kw, kh]);
  g.save();
  g.globalAlpha = o.ph?.deAlpha(t) ?? 1;
  vietChu(g, de, kx + kw / 2 + dx, ky + kh / 2 + 1, { size: 22, font: o.font ?? FONT_VIET, color: MAU_CHU, maxW: kw - 96 });
  g.restore();
  o.ph?.ve(g, t, FONT_VIET);
  const [ox, oy, ow, oh] = VI_TRI['o-diem'];
  const k = o.ph?.diemK(t) ?? 1;
  veHinh(g, art['o-diem'], VI_TRI['o-diem'], { k });
  vietChu(g, diem, ox + ow / 2, oy + oh * 0.43, { size: 14 * k, font: FONT_VIET, color: MAU_CHU, maxW: (ow - 14) * k });
  o.ph?.veDiem(g, t, ox + ow / 2, oy + oh * 0.43, FONT_VIET);
  veHinh(g, art['nut-dong'], VI_TRI['nut-dong']);
}

/* ---------- màn chọn bài (R-TRO-3 — V-324: không khoá, trang 4A / 4B, tên bài dưới vỏ) ---------- */

/** Tâm 5 cột / 2 hàng vỏ sò (10 bài một trang). */
const COT_X = [191, 306, 421.5, 537, 652.5];
const HANG_Y = [160, 287];
/** Dây thừng chạy thấp hơn tâm vỏ một chút; vòng quay đầu ra ngoài cột đầu / cuối. */
const DAY_DY = 6;
const VONG_RA = 52;
/** Bề rộng tối đa một dòng tên bài dưới vỏ. */
const TEN_W = 108;

export interface ChonManMo {
  ten: string;
  soMan: number;
  /** bài mỗi trang (mặc định 10 — R-TRO-3) */
  moiTrang?: number;
  sao: () => readonly number[];
  /** bài Tiểu Mặc đứng (bài chơi gần nhất) — mở ra ở trang của bài này */
  dung: () => number;
  /** tên bài tiếng Việt dưới vỏ */
  tenMan?(man: number): string;
  /** nhãn chấm phân trang ("4A", "4B") */
  nhanTrang?(p: number): string;
  chon(man: number): void;
  dong(): void;
  /** tiếng bấm nút (R-TRO-12) */
  am(id: AmTro): void;
  /** bài chưa chơi được (Lặn theo tiếng: thiếu âm — R-TRO-16): vỏ mờ + "Đang biên soạn", chạm không mở */
  bienSoan?(man: number): boolean;
  /** cả trò chưa có bài chơi được → màn rỗng: ẩn vỏ sò, dây, phân trang (thẻ "Đang biên soạn" DOM — thiết kế 2026-12-02.2) */
  rong?: boolean;
}

/** Tách tên dài thành ≤ 2 dòng ở khoảng trắng gần giữa nhất (đo bằng [g]). */
function dongTen(g: CanvasRenderingContext2D, ten: string, maxW: number): string[] {
  if (g.measureText(ten).width <= maxW) return [ten];
  const tu = ten.split(' ');
  let best: string[] = [ten];
  let lech = Infinity;
  for (let k = 1; k < tu.length; k++) {
    const a = tu.slice(0, k).join(' ');
    const b = tu.slice(k).join(' ');
    const d = Math.max(g.measureText(a).width, g.measureText(b).width);
    if (d < lech) {
      lech = d;
      best = [a, b];
    }
  }
  return best;
}

export class ChonManCanh implements TroCanh {
  private trang: number;
  private lac: { man: number; t: number } | null = null;

  constructor(
    private readonly art: TroArt,
    private readonly m: ChonManMo,
  ) {
    this.trang = trangCuaMan(m.dung(), this.moiTrang);
  }

  private get moiTrang(): number {
    return this.m.moiTrang ?? BAI_MOI_TRANG;
  }

  private nut(i: number): { x: number; y: number } {
    const { hang, cot } = oNut(i);
    return { x: COT_X[cot], y: HANG_Y[hang] ?? HANG_Y[HANG_Y.length - 1] };
  }

  private get soNut(): number {
    return Math.min(this.moiTrang, this.m.soMan - this.trang * this.moiTrang);
  }

  /** Chấm trang + hai mũi tên: giữa đáy, dãn theo số trang. */
  private phanTrang(): { cham: { x: number; p: number }[]; trai: number; phai: number; y: number } {
    const n = soTrang(this.m.soMan, this.moiTrang);
    const buoc = 30;
    const x0 = 422 - ((n - 1) * buoc) / 2;
    const cham = Array.from({ length: n }, (_, p) => ({ x: x0 + p * buoc, p }));
    return { cham, trai: x0 - 38, phai: x0 + (n - 1) * buoc + 38, y: 369 };
  }

  ve(g: CanvasRenderingContext2D, t: number): void {
    const art = this.art;
    const sao = this.m.sao();
    const tong = sao.reduce((a, b) => a + b, 0);
    veDauMan(g, art, this.m.ten, String(tong));
    // sao nhỏ trên số ở ô điểm (tổng sao đã đạt)
    const [ox, oy, ow] = VI_TRI['o-diem'];
    veHinh(g, art.sao, taiTam(VI_TRI.sao, ox + ow / 2, oy + 33), { k: 0.9 });
    if (this.m.rong) return;
    const n = this.soNut;
    // dây thừng nối các vỏ theo đường rắn
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const duong = new Path2D();
    for (let i = 0; i < n; i++) {
      const p = this.nut(i);
      if (i === 0) duong.moveTo(p.x, p.y + DAY_DY);
      else if (i % NUT_MOI_HANG === 0) {
        const q = this.nut(i - 1);
        const ra = q.x > 400 ? q.x + VONG_RA : q.x - VONG_RA;
        duong.bezierCurveTo(ra, q.y + DAY_DY, ra, p.y + DAY_DY, p.x, p.y + DAY_DY);
      } else duong.lineTo(p.x, p.y + DAY_DY);
    }
    // dây thừng xoắn như mẫu: viền nâu, thân vàng rơm, vạch xoắn chéo sẫm
    g.strokeStyle = '#9C7040';
    g.lineWidth = 7.5;
    g.stroke(duong);
    g.strokeStyle = '#DDB97F';
    g.lineWidth = 5;
    g.stroke(duong);
    g.setLineDash([2.2, 3.2]);
    g.strokeStyle = '#B08249';
    g.lineWidth = 5;
    g.stroke(duong);
    g.restore();
    // vỏ sò, số bài, sao, tên bài (mọi bài mở — không khoá)
    const dung = this.m.dung();
    for (let i = 0; i < n; i++) {
      const man = this.trang * this.moiTrang + i + 1;
      let { x, y } = this.nut(i);
      if (this.lac?.man === man && t - this.lac.t < 0.35) x += Math.sin((t - this.lac.t) * 60) * 3;
      const bs = !!this.m.bienSoan?.(man);
      veHinh(g, art['vo-so'], taiTam(VI_TRI['vo-so'], x, y), { alpha: bs ? 0.45 : 1 });
      vietChu(g, String(man), x, y + 3, { size: 13, font: FONT_VIET, color: '#8A4E2B', maxW: 26 });
      const dat = saoCuaMan(sao, man);
      for (let s = 0; s < 3; s++) {
        const sx = x + (s - 1) * 14;
        const sy = y - 29 - (s === 1 ? 3 : 0);
        veHinh(g, art.sao, taiTam(VI_TRI.sao, sx, sy), { xam: s >= dat });
      }
      const ten = bs ? 'Đang biên soạn' : (this.m.tenMan?.(man) ?? '');
      if (ten) {
        g.font = `700 10px ${FONT_VIET}`;
        const dong = dongTen(g, ten, TEN_W);
        const w = Math.min(TEN_W, Math.max(...dong.map((d) => g.measureText(d).width))) + 12;
        const h = dong.length * 12 + 5;
        g.beginPath();
        g.roundRect(x - w / 2, y + 25, w, h, 7);
        g.fillStyle = 'rgba(251,243,227,.88)';
        g.fill();
        dong.forEach((d, k) => vietChu(g, d, x, y + 25 + 8.5 + k * 12, { size: 10, font: FONT_VIET, color: bs ? '#6E5A4A' : '#7A4A2E', maxW: TEN_W }));
      }
      if (man === dung) {
        const [, , tw, th] = VI_TRI['tieu-mac'];
        veHinh(g, art['tieu-mac'], [x - 72, y - 55 + Math.sin(t * 2.4) * 1.2, tw, th]);
      }
    }
    // phân trang (4A · 4B)
    const pt = this.phanTrang();
    if (pt.cham.length > 1) {
      // rãnh phân trang (viên kem viền nâu như mẫu) sau chấm và mũi tên
      const x0 = pt.trai - 4;
      const x1 = pt.phai + 4;
      g.beginPath();
      g.roundRect(x0, pt.y - 13, x1 - x0, 26, 13);
      g.fillStyle = 'rgba(251,243,227,.92)';
      g.fill();
      g.lineWidth = 1.6;
      g.strokeStyle = '#C9A06A';
      g.stroke();
      veHinh(g, art['trang-trai'], taiTam(VI_TRI['trang-trai'], pt.trai, pt.y), { alpha: this.trang > 0 ? 1 : 0.45 });
      veHinh(g, art['trang-phai'], taiTam(VI_TRI['trang-phai'], pt.phai, pt.y), { alpha: this.trang < pt.cham.length - 1 ? 1 : 0.45 });
      for (const c of pt.cham) {
        g.beginPath();
        g.arc(c.x, pt.y, 11, 0, Math.PI * 2);
        g.fillStyle = c.p === this.trang ? '#EBC98C' : '#FBF3E3';
        g.fill();
        g.lineWidth = 1.5;
        g.strokeStyle = '#C9A06A';
        g.stroke();
        vietChu(g, this.m.nhanTrang?.(c.p) ?? String(c.p + 1), c.x, pt.y + 1, { size: 10, font: FONT_VIET, color: '#8A5A3A', maxW: 20 });
      }
    }
  }

  cham(x: number, y: number, t: number): void {
    if (trungNutDong(x, y)) return this.m.dong();
    if (this.m.rong) return;
    const pt = this.phanTrang();
    const so = pt.cham.length;
    const doi = (p: number) => {
      this.m.am('tap');
      this.trang = p;
    };
    if (so > 1 && Math.abs(y - pt.y) < 18) {
      if (Math.abs(x - pt.trai) < 18 && this.trang > 0) return doi(this.trang - 1);
      if (Math.abs(x - pt.phai) < 18 && this.trang < so - 1) return doi(this.trang + 1);
      const c = pt.cham.find((c) => Math.abs(x - c.x) < 13);
      if (c) return doi(c.p);
    }
    for (let i = 0; i < this.soNut; i++) {
      const p = this.nut(i);
      // vùng chạm: vỏ + sao + tên bài dưới vỏ
      if (Math.abs(x - p.x) > 52 || y < p.y - 40 || y > p.y + 52) continue;
      const man = this.trang * this.moiTrang + i + 1;
      this.m.am('tap');
      if (this.m.bienSoan?.(man)) this.lac = { man, t };
      else this.m.chon(man);
      return;
    }
  }
}
