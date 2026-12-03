/**
 * Dấu nhiệm vụ trên cảnh (R-NHIEM-9; thiết kế 2026-12-02.1 (C)(D) — `NhiemVu-dau-npc`, `NhiemVu-ban-do`): "!" / "?" trên đầu NPC
 * (chủ trò có bong bóng trò → huy hiệu góc trên phải bong bóng; bong bóng chat đang hiện → dấu lên trên bong bóng), "?" ngoài màn
 * ≤ 25 m ở mép màn (chỉ khi không theo dõi), mũi tên chữ V ngọc dưới chân chỉ về đích theo dõi (≤ 5 m tắt), đích ngoài màn = tròn
 * ngọc ở mép + "{nơi} · {m} m". Toàn **DOM chiếu toạ độ** mỗi khung như bong bóng chat — 0 draw call (quy tắc 4).
 */
import * as THREE from 'three';
import { h } from './chatText';
import { chuV, dauTron, net, NV_PHAI } from './nhiemVuNet';

/** Một NPC có dấu trong cảnh. */
export interface NpcDau {
  id: string;
  dau: '!' | '?';
  /** điểm trên đỉnh đầu (toạ độ cảnh) */
  at: THREE.Vector3;
  /** NPC đang hiện (gần — R-NPC-1) */
  hien: boolean;
  /** đỉnh bong bóng chat của NPC (px màn) nếu đang hiện */
  bongChat: number | null;
  /** chủ trò: tâm bong bóng trò + bán kính (toạ độ cảnh) */
  huy?: { at: THREE.Vector3; r: number };
}

/** Đích theo dõi đã quy ra chỗ trong cảnh này. */
export interface DichCanh {
  x: number;
  y: number;
  z: number;
  /** chữ mép màn: "{nơi}" (cùng cảnh) / "Ở {vùng}" (cảnh khác — chỉ cổng / Truyền Tống Đài) */
  nhan: string;
  /** cảnh khác: không ghi số mét, thêm dòng "→ {cổng}" */
  khac: string | null;
}

export interface CanhFrame {
  camera: THREE.Camera;
  player: THREE.Vector3;
  npcs: readonly NpcDau[];
  dich: DichCanh | null;
  /** đang theo dõi một việc (mũi tên + đích) — không theo dõi → "?" ngoài màn ở mép */
  theoDoi: boolean;
  hidden: boolean;
}

const GAN_TAT = 5;
const MEP_XA = 25;
const DAU_LEN = 6;

interface Mep {
  x: number;
  y: number;
  goc: number;
}

/** Điểm trên mép màn (lề [m] px, tính vùng an toàn) theo hướng từ tâm màn tới [x], [y] (px; [sau] = điểm sau camera → lật). */
function raMep(x: number, y: number, sau: boolean, m: { t: number; r: number; b: number; l: number }): Mep {
  const cx = innerWidth / 2;
  const cy = innerHeight / 2;
  let dx = x - cx;
  let dy = y - cy;
  if (sau) {
    dx = -dx;
    dy = -dy;
  }
  if (Math.abs(dx) < 1e-3 && Math.abs(dy) < 1e-3) dy = 1;
  const hx = (dx > 0 ? innerWidth - m.r - cx : cx - m.l) / Math.max(1e-3, Math.abs(dx));
  const hy = (dy > 0 ? innerHeight - m.b - cy : cy - m.t) / Math.max(1e-3, Math.abs(dy));
  const k = Math.min(hx, hy);
  return { x: cx + dx * k, y: cy + dy * k, goc: Math.atan2(dy, dx) };
}

export class NhiemVuCanh {
  private readonly root = h('div');
  private readonly dau = new Map<string, { el: HTMLElement; kieu: string }>();
  private readonly mep = new Map<string, { el: HTMLElement; mui: HTMLElement }>();
  private readonly tenV = h('div', 'nv-ten-v');
  private readonly dichMep = h('div', 'nv-dich-mep');
  private readonly dichTron = h('div', 'nv-dich-tron');
  private readonly dichChu = h('span', 'nv-dich-chu');
  private readonly dichPhu = h('span', 'nv-dich-chu');
  private readonly v = new THREE.Vector3();
  private readonly w = new THREE.Vector3();

  constructor() {
    this.root.id = 'nvCanh';
    this.root.setAttribute('aria-hidden', 'true');
    this.tenV.append(chuV(44, 'a'), chuV(44, 'b'), chuV(44, 'c'));
    this.tenV.hidden = true;
    this.dichTron.append(net(NV_PHAI, 18, '#fff', '3'));
    this.dichMep.append(this.dichTron, this.dichChu, this.dichPhu);
    this.dichMep.hidden = true;
    this.root.append(this.tenV, this.dichMep);
    document.body.append(this.root);
  }

  /** Chiếu [p] ra px màn; `null` = sau camera. */
  private chieu(p: THREE.Vector3, cam: THREE.Camera): { x: number; y: number; trong: boolean } | null {
    this.v.copy(p).project(cam);
    const sau = this.v.z > 1;
    const x = ((this.v.x + 1) / 2) * innerWidth;
    const y = ((1 - this.v.y) / 2) * innerHeight;
    if (sau) return null;
    return { x, y, trong: x >= 0 && x <= innerWidth && y >= 0 && y <= innerHeight };
  }

