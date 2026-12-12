import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NhiemVu } from './nhiemVu';
import type { ThoaiTrungCb, ThoaiTrungMo } from './ui/thoaiTrung';
import { nvMoi, type NhiemVuLuu } from './zones/nhiemVu/luu';
import { su } from './zones/truyen/hoi1';

/** Khung thoại tiếng Trung / Nghe thanh giả: ghi lần mở để bấm thay người chơi. */
const trung: { o: ThoaiTrungMo; cb: ThoaiTrungCb }[] = [];
const nghe: { o: { luot: () => unknown }; cb: { xong: (chon: number[]) => void } }[] = [];
vi.mock('./ui/thoaiTrung', () => ({
  ThoaiTrung: class {
    mo(o: ThoaiTrungMo, cb: ThoaiTrungCb): void {
      trung.push({ o, cb });
    }
  },
}));
vi.mock('./ui/ngheThanh', () => ({
  moNgheThanh: (o: { luot: () => unknown }, cb: { xong: (chon: number[]) => void }) => {
    o.luot();
    nghe.push({ o, cb });
  },
}));
vi.mock('./ui/amTu', () => ({ phatAm: () => {} }));
vi.mock('./bridge/nhiemVuBridge', () => ({ getNhiemVu: () => Promise.resolve(null) }));
vi.stubGlobal('window', { setTimeout: (f: () => void) => (f(), 0) });

const { Truyen } = await import('./truyen');

const cuoi = <T,>(a: readonly T[]): T | undefined => a[a.length - 1];

const lam = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

function tao(luu: NhiemVuLuu, canh = 'tong-mon') {
  const nv = { luu, td: { bai: new Set<string>() }, ap: () => Promise.resolve(true), lamMoi: () => Promise.resolve() } as unknown as NhiemVu;
  const chuong: unknown[] = [];
  const di: string[] = [];
  const t = new Truyen({
    canh,
    nv,
    open: () => {},
    say: () => {},
    ten: (n) => n,
    moThuong: () => {},
    vaoLop: () => {},
    theCanh: (_the, xong) => xong(),
    theChuong: () => {},
    ban: () => false,
    noiTrung: () => {},
    xung: (s) => s,
    tenMinh: () => null,
    bonChuong: (x) => chuong.push(x),
    haiChuong: () => {},
    huyHieu: () => {},
    diCanh: (c) => di.push(c),
  });
  return { t, chuong, di };
}

beforeEach(() => {
  trung.length = 0;
  nghe.length = 0;
});

describe('Truyen — mở lại cảnh / đi sau cảnh', () => {
  it('R-TRUYEN-5 (L-?1): Lễ Bốn Chuông — xong Chuông Rùa, Esc giữa câu hỏi, nói lại với Ninh → làm tiếp phần dở (không về 0/4)', async () => {
    const { t, chuong } = tao({ ...nvMoi(), su: ['an-bon-thanh', 'to-hu'].map(su) });
    expect(t.moTai('ninh')).toBe(true);
    expect(cuoi(trung)?.o.ma).toBe('le-chuong-0');
    cuoi(trung)?.cb.het(); // hết lời mở → Chuông Rùa (Nghe thanh)
    await lam();
    cuoi(nghe)?.cb.xong([1, 2, 3, 4]);
    expect(cuoi(trung)?.o.ma).toBe('le-chuong-2'); // Chuông Sóng / Chép / Thác
    cuoi(trung)?.cb.dong(); // Esc giữa câu hỏi
    const truoc = cuoi(chuong);
    expect(t.moTai('ninh')).toBe(true);
    expect(cuoi(trung)?.o.ma).toBe('le-chuong-2');
    expect(nghe).toHaveLength(1);
    expect(cuoi(chuong)).toEqual(truoc); // cụm chuông giữ Rùa đã xong
  });

  it('R-TRUYEN-5 (L-?1): hết cảnh cá chép ("Ra bến đò") → đi thẳng tới Học Viện', async () => {
    const { t, di } = tao({ ...nvMoi(), su: [su('nguoi-buon')] }, 'lang-que');
    expect(t.moTai('truong-lang')).toBe(true);
    for (let i = 0; i < 4 && !di.length; i++) {
      cuoi(trung)?.cb.het(); // thoại → thẻ cá chép đồng (tự qua) → thoại → hết cảnh
      await lam();
    }
    expect(di).toEqual(['tong-mon']);
  });
});
