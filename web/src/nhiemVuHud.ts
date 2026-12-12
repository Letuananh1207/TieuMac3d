/**
 * Ghép giao diện nhiệm vụ (V-281 đợt 3 — thiết kế 2026-12-02.1, R-NHIEM-8/9/11): khung nhiệm vụ góc màn (dưới bản đồ nhỏ, ẩn cùng),
 * sổ nhiệm vụ (phím L — làm lại V-283, thiết kế 2026-12-03.3: nơi của bước, câu cách làm, chỉ đường), dấu "!" / "?" trên đầu NPC + mép màn, mũi tên chữ V + đích theo dõi, dấu trên bản đồ nhỏ / lớn, thông báo
 * (danh hiệu mới bay vào khung · nhận việc / xong bước / trả được = dòng thông tin + dấu), dòng danh hiệu dưới nhãn tên. Luật ở
 * `zones/nhiemVu/` (thuần); trạng thái đọc từ `NhiemVu` (nhiemVu.ts). Theo dõi + thu gọn: `localStorage` (tiện ích người xem).
 * main.ts chỉ gọi `frame`, `key`, `back`, `toggleSo`.
 */
import * as THREE from 'three';
import type { AreaMapRoom } from './areaMapRoom';
import type { NhiemVu } from './nhiemVu';
import type { Npc } from './player/npc';
import { loadScene } from './scene/loadSpec';
import type { MuiTenDat } from './scene/muiTenDat';
import type { SceneSpec } from './scene/spec';
import { tenCapNv } from './zones/nhiemVu/kieu';
import { danhHieu, dauNpc } from './zones/nhiemVu/trangThai';
import {
  bacDanhHieu,
  buocHienTai,
  cachLam,
  chuDanhHieu,
  dichBuoc,
  chup,
  chuongChinh,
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
  type ViecTd,
} from './zones/nhiemVu/xem';
import { TUAN_1_NV, TUAN_2_NV, TUAN_3_NV } from './zones/nhiemVu/chuong';
import { maNgayVN } from './zones/gioVN';
import { demSu, TIEN_CHAO } from './zones/truyen/mach';
import { bangDiem, chiaLoiChao, vayCua } from './zones/truyen/vien';
import { moDiemVien, type DiemVien } from './ui/leBonChuong';
import { h } from './ui/chatText';
import { NhiemVuCanh, type DichCanh, type NpcDau } from './ui/nhiemVuCanh';
import { NhiemVuKhung } from './ui/nhiemVuKhung';
import type { DauBanDo, MapNv } from './ui/nhiemVuMapIcons';
import { bienDanhHieu, dauTron } from './ui/nhiemVuNet';
import { NhiemVuSo, type SoData } from './ui/nhiemVuSo';
import { baoNhan, baoTinPhu } from './ui/thongBao';
import type { KetQuaTen } from './zones/tenNhanVat';
export { tenNpcMoiCanh } from './zones/nhiemVu/tenNpc';

export interface NhiemVuHudHost {
  nv: NhiemVu;
  spec: SceneSpec;
  canh: string;
  npcs: readonly Npc[];
  areaMap: AreaMapRoom;
  groundAt(x: number, z: number): number;
  /** mũi tên chữ V trên mặt đất (V-295) */
  muiTen: MuiTenDat;
  tenNpc(npc: string): string;
  /** đỉnh bong bóng chat của NPC (px) nếu đang hiện */
  dinhBong(npc: string): number | null;
  /** sổ mở / đóng → nhân vật đứng / thả joystick */
  soDoi(open: boolean): void;
  /** đổi tên ở Sổ › Thành tích (R-NV-8): lưu + đổi nhãn tên */
  luuTen(ten: string): Promise<KetQuaTen>;
}

export interface NhiemVuFrame {
  camera: THREE.Camera;
  player: THREE.Vector3;
  /** bận (màn tải, màn phủ, thoại…) — không tự chụp lại tiến độ */
  busy: boolean;
}

