/**
 * CÃ¡ch bÆ¡i cá»§a Ä‘Ã n cÃ¡ ao (V-326 â€” dÃ¹ng chung: cÃ¡ chÃ©p Máº·c TrÃ¬ `caAo.ts`, bÃ³ng cÃ¡ ao NÃ´ng tráº¡i `aoCa.ts`). Há»“ sÆ¡
 * `docs/tham_khao/ca-bien-hanh-vi.md`: cÃ¡ khÃ´ng Ä‘á»©ng yÃªn tuyá»‡t Ä‘á»‘i â€” lÆ°á»£n cháº­m, Ä‘á»•i tá»‘c Ä‘á»™ tá»«ng cháº·ng, cÃ³ lÃºc dá»«ng lÆ¡ lá»­ng
 * (váº«n quáº¡t vÃ¢y, Ä‘uÃ´i láº¯c nháº¹, trÃ´i cháº­m), tá»« dá»«ng sang bÆ¡i báº±ng má»™t cÃº quáº«y rá»“i lÆ°á»›t giáº£m dáº§n. HÆ°á»›ng thÃ¢n theo tá»‘c Ä‘á»™ quay
 * cÃ³ giá»›i háº¡n + gia tá»‘c quay (khÃ´ng giáº­t); trÃ¡nh bá» báº±ng nhÃ¬n trÆ°á»›c, trÃ¡nh nhau báº±ng lá»±c Ä‘áº©y má»m. Thá»‰nh thoáº£ng ná»•i Ä‘á»›p máº·t
 * nÆ°á»›c (`onGulp` â†’ gá»£n), cÃ³ con láº·n sÃ¢u má»™t lÃºc. Cho Äƒn: bÆ¡i láº¡i nhanh dáº§n, chen nhau Ä‘á»›p quanh má»“i, rá»“i táº£n tá»« tá»«.
 */
import type * as THREE from 'three';

/** Khoáº£ng cÃ¡ch tá»‘i thiá»ƒu giá»¯a tÃ¢m hai con (m, nhÃ¢n cá»¡ trung bÃ¬nh) â€” V-326: cho Äƒn lÃ¢u khÃ´ng chá»“ng lÃªn nhau. */
const MIN_GAP = 0.6;

/** Tá»‘c Ä‘á»™ quay tá»‘i Ä‘a (rad/s) â€” lÃºc tranh má»“i; lÆ°á»£n thÆ°á»ng cháº­m hÆ¡n nhiá»u. */
export const MAX_TURN = 2.4;
const TURN_FREE = 1.1;
const TURN_REST = 0.5;
/** gia tá»‘c quay (rad/sÂ²): lÆ°á»£n / tranh má»“i */
const TURN_ACC = 3;
const TURN_ACC_FEED = 6;
/** bÆ°á»›c mÃ´ phá»ng tá»‘i Ä‘a (s) â€” khung dÃ i chia nhá» */
const STEP = 1 / 20;
/** thá»i gian má»™t láº§n Ä‘á»›p (s) */
export const GULP_T = 0.7;
/** sau khi háº¿t má»“i: bÆ¡i cháº­m táº£n dáº§n (s) */
const FULL_T = 7;

/** Tráº¡ng thÃ¡i bÆ¡i cá»§a má»™t con (Ä‘á»c Ä‘á»ƒ váº½: uá»‘n thÃ¢n, láº·n, Ä‘á»›p). */
export interface FishSwim {
  readonly x: number;
  readonly z: number;
  /** hÆ°á»›ng Ä‘áº§u (rad, x = cos, z = sin) */
  readonly a: number;
  /** tá»‘c Ä‘á»™ quay hiá»‡n táº¡i (rad/s) */
  readonly w: number;
  /** tá»‘c Ä‘á»™ (m/s) */
  readonly v: number;
  /** pha quáº«y Ä‘uÃ´i, biÃªn Ä‘á»™ quáº«y (m á»Ÿ chÃ³p Ä‘uÃ´i), pha quáº¡t vÃ¢y ngá»±c */
  readonly tail: number;
  readonly amp: number;
  readonly fin: number;
  /** 0 = sÃ¡t máº·t nÆ°á»›c â€¦ 1 = láº·n sÃ¢u */
  readonly depth: number;
  /** > 0: Ä‘ang Ä‘á»›p (giÃ¢y cÃ²n láº¡i, tá»‘i Ä‘a `GULP_T`) */
  readonly gulp: number;
  readonly size: number;
}

