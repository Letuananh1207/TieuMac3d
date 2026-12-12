/**
 * Kho ví thử trong trình duyệt (R-TIEN-7 — chạy không có Flutter, vd. `npm run dev`): một khoá `localStorage`
 * `hoc-xa.thu.v1` giữ `TrialWallet` (số dư, đồ sở hữu, nhà, bài đã học, điểm trò chơi…). Đọc / ghi bọc `try/catch`:
 * bị chặn (ẩn danh, chặn dữ liệu trang) → giữ trong bộ nhớ, trang vẫn chạy. Tách hẳn dữ liệu app (`ProgressStore` của
 * Flutter) — không chép qua lại. `?tien=xoa` xoá kho thử, `?diem=<số>` đặt mọi quỹ điểm thử (R-DIEM-4). Luật: `zones/walletRules.ts`.
 */
import { chooseGender, type GenderResult } from '../zones/gioiTinh';
import { chonTen, type KetQuaTen } from '../zones/tenNhanVat';
import { newTrial, parseTrial, setTrialDiem, type TrialWallet } from '../zones/walletRules';

/** Khoá lưu (đổi dạng dữ liệu → đổi số phiên bản). */
export const TRIAL_KEY = 'hoc-xa.thu.v1';

/** Phần `Storage` cần dùng (test truyền kho giả). */
export interface KeyValue {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** URL có `tien=xoa` → xoá dữ liệu thử (R-TIEN-7). */
export function wantsReset(search: string): boolean {
  return new URLSearchParams(search).get('tien') === 'xoa';
}

/** URL có `tien=<số nguyên ≥ 0>` → số dư ví thử cần đặt (R-TIEN-7); không có / sai dạng → `null`. */
export function wantsCoins(search: string): number | null {
  const v = new URLSearchParams(search).get('tien');
  return v !== null && /^\d{1,9}$/.test(v) ? Number(v) : null;
}

/** URL có `diem=<số nguyên ≥ 0>` → đặt mọi quỹ điểm thử (R-DIEM-4); không có / sai dạng → `null`. */
export function wantsDiem(search: string): number | null {
  const v = new URLSearchParams(search).get('diem');
  return v !== null && /^\d{1,6}$/.test(v) ? Number(v) : null;
}

export class TrialStore {
  private w: TrialWallet;

  /** [storage] `null` = không có kho (giữ trong bộ nhớ). */
  constructor(private readonly storage: KeyValue | null) {
    this.w = this.read();
  }

  get wallet(): TrialWallet {
    return this.w;
  }

  /** Đổi ví bằng [f] rồi ghi ngay; trả ví mới. */
  update(f: (w: TrialWallet) => TrialWallet): TrialWallet {
    this.w = f(this.w);
    try {
      this.storage?.setItem(TRIAL_KEY, JSON.stringify(this.w));
    } catch {
      // bị chặn / đầy → chỉ giữ trong bộ nhớ trang
    }
    return this.w;
  }

  /** Chọn giới tính lần đầu ở ví thử (R-NV-1/2 — như `setGender` của Flutter): chỉ ghi khi chưa có. */
  setGender(want: unknown): GenderResult {
    const r = chooseGender(this.w.gioi, want);
    if (r.ok) this.update((w) => ({ ...w, gioi: r.gender }));
    return r;
  }

  /** Đặt / đổi tên ở ví thử (R-NV-5/8 — như `setName` của Flutter): hợp lệ → ghi; lỗi → giữ tên cũ. */
  setName(want: unknown): KetQuaTen {
    const r = chonTen(this.w.ten, want);
    if (r.ok) this.update((w) => ({ ...w, ten: r.name }));
    return r;
  }

  /** Ghi **đã mở đầu** ở ví thử (R-LANG-4 — như `setIntro` của Flutter). */
  setIntro(): boolean {
    this.update((w) => ({ ...w, moDau: true }));
    return true;
  }

  /** Xoá sạch dữ liệu thử → ví mới (300). */
  reset(): void {
    try {
      this.storage?.removeItem(TRIAL_KEY);
    } catch {
      // bị chặn → bỏ qua
    }
    this.w = newTrial();
  }

  private read(): TrialWallet {
    try {
      const raw = this.storage?.getItem(TRIAL_KEY);
      return raw ? parseTrial(JSON.parse(raw)) : newTrial();
    } catch {
      return newTrial();
    }
  }
}

/** `localStorage` của trang; truy cập bị chặn → `null`. */
function browserStorage(): KeyValue | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Mở kho thử của trang (gọi một lần lúc tải, khi không có Flutter): `?tien=xoa` → xoá, `?tien=<số>` → đặt số dư, rồi
 * bỏ tham số khỏi URL (tải lại không làm lại). Báo một dòng Console (quyết định 3 — không nhãn trên màn).
 */
export function openTrialStore(): TrialStore {
  const store = new TrialStore(browserStorage());
  const coins = wantsCoins(location.search);
  const diem = wantsDiem(location.search);
  if (wantsReset(location.search) || coins !== null || diem !== null) {
    if (wantsReset(location.search)) store.reset();
    else if (coins !== null) store.update((w) => ({ ...w, coins })); // nạp thử để mua sắm — giữ mọi dữ liệu khác
    if (diem !== null) store.update((w) => setTrialDiem(w, diem, Date.now())); // mọi quỹ điểm thử = n, để thử đổi quà (R-DIEM-4)
    const q = new URLSearchParams(location.search);
    q.delete('tien');
    q.delete('diem');
    const s = q.toString();
    history.replaceState(history.state, '', `${location.pathname}${s ? `?${s}` : ''}${location.hash}`);
  }
  console.info('Văn tiền: chế độ thử (lưu trong trình duyệt) — mở lại với ?tien=xoa để xoá dữ liệu thử');
  return store;
}
