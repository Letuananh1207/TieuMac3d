import * as THREE from 'three';
import { isGlowing } from './materials';

/**
 * Ánh ấm tầng 2 nhìn từ ngoài (V-330, R-NGAY-3). Đêm trong nhà sáng vàng nhờ đổi đèn trời (hemi) cả cảnh khi người chơi
 * bước vào (`apGio.ts`, `trongNha`) — đứng ngoài thì tầng 2 (sàn, cột, lan can, gầm mái) vẫn xanh tối. Ở đây vật liệu riêng
 * của mái / tầng 2 (nhóm mờ `rooms.ts`) cộng thêm phần chênh "hemi trong nhà − hemi đang có" cho mảnh nằm trong hộp tầng 2:
 * đứng ngoài → mảnh đó sáng như đang đứng trong; đứng trong → chênh = 0 (hemi đã đổi) → không sáng gấp đôi, không chớp khi
 * bước vào. Ban ngày chênh = 0. Không đèn thật, không thêm draw call — chỉ vài phép tính mỗi điểm ảnh của nhóm đó.
 */

/** phần chênh (đã nhân cường độ) theo hướng mặt — `apGio.ts` đặt mỗi lần áp giờ; chung cho mọi nhà */
export const AM_TRONG = {
  uAmSky: { value: new THREE.Color(0, 0, 0) },
  uAmGround: { value: new THREE.Color(0, 0, 0) },
  /** ánh đèn tầng 2 cộng thêm (cả trong lẫn ngoài — không đổi khi bước vào): mặt ngửa / đứng · mặt úp (gầm mái) */
  uAmThem: { value: new THREE.Color(0, 0, 0) },
  uAmThemUp: { value: new THREE.Color(0, 0, 0) },
  uAmTranGo: { value: new THREE.Color('#c08a58') },
};

/**
 * Đèn tầng 2 cộng thêm theo cường độ hemi "trong nhà" lúc tối hẳn (V-330 vòng 2 — tầng 2 sáng ngang tầng 1 nhìn từ ngoài):
 * mặt ngửa / đứng (sàn, bàn ghế, lan can, cột) · mặt úp (gầm mái — hết xanh).
 */
const THEM = 0.18;
const THEM_UP = 0.6;
/** gầm mái tầng 2 đổi sang gỗ ấm như ván trần tầng 1 (CEIL_BOARD, V-312): trộn bấy nhiêu từ màu mái xanh sang gỗ */
const TRAN_MIX = 0.8;

/** Hộp ánh ấm theo toạ độ cảnh: mặt ngửa / đứng trong [min, max]; mặt úp (gầm mái, trần) trong [roofMin, roofMax]. */
export interface AmHop {
  min: THREE.Vector3;
  max: THREE.Vector3;
  roofMin: THREE.Vector3;
  roofMax: THREE.Vector3;
}

/** Mặt có pháp tuyến hướng xuống hơn mức này (thế giới, y) = mặt úp. */
const UP_LIMIT = -0.25;

const VERT = `
#include <project_vertex>
{
  vec4 amP = vec4( transformed, 1.0 );
  #ifdef USE_INSTANCING
  amP = instanceMatrix * amP;
  #endif
  vAmPos = ( modelMatrix * amP ).xyz;
}`;

const FRAG = `
#if NUM_HEMI_LIGHTS > 0
{
  float amUp = dot( geometryNormal, hemisphereLights[ 0 ].direction );
  bool amRoof = amUp < ${UP_LIMIT.toFixed(2)};
  vec3 lo = amRoof ? uAmRoofMin : uAmMin;
  vec3 hi = amRoof ? uAmRoofMax : uAmMax;
  if ( all( greaterThanEqual( vAmPos, lo ) ) && all( lessThanEqual( vAmPos, hi ) ) )
  {
    irradiance += mix( uAmGround, uAmSky, 0.5 * amUp + 0.5 ) + ( amRoof ? uAmThemUp : uAmThem );
    if ( amRoof && uAmThemUp.r > 0.0 ) material.diffuseColor = mix( material.diffuseColor, uAmTranGo, ${TRAN_MIX.toFixed(2)} );
  }
}
#endif
#include <lights_fragment_end>`;

/** Gắn ánh ấm vào các vật liệu Lambert (thường / mềm) của nhóm — vật liệu riêng của nhà này (đã `cloneMaterial`). */
export function amTrongGian(mats: THREE.Material[], hop: AmHop): void {
  for (const m of mats) {
    if (!(m instanceof THREE.MeshLambertMaterial) || isGlowing(m)) continue;
    const prev = m.onBeforeCompile;
    const prevKey = m.customProgramCacheKey.call(m); // đọc trước khi thay móc (khoá mặc định = mã móc)
    const own = { uAmMin: { value: hop.min }, uAmMax: { value: hop.max }, uAmRoofMin: { value: hop.roofMin }, uAmRoofMax: { value: hop.roofMax } };
    m.onBeforeCompile = (shader, renderer) => {
      prev.call(m, shader, renderer);
      Object.assign(shader.uniforms, AM_TRONG, own);
      shader.vertexShader = `varying vec3 vAmPos;\n${shader.vertexShader.replace('#include <project_vertex>', VERT)}`;
      shader.fragmentShader = `varying vec3 vAmPos;\nuniform vec3 uAmSky;\nuniform vec3 uAmGround;\nuniform vec3 uAmThem;\nuniform vec3 uAmThemUp;\nuniform vec3 uAmTranGo;\nuniform vec3 uAmMin;\nuniform vec3 uAmMax;\nuniform vec3 uAmRoofMin;\nuniform vec3 uAmRoofMax;\n${shader.fragmentShader.replace('#include <lights_fragment_end>', FRAG)}`;
    };
    m.customProgramCacheKey = () => `${prevKey}-am`;
    m.needsUpdate = true;
  }
}

const tmp = new THREE.Color();

/**
 * Đặt phần chênh: `inSky` / `inGround` = màu hemi lúc đứng trong (chưa nhân cường độ), `inI` cường độ trong; `now*` = hemi
 * đang áp. Thuần (trừ ghi `AM_TRONG`).
 */
export function datAmTrong(inSky: THREE.Color, inGround: THREE.Color, inI: number, nowSky: THREE.Color, nowGround: THREE.Color, nowI: number, dem = 0, them: THREE.Color = inSky): void {
  // phần thêm: màu `them` (ấm — mặc định màu hemi trong nhà) × cường độ × mức đêm — ngày 0; cùng giá trị dù đứng trong hay ngoài
  AM_TRONG.uAmThem.value.copy(them).multiplyScalar(inI * THEM * dem);
  AM_TRONG.uAmThemUp.value.copy(them).multiplyScalar(inI * THEM_UP * dem);
  AM_TRONG.uAmSky.value.copy(inSky).multiplyScalar(inI).sub(tmp.copy(nowSky).multiplyScalar(nowI));
  AM_TRONG.uAmGround.value.copy(inGround).multiplyScalar(inI).sub(tmp.copy(nowGround).multiplyScalar(nowI));
}
