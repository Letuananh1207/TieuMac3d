// Kiểu tối thiểu cho test đọc file nguồn và vite.config.ts (vitest chạy trên Node; dự án không cài @types/node).
declare module 'node:fs' {
  export function readFileSync(path: URL | string, encoding: 'utf8'): string;
  export function readFileSync(path: URL | string): Uint8Array;
  export function statSync(path: URL | string): { size: number };
  export function readdirSync(path: URL | string): string[];
  export function existsSync(path: URL | string): boolean;
  export function realpathSync(path: URL | string): string;
}
declare module 'node:fs' {
  /** không mã hoá → bytes (Buffer của Node là Uint8Array) */
  export function readFileSync(path: URL | string): Uint8Array;
}
// subset-font (devDependency đã ghim, scripts/subset-han.mjs) — test font L-51 đọc bảng mã chữ của file woff2.
declare module 'subset-font' {
  export default function subsetFont(
    font: Uint8Array,
    text: string,
    opt?: { targetFormat?: 'sfnt' | 'woff' | 'woff2' | 'truetype' },
  ): Promise<Uint8Array>;
}
