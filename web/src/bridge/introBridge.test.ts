import { describe, expect, it } from 'vitest';
import { TrialStore } from './browserStore';
import { parseProgress } from './flutterBridge';

describe('cầu nối mở đầu (R-LANG-4)', () => {
  it('R-LANG-4: getProgress đọc intro; Flutter bản cũ không gửi → đã mở đầu', () => {
    expect(parseProgress({ lessons: [], words: [], intro: false })?.intro).toBe(false);
    expect(parseProgress({ lessons: [], words: [] })?.intro).toBe(true);
  });

  it('R-LANG-4: ví thử — setIntro ghi đã mở đầu', () => {
    const store = new TrialStore(null);
    expect(store.wallet.moDau).toBe(false);
    expect(store.setIntro()).toBe(true);
    expect(store.wallet.moDau).toBe(true);
  });
});
