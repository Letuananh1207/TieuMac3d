/**
 * Trỏ chuột vào bản đồ truyền tống (R-BANDO-7): nơi dưới con trỏ có hiệu ứng (`scene/banDoHoverFx.ts`) + thẻ thông
 * tin cạnh con trỏ (tên nơi, NPC / nhà ở đó, gợi ý theo trạng thái). Chỉ chuột — cảm ứng giữ nguyên chạm là đi
 * (R-HANH-2). Tách khỏi main.ts: main tạo một lần, gọi `clear()` khi đóng bản đồ / bắt đầu đi.
 */
import type { MapScroll } from './scene/banDo';
import type { MapHoverStyle } from './scene/banDoHoverFx';
import { HOME_SCENE, loadScene, REGION_SCENES } from './scene/loadSpec';
import { MapHoverCard } from './ui/mapHoverCard';
import { placeAt, placeScene, type MapPlace, type PlaceState } from './zones/journeyMap';
import { npcDisplayName, placeCard, sceneHighlights, type SceneHighlights } from './zones/mapHover';

/**
 * Phương án hiệu ứng trỏ (V-241, chờ người dùng chọn — xem `scene/banDoHoverFx.ts`): mặc định A; thử phương án khác
 * bằng `?hover=a|b|e|f`.
 */
const HOVER_STYLES: readonly MapHoverStyle[] = ['a', 'b', 'e', 'f'];
const asked = new URLSearchParams(location.search).get('hover') as MapHoverStyle | null;
export const HOVER_STYLE: MapHoverStyle = asked && HOVER_STYLES.includes(asked) ? asked : 'a';

export interface JourneyHoverHost {
  canvas: HTMLElement;
  scroll: MapScroll;
  places: MapPlace[];
  /** bản đồ truyền tống đang mở, chưa bắt đầu đi */
  active(): boolean;
  states(): Record<string, PlaceState>;
}

export class JourneyHover {
  private readonly card = new MapHoverCard();
  private readonly info = new Map<string, SceneHighlights | null>();
  private place: string | null = null;

  constructor(private readonly host: JourneyHoverHost) {
    host.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') this.pointAt(e.clientX, e.clientY);
    });
    host.canvas.addEventListener('pointerleave', () => this.clear());
  }

  clear(): void {
    if (this.place === null && !this.card.shown) return;
    this.place = null;
    this.card.hide();
    this.host.scroll.hover(null);
  }

  private pointAt(x: number, y: number): void {
    const hit = this.host.active() ? this.host.scroll.pick(x, y) : null;
    const p = hit ? placeAt(this.host.places, hit.px, hit.py) : null;
    if (!p) return this.clear();
    if (p.id === this.place) return this.card.move(x, y);
    this.place = p.id;
    this.host.scroll.hover(p.id, HOVER_STYLE);
    const state = this.host.states()[p.id] ?? 'sapMo';
    this.card.show(placeCard(p.ten, state, this.highlights(p.id)), x, y);
  }

  /** NPC + nhà của cảnh ở nơi `id` (đọc đặc tả một lần, nhớ lại); nơi chưa có cảnh → `null`. */
  private highlights(id: string): SceneHighlights | null {
    if (!this.info.has(id)) {
      const scene = placeScene(id, HOME_SCENE);
      const has = scene === HOME_SCENE || REGION_SCENES.has(scene);
      this.info.set(id, has ? sceneHighlights(loadScene(scene).spec, npcDisplayName) : null);
    }
    return this.info.get(id) ?? null;
  }
}
