/**
 * Dấu hiệu chỗ chủ trò (V-264): **vòng cát sáng** dưới chân NPC (mỗi trò một màu) + vòng sóng âm Bãi Trai — gộp MỘT khối
 * (vòng mờ dần bằng alpha theo đỉnh, nhịp sáng chung) — và **bong bóng biểu tượng** nổi nhẹ trên đầu NPC: hình vẽ canvas
 * (không chữ — R-HUD-4), mỗi chỗ một sprite, ẩn khi người chơi xa (R-NPC-1, 35 m). Không shadow realtime.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { ChuTroKieu } from './chuTroSpec';
import { dayNightTag } from './materials';
import { markDynamic } from './merge';
import { makeCanvasTex } from './textures';

/** Một vòng sáng: tâm, bán kính đỉnh sáng, bề rộng nửa vòng, màu, độ đục đỉnh. */
export interface VongSang {
  x: number;
  y: number;
  z: number;
  r: number;
  w: number;
  color: string;
  a: number;
}

/** Bóng biểu tượng ẩn khi người chơi cách từ khoảng này (m) — như NPC (R-NPC-1). */
const AN_XA = 35;

/** Gộp các vòng sáng thành một khối trong suốt (alpha theo đỉnh: sáng ở bán kính `r`, mờ dần hai phía). */
export function vongSangMesh(list: readonly VongSang[]): { mesh: THREE.Mesh; update(dt: number): void } | null {
  if (!list.length) return null;
  const c = new THREE.Color();
  const geos = list.map((v) => {
    const g = new THREE.RingGeometry(Math.max(0.01, v.r - v.w), v.r + v.w, 40, 4);
    g.rotateX(-Math.PI / 2).translate(v.x, v.y, v.z);
    const pos = g.getAttribute('position');
    const col = new Float32Array(pos.count * 4);
    c.set(v.color);
    for (let i = 0; i < pos.count; i++) {
      const d = Math.hypot(pos.getX(i) - v.x, pos.getZ(i) - v.z);
      const t = Math.max(0, 1 - Math.abs(d - v.r) / v.w);
      col.set([c.r, c.g, c.b, v.a * t * t * (3 - 2 * t)], i * 4);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 4));
    g.deleteAttribute('uv');
    g.deleteAttribute('normal');
    return g;
  });
  const geo = mergeGeometries(geos)!;
  for (const g of geos) g.dispose();
  const mat = dayNightTag(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, opacity: 1 }), 'bo');
  mat.polygonOffset = true;
  mat.polygonOffsetFactor = -2;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 1;
  markDynamic(mesh);
  let t = 0;
  return {
    mesh,
    update(dt) {
      t += dt;
      mat.opacity = 0.78 + Math.sin(t * 2.2) * 0.22; // nhịp sáng chậm
    },
  };
}

/* ---------- bong bóng biểu tượng (canvas 256²) ---------- */

type Ve = (x: CanvasRenderingContext2D) => void;

