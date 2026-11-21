// Sinh bởi web/scripts/hinh.mjs từ design/icons/hinh.json — không sửa tay (`npm run hinh`).
// Ảnh ở public/hinh/ (đường dẫn tương đối — chạy được trong WebView localhost và trình duyệt).

/** Mã hình → cỡ có sẵn (cỡ đầu = `<mã>.webp`, cỡ khác `<mã>@<cỡ>.webp`) và đợt vẽ. */
export const HINH = {
  'ban-do': { co: [160], dot: 1 },
  've-nha': { co: [160], dot: 1 },
  'bieu-cam': { co: [160], dot: 1 },
  'tui-do': { co: [160], dot: 1 },
  'nhiem-vu': { co: [160], dot: 1 },
  'nhay': { co: [160], dot: 1 },
  'nhay-nut': { co: [160], dot: 1 },
  'chao': { co: [160], dot: 1 },
  'chao-nut': { co: [160], dot: 1 },
  'ngoi-on': { co: [160], dot: 1 },
  'ngoi-on-nut': { co: [160], dot: 1 },
  'tro-chuyen': { co: [160], dot: 1 },
  'trang-tri': { co: [160], dot: 1 },
  'doc-sach': { co: [160], dot: 1 },
  'doc-sach-nut': { co: [160], dot: 1 },
  'ngoi': { co: [160], dot: 2 },
  'ra-san': { co: [160], dot: 2 },
  'xem-bang': { co: [160], dot: 2 },
  'vao-tiem': { co: [160], dot: 2 },
  'vao-hoc': { co: [160], dot: 2 },
  'gieo': { co: [160], dot: 2 },
  'tuoi': { co: [160], dot: 2 },
  'thu': { co: [160], dot: 2 },
  'mo-o': { co: [160], dot: 2 },
  'ban': { co: [160], dot: 2 },
  'vay-tay': { co: [160], dot: 2 },
  'vay-tay-mat': { co: [160], dot: 2 },
  'chap-tay': { co: [160], dot: 2 },
  'chap-tay-mat': { co: [160], dot: 2 },
  'vo-tay': { co: [160], dot: 2 },
  'vo-tay-mat': { co: [160], dot: 2 },
  'cuoi': { co: [160], dot: 2 },
  'cuoi-mat': { co: [160], dot: 2 },
  'nhay-mung': { co: [160], dot: 2 },
  'nhay-mung-mat': { co: [160], dot: 2 },
  'suy-nghi': { co: [160], dot: 2 },
  'suy-nghi-mat': { co: [160], dot: 2 },
  'ngoi-nghi': { co: [160], dot: 2 },
  'ngoi-nghi-mat': { co: [160], dot: 2 },
  'cua-hang-nong': { co: [160], dot: 3 },
  'kho-nong': { co: [160], dot: 3 },
  'tu-7231': { co: [160], dot: 'hsk-01' },
  'tu-516b': { co: [160], dot: 'hsk-01' },
  'tu-7238-7238': { co: [160], dot: 'hsk-01' },
  'tu-676f-5b50': { co: [160], dot: 'hsk-01' },
  'tu-5317-4eac': { co: [160], dot: 'hsk-01' },
  'tu-672c': { co: [160], dot: 'hsk-01' },
  'tu-4e0d': { co: [160], dot: 'hsk-01' },
  'tu-4e0d-5ba2-6c14': { co: [160], dot: 'hsk-01' },
  'tu-83dc': { co: [160], dot: 'hsk-01' },
  'tu-8336': { co: [160], dot: 'hsk-01' },
} as const;

export type HinhId = keyof typeof HINH;

/** Hình từ vựng HSK (nhóm `tu-vung`, mã `tu-<mã điểm>` như `tenTepAm`) — không nạp sẵn, tải khi tạo `<img>`. */
export const HINH_TU: readonly HinhId[] = [
  'tu-7231',
  'tu-516b',
  'tu-7238-7238',
  'tu-676f-5b50',
  'tu-5317-4eac',
  'tu-672c',
  'tu-4e0d',
  'tu-4e0d-5ba2-6c14',
  'tu-83dc',
  'tu-8336',
];

/** Mã hình giao diện theo đợt (đợt 1 nạp sẵn trong màn tải). */
export const HINH_DOT: Readonly<Record<number, readonly HinhId[]>> = {
  1: ['ban-do', 've-nha', 'bieu-cam', 'tui-do', 'nhiem-vu', 'nhay', 'nhay-nut', 'chao', 'chao-nut', 'ngoi-on', 'ngoi-on-nut', 'tro-chuyen', 'trang-tri', 'doc-sach', 'doc-sach-nut'],
  2: ['ngoi', 'ra-san', 'xem-bang', 'vao-tiem', 'vao-hoc', 'gieo', 'tuoi', 'thu', 'mo-o', 'ban', 'vay-tay', 'vay-tay-mat', 'chap-tay', 'chap-tay-mat', 'vo-tay', 'vo-tay-mat', 'cuoi', 'cuoi-mat', 'nhay-mung', 'nhay-mung-mat', 'suy-nghi', 'suy-nghi-mat', 'ngoi-nghi', 'ngoi-nghi-mat'],
  3: ['cua-hang-nong', 'kho-nong'],
};

/** Đường dẫn ảnh; `co` không có sẵn → cỡ gần nhất lớn hơn (hoặc lớn nhất). */
export function hinhUrl(id: HinhId, co?: number): string {
  const sizes: readonly number[] = HINH[id].co;
  const pick = co === undefined ? sizes[0] : (sizes.filter((s) => s >= co).sort((a, b) => a - b)[0] ?? Math.max(...sizes));
  return pick === sizes[0] ? `./hinh/${id}.webp` : `./hinh/${id}@${pick}.webp`;
}
