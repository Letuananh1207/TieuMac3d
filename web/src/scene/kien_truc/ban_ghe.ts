/**
 * Bàn ghế gỗ kiểu Minh (V-312, hồ sơ docs/tham_khao/ban-ghe-co-trang.md): bàn bát tiên 八仙桌 chân ngựa + nha bản + giằng
 * lưng gù, ghế tựa 靠背椅 / quan mạo 官帽椅, đôn trống 鼓墩, bàn thấp 炕桌 (kỷ trà, bàn trà ngồi bệt), án thư 翘头案 đầu
 * vểnh chân cuộn, ghế đẩu trúc, đệm ngồi. Low-poly: hộp + lăng trụ ít cạnh, mỗi món một vài màu gỗ — khối gộp theo màu
 * (`mergeVertexColors` / `mergeStatic`) nên mỗi loại gỗ là một phần của một draw call chung, không thêm draw call theo món.
 * Mặt kề nhau luôn lệch ≥ 1 cm hoặc cùng màu (V-314: trùng mặt khác màu → chớp). Toạ độ nhóm `g`, chân ở `y0`. Cỡ theo
 * đồ thật × `FURN` (nhân vật chibi to — L-8); độ cao mặt ngồi / mặt bàn do bên gọi truyền (R-NHAC-2, R-NGOI-1 giữ nguyên).
 */
import * as THREE from 'three';
import { lambert } from '../materials';
import { box, column } from './hinh';
import type { LocalBox } from './noi_that';

/** Màu gỗ cổ (hồ sơ): hồng mộc 紅木 nâu đỏ sẫm, nam mộc 楠木 vàng nâu, sơn son 朱漆, trúc già, đệm vải đỏ son / chàm. */
export const GO = {
  hongMoc: '#5e2f1f',
  hongMocToi: '#45221a',
  namMoc: '#9a6a3a',
  son: '#8c2a1e',
  truc: '#b49a5c',
  trucDot: '#8a7240',
  dem: '#8a3b2c',
  demVien: '#c9a86a',
  cham: '#3e5574',
} as const;

/**
 * Chân ngựa 马蹄足: chân vuông `t` cao `h` từ `y0`, đáy thu một khúc rồi bẻ móng ra ngoài (khối móng lệch ra ngoài theo
 * (`ox`, `oz`) = hướng ra khỏi tâm bàn, ±1).
 */
function hoofLeg(g: THREE.Object3D, x: number, z: number, y0: number, h: number, t: number, wood: string, ox: number, oz: number): void {
  const foot = Math.min(0.09, h * 0.2);
  g.add(box(t, h - foot, t, wood, x, y0 + foot + (h - foot) / 2, z));
  g.add(box(t * 0.72, foot * 0.5, t * 0.72, wood, x, y0 + foot * 0.75, z)); // cổ móng thu vào
  g.add(box(t * 0.98, foot * 0.5, t * 0.98, wood, x + ox * t * 0.16, y0 + foot * 0.25, z + oz * t * 0.16)); // móng bẻ ra
}

/**
 * Khung bàn chung: mặt `w` × `d` dày `th` ở cao `top`, nẹp thắt eo (束腰) dưới mặt, nha bản 牙板 bốn phía, chân ngựa; `hump`
 * > 0 thì thêm giằng lưng gù 罗锅枨 ở cao `hump` dưới mặt.
 */
