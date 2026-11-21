/**
 * Thanh công cụ đáy màn (R-THANH-1, R-HANH-7 — thiết kế 2026-11-15.35 `ThanhCongCu-*`): viên kính 5 ô bằng nhau Bản đồ ·
 * Về nhà · Biểu cảm · Túi đồ · Sổ từ (V-153 thay Nhiệm vụ; hình cuốn sổ `nhiem-vu` có sẵn) — hình minh hoạ đất sét (2026-11-16.2,
 * bỏ đĩa ngọc của Bản đồ); chấm son số từ mới nhặt chưa xem trên Sổ từ; trạng thái thường / nhấn / mờ / đang mở (CSS filter, toolbar.css). Ẩn → trượt xuống + mờ 0,2 s. Kèm tấm báo "Bạn đang ở Nhà của ta" (R-HANH-7).
 * Bản máy tính màn ngang: cùng DOM, CSS `toolbarMay.css` dựng thành dải đáy kiểu 摩尔 bản web (V-20261116-74), thêm hình
 * Bản đồ đầu hàng, kế đó Trò chuyện (phím Enter — V-20261116-77, R-CHAT-3; điện thoại ẩn hình này, dùng nút Trò chuyện tròn).
 * Chạm thanh không tới canvas → không thành joystick, không xoay camera (R-DIEU-1). DOM dựng bằng createElement.
 */
import { HOME_HERE_SECONDS, HOME_HERE_TEXT, THANH_AN_GOI_Y, THANH_AN_LUU, TOOL_KEYS, TOOL_NAMES, TOOL_ORDER, docThanhAn, luuThanhAn, taiThanh, toolAria, type ToolId, type ToolbarView } from '../zones/thanhCongCu';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { hinhImg, type HinhId } from './hinh';
import { phimNho } from './phimNho';
import { nhanNut } from '../zones/phimNut';
import { TOOL_ICONS } from './toolbarIcons';
import './toolbar.css';
import './toolbarMay.css';

/** Hình minh hoạ của 5 ô (thiết kế 2026-11-16.2 `HinhMinhHoa-HUD-doc`). */
/** Hình Trò chuyện trên thanh bản máy tính (V-20261116-77): tên + phím (Enter như cũ — R-CHAT-3). */
const CHAT_NAME = 'Trò chuyện';
const CHAT_KEY = 'Enter';

const TOOL_HINH: Readonly<Record<ToolId, HinhId>> = { banDo: 'ban-do', veNha: 've-nha', bieuCam: 'bieu-cam', tuiDo: 'tui-do', soTu: 'nhiem-vu' }; // Sổ từ: hình cuốn sổ có dấu son (V-153)

interface Cell {
  btn: HTMLButtonElement;
  disc: HTMLSpanElement;
  badge: HTMLSpanElement | null;
}

function luuAn(): string | null {
  try {
    return localStorage.getItem(THANH_AN_LUU);
  } catch {
    return null;
  }
}

export class Toolbar {
  private readonly nav = h('nav');
  private readonly cells = new Map<ToolId, Cell>();
  /** hình Trò chuyện — chỉ hiện ở bản máy tính màn ngang (toolbarMay.css) */
  private readonly chatBtn = h('button', 'tb-cell tb-troChuyen');
  private readonly toast = h('div');
  /** tai thu gọn / mở thanh (R-THANH-3): ở mép phải thanh; thu gọn → thanh trượt trái, tai › ở mép trái màn */
  private readonly tab = h('button', 'tb-tab');
  private readonly tabMui = h('span', 'tb-tabMui');
  private readonly tabCham = h('span', 'tb-tabCham');
  /** hình thu nhỏ của thanh + nhãn: chỉ hiện khi thu gọn (toolbar.css) để người chơi nhận ra "đây là thanh công cụ" */
  private readonly tabHinh = h('span', 'tb-tabHinh');
  private readonly tabNhan = h('span', 'tb-tabNhan', 'Công cụ');
  /** nhãn viên thuốc khi rê chuột lên tai — chỉ bản máy tính (R-THANH-4, toolbar.css) */
  private readonly tabGoi = h('span', 'tb-tabGoi', THANH_AN_GOI_Y);
  private collapsed = docThanhAn(luuAn());
  private badge = 0;
  private toastLeft = 0;
  /** khoá trạng thái đã vẽ — chỉ đụng DOM khi đổi */
  private drawn = '';

