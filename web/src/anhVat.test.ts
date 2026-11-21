import { describe, expect, it } from 'vitest';
import { ANH_VAT_KEY, AnhVat, type KhoAnh } from './anhVat';

const V = { x: 0, z: 0, ground: 0, top: 2, r: 1 };

function setup(chup: (n: number) => string | null, saved: Record<string, string> = {}) {
  const store = new Map<string, string>([[ANH_VAT_KEY, JSON.stringify(saved)]]);
  const kho: KhoAnh = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, v) };
  const jobs: (() => void)[] = [];
  let n = 0;
  const a = new AnhVat(() => chup(++n), kho, (f) => void jobs.push(f));
  const run = (): void => {
    while (jobs.length) jobs.shift()!();
  };
  return { a, run, store, calls: () => n };
}

describe('ảnh minh hoạ = chính vật (R-VAT-3/6, V-153)', () => {
  it('R-VAT-3: gặp vật lần đầu → chụp một lần, ngoài khung (xếp hàng); gặp lại không chụp nữa', () => {
    const { a, run, calls } = setup(() => 'data:image/webp;base64,AA');
    a.want('鱼', V);
    a.want('鱼', V);
    expect(calls()).toBe(0); // chưa chụp trong khung đang chạy
    run();
    expect(calls()).toBe(1);
    expect(a.get('鱼')).toBe('data:image/webp;base64,AA');
    a.want('鱼', V);
    run();
    expect(calls()).toBe(1);
  });

  it('R-VAT-6: ảnh lưu trong máy → mở lại (cảnh khác) vẫn có, không chụp lại', () => {
    const first = setup(() => 'data:image/png;base64,BB');
    first.a.want('门', V);
    first.run();
    const saved = JSON.parse(first.store.get(ANH_VAT_KEY)!) as Record<string, string>;
    const again = setup(() => 'x', saved);
    expect(again.a.get('门')).toBe('data:image/png;base64,BB');
    again.a.want('门', V);
    again.run();
    expect(again.calls()).toBe(0);
  });

  it('R-VAT-3: chụp hỏng (không thấy vật) → không ảnh, không thử lại trong phiên', () => {
    const { a, run, calls } = setup(() => null);
    a.want('水', V);
    run();
    a.want('水', V);
    run();
    expect(calls()).toBe(1);
    expect(a.get('水')).toBeNull();
  });

  it('nhiều vật → mỗi lượt một vật, báo từng ảnh mới', () => {
    const { a, run } = setup((n) => `data:image/webp;base64,${n}`);
    const got: string[] = [];
    a.onChange((w) => got.push(w));
    a.want('鱼', V);
    a.want('门', V);
    run();
    expect(got).toEqual(['鱼', '门']);
  });
});
