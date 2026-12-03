/**
 * Canvas 3D — đàn cá chép ao Mặc Trì như app (V-317, R-AO-1): mọi trang có đàn cá lượn; `?dang=cho-ca[&t=<giây>]` — nhân vật đứng bậc
 * khe thuỷ tạ, dáng quỳ một gối rắc mồi (`RAC_MOI` V-326, khung tay vung), đã rắc 2 nắm, chạy trước `t` giây (mặc định 2,5) → hạt trên mặt nước,
 * gợn, cá xoáy quanh mồi (chụp so concept).
 */
import * as THREE from 'three';
import type { CharacterState } from './player/character';
import { RAC_FX, RAC_LEN, RAC_MOI } from './player/lamVuonDang';
import type { FeedSpot } from './scene/buildings';
import { addKoi } from './scene/caAo';
import type { WaterSpec } from './scene/spec';
import type { GroundY } from './scene/terrainHeight';
import { waterSurfaceAt } from './scene/water';
import { SO_CA, vongCa } from './zones/choCa';

export function addChoCaPreview(
  scene: THREE.Scene,
  feeds: readonly FeedSpot[],
  water: readonly WaterSpec[],
  groundY: GroundY,
  params: URLSearchParams,
  root: THREE.Object3D,
  facing: THREE.Object3D,
  pose: CharacterState,
): ((dt: number) => void) | null {
  const kois = feeds.flatMap((f) => {
    const ao = water.find((w) => w.w !== undefined && w.d !== undefined && Math.abs(f.lure.x - w.x) < w.w / 2 && Math.abs(f.lure.z - w.z) < w.d / 2);
    const y = waterSurfaceAt(water, f.lure.x, f.lure.z, groundY);
    if (!ao || y === null) return [];
    return [{ f, koi: addKoi(scene, vongCa({ x: ao.x, z: ao.z, w: ao.w!, d: ao.d! }, f.lure, { x: Math.sin(f.rotY), z: Math.cos(f.rotY) }), y, SO_CA) }];
  });
  if (!kois.length) return null;
  const on = params.get('dang') === 'cho-ca';
  if (on) {
    const { f, koi } = kois[0];
    root.position.set(f.x, f.y, f.z);
    facing.rotation.y = f.rotY;
    pose.work = { id: RAC_MOI, t: RAC_FX[1], len: RAC_LEN };
    const hand = new THREE.Vector3(f.x + Math.sin(f.rotY) * 0.45, f.y + 0.45, f.z + Math.cos(f.rotY) * 0.45);
    const t = Number(params.get('t')) || 2.5;
    for (let i = 0; i < t * 30; i++) {
      if (i === 0 || i === 20) koi.rac(hand, f.lure);
      koi.update(1 / 30, f.lure);
    }
  }
  return (dt) => {
    for (const k of kois) k.koi.update(dt, on && k === kois[0] ? k.f.lure : null);
  };
}
