/**
 * Giáo trình khoá Bộ thủ (V-261 B2, R-LOP-3): 214 bộ chia **36 buổi** (34 buổi × 6 bộ + 2 buổi × 5) theo **độ thường gặp**, gom
 * theo nghĩa (người, trời đất, cây cỏ, nói và đi…) — không theo số nét. Bộ đầu mỗi buổi = **bộ tiêu biểu** (ô lộ trình 6 × 6).
 * Tên buổi chỉ tiếng Việt (R-HUD-4). Mã buổi `bo-01` … `bo-36` (cùng sổ bài đã học `tu-vung.bai` với bài HSK — R-LOP-6);
 * **chép cùng thứ tự** ở Dart `app/lib/journey/bo_thu.dart` (tiến độ cũ — test `buoi.test.ts` so hai file). Thuần.
 */
import type { BaiHoc } from '../tuVung/bai';
import { tuCuaBai, type Tu } from '../tuVung/tu';
import { boTheoMa, tuCuaBo, type BoThu } from './boThu';

/** Mã khoá Bộ thủ trên cầu nối (`cap` = 0 — docs/bridge.md `courseAct`). */
export const KHOA_BO_THU = 0;

const RAW: readonly (readonly [string, string])[] = [
  ['Người và thân thể', 'nhan khau thu tuc muc tam'],
  ['Trời đất', 'nhat nguyet thuy hoa tho son'],
  ['Cây cỏ, ruộng vườn', 'moc thao truc hoa-lua me dien'],
  ['Nói năng, đi lại', 'ngon suoc tau xich hanh mon'],
  ['Nhà cửa', 'mien nghiem ho vi huyet-hang han'],
  ['To nhỏ, sức lực', 'dai tieu luc dao cung xa'],
  ['Gia đình', 'nu tu phu-cha nhan-di lao than'],
  ['Áo, ăn, thuốc', 'y thuc mich nach thi dau-ruou'],
  ['Của quý', 'kim boi ngoc thach bach cong'],
  ['Đầu và mặt', 'hiet nhi-tai tu-minh dien-mat thu-dau nha'],
  ['Thịt, lông, da', 'nhuc mao bi cach cot vu-long'],
  ['Gia súc, chim', 'khuyen nguu duong ma thi-heo dieu'],
  ['Cá, sâu, rồng', 'ngu trung chuy loc quy-rua long'],
  ['Làng xóm, sông núi', 'phu ap ly coc xuyen tich'],
  ['Mưa gió, màu trời', 'vu phong khi bang thanh xich-do'],
  ['Đánh, cầm, nắm', 'phoc huu thon trao thu-binh qua'],
  ['Đứng, dừng, đến', 'lap chi-dung chi-den nhap sinh truy'],
  ['Nhìn, nghe, nếm', 'kien am viet khiem thiet cam'],
  ['Số và hướng', 'nhat-mot nhi bat thap ky phuong'],
  ['Chữ và màu', 'van sac hac hoang huyen sam'],
  ['Nét gốc', 'con chu phiet at quyet dau'],
  ['Khung bao', 'quynh mich-trum kham bao phuong-tu he'],
  ['Thìa, bói, học trò', 'chuy-thia boc tiet khu si can'],
  ['Bản thân, khăn', 'thi-xac ky-than can-khan yeu ty-so thi-ho'],
  ['Bước dài, tay chắp', 'dan cung-chap dac ke tuy uong'],
  ['Đong đếm, đồ dùng', 'dau-dong can-riu chi phien dung manh'],
  ['Không, chớ, cay', 'vo dai-xau vo-cho phi nhi-ma tan'],
  ['Bếp núc', 'qua-dua ngoa phau cuu-coi dau-hat cach-dinh'],
  ['Tên, lưới, bút', 'mau thi-ten vong loi duat giac'],
  ['Chân bước, thuyền đi', 'so bat-gat suyen chu-thuyen can-que nhuu'],
  ['Thú rừng, máu', 'ho-van trai thu-chuot manh-ech quy huyet'],
  ['Lúa mạch, rau hẹ', 'mach ma-gai thu-nep huong cuu triet'],
  ['Cao, dài, bề tôi', 'than-thin than-toi truong cao a tuong'],
  ['Tóc, răng, mũi', 'buu xi ty phi-bay bien hao'],
  ['Trống, đỉnh, sáo', 'co dinh suong duoc chi-may'],
  ['Hiếm gặp', 'dau-danh dai-kip vi-da lo te'],
];

/** 36 buổi của khoá Bộ thủ theo thứ tự học; `tu` = mã bộ theo thứ tự giảng. */
export const BUOI_BO_THU: readonly BaiHoc[] = RAW.map(([ten, ids], i) => ({
  id: `bo-${String(i + 1).padStart(2, '0')}`,
  ten,
  cap: KHOA_BO_THU,
  tu: ids.split(' '),
}));

/** Buổi bộ thủ (`bo-07`)? */
export const laBuoiBo = (id: string): boolean => /^bo-\d\d$/.test(id);

/** "Từ" của một buổi: bài HSK → từ của bài; buổi bộ thủ → các bộ ở dạng "từ" (`tuCuaBo`). */
export function tuCuaBuoi(b: BaiHoc): Tu[] {
  if (b.cap !== KHOA_BO_THU) return tuCuaBai(b);
  return b.tu.map((id) => boTheoMa(id)).filter((x): x is BoThu => !!x).map((x) => tuCuaBo(x, b.id));
}
