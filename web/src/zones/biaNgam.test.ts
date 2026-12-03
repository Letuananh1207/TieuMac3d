// R-AM-8: ngâm đọc bia — chọn bia gần nhất, tầm 2,5 m tới mép đế, không lặp liền, nhỏ dần khi đi xa, bia chưa có âm thì im.
import { describe, expect, it } from "vitest";
import {
  amBia,
  BIA_TAM,
  biaGanNhat,
  biaVolume,
  NgamBia,
  tenTepBia,
  type BiaNghe,
} from "./biaNgam";

const A: BiaNghe = { x: 0, z: 0, r: 1, am: "am/bia/a.mp3" };
const B: BiaNghe = { x: 6, z: 0, r: 1, am: "am/bia/b.mp3" };
const C: BiaNghe = { x: 0, z: 10, r: 1, am: null };
const LIST = [A, B, C];

describe("R-AM-8 ngâm bia", () => {
  it("tên tệp = mã điểm chữ câu đầu; chỉ bia có bản ghi mới có âm", () => {
    expect(tenTepBia("學而時習之/不亦說乎|xué ér|…")).toBe(
      "5b78-800c-6642-7fd2-4e4b",
    );
    expect(
      amBia("學而時習之/不亦說乎|x", new Set(["5b78-800c-6642-7fd2-4e4b"])),
    ).toBe("am/bia/5b78-800c-6642-7fd2-4e4b.mp3");
    expect(
      amBia("千里之行/始於足下|x", new Set(["5b78-800c-6642-7fd2-4e4b"])),
    ).toBeNull();
    expect(amBia(undefined)).toBeNull();
  });

  it("bản ghi đóng gói: bia Luận Ngữ 學而 có âm, 千里之行 chưa có", () => {
    expect(amBia("學而時習之/不亦說乎|…")).not.toBeNull();
    expect(amBia("千里之行/始於足下|…")).toBeNull();
  });

  it("chọn bia gần nhất, khoảng cách tới mép đế", () => {
    expect(biaGanNhat(LIST, 4, 0)).toEqual({ bia: B, d: 1 });
    expect(biaGanNhat(LIST, 0.5, 0)?.d).toBe(0);
  });

  it("âm lượng: ≤ 2,5 m đầy, giảm đều, ≥ 5,5 m tắt", () => {
    expect(biaVolume(BIA_TAM)).toBe(1);
    expect(biaVolume(4)).toBeCloseTo(0.5);
    expect(biaVolume(5.5)).toBe(0);
  });

  it("vào tầm phát một lần, đứng yên không lặp; đi khỏi rồi quay lại thì phát lại", () => {
    const n = new NgamBia();
    expect(n.buoc(LIST, -5, 0, false).lenh).toBeNull(); // mép đế A cách 4 m
    expect(n.buoc(LIST, -3, 0, false).lenh).toEqual({ phat: A.am });
    n.het();
    expect(n.buoc(LIST, -3, 0, false).lenh).toBeNull();
    expect(n.buoc(LIST, -2.5, 0, false).lenh).toBeNull();
    expect(n.buoc(LIST, -6, 0, false).lenh).toBeNull(); // ra quá tầm + 1,5 m
    expect(n.buoc(LIST, -3, 0, false).lenh).toEqual({ phat: A.am });
  });

  it("sang bia khác trong tầm → phát bia đó; đi xa nhỏ dần rồi dừng", () => {
    const n = new NgamBia();
    expect(n.buoc(LIST, 0, 2, false).lenh).toEqual({ phat: A.am });
    expect(n.buoc(LIST, 8, 0, false).lenh).toEqual({ phat: B.am });
    const xa = n.buoc(LIST, 13, 0, false); // mép đế B cách 6 m
    expect(xa).toEqual({ lenh: { dung: true }, vol: 0, gan: null });
    expect(n.buoc(LIST, 11, 0, false).vol).toBe(0); // đã dừng, chưa đi khỏi đủ xa → không phát lại
  });

  it("bia chưa có bản ghi → im; màn che / tắt Tiếng → dừng, không phát", () => {
    const n = new NgamBia();
    expect(n.buoc(LIST, 0, 11, false).lenh).toBeNull();
    expect(n.buoc(LIST, -3, 0, true).lenh).toBeNull();
    expect(n.buoc(LIST, -3, 0, false).lenh).toEqual({ phat: A.am });
    expect(n.buoc(LIST, -3, 0, true).lenh).toEqual({ dung: true });
  });

  it("nút loa: chỉ hiện ở bia có tiếng trong tầm; nghe lại phát từ đầu, không hiện khi che", () => {
    const n = new NgamBia();
    expect(n.buoc(LIST, -3, 0, false).gan).toBe(A);
    n.het();
    expect(n.dangPhat).toBeNull();
    expect(n.phatLai(A)).toEqual({ phat: A.am });
    expect(n.dangPhat).toBe(A);
    expect(n.buoc(LIST, -3, 0, false)).toEqual({ lenh: null, vol: 1, gan: A }); // không lặp liền sau nghe lại
    expect(n.buoc(LIST, -3, 0, true).gan).toBeNull();
    expect(n.buoc(LIST, 0, 11, false).gan).toBeNull(); // bia C không có tiếng
    expect(n.phatLai(C)).toBeNull();
  });
});
