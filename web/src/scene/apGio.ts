import * as THREE from 'three';
import { datAmTrong } from './amTrong';
import type { EnvHandles } from './environment';
import { doMoBanNgay, tronMau, tronSo, type PhaNgay } from './ngayDem';
import type { SceneSpec } from './spec';
import type { NightSky } from './troiDem';

/** Áp giờ lên cảnh đã dựng (không dựng lại gì). */
export interface DayNight {
  /** `trongNha` 0…1: mức đứng trong nhà (quyết định 3B — đêm trong nhà sáng vàng ấm), chuyển mượt do bên gọi */
  apply(p: PhaNgay, trongNha: number): void;
  /** tìm vật liệu mới thêm vào cảnh (model `.glb` nạp sau, NPC…) và áp ngay trạng thái hiện tại */
  scan(): void;
  /** giờ VN 0…24 hiện tại — thứ theo giờ chứ không theo pha (bướm, sương sớm Đồi Chè — V-46) */
  hour(gio: number): void;
}

interface Opts {
  /** quầng đèn giả (`quangDen.ts`) — `null` khi không có (cảnh cũ, mức Thấp) */
  glow: THREE.InstancedMesh | null;
  sky: NightSky | null;
  /** quản lý màu bật (đường màu `chuan`) — màu đích ban đêm đổi về tuyến tính theo đường màu */
  colorManaged: boolean;
  /** nhận giờ VN mỗi lần đồng hồ đọc lại (`doiChe.ts`) */
  hourly?: (gio: number) => void;
}

/**
 * Màu theo giờ của vật không chịu sáng cộng màu (`material.userData.mauGio` — vệt nắng Long Cung, V-319): màu ngày, màu lúc
 * bình minh / hoàng hôn đậm nhất, màu đêm; độ đậm đêm = độ đậm ban ngày × `demOpacity`.
 */
export interface MauGio {
  ngay: string;
  hoang: string;
  dem: string;
  demOpacity: number;
}

type Tinted = THREE.MeshBasicMaterial | THREE.PointsMaterial;
/** màu shader nước nhuộm theo đêm; `uKoi` (thân cá koi ao sân nhà — V-177) chỉ ao cá có */
const WATER_UNIFORMS = ['uShallow', 'uDeep', 'uFoam', 'uSky', 'uKoi'] as const;

/**
 * Ngày đêm trên cảnh (kế hoạch docs/tasks/2026-11-14-ngay-dem.md, NV4 / NV6 / NV7; R-NGAY-2…4). Mọi thứ chỉ đổi số / màu:
 * - trời (vòm / ảnh nền), sương, hemi, nắng → trăng (màu, cường độ, hướng);
 * - vật liệu không chịu sáng (Basic: biển, chữ, model không-sáng, núi xa, mây; shader nước) nhân màu theo `dem.tint`
 *   (`material.userData.ngayDem`: `xa` = núi / mây, `bo` = giữ nguyên — vòm trời, vòng trận, quầng, bàn cờ);
 * - đèn (`userData.lamp`: `den` lòng đèn · `cua` cửa sổ) đổi `emissiveIntensity`; `userData.lampOpacity` (lòng sáng
 *   trong suốt) đổi độ mờ; `userData.dayOpacity` (vật chỉ hiện ban ngày) mờ dần theo mức đêm; quầng đèn đổi độ mờ; sao + trăng theo mức đêm.
 * Không đổi define shader → không biên dịch lại. Vật liệu tìm bằng duyệt cảnh (`scan`) — gồm cả bản sao của mái mờ (rooms.ts).
 */