  constructor(onPress: (id: ToolId) => void, onChat: () => void) {
    this.nav.id = 'toolbar';
    this.nav.setAttribute('aria-label', 'Thanh công cụ');
    this.nav.append(this.chatCell(onChat));
    for (const id of TOOL_ORDER) {
      const btn = h('button', `tb-cell tb-${id}`);
      btn.type = 'button';
      const disc = h('span', 'tb-disc');
      disc.append(hinhImg(TOOL_HINH[id], 44)); // hình minh hoạ 44 nhô 8 khỏi ô (2026-11-16.2)
      const badge = id === 'soTu' ? h('span', 'tb-badge') : null;
      if (badge) {
        badge.setAttribute('aria-hidden', 'true');
        disc.append(badge);
      }
      // ô phím tắt nhỏ — chỉ hiện ở bản máy tính (toolbarMay.css)
      const key = h('span', 'tb-key', TOOL_KEYS[id].toUpperCase());
      key.setAttribute('aria-hidden', 'true');
      disc.append(key);
      btn.append(disc, h('span', 'tb-lbl', TOOL_NAMES[id]));
      // chạm nhả mới làm (như nút HTML); pointerdown không lan xuống canvas (R-DIEU-1)
      btn.addEventListener('click', () => onPress(id));
      this.nav.append(btn);
      this.cells.set(id, { btn, disc, badge });
    }
    this.tab.type = 'button';
    this.tabCham.setAttribute('aria-hidden', 'true');
    this.tabHinh.setAttribute('aria-hidden', 'true');
    this.tabNhan.setAttribute('aria-hidden', 'true');
    this.tabGoi.setAttribute('aria-hidden', 'true');
    this.tabHinh.append(hinhImg('ban-do', 24), hinhImg('tui-do', 24));
    this.tab.append(this.tabHinh, this.tabMui, this.tabNhan, this.tabCham, phimNho(nhanNut('thanhAn'), 'tp'), this.tabGoi);
    this.tab.addEventListener('animationend', () => this.tab.classList.remove('tb-tabNhay'));
    this.tab.classList.add('co-phim');
    this.tab.addEventListener('click', () => this.toggleAn());
    this.nav.append(this.tab);
    this.veAn();
    window.addEventListener('resize', () => this.veTruot());
    this.toast.id = 'homeHere';
    this.toast.setAttribute('role', 'status');
    this.toast.hidden = true;
    this.toast.append(svgIcon(TOOL_ICONS.veNha, 18, undefined, { ...STROKE, 'stroke-width': '2' }), h('span', '', HOME_HERE_TEXT));
    document.body.append(this.nav, this.toast);
    this.veTruot();
  }

  /** Vẽ trạng thái (mỗi khung; chỉ đổi DOM khi khác). `null` = chưa có ngữ cảnh → ẩn. */
  render(v: ToolbarView | null, dt: number, chatOpen = false): void {
    if (this.toastLeft > 0) {
      this.toastLeft -= dt;
      if (this.toastLeft <= 0 || !v?.visible) this.toast.hidden = true;
    }
    const key = v ? `${v.visible}|${v.badge}|${v.active}|${chatOpen}|${TOOL_ORDER.map((id) => +v.on[id]).join('')}` : 'none';
    if (key === this.drawn) return;
    this.drawn = key;
    this.badge = v ? v.badge : 0;
    this.veAn();
    const shown = !!v?.visible;
    this.nav.classList.toggle('tb-hidden', !shown);
    this.nav.setAttribute('aria-hidden', String(!shown));
    document.body.classList.toggle('toolbar-off', !shown);
    if (!v) return;
    this.chatBtn.classList.toggle('open', shown && chatOpen);
    this.chatBtn.tabIndex = shown ? 0 : -1;
    this.chatBtn.setAttribute('aria-expanded', String(shown && chatOpen));
    for (const [id, c] of this.cells) {
      c.btn.classList.toggle('off', !v.on[id]);
      c.btn.classList.toggle('open', v.active === id);
      c.btn.tabIndex = shown ? 0 : -1;
      c.btn.setAttribute('aria-label', toolAria(id, v.badge));
      if (id === 'bieuCam' || id === 'tuiDo') c.btn.setAttribute('aria-expanded', String(v.active === id));
      if (c.badge) {
        c.badge.hidden = v.badge <= 0;
        c.badge.textContent = String(v.badge);
      }
    }
  }

