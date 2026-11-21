import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { loadScene } from './loadSpec';
import { addEnvironment } from './environment';

describe('nền cảnh trong nhà (V-146, R-NHA-1)', () => {
  it('nha-ta-trong có nền một màu trơn; cảnh ngoài trời không đổi', () => {
    expect(loadScene('nha-ta-trong').spec.interior.backdrop).toBe('#2b2420');
    expect(loadScene('nha-ta').spec.interior.backdrop).toBeNull();
  });
  it('có backdrop: scene.background là Color trơn, sương cùng màu', () => {
    const scene = new THREE.Scene();
    addEnvironment(scene, loadScene('nha-ta-trong').spec, 100);
    expect(scene.background).toBeInstanceOf(THREE.Color);
    expect((scene.background as THREE.Color).getHexString()).toBe('2b2420');
    expect((scene.fog as THREE.Fog).color.getHexString()).toBe('2b2420');
  });
});
