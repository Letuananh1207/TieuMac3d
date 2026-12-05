import { addGiaSucLang } from '../giaSucLang';
import { isSoft } from '../look';
import type { PartBuilder } from '../partBuild';
import { addRuongLua } from '../ruongLua';
import { addLangVat } from '../vat_lang';
import { addLangCho } from '../vat_lang_cho';
import { waterSurfaceAt } from '../water';

/** Thôn Hạnh Hoa (V-335 đợt 1): cổng tre, ruộng, bậc thang, cối xay nước, cầu tre, chợ dưới cây đa, gia súc — đèn giấy có quầng giả. */
export const langQueBuild: PartBuilder = {
  stage: 'den',
  build: ({ scene, colliders, spec, ground, detail }) => {
    const q = spec.langQue;
    if (!q.enabled) return {};
    const vat = addLangVat(scene, colliders, q, spec.look.wrap, ground);
    addLangCho(scene, colliders, q, ground);
    addRuongLua(scene, q, spec.look, spec.sky.middle, isSoft(spec.look) && detail >= 0, ground);
    const giaSuc = addGiaSucLang(scene, q, ground, (x, z) => waterSurfaceAt(spec.water, x, z, ground) ?? ground(x, z));
    return {
      pads: vat.pads,
      glow: vat.glow,
      update: (dt, player) => {
        vat.update(dt);
        giaSuc(dt, player);
      },
    };
  },
};