function tableFrame(g: THREE.Object3D, x: number, z: number, y0: number, w: number, d: number, top: number, wood: string, hump = 0): void {
  const th = Math.min(0.07, top * 0.12);
  const t = Math.min(0.09, Math.max(0.05, Math.min(w, d) * 0.07)); // dày chân
  g.add(box(w, th, d, wood, x, y0 + top - th / 2, z));
  const waist = th * 0.6;
  g.add(box(w - 0.06, waist, d - 0.06, GO.hongMocToi, x, y0 + top - th - waist / 2, z)); // thắt eo, lùi 3 cm
  const apronH = Math.min(0.12, top * 0.16);
  const ay = y0 + top - th - waist - apronH / 2;
  const lx = w / 2 - t / 2 - 0.04;
  const lz = d / 2 - t / 2 - 0.04;
  // nha bản: mặt ngoài lùi 1 cm sau mặt ngoài chân
  g.add(box(2 * lx, apronH, 0.03, wood, x, ay, z - lz + t / 2 - 0.025));
  g.add(box(2 * lx, apronH, 0.03, wood, x, ay, z + lz - t / 2 + 0.025));
  g.add(box(0.03, apronH, 2 * lz, wood, x - lx + t / 2 - 0.025, ay, z));
  g.add(box(0.03, apronH, 2 * lz, wood, x + lx - t / 2 + 0.025, ay, z));
  const legH = top - th - waist;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) hoofLeg(g, x + sx * lx, z + sz * lz, y0, legH, t, wood, sx, sz);
  if (hump <= 0) return;
  // giằng lưng gù: thanh mảnh nối chân, giữa vồng lên sát nha bản
  const hy = y0 + top - hump;
  const s = 0.035;
  for (const sz of [-1, 1]) {
    g.add(box(2 * lx - t, s, s, wood, x, hy, z + sz * (lz - 0.005)));
    g.add(box(lx, s, s, wood, x, hy + (hump - th - waist - apronH) * 0.55, z + sz * (lz - 0.012)));
  }
  for (const sx of [-1, 1]) {
    g.add(box(s, s, 2 * lz - t, wood, x + sx * (lx - 0.005), hy, z));
    g.add(box(s, s, lz, wood, x + sx * (lx - 0.012), hy + (hump - th - waist - apronH) * 0.55, z));
  }
}

/** Bàn bát tiên 八仙桌 vuông cạnh `side`, mặt cao `top`: chân ngựa, nha bản, giằng lưng gù. Trả hộp va chạm (mặt bàn). */
export function batTien(g: THREE.Object3D, x: number, z: number, y0: number, side: number, top: number, wood: string = GO.hongMoc): LocalBox {
  tableFrame(g, x, z, y0, side, side, top, wood, 0.3);
  return { x, z, w: side, d: side };
}

/** Bàn thấp 炕桌 (kỷ trà trên sập, bàn trà ngồi bệt, bàn dài): mặt `w` × `d` cao `top`, chân ngựa ngắn, nha bản. */
export function lowTable(g: THREE.Object3D, x: number, z: number, y0: number, w: number, d: number, top: number, wood: string = GO.hongMoc): LocalBox {
  tableFrame(g, x, z, y0, w, d, top, wood);
  return { x, z, w, d };
}

const drumGeo = new Map<string, THREE.LatheGeometry>();
/** Thân đôn trống: phình giữa (bán kính `r`), thu hai đầu còn 0,8 r — lăng trụ xoay 8 cạnh. */
function drumBody(r: number, h: number): THREE.LatheGeometry {
  const key = `${r.toFixed(3)}:${h.toFixed(3)}`;
  let geo = drumGeo.get(key);
  if (!geo) {
    const pts = [0, 0.2, 0.5, 0.8, 1].map((f) => new THREE.Vector2(r * (0.8 + 0.2 * Math.sin(f * Math.PI)), f * h));
    geo = new THREE.LatheGeometry([new THREE.Vector2(0, 0), ...pts, new THREE.Vector2(0, h)], 8);
    drumGeo.set(key, geo);
  }
  return geo;
}

/**
 * Đôn trống 鼓墩 / tú đôn 绣墩: thân phình gỗ sơn, hai vành đinh trống tối sát hai đầu, mặt đệm thêu tròn; mặt ngồi ở
 * `y0 + h`, bán kính phình `r`.
 */
export function drumStool(g: THREE.Object3D, x: number, z: number, y0: number, h: number, r: number, wood: string = GO.son, cushion: string = GO.dem): void {
  const body = new THREE.Mesh(drumBody(r, h - 0.03), lambert(wood));
  body.position.set(x, y0, z);
  g.add(body);
  for (const f of [0.1, 0.84]) g.add(column(r * (0.8 + 0.2 * Math.sin(f * Math.PI)) + 0.012, 0.035, GO.hongMocToi, x, y0 + f * (h - 0.03), z, 8)); // vành đinh trống
  g.add(column(r * 0.8 - 0.01, 0.04, cushion, x, y0 + h - 0.04, z, 8)); // đệm thêu
}

