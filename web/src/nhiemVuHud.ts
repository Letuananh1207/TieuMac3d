/**
 * Ghép giao diện nhiệm vụ (V-281 đợt 3 — thiết kế 2026-12-02.1, R-NHIEM-8/9/11): khung nhiệm vụ góc màn (dưới bản đồ nhỏ, ẩn cùng),
 * sổ nhiệm vụ (phím L), dấu "!" / "?" trên đầu NPC + mép màn, mũi tên chữ V + đích theo dõi, dấu trên bản đồ nhỏ / lớn, thông báo
 * (danh hiệu mới bay vào khung · nhận việc / xong bước / trả được = dòng thông tin + dấu), dòng danh hiệu dưới nhãn tên. Luật ở
 * `zones/nhiemVu/` (thuần); trạng thái đọc từ `NhiemVu` (nhiemVu.ts). Theo dõi + thu gọn: `localStorage` (tiện ích người xem).
 * main.ts chỉ gọi `frame`, `key`, `back`, `toggleSo`.
 */
import * as THREE from 'three';
import type { AreaMapRoom } from './areaMapRoom';
import type { NhiemVu } from './nhiemVu';
import type { Npc } from './player/npc';
import { loadScene } from './scene/loadSpec';
import type { SceneSpec } from './scene/spec';
import { tenCapNv } from './zones/nhiemVu/kieu';
import { danhHieu, dauNpc } from './zones/nhiemVu/trangThai';
import {
  bacDanhHieu,
  buocHienTai,
  chuDanhHieu,
  chup,
  dichViec,
  docTheoDoi,
  ghiTheoDoi,
  KHUNG_GON_LUU,
  khungXem,
  suKienMoi,
  THEO_DOI_LUU,
  tenChuong,
  tuyenXem,
  viecTheoDoi,
  type AnhChup,
  type ChonTheoDoi,
  type Dich,
  type SuKien,
  type TuyenXem,
} from './zones/nhiemVu/xem';
import { h } from './ui/chatText';
import { NhiemVuCanh, type DichCanh, type NpcDau } from './ui/nhiemVuCanh';
import { NhiemVuKhung } from './ui/nhiemVuKhung';
import type { DauBanDo, MapNv } from './ui/nhiemVuMapIcons';
import { bienDanhHieu, dauTron } from './ui/nhiemVuNet';
import { NhiemVuSo, type SoData } from './ui/nhiemVuSo';
import { baoNhan, baoTinPhu } from './ui/thongBao';
import { CHU_TRO_DIALOGS } from './zones/chuTroThoai';
import { LONG_CUNG_DIALOGS } from './zones/longCungThoai';
import { npcDisplayName } from './zones/mapHover';
import { trucOngDialog } from './zones/trucLamThoai';

/** Tên NPC ở mọi cảnh (việc phụ / đích ở cảnh khác — sổ ghi "Măng bà bà · Thung Trúc Gió Hát"). */
export function tenNpcMoiCanh(id: string): string | undefined {
  return npcDisplayName(id) ?? [...LONG_CUNG_DIALOGS, ...CHU_TRO_DIALOGS, trucOngDialog({})].find((d) => d.npc === id)?.name;
}

export interface NhiemVuHudHost {
  nv: NhiemVu;
  spec: SceneSpec;
  canh: string;
  npcs: readonly Npc[];
  areaMap: AreaMapRoom;
  groundAt(x: number, z: number): number;
  tenNpc(npc: string): string;
  /** đỉnh bong bóng chat của NPC (px) nếu đang hiện */
  dinhBong(npc: string): number | null;
  /** sổ mở / đóng → nhân vật đứng / thả joystick */
  soDoi(open: boolean): void;
}

export interface NhiemVuFrame {
  camera: THREE.Camera;
  player: THREE.Vector3;
  /** bận (màn tải, màn phủ, thoại…) — không tự chụp lại tiến độ */
  busy: boolean;
}

const NPC_HEAD = 2.3;
const LAM_MOI_MS = 3000;
const DAU_MS = 500;
/** báo danh hiệu: vào 280 + giữ 1 200 + bay 520 ms (bộ V-201) → dòng thông tin sau đó */
const TIN_SAU_DANH_HIEU_MS = 2100;

