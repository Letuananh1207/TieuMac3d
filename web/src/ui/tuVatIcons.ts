/** Hình nét của học từ vật (R-VAT-2/3/4/6): loa, micro, sao "đã nói được", dấu ✓ — khung 24, vẽ bằng `svgIcon` (decorIcons.ts). */
import type { SvgNode } from './decorIcons';

const path = (d: string): SvgNode => ['path', { d }];

/** loa có sóng (bong bóng, nút nghe) — tô đặc thân loa */
export const ICON_LOA: readonly SvgNode[] = [
  ['path', { d: 'M4 9.5h3.2L12 5.5v13l-4.8-4H4z', fill: 'currentColor', stroke: 'none' }],
  path('M15.2 9.2a4 4 0 0 1 0 5.6'),
  path('M17.8 6.8a7.4 7.4 0 0 1 0 10.4'),
];
/** loa nút nghe 3 trạng thái (thiết kế 2026-12-02.3 `NutLoa-trang-thai`): thân đặc + hai sóng */
export const ICON_LOA_NUT: readonly SvgNode[] = [
  ['path', { d: 'M4 9h4l5-4v14l-5-4H4z', fill: 'currentColor' }],
  ['path', { d: 'M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.2', 'stroke-linecap': 'round' }],
];
/** loa gạch — "Không có âm" */
export const ICON_LOA_GACH: readonly SvgNode[] = [
  ['path', { d: 'M4 9h4l5-4v14l-5-4H4z', fill: 'currentColor' }],
  ['path', { d: 'M16.5 9.5l5 5M21.5 9.5l-5 5', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.2', 'stroke-linecap': 'round' }],
];
/** micro (thanh Nói theo) */
export const ICON_MIC: readonly SvgNode[] = [['rect', { x: '9', y: '3.5', width: '6', height: '11', rx: '3' }], path('M5.5 11.5a6.5 6.5 0 0 0 13 0'), path('M12 18v3')];
/** sao "đã nói được" — tô đặc */
export const ICON_SAO: readonly SvgNode[] = [['path', { d: 'M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.5l6-.8z', fill: 'currentColor', stroke: 'none' }]];
/** dấu ✓ (dấu son, dấu đạt) */
export const ICON_DAT: readonly SvgNode[] = [path('M5.5 12.5l4.2 4.2 8.8-9.4')];