interface Fish {
  x: number;
  z: number;
  a: number;
  w: number;
  v: number;
  cruise: number;
  tx: number;
  tz: number;
  size: number;
  tail: number;
  amp: number;
  fin: number;
  depth: number;
  deep: number;
  rest: boolean;
  timer: number;
  kick: number;
  gulp: number;
  full: number;
}

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/**
 * ÄÃ n cÃ¡ bÆ¡i trong lÃ²ng ao (bÃ¡n kÃ­nh `radius` quanh tÃ¢m). `attract` (phao Ä‘ang tháº£) â†’ ná»­a Ä‘Ã n lÆ°á»£n cháº­m quanh phao;
 * `attractAll` (cho cÃ¡ Äƒn â€” R-AO-1) â†’ cáº£ Ä‘Ã n bÆ¡i nhanh dáº§n láº¡i chen nhau quanh má»“i. Má»—i khung ghi `[x, z, hÆ°á»›ng + láº¯c Ä‘uÃ´i, cá»¡]`
 * vÃ o `out` (bÃ³ng cÃ¡ trong shader nÆ°á»›c ao NÃ´ng tráº¡i); `swim(i)` cho tráº¡ng thÃ¡i Ä‘á»§ Ä‘á»ƒ váº½ cÃ¡ 3D.
 */
export class FishSchool {
  attract: { x: number; z: number } | null = null;
  /** cáº£ Ä‘Ã n tá»¥ vá» `attract` vÃ  bÆ¡i nhanh tá»›i (cho cÃ¡ Äƒn â€” R-AO-1); thiáº¿u = ná»­a Ä‘Ã n, bÆ¡i cháº­m láº¡i (phao cÃ¢u) */
  attractAll = false;
  /** gÃ³c quay vÃ²ng xoÃ¡y quanh má»“i (rad) */
  private spin = 0;
  /** má»™t con ná»•i lÃªn Ä‘á»›p máº·t nÆ°á»›c á»Ÿ (x, z) â€” váº½ gá»£n */
  onGulp: ((x: number, z: number, size: number) => void) | null = null;
  private readonly fish: Fish[] = [];
  private seed: number;
  /** sá»‘ con Ä‘ang hiá»‡n (L-32: = sá»‘ cÃ¡ tháº­t trong ao, tá»‘i Ä‘a [n] dá»±ng sáºµn) */
  private shown: number;

  constructor(
    n: number,
    private readonly cx: number,
    private readonly cz: number,
    private readonly radius: number,
    private readonly out: THREE.Vector4[],
    seed = 11,
  ) {
    this.seed = seed;
    this.shown = Math.min(n, out.length);
    for (let i = 0; i < this.shown; i++) {
      const p = this.pick();
      const q = this.pick();
      this.fish.push({
        x: p.x,
        z: p.z,
        a: Math.atan2(q.z - p.z, q.x - p.x),
        w: 0,
        v: 0.1 + this.rand() * 0.1,
        cruise: 0.14 + this.rand() * 0.18,
        tx: q.x,
        tz: q.z,
        size: 0.75 + this.rand() * 0.25,
        tail: this.rand() * 6.28,
        amp: 0.04,
        fin: this.rand() * 6.28,
        depth: this.rand() < 0.2 ? 0.8 : this.rand() * 0.2,
        deep: 0,
        rest: false,
        timer: 2 + this.rand() * 8,
        kick: 0,
        gulp: 0,
        full: 0,
      });
    }
    this.update(0);
  }