function caChep(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, color: string): void {
  x.save();
  x.translate(cx, cy);
  x.scale(s, s);
  x.fillStyle = color;
  x.beginPath();
  x.ellipse(0, 0, 40, 24, 0, 0, Math.PI * 2);
  x.fill();
  x.beginPath(); // đuôi
  x.moveTo(34, 0);
  x.lineTo(66, -24);
  x.lineTo(60, 0);
  x.lineTo(66, 24);
  x.closePath();
  x.fill();
  x.fillStyle = '#ffffff';
  x.beginPath();
  x.arc(-20, -6, 8, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = '#1a120c';
  x.beginPath();
  x.arc(-22, -6, 4, 0, Math.PI * 2);
  x.fill();
  x.restore();
}

const VE: Record<ChuTroKieu, Ve> = {
  // cá chép vàng ngậm ô vuông trống
  'ben-cau': (x) => {
    caChep(x, 140, 120, 1.1, '#f2b33a');
    x.fillStyle = '#f7f1e3';
    x.strokeStyle = '#b89a6a';
    x.lineWidth = 4;
    x.beginPath();
    x.roundRect(60, 128, 44, 40, 6);
    x.fill();
    x.stroke();
  },
  // cá + mũi tên cong vào vòm hang
  'hang-ca': (x) => {
    x.fillStyle = '#8f9ca0';
    x.beginPath();
    x.arc(178, 150, 46, Math.PI, 0);
    x.lineTo(224, 178);
    x.lineTo(132, 178);
    x.closePath();
    x.fill();
    x.fillStyle = '#2a3238';
    x.beginPath();
    x.arc(178, 160, 24, Math.PI, 0);
    x.lineTo(202, 178);
    x.lineTo(154, 178);
    x.closePath();
    x.fill();
    caChep(x, 82, 100, 0.8, '#4f9fd8');
    x.strokeStyle = '#2e7f8c';
    x.lineWidth = 9;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(80, 150);
    x.quadraticCurveTo(110, 196, 150, 166);
    x.stroke();
    x.fillStyle = '#2e7f8c';
    x.beginPath();
    x.moveTo(162, 156);
    x.lineTo(138, 154);
    x.lineTo(152, 178);
    x.closePath();
    x.fill();
  },
  // chuỗi 4 ngọc trên dây, viên cuối sáng
  'an-ngoc': (x) => {
    x.strokeStyle = '#b89a6a';
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(52, 96);
    x.quadraticCurveTo(128, 196, 206, 96);
    x.stroke();
    const at = [[66, 118], [102, 150], [146, 154], [186, 124]];
    const col = ['#f6b9c8', '#9fd0f0', '#c9a6e8', '#fff6d8'];
    at.forEach(([px, py], i) => {
      if (i === 3) {
        const g = x.createRadialGradient(px, py, 4, px, py, 40);
        g.addColorStop(0, 'rgba(255,240,180,0.95)');
        g.addColorStop(1, 'rgba(255,240,180,0)');
        x.fillStyle = g;
        x.beginPath();
        x.arc(px, py, 40, 0, Math.PI * 2);
        x.fill();
      }
      x.fillStyle = col[i];
      x.beginPath();
      x.arc(px, py, 19, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = 'rgba(255,255,255,0.8)';
      x.beginPath();
      x.arc(px - 6, py - 7, 6, 0, Math.PI * 2);
      x.fill();
    });
  },
  // cái tai + viên ngọc trai
  'bai-trai': (x) => {
    x.fillStyle = '#f3c9a8';
    x.strokeStyle = '#c98f6a';
    x.lineWidth = 6;
    x.beginPath();
    x.moveTo(110, 186);
    x.bezierCurveTo(56, 186, 52, 70, 108, 66);
    x.bezierCurveTo(160, 62, 168, 128, 128, 140);
    x.bezierCurveTo(112, 146, 128, 176, 110, 186);
    x.fill();
    x.stroke();
    x.beginPath();
    x.moveTo(100, 150);
    x.bezierCurveTo(84, 120, 96, 92, 120, 100);
    x.stroke();
    const g = x.createRadialGradient(184, 132, 4, 184, 132, 30);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#e8dcc8');
    x.fillStyle = g;
    x.beginPath();
    x.arc(184, 132, 26, 0, Math.PI * 2);
    x.fill();
  },
};

/** Vỏ bong bóng trong suốt: viền ngọc nhạt, đốm sáng — rồi hình biểu tượng bên trong. */
function bongTex(kieu: ChuTroKieu): THREE.CanvasTexture {
  return makeCanvasTex(256, 256, (x) => {
    const g = x.createRadialGradient(128, 128, 70, 128, 128, 124);
    g.addColorStop(0, 'rgba(220,245,250,0.18)');
    g.addColorStop(0.85, 'rgba(200,240,250,0.32)');
    g.addColorStop(1, 'rgba(255,255,255,0.75)');
    x.fillStyle = g;
    x.beginPath();
    x.arc(128, 128, 124, 0, Math.PI * 2);
    x.fill();
    VE[kieu](x);
    x.fillStyle = 'rgba(255,255,255,0.7)';
    x.beginPath();
    x.ellipse(78, 60, 26, 12, -0.6, 0, Math.PI * 2);
    x.fill();
  });
}

/** Một bong bóng biểu tượng (sprite) — `update` nổi nhẹ lên xuống, ẩn khi người chơi xa. */
export function bongBieuTuong(kieu: ChuTroKieu, x: number, y: number, z: number, d: number, phase: number): { sprite: THREE.Sprite; update(t: number, player?: { x: number; z: number }): void } {
  const mat = dayNightTag(new THREE.SpriteMaterial({ map: bongTex(kieu), transparent: true, depthWrite: false }), 'bo');
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(d, d, 1);
  sprite.position.set(x, y, z);
  sprite.renderOrder = 3;
  markDynamic(sprite);
  return {
    sprite,
    update(t, player) {
      sprite.position.y = y + Math.sin(t * 1.6 + phase) * 0.12;
      if (player) sprite.visible = Math.hypot(player.x - x, player.z - z) < AN_XA;
    },
  };
}
