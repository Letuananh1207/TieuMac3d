/**
 * Hai nút mép phải map Nông trại (V-143): dùng lại đúng component nút Cửa hàng gia viên (CuaHangButton — vòng tròn kính sương + hình
 * minh hoạ + nhãn viên thuốc, cuaHang.css) và đứng đúng chỗ cột nút ở sân nhà: **Cửa hàng nông trại** (cua-hang-nong, nhãn
 * "Cửa hàng") ở chỗ nút Cửa hàng, **Kho nông trại** (kho-nong, nhãn "Kho") ở chỗ nút Trang trí (id 
ongShopBtn / 
ongKhoBtn —
 * vị trí theo các luật :is(...) trong cuaHang.css / decor.css / toolbarMay.css). Chỉ dựng ở cảnh có nông trại (
ongTrai.ts);
 * ẩn khi HUD vườn ẩn / bảng nông trại mở.
 */
import './khoNong.css';
import { CUA_HANG_NONG_TITLE, KHO_NONG_TITLE } from '../zones/khoNong';
import { CuaHangButton } from './cuaHangButton';

export class KhoNongButtons {
  private readonly shop: CuaHangButton;
  private readonly kho: CuaHangButton;

  constructor(on: { shop(): void; kho(): void }) {
    this.shop = new CuaHangButton(on.shop, { id: 'nongShopBtn', hinh: 'cua-hang-nong', label: 'Cửa hàng', title: CUA_HANG_NONG_TITLE });
    this.kho = new CuaHangButton(on.kho, { id: 'nongKhoBtn', hinh: 'kho-nong', label: 'Kho', title: KHO_NONG_TITLE });
  }

  /** Khung nút Cửa hàng nông trại (cột phải) — chỉ báo dắt đi dạo đứng ngay trên (R-NONG-20). */
  get shopEl(): HTMLElement {
    return this.shop.el;
  }

  set(shown: boolean): void {
    this.shop.set(shown);
    this.kho.set(shown);
  }
}