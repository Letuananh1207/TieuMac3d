/**
 * Chặn chữ vỡ mã (mojibake): file UTF-8 bị đọc nhầm bảng mã cp1252 rồi ghi lại (vd. PowerShell 5.1 `Get-Content` không
 * `-Encoding utf8`) → "Đang" thành "Ä ang", "—" thành "â€”". Đã gặp ở hộp "Rời ván?" (tuVungTro.ts) và caBoi.ts (2026-12-05).
 */
import { describe, expect, it } from 'vitest';

/** mọi file mã / CSS của web/src (trừ font sinh tự động) — nội dung thô */
const FILE = import.meta.glob(['./**/*.{ts,css}', '!./fonts/**', '!./khongVoChu.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
/** dấu hiệu chữ Việt / dấu câu UTF-8 bị đọc thành cp1252 */
const VO = /Ã[ -¿]|á»|áº|Ä‘|Æ°|â€/;

describe('không chữ vỡ mã trong web/src', () => {
  it('mọi file .ts / .css không chứa chuỗi mojibake', () => {
    expect(Object.keys(FILE).length).toBeGreaterThan(100);
    const loi = Object.keys(FILE).filter((p) => VO.test(FILE[p]));
    expect(loi).toEqual([]);
  });
});
