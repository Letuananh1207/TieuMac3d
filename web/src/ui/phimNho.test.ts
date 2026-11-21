import { beforeAll, describe, expect, it, vi } from 'vitest';
import { PHIM_NUT, nhanNut, type PhimNutId } from '../zones/phimNut';

/** Phần tử giả tối thiểu (vitest chạy môi trường node, không DOM). */
class FakeEl {
  className = '';
  textContent = '';
  children: FakeEl[] = [];
  attrs: Record<string, string> = {};
  classList = { add: (c: string) => void (this.className += ` ${c}`), contains: (c: string) => this.className.split(/\s+/).includes(c) };
  setAttribute(k: string, v: string): void {
    this.attrs[k] = v;
  }
  getAttribute(k: string): string | undefined {
    return this.attrs[k];
  }
  append(...n: FakeEl[]): void {
    this.children.push(...n);
  }
}

let ganPhim: typeof import('./phimNho').ganPhim;
beforeAll(async () => {
  vi.stubGlobal('document', { createElement: () => new FakeEl() });
  ({ ganPhim } = await import('./phimNho'));
});

describe('component ô phím (R-DIEU-9)', () => {
  it('mỗi hành động có phím → nút có ô phím đúng chữ của bảng phân phím, ẩn với trình đọc màn hình', () => {
    for (const id of Object.keys(PHIM_NUT) as PhimNutId[]) {
      const nut = new FakeEl();
      const k = ganPhim(nut as unknown as HTMLElement, id) as unknown as FakeEl;
      expect(nut.children).toContain(k);
      expect(k.textContent).toBe(nhanNut(id));
      expect(k.className).toContain('phim-o');
      expect(k.getAttribute('aria-hidden')).toBe('true');
      expect(nut.classList.contains('co-phim')).toBe(true);
    }
  });
  it('góc phải có lớp phim-tp; mặc định trên-trái', () => {
    const nut = new FakeEl() as unknown as HTMLElement;
    expect((ganPhim(nut, 'dong', 'tp') as unknown as FakeEl).className).toContain('phim-tp');
    expect((ganPhim(nut, 'dong') as unknown as FakeEl).className).not.toContain('phim-tp');
  });
});
