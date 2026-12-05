import { describe, expect, it } from 'vitest';
import { LOOK_DIST } from './dongTac';
import { NPC_TALK_DIST } from './npc';
import { NHIN_TRE, NHIN_VAO } from './npcSong';
import { CUI_MAX, coLiec, gocCui, NGANG_MAX, TAM_NHIN } from './tamNhin';

describe('Tầm phản ứng NPC với người chơi — một chỗ chung (R-NPC-1, V-339)', () => {
  it('R-NPC-1: liếc từ 8 m, quay thân dưới 5 m, quay về từ 6 m; nút "Nói chuyện" giữ 2,5 m', () => {
    expect(TAM_NHIN).toEqual({ liec: 8, quay: 5, quayVe: 6, noi: 2.5 });
    expect(NHIN_VAO).toBe(TAM_NHIN.quay);
    expect(NHIN_VAO + NHIN_TRE).toBe(TAM_NHIN.quayVe);
    expect(LOOK_DIST).toBe(TAM_NHIN.liec);
    expect(NPC_TALK_DIST).toBe(TAM_NHIN.noi);
  });

  it('R-NPC-1: liếc có trễ — vào dưới 8 m, ra từ 9 m; đang thoại luôn liếc', () => {
    expect(coLiec(false, 7.9)).toBe(true);
    expect(coLiec(false, 8.1)).toBe(false);
    expect(coLiec(true, 8.8)).toBe(true);
    expect(coLiec(true, 9)).toBe(false);
    expect(coLiec(false, 30, true)).toBe(true);
  });

  it('R-NPC-1: cúi theo chênh cao — atan(chênh / khoảng cách), kẹp cúi 25° / ngẩng 15°', () => {
    expect(gocCui(1.55, 1.55, 3)).toBeCloseTo(0, 9);
    expect(gocCui(2.55, 1.55, 3)).toBeCloseTo(Math.atan(1 / 3), 9);
    expect(gocCui(3, 1.55, 1)).toBe(CUI_MAX);
    expect(gocCui(0.5, 1.55, 1)).toBe(-NGANG_MAX);
    // đứng sát (d → 0) không chia cho 0
    expect(Number.isFinite(gocCui(2, 1.55, 0))).toBe(true);
  });
});
