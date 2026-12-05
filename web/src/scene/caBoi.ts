/**
 * Cách bơi của đàn cá ao (V-326 — dùng chung: cá chép Mặc Trì `caAo.ts`, bóng cá ao Nông trại `aoCa.ts`). Hồ sơ
 * `docs/tham_khao/ca-bien-hanh-vi.md`: cá không đứng yên tuyệt đối — lượn chậm, đổi tốc độ từng chặng, có lúc dừng lơ lửng
 * (vẫn quạt vây, đuôi lắc nhẹ, trôi chậm), từ dừng sang bơi bằng một cú quẫy rồi lướt giảm dần. Hướng thân theo tốc độ quay
 * có giới hạn + gia tốc quay (không giật); tránh bờ bằng nhìn trước, tránh nhau bằng lực đẩy mềm. Thỉnh thoảng nổi đớp mặt
 * nước (`onGulp` → gợn), có con lặn sâu một lúc. Cho ăn: bơi lại nhanh dần, chen nhau đớp quanh mồi, rồi tản từ từ.
 */
import type * as THREE from 'three';

/** Khoảng cách tối thiểu giữa tâm hai con (m, nhân cỡ trung bình) — V-326: cho ăn lâu không chồng lên nhau. */
const MIN_GAP = 0.6;

/** Tốc độ quay tối đa (rad/s) — lúc tranh mồi; lượn thường chậm hơn nhiều. */
export const MAX_TURN = 2.4;
const TURN_FREE = 1.1;
const TURN_REST = 0.5;
/** gia tốc quay (rad/s²): lượn / tranh mồi */
const TURN_ACC = 3;
const TURN_ACC_FEED = 6;
/** bước mô phỏng tối đa (s) — khung dài chia nhỏ */
const STEP = 1 / 20;
/** thời gian một lần đớp (s) */
export const GULP_T = 0.7;
/** sau khi hết mồi: bơi chậm tản dần (s) */
const FULL_T = 7;

/** Trạng thái bơi của một con (đọc để vẽ: uốn thân, lặn, đớp). */
export interface FishSwim {
  readonly x: number;
  readonly z: number;
  /** hướng đầu (rad, x = cos, z = sin) */
  readonly a: number;
  /** tốc độ quay hiện tại (rad/s) */
  readonly w: number;
  /** tốc độ (m/s) */
  readonly v: number;
  /** pha quẫy đuôi, biên độ quẫy (m ở chóp đuôi), pha quạt vây ngực */
  readonly tail: number;
  readonly amp: number;
  readonly fin: number;
  /** 0 = sát mặt nước … 1 = lặn sâu */
  readonly depth: number;
  /** > 0: đang đớp (giây còn lại, tối đa `GULP_T`) */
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
 * Đàn cá bơi trong lòng ao (bán kính `radius` quanh tâm). `attract` (phao đang thả) → nửa đàn lượn chậm quanh phao;
 * `attractAll` (cho cá ăn — R-AO-1) → cả đàn bơi nhanh dần lại chen nhau quanh mồi. Mỗi khung ghi `[x, z, hướng + lắc đuôi, cỡ]`
 * vào `out` (bóng cá trong shader nước ao Nông trại); `swim(i)` cho trạng thái đủ để vẽ cá 3D.
 */
export class FishSchool {
  attract: { x: number; z: number } | null = null;
  /** cả đàn tụ về `attract` và bơi nhanh tới (cho cá ăn — R-AO-1); thiếu = nửa đàn, bơi chậm lại (phao câu) */
  attractAll = false;
  /** góc quay vòng xoáy quanh mồi (rad) */
  private spin = 0;
  /** một con nổi lên đớp mặt nước ở (x, z) — vẽ gợn */
  onGulp: ((x: number, z: number, size: number) => void) | null = null;
  private readonly fish: Fish[] = [];
  private seed: number;
  /** số con đang hiện (L-32: = số cá thật trong ao, tối đa [n] dựng sẵn) */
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

  /** Đích quanh mồi / phao: vòng `lo`–`hi` m, vẫn trong lòng ao. */
  private near(at: { x: number; z: number }, lo: number, hi: number): { x: number; z: number } {
    const a = this.rand() * Math.PI * 2;
    const r = lo + this.rand() * (hi - lo);
    const x = at.x + Math.cos(a) * r;
    const z = at.z + Math.sin(a) * r;
    const d = Math.hypot(x - this.cx, z - this.cz);
    const k = d > this.radius * 0.95 ? (this.radius * 0.95) / d : 1;
    return { x: this.cx + (x - this.cx) * k, z: this.cz + (z - this.cz) * k };
  }

  /** Hiện đúng [n] con (số cá trong ao — R-NONG-10, L-32); con dư tắt (cỡ 0 = không có cá). */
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