  private rand(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  private pick(): { x: number; z: number } {
    const a = this.rand() * Math.PI * 2;
    const r = Math.sqrt(this.rand()) * this.radius * 0.9;
    return { x: this.cx + Math.cos(a) * r, z: this.cz + Math.sin(a) * r };
  }

  /** ÄÃ­ch quanh má»“i / phao: vÃ²ng `lo`â€“`hi` m, váº«n trong lÃ²ng ao. */
  private near(at: { x: number; z: number }, lo: number, hi: number): { x: number; z: number } {
    const a = this.rand() * Math.PI * 2;
    const r = lo + this.rand() * (hi - lo);
    const x = at.x + Math.cos(a) * r;
    const z = at.z + Math.sin(a) * r;
    const d = Math.hypot(x - this.cx, z - this.cz);
    const k = d > this.radius * 0.95 ? (this.radius * 0.95) / d : 1;
    return { x: this.cx + (x - this.cx) * k, z: this.cz + (z - this.cz) * k };
  }

  /** Hiá»‡n Ä‘Ãºng [n] con (sá»‘ cÃ¡ trong ao â€” R-NONG-10, L-32); con dÆ° táº¯t (cá»¡ 0 = khÃ´ng cÃ³ cÃ¡). */
  setCount(n: number): void {
    this.shown = Math.max(0, Math.min(n, this.fish.length));
    for (let i = this.shown; i < this.out.length; i++) this.out[i].w = 0;
  }

  update(dt: number): void {
    let left = dt;
    do {
      const h = Math.min(STEP, left);
      for (let i = 0; i < this.shown; i++) this.step(this.fish[i], i, h);
      left -= h;
    } while (left > 1e-9);
    for (let i = 0; i < this.shown; i++) {
      const f = this.fish[i];
      this.out[i].set(f.x, f.z, f.a + Math.sin(f.tail) * f.amp * 1.6, f.size);
    }
  }

  /** Cháº·ng má»›i khi lÆ°á»£n tá»± do: bÆ¡i tiáº¿p (tá»‘c Ä‘á»™ má»›i, cÃ³ thá»ƒ láº·n) hoáº·c dá»«ng lÆ¡ lá»­ng. */
  private nextLeg(f: Fish): void {
    if (!f.rest && f.full <= 0 && this.rand() < 0.35) {
      f.rest = true;
      f.timer = 1.5 + this.rand() * 3;
      return;
    }
    if (f.rest) f.kick = 0.5; // tá»« dá»«ng sang bÆ¡i: má»™t cÃº quáº«y
    f.rest = false;
    f.timer = 5 + this.rand() * 8;
    f.cruise = f.full > 0 ? 0.1 + this.rand() * 0.06 : 0.12 + this.rand() * 0.22;
    f.deep = this.rand() < 0.18 ? 0.75 + this.rand() * 0.25 : this.rand() * 0.22;
    ({ x: f.tx, z: f.tz } = this.pick());
  }

  private step(f: Fish, i: number, dt: number): void {
    const lure = this.attract && (this.attractAll || i % 2 === 0) ? this.attract : null; // phao: ná»­a Ä‘Ã n; cho Äƒn: cáº£ Ä‘Ã n
    const feeding = !!lure && this.attractAll;
    if (dt <= 0) return;
    f.timer -= dt;
    f.kick = Math.max(0, f.kick - dt);
    f.gulp = Math.max(0, f.gulp - dt);
    if (feeding) f.full = FULL_T;
    else if (f.full > 0) f.full -= dt;
    if (feeding && lure) {
      // cho Äƒn (V-326): má»—i con má»™t chá»— trÃªn vÃ²ng xoÃ¡y quanh má»“i (hai vÃ²ng 0,5 / 0,8 m, quay cháº­m) â€” xoÃ¡y quanh má»“i, khÃ´ng dá»“n chá»“ng
      f.rest = false;
      if (i === 0) this.spin += dt * 0.35;
      const ang = (i / Math.max(1, this.shown)) * Math.PI * 2 + this.spin * (i % 2 ? -1 : 1);
      const rr = i % 2 ? 1.05 : 0.68;
      f.tx = lure.x + Math.cos(ang) * rr;
      f.tz = lure.z + Math.sin(ang) * rr;
    } else if (lure) {
      f.rest = false;
      if (Math.hypot(f.tx - lure.x, f.tz - lure.z) > 1.1) ({ x: f.tx, z: f.tz } = this.near(lure, 0.45, 1.05));
    } else if (f.timer <= 0) this.nextLeg(f);
    let dx = f.tx - f.x;
    let dz = f.tz - f.z;
    let dist = Math.hypot(dx, dz);
    if (!feeding && dist < 0.35) {
      ({ x: f.tx, z: f.tz } = lure ? this.near(lure, 0.45, 1.05) : this.pick());
      dx = f.tx - f.x;
      dz = f.tz - f.z;
      dist = Math.hypot(dx, dz);
    }
    // hÆ°á»›ng muá»‘n: tá»›i Ä‘Ã­ch (dá»«ng lÆ¡ lá»­ng: giá»¯ hÆ°á»›ng) + trÃ¡nh bá» (nhÃ¬n trÆ°á»›c) + trÃ¡nh nhau
    // cho Äƒn: tá»›i chá»— trÃªn vÃ²ng thÃ¬ bÆ¡i theo vÃ²ng (tiáº¿p tuyáº¿n) â€” khÃ´ng Ä‘á»©ng dá»“n má»™t Ä‘iá»ƒm
    const orbit = feeding && dist < 0.25;
    let ux = f.rest ? Math.cos(f.a) : orbit ? -dz / (dist || 1) + dx * 2 : dx / (dist || 1);
    let uz = f.rest ? Math.sin(f.a) : orbit ? dx / (dist || 1) + dz * 2 : dz / (dist || 1);
    const look = 0.5 + f.v * 1.6;
    const px = f.x + Math.cos(f.a) * look - this.cx;
    const pz = f.z + Math.sin(f.a) * look - this.cz;
    const pr = Math.hypot(px, pz);
    const lim = this.radius * 0.82;
    if (pr > lim) {
      const k = Math.min(2.5, ((pr - lim) / (this.radius * 0.2)) * 2);
      ux -= (px / pr) * k;
      uz -= (pz / pr) * k;
    }
    const sep = 0.55;
    for (let j = 0; j < this.shown; j++) {
      if (j === i) continue;
      const o = this.fish[j];
      const ox = f.x - o.x;
      const oz = f.z - o.z;
      const d = Math.hypot(ox, oz);
      if (d < sep && d > 1e-6) {
        const k = (1 - d / sep) * (feeding ? 1.6 : 1.4);
        ux += (ox / d) * k;
        uz += (oz / d) * k;
      }
    }
    const err = wrap(Math.atan2(uz, ux) - f.a);
    const maxT = feeding ? MAX_TURN : f.rest ? TURN_REST : TURN_FREE;
    const want = clamp(err * 2, -maxT, maxT);
    const acc = (feeding ? TURN_ACC_FEED : TURN_ACC) * dt;
    f.w = clamp(f.w + clamp(want - f.w, -acc, acc), -maxT, maxT);
    f.a = wrap(f.a + f.w * dt);
    // tá»‘c Ä‘á»™: tranh má»“i nhanh dáº§n theo khoáº£ng cÃ¡ch; phao: cháº­m; dá»«ng: trÃ´i ráº¥t cháº­m; cháº·ng lÆ°á»£n: tá»‘c Ä‘á»™ riÃªng
    const toLure = lure ? Math.hypot(lure.x - f.x, lure.z - f.z) : 0;
    let vWant = feeding ? Math.min(1.25, 0.3 + toLure * 0.38) : lure ? 0.18 : f.rest ? 0.025 : f.cruise;
    if (!f.rest) vWant *= 0.55 + 0.45 * Math.max(0, Math.cos(err)); // ráº½ gáº¯t thÃ¬ cháº­m láº¡i
    if (f.kick > 0) vWant = Math.max(vWant, 0.45);
    f.v += clamp(vWant - f.v, -0.3 * dt, (feeding ? 1.1 : 0.5) * dt); // tÄƒng tá»‘c nhanh, lÆ°á»›t giáº£m dáº§n
    f.x += Math.cos(f.a) * f.v * dt;
    f.z += Math.sin(f.a) * f.v * dt;
    // khoáº£ng cÃ¡ch tá»‘i thiá»ƒu giá»¯a hai con (V-326): lá»t vÃ o thÃ¬ Ä‘áº©y nháº¹ ra (chia Ä‘Ã´i) â€” thÃ¢n khÃ´ng chá»“ng lÃªn nhau
    for (let j = 0; j < this.shown; j++) {
      if (j === i) continue;
      const o = this.fish[j];
      const ox = f.x - o.x;
      const oz = f.z - o.z;
      const d = Math.hypot(ox, oz);
      const min = MIN_GAP * (f.size + o.size) * 0.5;
      if (d < min && d > 1e-6) {
        const push = Math.min((min - d) * 0.5, dt * 1.2);
        f.x += (ox / d) * push;
        f.z += (oz / d) * push;
        o.x -= (ox / d) * push;
        o.z -= (oz / d) * push;
      }
    }
    const r = Math.hypot(f.x - this.cx, f.z - this.cz);
    if (r > this.radius) {
      f.x = this.cx + ((f.x - this.cx) * this.radius) / r;
      f.z = this.cz + ((f.z - this.cz) * this.radius) / r;
    }
    // Ä‘uÃ´i quáº«y theo tá»‘c Ä‘á»™ (dá»«ng váº«n láº¯c nháº¹), cÃº quáº«y biÃªn lá»›n; vÃ¢y ngá»±c quáº¡t (dá»«ng quáº¡t nhanh hÆ¡n)
    f.tail += dt * (3 + f.v * 16 + (f.kick > 0 ? 6 : 0));
    const ampWant = Math.min(0.12, (f.rest ? 0.03 : 0.035 + f.v * 0.09) + (f.kick > 0 ? 0.04 : 0) + Math.abs(f.w) * 0.015);
    f.amp += (ampWant - f.amp) * Math.min(1, dt * 3);
    f.fin += dt * (f.rest ? 4.5 : 2.5 + f.v * 3);
    // láº·n / ná»•i: cho Äƒn, phao â†’ sÃ¡t máº·t nÆ°á»›c
    const deepWant = lure || f.full > 0 ? 0 : f.deep;
    f.depth += (deepWant - f.depth) * (1 - Math.exp(-dt * (feeding ? 1.5 : 0.45)));
    // Ä‘á»›p máº·t nÆ°á»›c: tranh má»“i gáº§n má»“i thÃ¬ Ä‘á»›p liÃªn tá»¥c; lÆ°á»£n thÆ°á»ng thá»‰nh thoáº£ng
    const chance = feeding ? (toLure < 1.0 ? 1.1 : 0) : f.depth < 0.25 ? 0.025 : 0;
    if (f.gulp <= 0 && this.rand() < chance * dt) {
      f.gulp = GULP_T;
      this.onGulp?.(f.x + Math.cos(f.a) * 0.3 * f.size, f.z + Math.sin(f.a) * 0.3 * f.size, f.size);
    }
  }

  /** Tráº¡ng thÃ¡i bÆ¡i con thá»© `i` (váº½ cÃ¡ 3D). */
  swim(i: number): FishSwim {
    return this.fish[i];
  }

  /** Sá»‘ con Ä‘ang hiá»‡n. */
  get count(): number {
    return this.shown;
  }

  /** Vá»‹ trÃ­ hiá»‡n táº¡i (test / chá»¥p). */
  positions(): { x: number; z: number }[] {
    return this.fish.slice(0, this.shown).map((f) => ({ x: f.x, z: f.z }));
  }
}
