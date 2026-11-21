import { describe, expect, it } from 'vitest';
import { BaoQuat } from './baoQuat';

function setup() {
  const who = { root: { visible: true } };
  const calls: boolean[] = [];
  return { who, calls, bq: new BaoQuat(who, { decorView: (on) => calls.push(on) }) };
}

describe('BaoQuat (V-147): ẩn người + camera bao quát', () => {
  it('bật nguồn → ẩn người, camera vào; tắt → hiện lại, camera ra', () => {
    const { who, calls, bq } = setup();
    bq.set('kho-nong', true);
    expect(who.root.visible).toBe(false);
    expect(bq.active).toBe(true);
    bq.set('kho-nong', false);
    expect(who.root.visible).toBe(true);
    expect(calls).toEqual([true, false]);
  });
  it('gọi lặp cùng giá trị mỗi khung không vào / ra thêm', () => {
    const { calls, bq } = setup();
    bq.set('kho-nong', true);
    bq.set('kho-nong', true);
    bq.set('kho-nong', false);
    bq.set('kho-nong', false);
    expect(calls).toEqual([true, false]);
  });
  it('hai nguồn: chỉ ra khi nguồn cuối tắt', () => {
    const { who, calls, bq } = setup();
    bq.set('trang-tri', true);
    bq.set('kho-nong', true);
    bq.set('trang-tri', false);
    expect(who.root.visible).toBe(false);
    bq.set('kho-nong', false);
    expect(who.root.visible).toBe(true);
    expect(calls).toEqual([true, false]);
  });
  it('V-191: vào → ẩn cây quanh vùng, đo phần màn bị che đưa camera; ra → trả cây', () => {
    const who = { root: { visible: true } };
    const cam: { decorView: (on: boolean) => void; overviewCover?: { top: number; bottom: number } } = { decorView: () => {} };
    const boxes: unknown[] = [];
    let kept = 0;
    const view = { center: [0, 0], half: [5, 5] } as never;
    const bq = new BaoQuat(who, cam, () => view, {
      trees: { set: (b) => boxes.push(b), keep: () => kept++ },
      cover: () => ({ top: 0.1, bottom: 0.2 }),
    });
    bq.update(0.016); // chưa bật: không làm gì
    expect(kept).toBe(0);
    bq.set('trang-tri', true);
    bq.update(0.016);
    expect(cam.overviewCover).toEqual({ top: 0.1, bottom: 0.2 });
    expect(kept).toBe(1);
    bq.set('trang-tri', false);
    expect(boxes).toEqual([view, null]);
  });
});

