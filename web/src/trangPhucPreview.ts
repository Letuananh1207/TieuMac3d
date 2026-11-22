/**
 * Canvas 3D `?dang=trang-phuc` — duyệt PoC tách nhân vật / mặc đồ (trang phục, kế hoạch `docs/tasks/2026-11-22-trang-phuc.md`
 * nhiệm vụ 5, quyết định 0007). Chỉ trang thiết kế. Hàng nhân vật chính (`nhan-vat.glb`, xương Mixamo, động tác code) đứng
 * cạnh nhau: **gốc** bên trái, các bộ mặc đồ bên phải. Tham số:
 * - `&mac=ao-giao-linh+non-la,ao-giao-linh,non-la` — mỗi nhóm (phẩy) một nhân vật mặc các món (cộng); mặc định như vậy;
 * - `&goc=truoc|trai|sau|phai|cheo` — góc camera quanh hàng (trái = bên trái của nhân vật); `&kc=<m>` khoảng cách; `&cao=<m>`;
 * - `&dong=dung|di|chay|nhay|ngoi|chao` — động tác (đi / chạy tại chỗ); `&bc=<biểu cảm>` (`zones/bieuCam.ts`); `&viec=<làm vườn>`;
 * - `&nhin=<i>` — nhìn gần nhân vật thứ i (0 = gốc), `&mot` — chỉ hiện nhân vật đó; `&t=<giây>` — giữ đúng thời điểm đó (chụp ảnh lặp lại được).
 * Bảng lỗi ghi số tam giác / draw call của từng nhân vật (vẽ thật: lưới gốc theo khoảng vẽ + món).
 */
import * as THREE from 'three';
import type { CharacterState } from './player/character';
import { RUN_SPEED, WALK_SPEED } from './player/controller';
import { loadGlbCharacter } from './player/glbCharacter';
import { genderModelUrl } from './player/playerCharacter';
import { genderFromUrl } from './zones/gioiTinh';
import { WORK_LEN, isWork } from './player/lamVuonDang';
import type { SceneSpec } from './scene/spec';
import { apDo } from './trangPhuc';
import { emoteById } from './zones/bieuCam';
import { outfitItem, type OutfitSlot } from './zones/trangPhuc';

type V3 = [number, number, number];
const CACH = 1.6;
const GOC: Record<string, number> = { truoc: 0, trai: Math.PI / 2, sau: Math.PI, phai: -Math.PI / 2, cheo: Math.PI / 5 };

/** Tam giác + draw call thật của một cây nhân vật (lưới hiện, theo khoảng vẽ / nhóm). */
export function demVe(root: THREE.Object3D): { tris: number; calls: number } {
  let tris = 0;
  let calls = 0;
  root.traverseVisible((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const g = m.geometry;
    const n = g.index?.count ?? g.getAttribute('position').count;
    if (g.groups.length && Array.isArray(m.material)) {
      calls += g.groups.length;
      tris += g.groups.reduce((a, gr) => a + Math.min(gr.count, n - gr.start), 0) / 3;
    } else {
      calls++;
      tris += Math.min(g.drawRange.count, n - g.drawRange.start) / 3;
    }
  });
  return { tris: Math.round(tris), calls };
}

export async function addTrangPhucPreview(
  scene: THREE.Scene,
  spec: SceneSpec,
  params: URLSearchParams,
  groundAt: (x: number, z: number) => number,
  view: (pos: V3, target: V3) => void,
): Promise<{ lines: string[] } | null> {
  if (params.get('dang') !== 'trang-phuc') return null;
  const lines: string[] = [];
  const gioi = genderFromUrl(`?${params}`) ?? 'nam'; // `&gioi=nu` — người chơi nữ (R-NV-4; chưa có model nữ → model nam)
  const url = genderModelUrl(gioi);
  if (!url) return { lines: ['trang-phuc: thiếu design/models/nhan-vat.glb'] };
  const bo = [[], ...(params.get('mac') ?? 'ao-giao-linh+non-la,ao-giao-linh,non-la').split(',').map((g) => g.split('+').filter((id) => outfitItem(id)))];
  // chỗ trống trước cổng trấn (lệch khỏi nhân vật chính của Canvas 3D ở `player.start`)
  const x0 = spec.player.start[0] + 3;
  const z0 = spec.player.start[1] - 8;
  const y0 = Number.isFinite(groundAt(x0, z0)) ? groundAt(x0, z0) : 0;
  const chars = await Promise.all(bo.map(() => loadGlbCharacter(url, { player: true, seed: 1.7 })));
  await Promise.all(
    chars.map((c, i) => {
      c.root.position.set(x0 + (i - (bo.length - 1) / 2) * CACH, y0, z0);
      scene.add(c.root);
      const mac: Partial<Record<OutfitSlot, string>> = {};
      for (const id of bo[i]) mac[outfitItem(id)!.slot] = id;
      return apDo(c, mac, gioi);
    }),
  );
  chars.forEach((c, i) => {
    const d = demVe(c.root);
    lines.push(`trang-phuc: ${bo[i].join(' + ') || 'gốc (Bộ nhập môn)'} — ${d.tris.toLocaleString('vi-VN')} tam giác · ${d.calls} draw call`);
  });

  const yaw = GOC[params.get('goc') ?? 'truoc'] ?? 0;
  // &nhin=<i> — nhìn gần nhân vật thứ i (0 = gốc)
  const nhin = params.has('nhin') ? Math.min(bo.length - 1, Math.max(0, Number(params.get('nhin')) || 0)) : -1;
  const cx = nhin >= 0 ? chars[nhin].root.position.x : x0;
  // &mot — chỉ hiện nhân vật đang nhìn (góc nghiêng không bị người bên cạnh che)
  if (nhin >= 0 && params.has('mot')) chars.forEach((c, i) => (c.root.visible = i === nhin));
  const kc = Number(params.get('kc')) || (nhin >= 0 ? 2.6 : 2.2 + bo.length * CACH * 0.9);
  const cao = Number(params.get('cao')) || 1.25;
  view([cx + Math.sin(yaw) * kc, y0 + cao + 0.35, z0 + Math.cos(yaw) * kc], [cx, y0 + cao - 0.2, z0]);

  const dong = params.get('dong') ?? 'dung';
  const em = emoteById(params.get('bc') ?? '');
  const viec = params.get('viec') ?? '';
  const tGiu = Number(params.get('t'));
  const giu = params.has('t') && Number.isFinite(tGiu);
  const mps = dong === 'di' ? WALK_SPEED : dong === 'chay' ? RUN_SPEED : 0;
  const state = (t: number): CharacterState => ({
    mps,
    air: dong === 'nhay',
    vy: 0,
    sit: dong === 'ngoi' || em?.sits ? 1 : 0,
    bow: dong === 'chao' || em?.asBow ? 1 : 0,
    idle: 0,
    emote: em && !em.asBow ? { id: em.id, t: em.sits ? t : t % (em.seconds + 0.8), len: em.seconds } : undefined,
    work: isWork(viec) ? { id: viec, t: t % (WORK_LEN[viec] + 0.6), len: WORK_LEN[viec] } : undefined,
  });
  if (giu) {
    // dựng đúng thời điểm t: chạy dồn từng bước 1/30 s (đà / pha bước như app)
    for (let t = 0; t < tGiu; t += 1 / 30) for (const c of chars) c.animate(1 / 30, mps / RUN_SPEED, state(t));
    return { lines };
  }
  let t = 0;
  const clock = new THREE.Clock();
  const tick = (): void => {
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt;
    for (const c of chars) c.animate(dt, mps / RUN_SPEED, state(t));
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return { lines };
}