/**
 * Ghế tựa 靠背椅 (`arms` = ghế quan mạo 官帽椅 — tay vịn, chóp tựa vểnh hai tai): mặt ngồi `w` × `d` cao `seat`, người ngồi
 * nhìn hướng `rotY` (0 = +z) — lưng ghế ở phía sau. Ván tựa cong (hai đoạn nghiêng), giằng chân trước thấp làm gác chân.
 */
export function chair(g: THREE.Object3D, x: number, z: number, y0: number, seat: number, rotY: number, arms = false, w = 0.58, d = 0.5, wood: string = GO.hongMoc): void {
  const c = new THREE.Group();
  c.position.set(x, y0, z);
  c.rotation.y = rotY;
  const t = 0.055;
  const lx = w / 2 - t / 2 - 0.02;
  const lz = d / 2 - t / 2 - 0.02;
  const th = 0.05;
  c.add(box(w, th, d, wood, 0, seat - th / 2, 0)); // mặt ngồi
  c.add(box(w - 0.08, 0.025, d - 0.08, GO.dem, 0, seat + 0.0125, 0)); // đệm mỏng
  // 4 chân; hai chân sau vươn lên làm cột tựa
  const back = seat * 2.2; // đồ thật: mặt ngồi ~0,5 m, chóp tựa ~1,1–1,2 m
  for (const sx of [-1, 1]) {
    c.add(box(t, seat - th, t, wood, sx * lx, (seat - th) / 2, lz));
    c.add(box(t, back, t, wood, sx * lx, back / 2, -lz));
  }
  // nha bản dưới mặt ngồi (trước + hai bên), giằng chân (trước thấp — gác chân, sau + bên cao hơn: bộ bộ cao 步步高)
  c.add(box(2 * lx - t, 0.07, 0.025, wood, 0, seat - th - 0.035, lz + t / 2 - 0.02));
  for (const sx of [-1, 1]) c.add(box(0.025, 0.06, 2 * lz - t, wood, sx * (lx + t / 2 - 0.02), seat - th - 0.03, 0));
  c.add(box(2 * lx - t, 0.04, 0.04, wood, 0, 0.1, lz));
  c.add(box(2 * lx - t, 0.035, 0.035, wood, 0, 0.18, -lz));
  for (const sx of [-1, 1]) c.add(box(0.035, 0.035, 2 * lz - t, wood, sx * lx, 0.14, 0));
  // chóp tựa (搭脑): quan mạo vươn hai tai ra ngoài cột
  const ear = arms ? 0.07 : 0.02;
  c.add(box(2 * lx + t + 2 * ear, 0.05, 0.06, wood, 0, back + 0.02, -lz));
  if (arms) for (const sx of [-1, 1]) c.add(box(0.05, 0.035, 0.07, wood, sx * (lx + t / 2 + ear - 0.025), back + 0.055, -lz)); // tai vểnh
  // ván tựa cong chữ S: đoạn dưới gần thẳng, đoạn trên ngả sau
  const sh = back - seat;
  const lower = box(w * 0.34, sh * 0.5, 0.025, wood, 0, seat + sh * 0.25, -lz + 0.02);
  lower.rotation.x = -0.06;
  const upper = box(w * 0.34, sh * 0.52, 0.025, wood, 0, seat + sh * 0.74, -lz - 0.005);
  upper.rotation.x = 0.12;
  c.add(lower, upper);
  if (arms) {
    // cột trước vươn lên đỡ tay vịn + tay vịn cong thả ra trước
    const ah = seat + 0.24;
    for (const sx of [-1, 1]) {
      c.add(box(0.04, ah - seat, 0.04, wood, sx * lx, seat + (ah - seat) / 2, lz - 0.02));
      const arm = box(0.045, 0.04, 2 * lz + 0.06, wood, sx * (lx + 0.005), ah + 0.01, 0.02);
      arm.rotation.x = Math.atan2(back - ah - 0.25, 2 * lz) * 0.4;
      c.add(arm);
    }
  }
  g.add(c);
}

/**
 * Án thư 翘头案 dài `w` sâu `d` mặt cao `top` (thấp: án ngồi bệt): đầu mặt vểnh 翘头, chân tấm hai đầu có giằng + đế
 * chân cuộn (托泥 cuộn mây). Trả hộp va chạm.
 */
