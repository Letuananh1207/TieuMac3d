import * as THREE from 'three';
import { conGiapUrl, nhipNho, quangAlpha } from './conGiap';
import { markDynamic } from './merge';
import type { SundialZodiacSpec } from './spec';

/**
 * Hình con giáp lơ lửng trên đỉnh nhật quỹ (R-HUD-6, V-256): một `THREE.Sprite` (luôn quay về camera, +1 draw call), ảnh nét
 * sáng alpha = độ sáng → hoà trộn cộng, không ghi chiều sâu, không sương, không theo đèn (sáng rõ cả ngày lẫn đêm; `apGio`
 * bỏ qua vật liệu cộng). Ban ngày thêm quầng tròn sẫm mờ phía sau (`quangSam` — nét sáng nổi trên trời / núi sáng; +1 draw call,
 * đêm mờ dần rồi ẩn theo `userData.dayOpacity` ở `apGio`). Chỉ nạp ảnh của canh giờ đang hiện; đổi canh mới nạp ảnh khác. Trả hàm đặt canh giờ (0 = Tý … 11 = Hợi).
 */
export function hinhConGiap(g: THREE.Object3D, z: SundialZodiacSpec, updaters: ((dt: number) => void)[]): (chi: number) => void {
  if (!z.enabled) return () => {};
  const mat = new THREE.SpriteMaterial({
    transparent: true,
    opacity: z.opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.setScalar(z.size);
  sprite.position.y = z.height;
  sprite.visible = false; // hiện khi ảnh nạp xong
  sprite.renderOrder = 10; // vẽ sau vật trong suốt khác (lớp cảnh xa / núi / mây 1…2+) và sau quầng sẫm (9)
  markDynamic(sprite);
  g.add(sprite);
  const halo = quangSam(z);
  if (halo) g.add(halo);
  let t = 0;
  updaters.push((dt) => {
    t += dt;
    sprite.position.y = z.height + nhipNho(t, z.bob, z.bobPeriod);
    if (halo) halo.position.y = sprite.position.y;
  });
  let chi = -1;
  return (c) => {
    if (c === chi || typeof createImageBitmap === 'undefined') return; // test Node: không có ảnh
    chi = c;
    const url = conGiapUrl(c, z.imageSize);
    // fetch + createImageBitmap: giải mã ngoài luồng chính, không đợi phần tử <img> (chụp headless thời gian ảo cũng kịp)
    fetch(url)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))
      .then((bmp) => {
        if (chi !== c) return void bmp.close(); // giờ đã sang canh khác trong lúc nạp
        const tex = new THREE.Texture(bmp);
        tex.flipY = false; // ImageBitmap không lật lúc tải lên → lật bằng ma trận uv
        tex.repeat.y = -1;
        tex.offset.y = 1;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        mat.map?.dispose();
        mat.map = tex;
        mat.needsUpdate = true;
        sprite.visible = true;
        if (halo) halo.visible = true; // quầng hiện cùng hình (trước đó ẩn — không có đốm sẫm trơ trọi)
      })
      .catch(() => console.warn(`con giáp: không nạp được ${url}`)); // thiếu ảnh → nhật quỹ vẫn như cũ, không hình
  };
}

/** cạnh ảnh quầng (px) — mềm, nhỏ là đủ */
const QUANG_PX = 64;

/**
 * Quầng tròn sẫm mờ sau con giáp (chỉ ban ngày): sprite hoà trộn thường, ảnh tròn sinh trong code (`quangAlpha` → DataTexture,
 * không ảnh mới; alpha đậm ở tâm → 0 ở mép, nhân `haloOpacity`), màu `haloColor`. `userData.dayOpacity` → `apGio` làm mờ theo
 * mức đêm, đêm hẳn ẩn (material.visible). Ẩn (object.visible) tới khi ảnh con giáp nạp xong. `haloOpacity` ≤ 0 → không quầng.
 */
function quangSam(z: SundialZodiacSpec): THREE.Sprite | null {
  if (z.haloOpacity <= 0 || z.haloSize <= 0) return null;
  const tex = new THREE.DataTexture(quangAlpha(QUANG_PX), QUANG_PX, QUANG_PX);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    color: z.haloColor,
    transparent: true,
    opacity: z.haloOpacity,
    depthWrite: false,
    fog: false,
  });
  mat.userData.dayOpacity = z.haloOpacity;
  const halo = new THREE.Sprite(mat);
  halo.scale.setScalar(z.haloSize);
  halo.visible = false;
  halo.position.y = z.height;
  halo.renderOrder = 9; // sau lớp cảnh xa / mây trong suốt (không bị vẽ đè), trước nét sáng cộng (10)
  markDynamic(halo);
  return halo;
}
