import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HOME_SCENE, loadScene } from './scene/loadSpec';
import { cuonView } from './zones/cuonMuc';
import { DIALOGS } from './zones/dialogs';
import { gameGuide } from './zones/gameGuides';

// V-206 (người dùng 2026-11-22): chỉ còn hai nguồn học — lớp học ở trấn (đang dựng) + từ gắn vào vật. Mọi luồng học ở các map bỏ.
describe('Hai nguồn học (R-VUNG-1, R-VUNG-2)', () => {
  const tran = loadScene(HOME_SCENE).spec;
  const truc = loadScene('rung-truc').spec;

  it('R-VUNG-1: không còn thầy Trúc Lão, văn nhân Lưu Thương, bàn Đấu chữ, bảng nhiệm vụ; cuộn Tĩnh toạ không có mục học / ôn', () => {
    const ids = [...tran.npcs, ...truc.npcs].map((n) => n.id as string);
    for (const gone of ['truc-lao', 'thi-ong', 'tu-tai', 'tai-nu']) expect(ids).not.toContain(gone);
    expect(tran.gameTables.map((t) => t.kind as string)).not.toContain('dau-chu');
    expect(truc.miniGames.map((m) => m.kind as string)).not.toContain('luu-thuong');
    expect(tran.props.some((p) => p.kind === 'bang' && p.text === 'Nhiệm vụ hằng ngày')).toBe(false);
    expect(cuonView('x').tiles.every((t) => t.id === 'soon')).toBe(true);
    const texts = DIALOGS.flatMap((d) => d.lines.flatMap((l) => l.choices.map((c) => c.text))).join(' | ');
    expect(texts).not.toMatch(/Mượn sách|Học bài mới|Ôn từ|Hôm nay có việc gì|Dự tiệc/);
  });

  it('R-VUNG-2: chạm cảnh không mở bài học — không còn nút học nổi / bảng bài HTML (V-250), không bảng cách chơi trò đố từ', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    expect(html).not.toMatch(/id="learn"|id="lesson"/);
    expect(gameGuide('dau-chu')).toBeNull();
    expect(gameGuide('luu-thuong')).toBeNull();
  });
});
