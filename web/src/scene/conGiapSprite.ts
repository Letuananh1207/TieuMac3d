import * as THREE from 'three';
import { conGiapUrl, nhipNho } from './conGiap';
import { markDynamic } from './merge';
import type { SundialZodiacSpec } from './spec';

/**
 * Hình con giáp lơ lửng trên đỉnh nhật quỹ (R-HUD-6, V-256): một `THREE.Sprite` (luôn quay về camera, +1 draw call), ảnh nét
 * sáng alpha = độ sáng → hoà trộn cộng, không ghi chiều sâu, không sương, không theo đèn (sáng rõ cả ngày lẫn đêm; `apGio`
 * bỏ qua vật liệu cộng). Chỉ nạp ảnh của canh giờ đang hiện; đổi canh mới nạp ảnh khác. Trả hàm đặt canh giờ (0 = Tý … 11 = Hợi).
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
  sprite.renderOrder = 2; // vẽ sau vật trong suốt khác của nhật quỹ
  markDynamic(sprite);
  g.add(sprite);
  let t = 0;
  updaters.push((dt) => {
    t += dt;
    sprite.position.y = z.height + nhipNho(t, z.bob, z.bobPeriod);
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
      })
      .catch(() => console.warn(`con giáp: không nạp được ${url}`)); // thiếu ảnh → nhật quỹ vẫn như cũ, không hình
  };
}
