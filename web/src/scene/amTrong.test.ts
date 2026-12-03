import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { AM_TRONG, amTrongGian, datAmTrong } from './amTrong';
import { amHop } from './rooms';
import type { BuildingSpec } from './spec';

describe('Ánh ấm tầng 2 nhìn từ ngoài (V-330)', () => {
  it('R-NGAY-3: đứng trong / ban ngày (hemi trong = hemi đang áp) → không cộng gì; đứng ngoài ban đêm → cộng phần chênh ấm', () => {
    const sky = new THREE.Color('#ffe4b8');
    const ground = new THREE.Color('#6a4a32');
    datAmTrong(sky, ground, 2.9, sky, ground, 2.9);
    expect(AM_TRONG.uAmSky.value.toArray()).toEqual([0, 0, 0]);
    expect(AM_TRONG.uAmGround.value.toArray()).toEqual([0, 0, 0]);
    datAmTrong(sky, ground, 2.9, new THREE.Color('#8494d8'), new THREE.Color('#38385a'), 1.7);
    const s = AM_TRONG.uAmSky.value;
    expect(s.r).toBeGreaterThan(0);
    expect(s.r).toBeGreaterThan(s.b); // ngả ấm
    datAmTrong(sky, ground, 1, sky, ground, 1);
  });

  it('R-NGAY-3: hộp ánh ấm theo nhà quay 90° (đổi rộng / sâu), mặt úp vươn thêm mái', () => {
    const b = { id: 't', x: 10, z: -5, w: 19, d: 11, rotY: 270 } as BuildingSpec;
    const h = amHop(b, { w: 19, d: 11, floor: 5, top: 7, roof: 10, over: 1.5 }, 1);
    expect(h.max.x - h.min.x).toBeCloseTo(11);
    expect(h.max.z - h.min.z).toBeCloseTo(19);
    expect(h.min.y).toBeCloseTo(6);
    expect(h.max.y).toBeCloseTo(8);
    expect(h.roofMax.x - h.roofMin.x).toBeCloseTo(14);
    expect(h.roofMax.y).toBeCloseTo(11);
  });

  it('chỉ vá vật liệu Lambert không phát sáng; khoá chương trình khác bản thường (không dùng nhầm shader)', () => {
    const plain = new THREE.MeshLambertMaterial();
    const lamp = new THREE.MeshLambertMaterial({ emissive: '#ff0000', emissiveIntensity: 1 });
    const basic = new THREE.MeshBasicMaterial();
    const before = plain.customProgramCacheKey();
    const hop = { min: new THREE.Vector3(), max: new THREE.Vector3(), roofMin: new THREE.Vector3(), roofMax: new THREE.Vector3() };
    amTrongGian([plain, lamp, basic], hop);
    expect(plain.customProgramCacheKey()).toBe(`${before}-am`);
    expect(lamp.customProgramCacheKey()).not.toContain('-am');
    const shader = { uniforms: {}, vertexShader: '#include <project_vertex>', fragmentShader: '#include <lights_fragment_end>' } as unknown as THREE.WebGLProgramParametersWithUniforms;
    plain.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    expect(shader.fragmentShader).toContain('uAmSky');
    expect(shader.fragmentShader).toContain('#include <lights_fragment_end>');
    expect(shader.vertexShader).toContain('vAmPos =');
  });
});