export function anThu(g: THREE.Object3D, x: number, z: number, y0: number, w: number, d: number, top: number, wood: string = GO.hongMoc, rotY = 0): LocalBox {
  const c = new THREE.Group();
  c.position.set(x, y0, z);
  c.rotation.y = rotY;
  const th = 0.06;
  c.add(box(w, th, d, wood, 0, top - th / 2, 0));
  for (const s of [-1, 1]) {
    const up = box(0.12, 0.04, d - 0.06, wood, s * (w / 2 - 0.05), top + 0.012, 0); // đầu vểnh (vòng 2: nhỏ lại)
    up.rotation.z = s * 0.28;
    c.add(up);
  }
  // nha bản dọc hai mặt dài, lùi vào
  const inset = Math.min(0.22, w * 0.12);
  const lx = w / 2 - inset;
  const ah = Math.min(0.1, top * 0.2);
  for (const sz of [-1, 1]) c.add(box(2 * lx + 0.1, ah, 0.025, wood, 0, top - th - ah / 2, sz * (d / 2 - 0.06)));
  // chân tấm hai đầu: hai trụ + giằng giữa + đế cuộn
  const lh = top - th;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) c.add(box(0.06, lh, 0.06, wood, sx * lx, lh / 2, sz * (d / 2 - 0.1)));
    c.add(box(0.04, 0.05, d - 0.26, wood, sx * lx, lh * 0.55, 0)); // giằng ngang
    c.add(box(0.1, 0.067, d - 0.02, GO.hongMocToi, sx * lx, 0.0335, 0)); // đế (托泥) — mặt trên 6,7 cm: không trùng mặt sàn ván 4–6 cm (V-314)
    for (const sz of [-1, 1]) {
      const curl = box(0.09, 0.07, 0.07, GO.hongMocToi, sx * lx, 0.06, sz * (d / 2 - 0.03)); // đầu cuộn mây
      curl.rotation.x = sz * 0.6;
      c.add(curl);
    }
  }
  g.add(c);
  const quarter = Math.round(rotY / (Math.PI / 2)) % 2 !== 0;
  return quarter ? { x, z, w: d, d: w } : { x, z, w, d };
}

/** Ghế đẩu trúc: mặt tròn ván trúc ghép, 4 chân trúc có đốt, vòng giằng. Mặt ngồi ở `y0 + h`. */
export function bambooStool(g: THREE.Object3D, x: number, z: number, y0: number, h = 0.44, r = 0.22): void {
  g.add(column(r, 0.05, GO.truc, x, y0 + h - 0.05, z, 8));
  const a = r * 0.68;
  for (const [dx, dz] of [[-a, -a], [a, -a], [-a, a], [a, a]]) {
    g.add(column(0.028, h - 0.05, GO.truc, x + dx * 0.95, y0, z + dz * 0.95, 5));
    for (const f of [0.3, 0.65]) g.add(column(0.034, 0.025, GO.trucDot, x + dx * 0.95, y0 + f * h, z + dz * 0.95, 5)); // đốt
  }
  for (const [dx, dz, along] of [[0, -a, 'x'], [0, a, 'x'], [-a, 0, 'z'], [a, 0, 'z']] as const) {
    g.add(along === 'x' ? box(2 * a, 0.03, 0.03, GO.truc, x + dx, y0 + 0.16, z + dz * 0.95) : box(0.03, 0.03, 2 * a, GO.truc, x + dx * 0.95, y0 + 0.16, z + dz));
  }
}

/** Đệm ngồi vuông (học đường): đệm vải `color` viền vàng, hơi phồng (hai lớp lệch cỡ). Mặt trên ở `y0 + h`. */
export function squareCushion(g: THREE.Object3D, x: number, z: number, y0: number, side = 0.6, h = 0.1, color: string = GO.dem): void {
  g.add(box(side, h * 0.55, side, GO.demVien, x, y0 + (h * 0.55) / 2, z));
  g.add(box(side - 0.06, h * 0.45, side - 0.06, color, x, y0 + h * 0.55 + (h * 0.45) / 2, z));
}