const docLuu = (k: string): string | null => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const ghiLuu = (k: string, v: string): void => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* trình duyệt chặn lưu → chỉ nhớ trong phiên */
  }
};

export class NhiemVuHud {
  private readonly khung: NhiemVuKhung;
  private readonly so: NhiemVuSo;
  private readonly canhUi = new NhiemVuCanh();
  private readonly danhHieuTag = h('div');
  private readonly nameTag = document.getElementById('nameTag');
  private chon: ChonTheoDoi = docTheoDoi(docLuu(THEO_DOI_LUU));
  private ver = -1;
  private t: TuyenXem | null = null;
  private anh: AnhChup | null = null;
  private dauNpcs: { npc: Npc; dau: '!' | '?'; huy?: { at: THREE.Vector3; r: number } }[] = [];
  private dichCanh: DichCanh | null = null;
  private lucLamMoi = 0;
  private lucDau = 0;
  private readonly tenCanhNho = new Map<string, string>();

  constructor(private readonly host: NhiemVuHudHost) {
    this.khung = new NhiemVuKhung({ mo: () => this.so.mo(), gon: (on) => ghiLuu(KHUNG_GON_LUU, on ? '1' : '0') }, docLuu(KHUNG_GON_LUU) === '1');
    this.so = new NhiemVuSo({
      data: () => this.soData(),
      theoDoi: (v) => this.datTheoDoi(v ? { loai: v.loai, id: v.id } : null),
      diToi: (v) => {
        if (v) this.datTheoDoi({ loai: v.loai, id: v.id });
        else if (this.chon === null) this.datTheoDoi(undefined);
        this.host.areaMap.openBig();
      },
      deo: async (c) => {
        await this.host.nv.deo(c.id);
      },
      doi: (open) => this.host.soDoi(open),
    });
    this.danhHieuTag.id = 'nvDanhHieu';
    this.danhHieuTag.hidden = true;
    document.body.append(this.danhHieuTag);
  }

  /** Sổ đang mở: nhân vật đứng yên (như Túi đồ). */
  get frozen(): boolean {
    return this.so.isOpen;
  }

  /** Phím L (R-NHIEM-11). */
  toggleSo(): void {
    this.so.toggle();
  }

  /** Phím khi sổ mở (nuốt hết). */
  key(key: string): boolean {
    return this.so.key(key);
  }

  back(): boolean {
    return this.so.back();
  }

  private tenCanh(canh: string): string {
    let t = this.tenCanhNho.get(canh);
    if (!t) {
      t = canh === this.host.canh ? this.host.spec.site.name : loadScene(canh).spec.site.name;
      this.tenCanhNho.set(canh, t);
    }
    return t;
  }

  private datTheoDoi(c: ChonTheoDoi): void {
    this.chon = c;
    ghiLuu(THEO_DOI_LUU, ghiTheoDoi(c));
    this.ver = -1; // vẽ lại khung + đích
  }

  private soData(): SoData {
    const t = this.t ?? tuyenXem(this.host.nv.luu, this.host.nv.td, this.host.tenNpc);
    const dh = danhHieu(this.host.nv.luu);
    return {
      t,
      theoDoi: viecTheoDoi(t, this.chon),
      daCo: dh.daCo,
      deo: dh.deo,
      ten: this.nameTag?.textContent ?? '',
      tenNpc: this.host.tenNpc,
      tenCanh: (c) => this.tenCanh(c),
    };
  }

  /** Mỗi khung. */
  frame(f: NhiemVuFrame): void {
    const nv = this.host.nv;
    const now = performance.now();
    if (!f.busy && now - this.lucLamMoi > LAM_MOI_MS) {
      this.lucLamMoi = now;
      void nv.lamMoi(); // tiến độ học tính lại ~3 s (R-NHIEM-3)
    }
    if (nv.ver !== this.ver) this.tinhLai();
    else if (now - this.lucDau > DAU_MS) this.veBanDo(); // NPC biết đi: dời dấu trên bản đồ
    const mini = this.host.areaMap.miniShown;
    this.khung.setShown(mini && !this.so.isOpen);
    const theoDoi = this.t ? viecTheoDoi(this.t, this.chon) !== null || (this.t.dat && this.chon !== null) : false;
    this.canhUi.update({
      camera: f.camera,
      player: f.player,
      npcs: this.npcDau(),
      dich: this.dichCanh,
      theoDoi,
      hidden: !mini || this.so.isOpen,
    });
    this.veDanhHieu();
  }

