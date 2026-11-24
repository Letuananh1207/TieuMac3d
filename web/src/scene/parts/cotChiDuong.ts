/** Cột chỉ đường (V-280 — `cotChiDuongSpec.ts`): cột + 1–4 tấm mũi tên chữ Việt ở ngã rẽ — rỗng = cảnh cũ không đổi. */
import { checkSignposts, DEFAULT_SIGNPOSTS, SIGNPOST, type SignpostsSpec } from '../cotChiDuongSpec';
import { definePart, type ItemParser, type ListTools, type NoGrassZone } from '../sceneParts';

/** Một cột: `x`, `z` (+ `h`) qua bộ đọc chung; `blades` đọc riêng (danh sách lồng trong phần tử). */
function parsePost(t: ListTools): ItemParser {
  const rest = t.item({ x: 0, z: 0 }, { h: 0 });
  return (raw, path, out) => {
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
      out.push(`${path}: cần một object — bỏ`);
      return null;
    }
    const { blades, ...others } = raw as Record<string, unknown>;
    const ok =
      Array.isArray(blades) &&
      blades.length >= 1 &&
      blades.length <= SIGNPOST.maxBlades &&
      blades.every((b) => {
        const o = b as Record<string, unknown> | null;
        const to = o?.to;
        return (
          typeof o === 'object' &&
          o !== null &&
          typeof o.text === 'string' &&
          Array.isArray(to) &&
          to.length === 2 &&
          to.every((v) => typeof v === 'number' && Number.isFinite(v)) &&
          Object.keys(o).every((k) => k === 'text' || k === 'to')
        );
      });
    if (!ok) {
      out.push(`${path}.blades: cần 1 … ${SIGNPOST.maxBlades} tấm { "text": "<tên nơi>", "to": [x, z] }`, `${path}: bỏ phần tử này`);
      return null;
    }
    const res = rest(others, path, out);
    return res ? { ...res, blades } : null;
  };
}

export const signpostsPart = definePart({
  key: 'signposts',
  defaults: { signposts: DEFAULT_SIGNPOSTS as SignpostsSpec }, // không có cột — cảnh cũ không đổi
  lists: (t): Record<string, ItemParser> => ({ 'signposts.posts': parsePost(t) }),
  grassFree: (s): NoGrassZone[] => s.signposts.posts.map((p, i) => ({ what: `signposts.posts[${i}] (cột chỉ đường)`, shape: { kind: 'circle' as const, x: p.x, z: p.z, r: 0.45 } })),
  check: (s): string[] => checkSignposts(s.signposts, s.paths),
});
