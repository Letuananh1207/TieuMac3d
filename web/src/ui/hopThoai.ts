import * as THREE from 'three';
import type { Dialog, DialogChoice, DialogLine } from '../zones/dialogs';
import { chiaTrang } from '../zones/thoaiGon';
import { npcFace } from './npcFace';
import { phimNho } from './phimNho';
import './hopThoai.css';

/** Phương án giao diện thoại gọn (V-315 — `?thoai=1|2|3`): 1 khung gọn · 2 bong bóng trên đầu NPC · 3 thanh thấp đáy màn. */
export type KieuThoai = 1 | 2 | 3;

/** `?thoai=1|2|3` → phương án; không có / sai → `null` (khung thoại cũ). */
export function docKieuThoai(search: string): KieuThoai | null {
  const v = new URLSearchParams(search).get('thoai');
  return v === '1' || v === '2' || v === '3' ? (Number(v) as KieuThoai) : null;
}

/** tốc độ gõ chữ (ký tự / giây) — nhanh, chạm / E để hiện hết ngay */
const GO_CPS = 70;
const TRANG_MAX = 80;

const tao = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  e.className = cls;
  return e;
};

/**
 * Hộp thoại gọn (V-315, kế hoạch `docs/tasks/2026-12-03-thoai-npc-gon.md` — bản thử chờ chọn): cùng giao kèo với `DialogBox`
 * (`onChoose(i)` trả câu tiếp, `null` = đóng). Lời dài chia trang ≤ 80 ký tự, gõ chữ nhanh, chạm lời / E / Space để qua; nút ≤ 3, hiện
 * khi hết trang. Phím (bản máy tính): E / Space = qua trang / bấm nút chính · 1 / 2 / 3 = chọn · Esc = Tạm biệt; ô phím chỉ hiện ở `ban-may`.
 */
export class HopThoai {
  private readonly root: HTMLElement;
  private readonly bong: HTMLElement;
  private readonly face = tao('img', 'ht-mat');
  private readonly faceBox = tao('span', 'ht-mat-khung');
  private readonly ten = tao('span', 'ht-ten');
  private readonly loi = tao('p', 'ht-loi');
  private readonly tiep = tao('span', 'ht-tiep');
  private readonly nut = tao('div', 'ht-nut');
  private readonly v = new THREE.Vector3();
  private trang: string[] = [];
  private iTrang = 0;
  private go = 0;
  private hen = 0;
  private dong_ = true;
  trangTri: ((c: DialogChoice) => { hinh: Element; phu: HTMLElement } | null) | null = null;

  constructor(
    readonly kieu: KieuThoai,
    private readonly onChoose: (i: number) => DialogLine | null,
    private readonly onClose: () => void,
  ) {
    this.root = tao('section', `ht ht-${kieu}`);
    this.root.setAttribute('aria-label', 'Hội thoại');
    this.root.hidden = true;
    this.face.alt = '';
    this.faceBox.append(this.face);
    this.tiep.setAttribute('aria-hidden', 'true');
    this.tiep.append(tao('span', 'ht-tiep-cham'), phimNho('E'));
    this.bong = tao('div', 'ht-bong');
    const loiKhung = tao('div', 'ht-loi-khung');
    loiKhung.append(this.loi, this.tiep);
    loiKhung.addEventListener('click', () => this.qua());
    if (kieu === 2) {
      // bong bóng trên đầu NPC: tên + lời; hàng nút nhỏ riêng dưới màn
      this.bong.append(this.ten, loiKhung);
      this.root.append(this.bong, this.nut);
    } else {
      const dau = tao('div', 'ht-dau');
      dau.append(this.faceBox, this.ten);
      this.root.append(dau, loiKhung, this.nut);
    }
    document.body.append(this.root);
    window.addEventListener('keydown', (e) => this.phim(e), { capture: true });
  }

  get isOpen(): boolean {
    return !this.dong_;
  }

  open(d: Dialog, first: DialogLine): void {
    this.ten.textContent = d.name;
    const f = npcFace(d.npc);
    this.faceBox.hidden = !f;
    this.face.classList.toggle('mat', f?.kind === 'mat');
    if (f) this.face.src = f.url;
    this.dong_ = false;
    this.root.hidden = false;
    document.body.classList.add('talking', `thoai-${this.kieu}`);
    this.show(first);
  }

  close(): void {
    if (this.dong_) return;
    this.dong_ = true;
    this.root.hidden = true;
    window.clearInterval(this.hen);
    document.body.classList.remove('talking', `thoai-${this.kieu}`);
    this.onClose();
  }

