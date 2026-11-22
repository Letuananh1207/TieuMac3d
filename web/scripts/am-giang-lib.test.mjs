import { describe, expect, it } from 'vitest';
import { chonGiong, docEnv, khoaGoogle } from './am-giang-lib.mjs';

describe('am-giang-lib', () => {
  it('docEnv + khoaGoogle', () => {
    const kv = docEnv('# c\r\nexport GOOGLE_TTS_API_KEY="abc"\nX = 1\n');
    expect(khoaGoogle(kv)).toBe('abc');
    expect(khoaGoogle(docEnv('GOOGLE_TTS_KEY=k2'))).toBe('k2');
    expect(khoaGoogle({})).toBeNull();
  });
  const v = (name, g, l = ['vi-VN']) => ({ name, ssmlGender: g, languageCodes: l });
  it('chọn Chirp3-HD nam, rơi về Neural2-D', () => {
    const ds = [v('vi-VN-Neural2-D', 'MALE'), v('vi-VN-Chirp3-HD-Aoede', 'FEMALE'), v('vi-VN-Chirp3-HD-Puck', 'MALE'), v('vi-VN-Chirp3-HD-Charon', 'MALE')];
    expect(chonGiong(ds)).toBe('vi-VN-Chirp3-HD-Charon');
    expect(chonGiong([v('vi-VN-Chirp3-HD-Achird', 'MALE'), ...ds])).toBe('vi-VN-Chirp3-HD-Charon');
    expect(chonGiong(ds.filter((x) => !/Chirp3/.test(x.name)))).toBe('vi-VN-Neural2-D');
    expect(chonGiong([])).toBe('vi-VN-Neural2-D');
    expect(chonGiong(ds, 'vi-VN-Chirp3-HD-Puck')).toBe('vi-VN-Chirp3-HD-Puck');
  });
});
