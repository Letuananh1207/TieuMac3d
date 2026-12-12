/**
 * Ghép "Đổi quà" ở NPC chủ trò (R-DIEM-5/6, V-265 — thiết kế 2026-12-02.2): chọn "Đổi quà" trong khung thoại → khung thoại đóng, mở
 * **bảng Đổi quà** của trò đó (`ui/doiQuaPanel.ts`, dữ liệu `zones/doiQuaView.ts`): quỹ điểm (Flutter `getDiem` / ví thử), số món ở kho
 * đích (`getOutfit` / `getHome` / `getNong` hoặc ví thử), đổi qua `doiQua` / ví thử → thông báo sự kiện V-201 trên bảng (không bay).
 * Trò chưa có món nào trong danh mục quà (`QUA_DIEM` — từ V-286 trò nào cũng có đồ trang trí; trang phục chờ V-287) → chủ trò nói số
 * đang có (`loiDoiQua`) như trước. Lựa chọn "Đổi quà" trong thoại mang hình đơn vị + số đang có ([trangTri]). Console `__hocXaDiem`
 * (`xem()`, `doi('cau-ca', 'ca-vang-giong')`, `mo('cau-ca')`). Tách khỏi main.ts như walletRoom.ts.
 */
import type { TrialStore } from './bridge/browserStore';
import { doiQuaFlutter, getDiem, getDiemDay, type DoiQuaReply } from './bridge/diemBridge';
import { getHome, getNong } from './bridge/flutterBridge';
import { getOutfit } from './bridge/outfitBridge';
import { diemIcon } from './ui/diemHinh';
import { DoiQuaPanel, quaHinh, type DoiQuaVung } from './ui/doiQuaPanel';
import { baoLoi, baoNhan } from './ui/thongBao';
import type { DialogChoice } from './zones/dialogs';
import { bangQua, khoTrong, NOI_NHAN, quaCua, type BangQua, type QuaKho } from './zones/doiQuaView';
import { diemXem, laDiemMa, loiDoiQua, type DiemLuu, type DiemMa, type DiemXem, type Qua } from './zones/diemTro';
import { maNgayVN } from './zones/gioVN';
import { doiQuaTrial } from './zones/walletRules';

/** Cách chủ trò gọi người chơi trong câu "Đổi quà" (R-NPC-11): già gọi "cháu", thanh niên "em", bé theo giới (`{Goi}`). */
const GOI: Readonly<Record<string, string>> = {
  'quy-thua-tuong': 'Cháu',
  'cua-tuong': 'Cháu',
  'long-nu': 'Em',
  'tom-binh': '{Goi}',
  'quan-su': 'Em',
  'cam-nu': 'Em',
};

/** Nơi của chủ trò (dòng dưới tên ở đầu bảng) + vùng (khung / băng tên — thiết kế: Long Cung mây · Đàn cầm băng trúc · Kỳ Văn Uyển biển gỗ). */
const NOI: Readonly<Record<string, { noi: string; vung: DoiQuaVung }>> = {
  'quy-thua-tuong': { noi: 'Thuỷ Tạ · Long Cung', vung: 'long-cung' },
  'cua-tuong': { noi: 'Hang Cá · Long Cung', vung: 'long-cung' },
  'long-nu': { noi: 'Án Ngọc · Long Cung', vung: 'long-cung' },
  'tom-binh': { noi: 'Chòi Tuần · Long Cung', vung: 'long-cung' },
  'quan-su': { noi: 'Kỳ Văn Uyển', vung: 'ky-van' },
  'cam-nu': { noi: 'Hậu Sơn · Học Viện Vũ Môn', vung: 'thung-truc' }, // V-360: dời về Hậu Sơn; khung băng trúc giữ
};

export interface DoiQuaHost {
  /** kho ví thử khi không có Flutter (R-TIEN-7); `null` = có Flutter */
  trial: TrialStore | null;
  /** chủ trò nói một câu qua khung thoại có sẵn */
  say(npc: string, text: string): void;
  /** vừa đổi xong (vd. trang phục → nạp lại đồ đã có) */
  doiXong?(q: Qua): void;
  /** bảng đóng */
  dong?(): void;
}

const so = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
const soTheoMa = (raw: unknown): Record<string, number> =>
  raw && typeof raw === 'object' && !Array.isArray(raw) ? Object.fromEntries(Object.entries(raw as Record<string, unknown>).map(([k, v]) => [k, so(v)])) : {};

export class DoiQua {
  private readonly panel: DoiQuaPanel;

  constructor(private readonly host: DoiQuaHost) {
    this.panel = new DoiQuaPanel({ doi: (q) => this.doiTrenBang(q), dong: () => this.host.dong?.() });
    (window as unknown as Record<string, unknown>).__hocXaDiem = {
      xem: () => this.xem(),
      doi: (game: string, qua: string) => this.doi(game, qua),
      /** mở thẳng bảng quà (thử / chụp so thiết kế): `mo('cau-ca', 'quy-thua-tuong', 'Quy Thừa Tướng')` */
      mo: (game = 'cau-ca', npc = 'quy-thua-tuong', ten = 'Quy Thừa Tướng') => this.act({ text: 'Đổi quà', next: null, action: 'doi-qua', qua: game }, npc, ten),
    };
  }

