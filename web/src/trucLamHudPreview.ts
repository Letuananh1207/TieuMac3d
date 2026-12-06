/**
 * Canvas 3D — HUD trò nhỏ Trúc Lâm (thiết kế 2026-11-16.13) dựng bằng đúng lớp HUD của app (`ui/mangHud.ts`,
 * `ui/danCamHud.ts`, `ui/bagPanel.ts`) với dữ liệu mẫu như artboard, để chụp so thiết kế. Chỉ trang thiết kế dùng, không vào app.
 * `?dang=hai-mang&hud=nut|nut-to|ban|ban-xong|tui|tui-trong|tui-<dung|nong|sach|phuc>[&chon=<ô>]`
 * · `?dang=dan-cam&hud=chon|bai|tu-do|theo-bai|ket-qua` · `&may` = bản máy tính (phím chữ nổi).
 */
import type * as THREE from 'three';
import './ui/toolbar.css';
import { BagPanel } from './ui/bagPanel';
import { DanCamHud, type DanNote } from './ui/danCamHud';
import { MangHud } from './ui/mangHud';
import { createPlayerCharacter } from './player/playerCharacter';
import { bagView, type BagTab } from './zones/tuiDo';
import { freshGarden } from './zones/vuon';
import { baiHsk12 } from './zones/giaoTrinh/hsk12';
import { chungChiDaCo } from './zones/lopHocView';
import { theTienDo } from './zones/lopVungView';

export function addTrucLamHudPreview(params: URLSearchParams, camera: THREE.Camera, groundAt: (x: number, z: number) => number): string | null {
  const hud = params.get('hud');
  const dang = params.get('dang');
  if (!hud) return null;
  if (params.has('may')) document.body.classList.add('ban-may');
  const nop = (): void => {};
  if (dang === 'hai-mang') {
    const m = new MangHud({ pick: nop, sell: nop, closeSell: nop });
    const [x, z] = (params.get('mang') ?? '').split(',').map(Number);
    if (hud.startsWith('nut') && Number.isFinite(x) && Number.isFinite(z)) {
      const big = hud === 'nut-to';
      m.setPick({ x, y: groundAt(x, z) + (big ? 1 : 0.55), z, big });
      const loop = (): void => {
        m.follow(camera);
        requestAnimationFrame(loop);
      };
      loop();
      m.setChip('Măng hôm nay · đã hái 5 / 14');
    } else if (hud.startsWith('ban')) {
      document.body.classList.add('mini-play');
      const done = hud === 'ban-xong';
      m.sell({
        rows: [
          { kind: 'mang', name: 'Măng', n: done ? 0 : 5, price: 3, sold: done },
          { kind: 'mang-to', name: 'Măng to', n: done ? 0 : 1, price: 8, sold: done },
        ],
        all: done ? 0 : 23,
      });
    } else if (hud.startsWith('tui')) {
      // tui · tui-trong: tab Nông sản có măng; tui-dung|nong|sach|phuc: đủ ngăn mẫu (V-164 phân loại kiểu 摩尔); &chon=<mã ô>
      const bag = new BagPanel(nop, () => createPlayerCharacter(params.get('nhan-vat')));
      const full = hud.length > 4 && hud !== 'tui-trong';
      const garden = full ? { ...freshGarden(), seeds: { cai: 9, ngo: 4, tra: 2 }, barn: { cai: 15, bi: 5, dua: 8 } } : null;
      const farm = full ? { trung: 3, 'co-kho': 2, 'thuc-an-ca': 4 } : null;
      // tui-sach: Sổ tiến độ HSK (thiết kế 2026-12-06.4 `TuiDo-so-tien-do-doc`): HSK 1 bài 1–3 có Ấn trúc, HSK 2 chưa học + chứng chỉ HSK 1
      const k = { registered: [1], exams: { '1': { passDay: 20414, best: 26, failDay: -1 } }, stamps: ['h1-01', 'h1-02', 'h1-03'] };
      const sach = hud === 'tui-sach' ? { certs: chungChiDaCo(k), tienDo: theTienDo({ ...k, exams: {} }, new Set(baiHsk12(1).slice(0, 4).flatMap((b) => b.tu))), soTu: '46/500' } : {};
      bag.render(bagView({ garden, coins: full ? 12000 : 1280, farm, forest: hud === 'tui-trong' ? {} : { mang: 5, 'mang-to': 1 }, ...sach }));
      const tab = (full ? hud.slice(4) : 'nong') as BagTab;
      const pick = params.get('chon') ?? (hud === 'tui' ? 'mang-to' : null);
      bag.show(true);
      bag.showTab(tab, pick);
    }
    return `HUD Hái măng: ${hud}`;
  }
  if (dang === 'dan-cam') {
    document.body.classList.add('mini-play');
    const d = new DanCamHud({ free: nop, songs: nop, stand: nop, back: nop, song: nop, pluck: nop, lane: nop, pause: nop, again: nop });
    if (hud === 'chon') d.render({ mode: 'chon' });
    else if (hud === 'bai')
      d.render({
        mode: 'bai',
        songs: [
          { id: 'suoi-truc', name: 'Suối trúc', len: '0:45', best: 'Thanh nhã' },
          { id: 'mua-mang', name: 'Mưa măng', len: '0:52' },
          { id: 'trang-tren-go', name: 'Trăng trên gò', len: '1:00', best: 'Tri âm' },
        ],
      });
    else if (hud === 'tu-do') {
      d.render({ mode: 'tudo' });
      d.glow(1, 2);
    } else if (hud === 'theo-bai') {
      d.render({ mode: 'theo', name: 'Suối trúc', hay: 9, duoc: 2, progress: 0.4, paused: false });
      const notes: DanNote[] = [
        { lane: 1, k: 0.22, mark: undefined },
        { lane: 3, k: 0.52, mark: undefined },
        { lane: 0, k: 0.77, mark: undefined },
        { lane: 4, k: 0.95, mark: null },
      ];
      d.frame(notes);
      d.judge(2, 'hay');
      window.setInterval(() => d.judge(2, 'hay'), 450); // giữ chữ "Hay" để chụp
    } else
      d.render({ mode: 'ketqua', name: 'Suối trúc', rank: 'Tri âm', pct: 92, hay: 21, duoc: 3, miss: 1, reward: { game: 'dan-cam', text: '+3 Nốt nhạc', off: false, du: null, phu: null } });
    return `HUD Đàn cầm: ${hud}`;
  }
  return null;
}
