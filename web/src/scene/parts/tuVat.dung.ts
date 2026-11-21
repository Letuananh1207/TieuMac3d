import type { PartBuilder } from '../partBuild';

/** Học từ trên vật (V-148): không dựng gì trong cảnh — bong bóng là HUD (`ui/tuVatBong.ts`), ghép ở `web/src/tuVat.ts`. */
export const tuVatBuild: PartBuilder = {
  stage: 'do-vat',
  build: () => ({}),
};
