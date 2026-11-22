import { describe, expect, it } from 'vitest';
import { genderModelUrl } from './playerCharacter';

describe('model nhân vật chính theo giới (R-NV-4)', () => {
  it('R-NV-4: nam → model nam; nữ có file → model nữ; nữ chưa có file → tạm model nam', () => {
    expect(genderModelUrl('nam', 'nam.glb', 'nu.glb')).toBe('nam.glb');
    expect(genderModelUrl('nu', 'nam.glb', 'nu.glb')).toBe('nu.glb');
    expect(genderModelUrl('nu', 'nam.glb', undefined)).toBe('nam.glb');
  });
});