  /** Phương án 2: bong bóng bám trên đầu NPC ([neo] toạ độ cảnh); điểm ra sau camera → bong bóng về giữa trên màn. */
  follow(neo: THREE.Vector3 | undefined, camera: THREE.Camera): void {
    if (this.kieu !== 2 || this.dong_) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    let x = w / 2;
    let y = h * 0.3;
    if (neo) {
      this.v.copy(neo).project(camera);
      if (this.v.z <= 1) {
        x = ((this.v.x + 1) / 2) * w;
        y = ((1 - this.v.y) / 2) * h;
      }
    }
    const nua = Math.min(this.bong.offsetWidth / 2, w / 2 - 12);
    this.bong.style.left = `${Math.min(w - 12 - nua, Math.max(12 + nua, x))}px`;
    this.bong.style.top = `${Math.min(h - 200, Math.max(this.bong.offsetHeight + 16, y))}px`;
  }

  private show(line: DialogLine): void {
    this.trang = chiaTrang(line.text, TRANG_MAX);
    this.iTrang = 0;
    this.nut.replaceChildren(...line.choices.map((c, i) => this.taoNut(c, i)));
    this.batDauGo();
  }

  private taoNut(c: DialogChoice, i: number): HTMLButtonElement {
    const b = tao('button', 'co-phim');
    b.type = 'button';
    const bye = c.next === null && !c.action;
    if (bye) b.classList.add('bye');
    if (c.noiBat) b.classList.add('noi-bat');
    const t = tao('span', 'ht-chu');
    t.textContent = c.text;
    const tt = bye ? null : this.trangTri?.(c);
    if (tt) {
      const hinh = tao('span', 'ht-hinh');
      hinh.append(tt.hinh);
      b.append(hinh, t, tt.phu);
    } else b.append(t);
    if (i < 3) b.append(phimNho(String(i + 1)));
    b.addEventListener('click', () => {
      const next = this.onChoose(i);
      if (next) this.show(next);
      else this.close();
    });
    return b;
  }

  private batDauGo(): void {
    window.clearInterval(this.hen);
    const s = this.trang[this.iTrang] ?? '';
    this.go = 0;
    this.loi.textContent = '';
    this.root.classList.remove('het');
    this.tiep.hidden = true;
    const buoc = 1000 / GO_CPS;
    this.hen = window.setInterval(() => {
      this.go = Math.min(s.length, this.go + 1);
      this.loi.textContent = s.slice(0, this.go);
      if (this.go >= s.length) this.hetGo();
    }, buoc);
  }

  private hetGo(): void {
    window.clearInterval(this.hen);
    this.loi.textContent = this.trang[this.iTrang] ?? '';
    this.go = this.loi.textContent.length;
    const cuoi = this.iTrang >= this.trang.length - 1;
    this.tiep.hidden = cuoi;
    // nút hiện khi đã ở trang cuối (chạm để qua các trang trước)
    this.root.classList.toggle('het', cuoi);
  }

  private get dangGo(): boolean {
    return this.go < (this.trang[this.iTrang]?.length ?? 0);
  }

  /** Chạm lời / E / Space: đang gõ → hiện hết; còn trang → trang sau. Trả `true` nếu đã làm gì. */
  private qua(): boolean {
    if (this.dangGo) {
      this.hetGo();
      return true;
    }
    if (this.iTrang < this.trang.length - 1) {
      this.iTrang++;
      this.batDauGo();
      return true;
    }
    return false;
  }

  /** Hiện hết lời (mọi trang) — trước khi chọn bằng phím số. */
  private hienHet(): void {
    this.iTrang = this.trang.length - 1;
    this.hetGo();
  }

  private phim(e: KeyboardEvent): void {
    if (this.dong_ || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    const k = e.key.toLowerCase();
    const nuts = [...this.nut.querySelectorAll('button')];
    let xong = true;
    if (k === 'e' || k === ' ') {
      if (!this.qua()) (nuts.find((b) => b.classList.contains('noi-bat')) ?? nuts.find((b) => !b.classList.contains('bye')) ?? nuts[0])?.click();
    } else if (k === '1' || k === '2' || k === '3') {
      this.hienHet();
      nuts[Number(k) - 1]?.click();
    } else if (k === 'escape') {
      const bye = nuts.find((b) => b.classList.contains('bye'));
      if (bye) bye.click();
      else this.close();
    } else xong = false;
    if (xong) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }
}