  /** Bảng đang mở: nhân vật đứng yên, bản đồ nhỏ ẩn. */
  get isOpen(): boolean {
    return this.panel.isOpen;
  }

  /** Nút quay lại: đóng hộp xác nhận / bảng. */
  back(): boolean {
    return this.panel.back();
  }

  key(key: string): boolean {
    return this.panel.key(key);
  }

  /** Lựa chọn "Đổi quà" của chủ trò. */
  handles(c: DialogChoice | undefined): boolean {
    return c?.action === 'doi-qua' && laDiemMa(c.qua);
  }

  /**
   * Trang trí lựa chọn "Đổi quà" trong khung thoại (thiết kế `DoiQua-thoai-*`): hình đơn vị 20 thay chấm vàng + số đang có bên phải
   * (điền khi biết — Flutter hỏi `getDiem`). Lựa chọn khác → `null`.
   */
  trangTri(c: DialogChoice): { hinh: Element; phu: HTMLElement } | null {
    if (!this.handles(c) || !laDiemMa(c.qua)) return null;
    const ma: DiemMa = c.qua;
    const phu = document.createElement('span');
    phu.className = 'dlg-so';
    void this.xem().then((x) => {
      if (x) phu.textContent = String(x[ma]?.tong ?? 0);
    });
    return { hinh: diemIcon(ma, 20), phu };
  }

  /** Chủ trò [npc] ([ten]) trả lời "Đổi quà": mở bảng quà của trò; trò chưa có món → câu số đang có. */
  async act(c: DialogChoice, npc: string, ten = npc): Promise<void> {
    if (!laDiemMa(c.qua)) return;
    const ma: DiemMa = c.qua;
    if (!quaCua(ma).length) {
      const quy = await this.xem();
      this.host.say(npc, loiDoiQua(ma, quy ? (quy[ma]?.tong ?? 0) : null, GOI[npc] ?? '{Goi}'));
      return;
    }
    const b = await this.bang(ma);
    if (!b) {
      this.host.say(npc, loiDoiQua(ma, null, GOI[npc] ?? '{Goi}')); // Flutter lỗi / bản cũ — không mở bảng thiếu số
      return;
    }
    const n = NOI[npc] ?? { noi: '', vung: 'long-cung' as const };
    this.panel.open({ npc, ten, noi: n.noi, vung: n.vung, bang: b });
  }

  /** Dữ liệu bảng của trò [ma] (quỹ + đã đổi + số ở kho đích); `null` = chưa biết (Flutter lỗi / bản cũ). */
  private async bang(ma: DiemMa): Promise<BangQua | null> {
    const w = this.host.trial?.wallet;
    let xem: DiemXem;
    let doi: DiemLuu['doi'];
    let kho: QuaKho;
    if (w) {
      xem = diemXem(w.diem, maNgayVN(Date.now()));
      doi = w.diem.doi;
      kho = { phuc: new Set(w.outfit.co), tui: w.owned, nong: soTheoMa(w.nong.nuoi) };
    } else {
      const [d, phuc, home, nong] = await Promise.all([getDiemDay(), getOutfit(), getHome(), getNong()]);
      if (!d) return null;
      xem = d.xem;
      doi = d.doi;
      kho = {
        phuc: new Set(phuc?.outfit.co ?? []),
        tui: soTheoMa(home && typeof home === 'object' ? (home as Record<string, unknown>).owned : null),
        nong: soTheoMa(nong?.nuoi),
      };
    }
    const quy = xem[ma] ?? { tong: 0, homNay: 0 };
    return bangQua(ma, quy, doi[ma] ?? [], kho ?? khoTrong());
  }

  /** "Đổi · n" trong hộp xác nhận: đổi rồi báo sự kiện V-201 trên bảng; trả bảng mới. */
  private async doiTrenBang(q: Qua): Promise<BangQua | null> {
    const r = await this.doi(q.game, q.id);
    if (r?.ok) {
      baoNhan({ id: `qua-${q.id}`, ten: q.ten, ve: (s) => quaHinh(q, s), chu: `Đã đổi ${q.ten}`, lyDo: NOI_NHAN[q.loai], taiCho: true }); // giftDone (V-201, không bay)
      this.host.doiXong?.(q);
    } else baoLoi('Không đổi được', r && !r.ok && r.reason === 'thieu' ? `Còn thiếu ${r.thieu}` : null, (s) => quaHinh(q, s));
    return this.bang(q.game);
  }

  /** Quỹ điểm từng trò (ví thử hoặc Flutter); `null` = chưa biết (Flutter bản cũ / lỗi). */
  xem(): Promise<DiemXem | null> {
    const w = this.host.trial?.wallet;
    return w ? Promise.resolve(diemXem(w.diem, maNgayVN(Date.now()))) : getDiem();
  }

  /** Đổi quà (R-DIEM-6): ví thử hoặc Flutter `doiQua`. */
  async doi(game: string, qua: string): Promise<DoiQuaReply | null> {
    const trial = this.host.trial;
    if (!trial) return doiQuaFlutter(game, qua);
    const r = doiQuaTrial(trial.wallet, game, qua);
    trial.update(() => r.wallet);
    return r.result.ok ? { ok: true, tong: r.result.tong } : { ok: false, reason: r.result.reason, thieu: r.result.thieu, tong: r.result.tong };
  }
}