  private mepLe(): { t: number; r: number; b: number; l: number } {
    const cs = getComputedStyle(document.documentElement);
    const n = (k: string): number => parseFloat(cs.getPropertyValue(k)) || 0;
    return { t: n('--sa-top') + 40, r: n('--sa-right') + 40, b: n('--sa-bottom') + 110, l: n('--sa-left') + 40 };
  }

  update(f: CanhFrame): void {
    this.root.hidden = f.hidden;
    if (f.hidden) return;
    const le = this.mepLe();
    const conDau = new Set<string>();
    const conMep = new Set<string>();
    for (const n of f.npcs) {
      if (n.hien) {
        const p = n.huy ? this.chieu(n.huy.at, f.camera) : this.chieu(n.at, f.camera);
        if (p?.trong) {
          const d = this.dauCua(n);
          let x = p.x;
          let y = p.y - DAU_LEN;
          if (n.huy) {
            const top = this.chieu(this.w.copy(n.huy.at).setY(n.huy.at.y + n.huy.r), f.camera);
            const r = top ? Math.abs(p.y - top.y) : 20;
            x += r * 0.72;
            y = p.y - r * 0.72 + 15;
          } else if (n.bongChat !== null) y = Math.min(y, n.bongChat - DAU_LEN);
          d.el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
          conDau.add(n.id);
          continue;
        }
      }
      // ngoài màn: chỉ "?" trong 25 m khi không theo dõi (R-NHIEM-9)
      if (f.theoDoi || n.dau !== '?' || Math.hypot(n.at.x - f.player.x, n.at.z - f.player.z) > MEP_XA) continue;
      this.v.copy(n.at).project(f.camera);
      const sau = this.v.z > 1;
      const m = raMep(((this.v.x + 1) / 2) * innerWidth, ((1 - this.v.y) / 2) * innerHeight, sau, le);
      const e = this.mepCua(n.id);
      e.el.style.transform = `translate(${Math.round(m.x)}px,${Math.round(m.y)}px)`;
      e.mui.style.transform = `rotate(${m.goc}rad) translateX(18px)`;
      conMep.add(n.id);
    }
    for (const [id, d] of this.dau) if (!conDau.has(id)) (d.el.remove(), this.dau.delete(id));
    for (const [id, d] of this.mep) if (!conMep.has(id)) (d.el.remove(), this.mep.delete(id));
    this.veDich(f, le);
  }

  private dauCua(n: NpcDau): { el: HTMLElement; kieu: string } {
    const kieu = `${n.dau}${n.huy ? 'h' : ''}`;
    let d = this.dau.get(n.id);
    if (d && d.kieu !== kieu) {
      d.el.remove();
      d = undefined;
    }
    if (!d) {
      const el = h('div', `nv-npc${n.huy ? ' huy' : ''}`);
      el.append(dauTron(n.dau));
      this.root.append(el);
      d = { el, kieu };
      this.dau.set(n.id, d);
    }
    return d;
  }

  private mepCua(id: string): { el: HTMLElement; mui: HTMLElement } {
    let e = this.mep.get(id);
    if (!e) {
      const el = h('div', 'nv-mep');
      const mui = h('i');
      el.append(mui, dauTron('?'));
      this.root.append(el);
      e = { el, mui };
      this.mep.set(id, e);
    }
    return e;
  }

  /** Mũi tên chữ V quanh chân + đích ngoài màn ở mép. */
  private veDich(f: CanhFrame, le: { t: number; r: number; b: number; l: number }): void {
    const d = f.theoDoi ? f.dich : null;
    const xa = d ? Math.hypot(d.x - f.player.x, d.z - f.player.z) : 0;
    if (!d || xa <= GAN_TAT) {
      this.tenV.hidden = true;
      this.dichMep.hidden = true;
      return;
    }
    // mũi tên: hướng trên màn từ chân tới điểm cách chân 1,5 m về phía đích
    const chan = this.chieu(this.w.copy(f.player), f.camera);
    const k = 1.5 / xa;
    const toi = this.chieu(this.v.set(f.player.x + (d.x - f.player.x) * k, f.player.y, f.player.z + (d.z - f.player.z) * k), f.camera);
    if (chan && toi) {
      const goc = Math.atan2(toi.y - chan.y, toi.x - chan.x);
      this.tenV.hidden = false;
      this.tenV.style.transform = `translate(${Math.round(chan.x)}px,${Math.round(chan.y)}px) rotate(${goc}rad) scaleY(.7)`;
    } else this.tenV.hidden = true;
    // đích trong màn → không cần tròn mép (bản đồ nhỏ có vòng ngọc); ngoài màn → tròn ngọc ở mép
    const p = this.chieu(this.w.set(d.x, d.y + 1, d.z), f.camera);
    if (p?.trong) {
      this.dichMep.hidden = true;
      return;
    }
    this.v.set(d.x, d.y + 1, d.z).project(f.camera);
    const m = raMep(((this.v.x + 1) / 2) * innerWidth, ((1 - this.v.y) / 2) * innerHeight, this.v.z > 1, le);
    this.dichMep.hidden = false;
    this.dichMep.style.left = `${Math.round(m.x)}px`;
    this.dichMep.style.top = `${Math.round(m.y)}px`;
    this.dichTron.style.transform = `rotate(${m.goc}rad)`;
    this.dichChu.textContent = d.khac ? d.nhan : `${d.nhan} · ${Math.round(xa)} m`;
    this.dichPhu.textContent = d.khac ? `→ ${d.khac}` : '';
    this.dichPhu.hidden = !d.khac;
  }
}