  /** Chặng mới khi lượn tự do: bơi tiếp (tốc độ mới, có thể lặn) hoặc dừng lơ lửng. */
  private nextLeg(f: Fish): void {
    if (!f.rest && f.full <= 0 && this.rand() < 0.35) {
      f.rest = true;
      f.timer = 1.5 + this.rand() * 3;
      return;
    }
    if (f.rest) f.kick = 0.5; // từ dừng sang bơi: một cú quẫy
    f.rest = false;
    f.timer = 5 + this.rand() * 8;
    f.cruise = f.full > 0 ? 0.1 + this.rand() * 0.06 : 0.12 + this.rand() * 0.22;
    f.deep = this.rand() < 0.18 ? 0.75 + this.rand() * 0.25 : this.rand() * 0.22;
    ({ x: f.tx, z: f.tz } = this.pick());
  }

  private step(f: Fish, i: number, dt: number): void {
    const lure = this.attract && (this.attractAll || i % 2 === 0) ? this.attract : null; // phao: nửa đàn; cho ăn: cả đàn
    const feeding = !!lure && this.attractAll;
    if (dt <= 0) return;
    f.timer -= dt;
    f.kick = Math.max(0, f.kick - dt);
    f.gulp = Math.max(0, f.gulp - dt);
    if (feeding) f.full = FULL_T;
    else if (f.full > 0) f.full -= dt;
    if (feeding && lure) {
      // cho ăn (V-326): mỗi con một chỗ trên vòng xoáy quanh mồi (hai vòng 0,5 / 0,8 m, quay chậm) — xoáy quanh mồi, không dồn chồng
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
    // hướng muốn: tới đích (dừng lơ lửng: giữ hướng) + tránh bờ (nhìn trước) + tránh nhau
    // cho ăn: tới chỗ trên vòng thì bơi theo vòng (tiếp tuyến) — không đứng dồn một điểm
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
    // tốc độ: tranh mồi nhanh dần theo khoảng cách; phao: chậm; dừng: trôi rất chậm; chặng lượn: tốc độ riêng
    const toLure = lure ? Math.hypot(lure.x - f.x, lure.z - f.z) : 0;
    let vWant = feeding ? Math.min(1.25, 0.3 + toLure * 0.38) : lure ? 0.18 : f.rest ? 0.025 : f.cruise;
    if (!f.rest) vWant *= 0.55 + 0.45 * Math.max(0, Math.cos(err)); // rẽ gắt thì chậm lại
    if (f.kick > 0) vWant = Math.max(vWant, 0.45);
    f.v += clamp(vWant - f.v, -0.3 * dt, (feeding ? 1.1 : 0.5) * dt); // tăng tốc nhanh, lướt giảm dần
    f.x += Math.cos(f.a) * f.v * dt;
    f.z += Math.sin(f.a) * f.v * dt;
    // khoảng cách tối thiểu giữa hai con (V-326): lọt vào thì đẩy nhẹ ra (chia đôi) — thân không chồng lên nhau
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
    // đuôi quẫy theo tốc độ (dừng vẫn lắc nhẹ), cú quẫy biên lớn; vây ngực quạt (dừng quạt nhanh hơn)
    f.tail += dt * (3 + f.v * 16 + (f.kick > 0 ? 6 : 0));
    const ampWant = Math.min(0.12, (f.rest ? 0.03 : 0.035 + f.v * 0.09) + (f.kick > 0 ? 0.04 : 0) + Math.abs(f.w) * 0.015);
    f.amp += (ampWant - f.amp) * Math.min(1, dt * 3);
    f.fin += dt * (f.rest ? 4.5 : 2.5 + f.v * 3);
    // lặn / nổi: cho ăn, phao → sát mặt nước
    const deepWant = lure || f.full > 0 ? 0 : f.deep;
    f.depth += (deepWant - f.depth) * (1 - Math.exp(-dt * (feeding ? 1.5 : 0.45)));
    // đớp mặt nước: tranh mồi gần mồi thì đớp liên tục; lượn thường thỉnh thoảng
    const chance = feeding ? (toLure < 1.0 ? 1.1 : 0) : f.depth < 0.25 ? 0.025 : 0;
    if (f.gulp <= 0 && this.rand() < chance * dt) {
      f.gulp = GULP_T;
      this.onGulp?.(f.x + Math.cos(f.a) * 0.3 * f.size, f.z + Math.sin(f.a) * 0.3 * f.size, f.size);
    }
  }

  /** Trạng thái bơi con thứ `i` (vẽ cá 3D). */
  swim(i: number): FishSwim {
    return this.fish[i];
  }

  /** Số con đang hiện. */
  get count(): number {
    return this.shown;
  }

  /** Vị trí hiện tại (test / chụp). */
  positions(): { x: number; z: number }[] {
    return this.fish.slice(0, this.shown).map((f) => ({ x: f.x, z: f.z }));
  }
}