export function createDayNight(scene: THREE.Scene, spec: SceneSpec, env: EnvHandles, opts: Opts): DayNight {
  const dn = spec.dayNight;
  const L = spec.light;
  const seen = new WeakSet<THREE.Material>();
  const tinted: { m: Tinted; base: THREE.Color; far: boolean }[] = [];
  const water: { m: THREE.ShaderMaterial; keys: string[]; base: THREE.Color[] }[] = [];
  const lamps: { m: THREE.MeshLambertMaterial; k: number }[] = [];
  const lampFades: { m: THREE.Material; base: number }[] = [];
  const dayFades: { m: THREE.Material; base: number }[] = [];
  const hued: { m: THREE.MeshBasicMaterial; c: MauGio; base: number }[] = [];
  const sunPos = new THREE.Vector3(...L.sunPosition);
  const moonPos = new THREE.Vector3(...dn.dem.moon.position).normalize().multiplyScalar(sunPos.length());
  const near = new THREE.Color();
  const far = new THREE.Color();
  const wat = new THREE.Color();
  let den = 0;
  let demNow = 0;
  // Màu đích ban đêm dùng để NHÂN / pha (nhân màu vật không chịu sáng, sương): cả hai đường màu đều mã hoá sRGB ở đầu ra,
  // nên số nhân phải là số tuyến tính thì mắt mới thấy đúng mã hex. Đường chuẩn: Color đã tự đổi; đường cũ (ColorManagement
  // tắt — Khởi Nguyên Trấn `colorPipeline: "cu"`, cảnh `cu`): Color giữ số sRGB thô → tự đổi về tuyến tính.
  const lin = (hex: string, out: THREE.Color): THREE.Color => (opts.colorManaged ? out.set(hex) : out.set(hex).convertSRGBToLinear());
  const WHITE = new THREE.Color(1, 1, 1);
  const amSky = new THREE.Color();
  const amGround = new THREE.Color();
  const amThem = new THREE.Color();
  const tmp = new THREE.Color();
  // trộn: trắng (ban ngày) → đích tuyến tính theo k
  const toward = (out: THREE.Color, hex: string, k: number): THREE.Color => out.copy(WHITE).lerp(lin(hex, tmp), k);

  const take = (m: THREE.Material): void => {
    if (seen.has(m)) return;
    seen.add(m);
    const tag = m.userData.ngayDem;
    // lòng sáng / đĩa sáng sàn (kể cả cộng màu — V-307): độ mờ theo giờ
    if (typeof m.userData.lampOpacity === 'number') {
      lampFades.push({ m, base: m.userData.lampOpacity });
      m.opacity = m.userData.lampOpacity * den;
      m.visible = den > 0.01;
      return;
    }
    if (m.userData.mauGio && m instanceof THREE.MeshBasicMaterial) {
      // màu theo giờ riêng (vệt nắng Long Cung — V-319): ngày → hoàng hôn → đêm, độ đậm đêm theo `demOpacity`
      hued.push({ m, c: m.userData.mauGio as MauGio, base: m.opacity });
      return;
    }
    if (tag === 'bo' || m.blending === THREE.AdditiveBlending) return;
    if (typeof m.userData.dayOpacity === 'number') {
      // chỉ hiện ban ngày (quầng sẫm sau con giáp — V-256): mờ dần theo mức đêm, đêm hẳn ẩn (không tốn draw call)
      dayFades.push({ m, base: m.userData.dayOpacity });
      m.opacity = doMoBanNgay(m.userData.dayOpacity, demNow);
      m.visible = m.opacity > 0.01;
      return;
    }
    if (m instanceof THREE.MeshLambertMaterial) {
      if (m.userData.lamp) {
        const k = m.userData.lamp === 'cua' ? dn.dem.windowGlow : dn.dem.lampGlow;
        lamps.push({ m, k });
        m.emissiveIntensity = k * den;
      }
      return;
    }
    if (m instanceof THREE.MeshBasicMaterial || m instanceof THREE.PointsMaterial) {
      const far0 = tag === 'xa';
      tinted.push({ m, base: m.color.clone(), far: far0 });
      m.color.copy(m.color).multiply(far0 ? far : near);
      return;
    }
    if (m instanceof THREE.ShaderMaterial && m.uniforms.uShallow) {
      const keys = WATER_UNIFORMS.filter((k) => m.uniforms[k]);
      const base = keys.map((k) => (m.uniforms[k].value as THREE.Color).clone());
      water.push({ m, keys, base });
      keys.forEach((k, i) => (m.uniforms[k].value as THREE.Color).copy(base[i]).multiply(wat));
    }
  };

  const scan = (): void => {
    scene.traverse((o) => {
      const mat = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (!mat) return;
      if (Array.isArray(mat)) mat.forEach(take);
      else take(mat);
    });
  };

  near.set('#ffffff');
  far.set('#ffffff');
  wat.set('#ffffff');
  scan();

  return {
    scan,
    hour: (gio) => opts.hourly?.(gio),
    apply(p, trongNha) {
      const k = p.dem;
      const h = p.hoang;
      const n = Math.min(1, Math.max(0, trongNha)) * k; // trong nhà chỉ khác khi trời tối
      // trời + sương: ngày → (nhuộm cam theo `hoang`) → đêm
      const hor = tronMau(tronMau(spec.sky.horizon, dn.hoang.horizon, h), dn.dem.sky.horizon, k);
      const mid = tronMau(tronMau(spec.sky.middle, dn.hoang.middle, h * 0.6), dn.dem.sky.middle, k);
      const top = tronMau(tronMau(spec.sky.top, dn.hoang.top, h * dn.hoang.topMix), dn.dem.sky.top, k);
      env.setSky(top, mid, hor, k);
      env.fog.color.set(tronMau(spec.fog.color, dn.hoang.fog, h * 0.7)).lerp(lin(dn.dem.fog, tmp), k);
      // hemi: đêm xanh dịu; trong nhà ban đêm vàng ấm
      env.hemi.color.set(tronMau(tronMau(L.skyColor, dn.dem.light.skyColor, k), dn.trongNha.skyColor, n));
      env.hemi.groundColor.set(tronMau(tronMau(L.groundColor, dn.dem.light.groundColor, k), dn.trongNha.groundColor, n));
      // hệ số cường độ nhân thẳng (cả hai đường màu chiếu sáng rồi mới mã hoá sRGB → cùng cảm nhận)
      env.hemi.intensity = L.hemiIntensity * Math.PI * tronSo(tronSo(1, dn.dem.light.hemiScale, k), dn.trongNha.hemiScale, n);
      // tầng 2 nhìn từ ngoài (V-330): phần chênh hemi "đứng trong" − hemi đang áp (trong nhà / ban ngày = 0) — amTrong.ts
      datAmTrong(
        amSky.set(tronMau(tronMau(L.skyColor, dn.dem.light.skyColor, k), dn.trongNha.skyColor, k)),
        amGround.set(tronMau(tronMau(L.groundColor, dn.dem.light.groundColor, k), dn.trongNha.groundColor, k)),
        L.hemiIntensity * Math.PI * tronSo(tronSo(1, dn.dem.light.hemiScale, k), dn.trongNha.hemiScale, k),
        env.hemi.color,
        env.hemi.groundColor,
        env.hemi.intensity,
        k,
        amThem.set(tronMau(dn.trongNha.skyColor, L.roomPool.color, 0.5)), // ánh đèn ngả cam như vũng sáng gian (V-307)
      );
      // nắng → trăng: màu, cường độ, hướng
      env.sun.color.set(tronMau(tronMau(L.sunColor, dn.hoang.sunColor, h), dn.dem.light.moonColor, k));
      env.sun.intensity = L.sunIntensity * Math.PI * tronSo(1, dn.dem.light.moonScale, k);
      env.sun.position.copy(sunPos).lerp(moonPos, k);
      // vật không chịu sáng
      toward(near, dn.dem.tint.near, k);
      toward(far, dn.hoang.horizon, h * 0.35).lerp(lin(dn.dem.tint.far, tmp), k);
      toward(wat, dn.dem.tint.water, k);
      for (const t of tinted) t.m.color.copy(t.base).multiply(t.far ? far : near);
      for (const w of water) w.keys.forEach((u, i) => (w.m.uniforms[u].value as THREE.Color).copy(w.base[i]).multiply(wat));
      // đèn + cửa sổ
      den = p.den;
      for (const l of lamps) l.m.emissiveIntensity = l.k * den;
      for (const f of lampFades) {
        f.m.opacity = f.base * den;
        f.m.visible = den > 0.01;
      }
      if (opts.glow) {
        (opts.glow.material as THREE.MeshBasicMaterial).opacity = den;
        opts.glow.visible = den > 0.01;
      }
      for (const u of hued) {
        u.m.color.set(tronMau(tronMau(u.c.ngay, u.c.hoang, h), u.c.dem, k));
        u.m.opacity = u.base * tronSo(1, u.c.demOpacity, k);
      }
      demNow = k;
      for (const f of dayFades) {
        f.m.opacity = doMoBanNgay(f.base, k);
        f.m.visible = f.m.opacity > 0.01;
      }
      opts.sky?.set(k);
    },
  };
}