const NPC_HEAD = 2.3;
const LAM_MOI_MS = 3000;
/** NPC đứng cách mép nhà ≤ này (m) → nơi của NPC = tên nhà ("Tiểu nhị · Phẩm Minh Các") */
const GAN_NHA = 6;
/** số danh hiệu đã xem ở trang Thành tích (chấm son nút Thành tích — tiện ích người xem) */
const DH_XEM_LUU = 'hocxa.nhiemVu.dhXem';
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
  /** chỗ của bước dòng chính khung (số mét — V-308) */
  private dichKhung: DichCanh | null = null;
  private lucLamMoi = 0;
  private lucDau = 0;
  private imTinDen = 0;
  private readonly tenCanhNho = new Map<string, string>();
  private readonly specNho = new Map<string, SceneSpec>();

  constructor(private readonly host: NhiemVuHudHost) {
    this.khung = new NhiemVuKhung({ mo: () => this.so.mo(), gon: (on) => ghiLuu(KHUNG_GON_LUU, on ? '1' : '0') }, docLuu(KHUNG_GON_LUU) === '1');
    this.so = new NhiemVuSo({
      data: () => this.soData(),
      chiDuong: (v) => {
        this.datTheoDoi(v ? { loai: v.loai, id: v.id } : null);
        this.tinhLai(); // dòng chỉ đường + mũi tên đổi ngay
      },
      nangMucTieu: () => this.datTheoDoi(undefined), // đạt mục tiêu: mặc định chỉ về Mặc Ông
      deo: async (c) => {
        await this.host.nv.deo(c.id);
      },
      xemThanhTich: () => ghiLuu(DH_XEM_LUU, String(danhHieu(this.host.nv.luu).daCo.length)),
      doi: (open) => this.host.soDoi(open),
      luuTen: (t) => this.host.luuTen(t),
      diemVien: () => moDiemVien(this.diemVien()),
    });
    if (docLuu(DH_XEM_LUU) === null) ghiLuu(DH_XEM_LUU, String(danhHieu(this.host.nv.luu).daCo.length)); // người cũ: không chấm
    this.danhHieuTag.id = 'nvDanhHieu';
    this.danhHieuTag.hidden = true;
    document.body.append(this.danhHieuTag);
  }

  /** Sổ đang mở: nhân vật đứng yên (như Túi đồ). */
  get frozen(): boolean {
    return this.so.isOpen;
  }

  /** NPC [id] đang có dấu "!" / "?" trên đầu (R-NHIEM-9) — phím E ưu tiên NPC này (R-DIEU-10). */
  coDau(id: string): boolean {
    return this.dauNpcs.some((d) => d.npc.id === id);
  }

  /** Đích bay vào khung nhiệm vụ góc màn (thẻ "Việc đầu tiên" — mở đầu V-335); khung ẩn → `null`. */
  get khungDich(): Element | null {
    return this.khung.dich;
  }

  /** Không hiện dòng thông tin nhiệm vụ trong [ms] (thẻ "Việc đầu tiên" đã báo — khỏi chồng chữ giữa màn). */
  imTin(ms: number): void {
    this.imTinDen = performance.now() + ms;
  }

  /** Quầng son khung khi vừa nhận việc (thiết kế 2026-12-06.6 C2). */
  quangKhung(): void {
    this.khung.quangSon();
    this.khung.nay();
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
      t = this.specCua(canh).site.name;
      this.tenCanhNho.set(canh, t);
    }
    return t;
  }

  private specCua(canh: string): SceneSpec {
    if (canh === this.host.canh) return this.host.spec;
    let s = this.specNho.get(canh);
    if (!s) {
      s = loadScene(canh).spec;
      this.specNho.set(canh, s);
    }
    return s;
  }

  /** Tên nơi của đích (sổ — "NPC · nơi", câu cách làm): nhà · nhà gần NPC · tên cảnh. */
  private noiCua(d: Dich): string {
    const spec = this.specCua(d.canh);
    if (d.nha) return spec.buildings.find((b) => b.id === d.nha)?.title ?? this.tenCanh(d.canh);
    if (d.npc) {
      const live = d.canh === this.host.canh ? this.host.npcs.find((n) => n.id === d.npc)?.root.position : undefined;
      const s = spec.npcs.find((n) => n.id === d.npc);
      const p = live ?? (s ? { x: s.x, z: s.z } : null);
      if (p) {
        let best: { t: string; k: number } | null = null;
        for (const b of spec.buildings) {
          const k = Math.hypot(Math.max(0, Math.abs(p.x - b.x) - b.w / 2), Math.max(0, Math.abs(p.z - b.z) - b.d / 2));
          if (b.title && k <= GAN_NHA && (!best || k < best.k)) best = { t: b.title, k };
        }
        if (best) return best.t;
      }
    }
    return this.tenCanh(d.canh);
  }

  /** {nơi} của dòng chỉ đường (R-NHIEM-9): đích cả vùng khi đang ở cảnh khác → Truyền Tống Đài / cổng; NPC trong / cạnh nhà → tên nhà;
   *  NPC ngoài trời → tên NPC. */
  private noiChi(v: ViecTd): string | null {
    const d = dichViec(v);
    if (!d) return null;
    if (!d.npc && !d.nha) return d.canh === this.host.canh ? this.tenCanh(d.canh) : (this.viTri(d)?.khac ?? 'Truyền Tống Đài');
    const noi = this.noiCua(d);
    // NPC đứng ngoài nhà → chỉ tới chính NPC ("Mũi tên đang chỉ tới La đại thúc"), không ghi tên cả cảnh
    return d.npc && noi === this.tenCanh(d.canh) ? this.host.tenNpc(d.npc) : noi;
  }

  /** Câu cách làm của bước hiện tại (R-NHIEM-3). */
  private cach(v: ViecTd): string | null {
    const b = buocHienTai(v);
    if (!b || b.tt === 'sap-co') return null;
    const d = dichBuoc(b.buoc, v);
    return cachLam(b.buoc, { noi: d ? this.noiCua(d) : null, tenNpc: this.host.tenNpc, tenCanh: (c) => this.tenCanh(c), giaoTen: v.giaoTen });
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
      dhMoi: dh.daCo.length > Number(docLuu(DH_XEM_LUU) ?? dh.daCo.length),
      ten: this.nameTag?.textContent ?? '',
      vien: this.host.nv.luu.vien,
      canh: this.host.canh,
      tenNpc: this.host.tenNpc,
      tenCanh: (c) => this.tenCanh(c),
      noiChi: (v) => this.noiChi(v),
      noiNpc: (v) => this.noiCua({ canh: v.canh, npc: v.giao }),
      cach: (v) => this.cach(v),
    };
  }

  /** Bảng điểm viện (R-VIEN-3/4): Vảy tính lại từ tiến độ, bạn NPC + Trăm Lời Chào theo ngày VN. */
  private diemVien(): DiemVien {
    const { luu, td } = this.host.nv;
    const ngay = maNgayVN(Date.now());
    const chao = demSu(luu.su, TIEN_CHAO);
    const vayMinh = vayCua({ bai: td.bai.size, chuong: [TUAN_1_NV, TUAN_2_NV, TUAN_3_NV].filter((c) => luu.chuong[c] !== undefined).length, chao });
    return { vien: luu.vien, vay: bangDiem(luu.vien, vayMinh, ngay), vayMinh, chao: chiaLoiChao(chao, ngay) };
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
    this.khung.cach(this.dichKhung ? Math.hypot(this.dichKhung.x - f.player.x, this.dichKhung.z - f.player.z) : null);
    this.host.muiTen.update(f.player, theoDoi ? this.dichCanh : null, mini && !this.so.isOpen);
    this.veDanhHieu();
  }

  /** Bản lưu / tiến độ đổi: tuyến, khung, sổ, dấu NPC, đích, thông báo. */
  private tinhLai(): void {
    const nv = this.host.nv;
    this.ver = nv.ver;
    const t = tuyenXem(nv.luu, nv.td, this.host.tenNpc);
    this.t = t;
    const dk = dichViec(viecTheoDoi(t, this.chon) ?? chuongChinh(t));
    this.dichKhung = this.viTri(dk);
    const noi = dk && this.dichKhung ? { ten: dk.canh === this.host.canh ? this.dichKhung.nhan : this.tenCanh(dk.canh), npc: dk.canh === this.host.canh && !!dk.npc, khac: dk.canh !== this.host.canh } : null;
    this.khung.ve(khungXem(t, this.chon), noi);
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
    if (!tin || performance.now() < this.imTinDen) return;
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