  /** Bản lưu / tiến độ đổi: tuyến, khung, sổ, dấu NPC, đích, thông báo. */
  private tinhLai(): void {
    const nv = this.host.nv;
    this.ver = nv.ver;
    const t = tuyenXem(nv.luu, nv.td, this.host.tenNpc);
    this.t = t;
    this.khung.ve(khungXem(t, this.chon));
    this.so.lamMoi();
    // dấu trên đầu NPC của cảnh này
    const cum = this.host.spec.chuTro;
    this.dauNpcs = [];
    for (const n of this.host.npcs) {
      const dau = dauNpc(n.id, this.host.canh, nv.luu, nv.td);
      if (!dau) continue;
      const p = n.root.position;
      const c = cum.cum.find((q) => Math.hypot(q.x - p.x, q.z - p.z) < 6);
      const huy = c ? { at: new THREE.Vector3(c.x, this.host.groundAt(c.x, c.z) + (c.san ?? 0) + cum.bongY, c.z), r: cum.bongD / 2 } : undefined;
      this.dauNpcs.push({ npc: n, dau, huy });
    }
    this.dichCanh = this.viTri(this.dichTheoDoi(t));
    this.veBanDo();
    this.baoSuKien(t);
  }

  /** Đích theo dõi: bước hiện tại của việc theo dõi; đạt mục tiêu → Mặc Ông (nâng mục tiêu ở Học Đường). */
  private dichTheoDoi(t: TuyenXem): Dich | null {
    const v = viecTheoDoi(t, this.chon);
    if (v) return dichViec(v);
    return t.dat && this.chon !== null ? { canh: 'tong-mon', npc: 'su-phu' } : null;
  }

  /** Quy đích ra chỗ trong cảnh này: cùng cảnh → NPC / nhà; cảnh khác → cổng sang cảnh đó / Truyền Tống Đài, nhãn "Ở {vùng}". */
  private viTri(d: Dich | null): DichCanh | null {
    if (!d) return null;
    const spec = this.host.spec;
    const y = (x: number, z: number): number => this.host.groundAt(x, z);
    if (d.canh === this.host.canh) {
      if (d.npc) {
        const n = this.host.npcs.find((q) => q.id === d.npc);
        const s = spec.npcs.find((q) => q.id === d.npc);
        const p = n ? n.root.position : s ? { x: s.x, y: y(s.x, s.z), z: s.z } : null;
        return p ? { x: p.x, y: p.y, z: p.z, nhan: this.host.tenNpc(d.npc), khac: null } : null;
      }
      if (d.nha) {
        const b = spec.buildings.find((q) => q.id === d.nha);
        return b ? { x: b.x, y: y(b.x, b.z), z: b.z, nhan: b.title, khac: null } : null;
      }
      return null; // đã ở cảnh đích
    }
    const nhan = `Ở ${this.tenCanh(d.canh)}`;
    const cong = spec.portals.find((p) => p.scene === d.canh);
    const tam = (p: (typeof spec.portals)[number]): { x: number; z: number } => ({ x: (p.area.from[0] + p.area.to[0]) / 2, z: (p.area.from[1] + p.area.to[1]) / 2 });
    if (cong) {
      const c = tam(cong);
      return { ...c, y: y(c.x, c.z), nhan, khac: cong.label ?? 'Cổng' };
    }
    if (spec.teleport.enabled) {
      const [x, z] = spec.teleport.center;
      return { x, y: y(x, z), z, nhan, khac: 'Truyền Tống Đài' };
    }
    const ve = spec.portals.find((p) => p.scene === 'tong-mon') ?? spec.portals.find((p) => p.label);
    if (!ve) return null;
    const c = tam(ve);
    return { ...c, y: y(c.x, c.z), nhan, khac: ve.label ?? 'Cổng' };
  }

  private npcDau(): NpcDau[] {
    return this.dauNpcs.map((d) => {
      const p = d.npc.root.position;
      return {
        id: d.npc.id,
        dau: d.dau,
        at: new THREE.Vector3(p.x, p.y + NPC_HEAD, p.z),
        hien: d.npc.root.visible,
        bongChat: d.huy ? null : this.host.dinhBong(d.npc.id),
        huy: d.huy,
      };
    });
  }