  /** Đang thu gọn (trượt khỏi màn)? */
  get an(): boolean {
    return this.collapsed;
  }

  /** Bật / tắt thu gọn (tai hoặc phím `) và nhớ cho lần mở sau — hỏng localStorage thì thôi. */
  toggleAn(): void {
    this.collapsed = !this.collapsed;
    try {
      localStorage.setItem(THANH_AN_LUU, luuThanhAn(this.collapsed));
    } catch {
      /* chặn lưu → chỉ không nhớ */
    }
    this.veAn();
    // vừa thu gọn: tai nhịp sáng 1 lần để người chơi biết chỗ mở lại
    this.tab.classList.remove('tb-tabNhay');
    if (this.collapsed) {
      void this.tab.offsetWidth;
      this.tab.classList.add('tb-tabNhay');
    }
  }

  /** Vẽ trạng thái tai + lớp `tb-an` (chỉ đụng DOM khi cần). */
  private veAn(): void {
    this.veTruot();
    const t = taiThanh(this.collapsed, this.badge);
    this.nav.classList.toggle('tb-an', this.collapsed);
    this.tabMui.textContent = t.mui;
    this.tab.setAttribute('aria-label', t.aria);
    // không `title`: bản máy tính có nhãn viên thuốc khi rê chuột (R-THANH-4) — tooltip trình duyệt sẽ chồng lên; tên đọc ở aria-label
    this.tab.setAttribute('aria-expanded', String(!this.collapsed));
    this.tabCham.hidden = !t.cham;
    // thu gọn: các nút ngoài màn → khỏi Tab / đọc; tai vẫn bấm được
    for (const c of this.cells.values()) c.btn.inert = this.collapsed;
    this.chatBtn.inert = this.collapsed;
  }

  /** Quãng trượt sang trái = mép phải thanh + 24 (bóng) — đo lại khi đổi cỡ màn. */
  private veTruot(): void {
    if (this.nav.offsetWidth > 0) this.nav.style.setProperty('--tb-truot', `${this.nav.offsetLeft + this.nav.offsetWidth + 24}px`);
  }

  /** Hình Trò chuyện (bản máy tính): bấm = mở / đóng ô nhập; nhấn chuột không lấy mất chọn của ô đang gõ (R-CHAT-3). */
  private chatCell(onChat: () => void): HTMLButtonElement {
    const b = this.chatBtn;
    b.type = 'button';
    b.setAttribute('aria-label', CHAT_NAME);
    const disc = h('span', 'tb-disc');
    disc.append(hinhImg('tro-chuyen', 44));
    const key = h('span', 'tb-key', CHAT_KEY);
    key.setAttribute('aria-hidden', 'true');
    disc.append(key);
    b.append(disc, h('span', 'tb-lbl', CHAT_NAME));
    b.addEventListener('mousedown', (e) => e.preventDefault());
    b.addEventListener('click', () => onChat());
    return b;
  }

  /** Tấm báo "Bạn đang ở Nhà của ta" khoảng 2 giây (R-HANH-7). */
  homeHere(): void {
    this.toast.hidden = false;
    this.toastLeft = HOME_HERE_SECONDS;
  }

  /** Ô Biểu cảm trên màn (mũi nhọn bảng Biểu cảm trỏ vào giữa ô). */
  cellRect(id: ToolId): DOMRect {
    return this.cells.get(id)!.btn.getBoundingClientRect();
  }

  /** Phần tử của một ô (chạm ra ngoài bảng Biểu cảm nhưng trúng ô Biểu cảm = bấm lại, không phải "chạm ngoài"). */
  cell(id: ToolId): HTMLElement {
    return this.cells.get(id)!.btn;
  }
}