  /** Dấu "!" / "?" + đích ngọc trên bản đồ nhỏ / lớn (R-NHIEM-9). */
  private veBanDo(): void {
    this.lucDau = performance.now();
    const dau: DauBanDo[] = this.dauNpcs.map((d) => ({ x: Math.round(d.npc.root.position.x * 2) / 2, z: Math.round(d.npc.root.position.z * 2) / 2, dau: d.dau }));
    const t = this.t;
    const v = t ? viecTheoDoi(t, this.chon) : null;
    // NPC đích biết đi → đích theo NPC
    const dc = this.dichCanh && v ? this.viTri(dichViec(v)) : this.dichCanh;
    if (dc) this.dichCanh = dc;
    const buoc = v ? buocHienTai(v) : null;
    const nv: MapNv = {
      dau,
      dich: dc ? { x: Math.round(dc.x * 2) / 2, z: Math.round(dc.z * 2) / 2, nhan: dc.khac ? `${dc.nhan} → ${dc.khac}` : buoc ? `${dc.nhan} · ${buoc.ten}` : dc.nhan } : null,
    };
    this.host.areaMap.setNv(nv);
  }

  /** Dòng danh hiệu dưới nhãn tên (thiết kế (F)). */
  private veDanhHieu(): void {
    const tag = this.nameTag;
    const deo = danhHieu(this.host.nv.luu).deo;
    const e = this.danhHieuTag;
    if (!tag || !deo || tag.style.visibility === 'hidden') {
      e.hidden = true;
      return;
    }
    const chu = chuDanhHieu(deo);
    if (e.textContent !== chu) {
      e.textContent = chu;
      e.className = bacDanhHieu(deo.so) === 'thuong' ? '' : bacDanhHieu(deo.so);
    }
    e.hidden = false;
    e.style.left = tag.style.left;
    e.style.top = `${parseFloat(tag.style.top || '0') + 1}px`;
  }

  /** Thông báo sự kiện mới (thiết kế (E)) — chỉ sau lần nạp đầu. */
  private baoSuKien(t: TuyenXem): void {
    const sau = chup(t);
    const truoc = this.anh;
    if (!this.host.nv.san) return;
    this.anh = sau;
    if (!truoc) return;
    const sk = suKienMoi(truoc, sau, t);
    for (const s of sk) {
      if (s.loai !== 'danh-hieu') continue;
      const c = s.chuong;
      baoNhan({
        id: `danh-hieu:${c.id}`,
        ten: c.danhHieu,
        chu: 'Danh hiệu mới: ',
        vang: c.danhHieu,
        lyDo: t.dat && c.cap === (t.mt ?? -1) ? `Đạt mục tiêu ${tenCapNv(c.cap)}` : `Xong ${tenChuong(c)}`,
        ve: (size) => {
          const box = h('span', 'tb-bien');
          box.append(bienDanhHieu(c, size / 64));
          return box;
        },
        dich: () => this.khung.dich,
      });
    }
    // dòng thông tin: một dòng một lúc — trả được > xong bước > nhận việc; có danh hiệu mới → chờ báo danh hiệu bay xong
    const tin = sk.find((s) => s.loai === 'tra-duoc') ?? sk.find((s) => s.loai === 'xong-buoc') ?? sk.find((s) => s.loai === 'nhan');
    if (!tin) return;
    const soDanhHieu = sk.filter((s) => s.loai === 'danh-hieu').length;
    if (soDanhHieu) window.setTimeout(() => this.baoTin(tin), TIN_SAU_DANH_HIEU_MS * soDanhHieu);
    else this.baoTin(tin);
  }

  private baoTin(tin: SuKien): void {
    if (tin.loai === 'tra-duoc') baoTinPhu(`Về báo ${tin.npc}`, `${tin.ten} đã đủ bước`, (s) => dauTron('?', s));
    else if (tin.loai === 'xong-buoc') {
      baoTinPhu(`Xong: ${tin.buoc}`, tin.tiep ? `Tiếp: ${tin.tiep}` : null, (s) => dauTron('✓', s));
      this.khung.nay();
    } else if (tin.loai === 'nhan') baoTinPhu(`Nhận nhiệm vụ: ${tin.ten}`, tin.buoc ? `Bước 1: ${tin.buoc}` : null, (s) => dauTron('!', s));
  }
}
