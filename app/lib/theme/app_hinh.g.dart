// Sinh bởi web/scripts/hinh.mjs từ design/icons/hinh.json — không sửa tay (`cd web && npm run hinh`).
// Ảnh dùng chung với scene web: `npm run build` chép vào app/assets/scene/hinh/.

/// Đường dẫn asset hình minh hoạ (WebP alpha, cỡ 160). Dùng qua widget `Hinh` (app/lib/theme/hinh.dart).
abstract final class AppHinh {
  static const dir = 'assets/scene/hinh';
  /// Bản đồ (đợt 1)
  static const banDo = 'assets/scene/hinh/ban-do.webp';
  /// Về nhà (đợt 1)
  static const veNha = 'assets/scene/hinh/ve-nha.webp';
  /// Biểu cảm (đợt 1)
  static const bieuCam = 'assets/scene/hinh/bieu-cam.webp';
  /// Túi đồ (đợt 1)
  static const tuiDo = 'assets/scene/hinh/tui-do.webp';
  /// Nhiệm vụ (đợt 1)
  static const nhiemVu = 'assets/scene/hinh/nhiem-vu.webp';
  /// Nhảy (đợt 1)
  static const nhay = 'assets/scene/hinh/nhay.webp';
  /// Nhảy (đợt 1)
  static const nhayNut = 'assets/scene/hinh/nhay-nut.webp';
  /// Chào (đợt 1)
  static const chao = 'assets/scene/hinh/chao.webp';
  /// Chào (đợt 1)
  static const chaoNut = 'assets/scene/hinh/chao-nut.webp';
  /// Ngồi ôn (đợt 1)
  static const ngoiOn = 'assets/scene/hinh/ngoi-on.webp';
  /// Ngồi ôn (đợt 1)
  static const ngoiOnNut = 'assets/scene/hinh/ngoi-on-nut.webp';
  /// Trò chuyện (đợt 1)
  static const troChuyen = 'assets/scene/hinh/tro-chuyen.webp';
  /// Trang trí (đợt 1)
  static const trangTri = 'assets/scene/hinh/trang-tri.webp';
  /// Đọc sách (đợt 1)
  static const docSach = 'assets/scene/hinh/doc-sach.webp';
  /// Đọc sách (đợt 1)
  static const docSachNut = 'assets/scene/hinh/doc-sach-nut.webp';
  /// Ngồi (đợt 2)
  static const ngoi = 'assets/scene/hinh/ngoi.webp';
  /// Ra sân / Rời bàn (đợt 2)
  static const raSan = 'assets/scene/hinh/ra-san.webp';
  /// Xem bảng (đợt 2)
  static const xemBang = 'assets/scene/hinh/xem-bang.webp';
  /// Vào tiệm (đợt 2)
  static const vaoTiem = 'assets/scene/hinh/vao-tiem.webp';
  /// Vào học (đợt 2)
  static const vaoHoc = 'assets/scene/hinh/vao-hoc.webp';
  /// Gieo (đợt 2)
  static const gieo = 'assets/scene/hinh/gieo.webp';
  /// Tưới (đợt 2)
  static const tuoi = 'assets/scene/hinh/tuoi.webp';
  /// Thu (đợt 2)
  static const thu = 'assets/scene/hinh/thu.webp';
  /// Mở ô (đợt 2)
  static const moO = 'assets/scene/hinh/mo-o.webp';
  /// Bán (đợt 2)
  static const ban = 'assets/scene/hinh/ban.webp';
  /// Vẫy tay (đợt 2)
  static const vayTay = 'assets/scene/hinh/vay-tay.webp';
  /// Vẫy tay (đợt 2)
  static const vayTayMat = 'assets/scene/hinh/vay-tay-mat.webp';
  /// Chắp tay (đợt 2)
  static const chapTay = 'assets/scene/hinh/chap-tay.webp';
  /// Chắp tay (đợt 2)
  static const chapTayMat = 'assets/scene/hinh/chap-tay-mat.webp';
  /// Vỗ tay (đợt 2)
  static const voTay = 'assets/scene/hinh/vo-tay.webp';
  /// Vỗ tay (đợt 2)
  static const voTayMat = 'assets/scene/hinh/vo-tay-mat.webp';
  /// Cười (đợt 2)
  static const cuoi = 'assets/scene/hinh/cuoi.webp';
  /// Cười (đợt 2)
  static const cuoiMat = 'assets/scene/hinh/cuoi-mat.webp';
  /// Nhảy mừng (đợt 2)
  static const nhayMung = 'assets/scene/hinh/nhay-mung.webp';
  /// Nhảy mừng (đợt 2)
  static const nhayMungMat = 'assets/scene/hinh/nhay-mung-mat.webp';
  /// Suy nghĩ (đợt 2)
  static const suyNghi = 'assets/scene/hinh/suy-nghi.webp';
  /// Suy nghĩ (đợt 2)
  static const suyNghiMat = 'assets/scene/hinh/suy-nghi-mat.webp';
  /// Ngồi nghỉ (đợt 2)
  static const ngoiNghi = 'assets/scene/hinh/ngoi-nghi.webp';
  /// Ngồi nghỉ (đợt 2)
  static const ngoiNghiMat = 'assets/scene/hinh/ngoi-nghi-mat.webp';
  /// Cửa hàng nông trại (đợt 3)
  static const cuaHangNong = 'assets/scene/hinh/cua-hang-nong.webp';
  /// Kho nông trại (vật nuôi chờ thả) (đợt 3)
  static const khoNong = 'assets/scene/hinh/kho-nong.webp';

  /// Mã hình từ vựng HSK có sẵn (`tu-<mã điểm>`, file `assets/scene/hinh/<mã>.webp`; 68 hình) — tra bằng `HinhTu.asset`
  /// (app/lib/lesson/hinh_tu.dart). Lô mới chốt → `npm run hinh` / build sinh lại, không sửa code.
  static const tuVung = <String>{
    'tu-7231', // 爱 ài
    'tu-516b', // 八 bā
    'tu-7238-7238', // 爸爸 bàba
    'tu-676f-5b50', // 杯子 bēizi
    'tu-5317-4eac', // 北京 Běijīng
    'tu-672c', // 本 běn
    'tu-4e0d', // 不 bù
    'tu-4e0d-5ba2-6c14', // 不客气 bú kèqi
    'tu-83dc', // 菜 cài
    'tu-8336', // 茶 chá
    'tu-5403', // 吃 chī
    'tu-51fa-79df-8f66', // 出租车 chūzūchē
    'tu-6253-7535-8bdd', // 打电话 dǎ diànhuà
    'tu-5927', // 大 dà
    'tu-7684', // 的 de
    'tu-70b9', // 点 diǎn
    'tu-7535-8111', // 电脑 diànnǎo
    'tu-7535-89c6', // 电视 diànshì
    'tu-7535-5f71', // 电影 diànyǐng
    'tu-4e1c-897f', // 东西 dōngxi
    'tu-90fd', // 都 dōu
    'tu-8bfb', // 读 dú
    'tu-5bf9-4e0d-8d77', // 对不起 duìbuqǐ
    'tu-591a', // 多 duō
    'tu-591a-5c11', // 多少 duōshao
    'tu-513f-5b50', // 儿子 érzi
    'tu-4e8c', // 二 èr
    'tu-996d-5e97', // 饭店 fàndiàn
    'tu-98de-673a', // 飞机 fēijī
    'tu-5206-949f', // 分钟 fēnzhōng
    'tu-9ad8-5174', // 高兴 gāoxìng
    'tu-4e2a', // 个 gè
    'tu-5de5-4f5c', // 工作 gōngzuò
    'tu-72d7', // 狗 gǒu
    'tu-6c49-8bed', // 汉语 Hànyǔ
    'tu-597d', // 好 hǎo
    'tu-53f7', // 号 hào
    'tu-559d', // 喝 hē
    'tu-548c', // 和 hé
    'tu-5f88', // 很 hěn
    'tu-56de', // 回 huí
    'tu-4f1a', // 会 huì
    'tu-51e0', // 几 jǐ
    'tu-5bb6', // 家 jiā
    'tu-53eb', // 叫 jiào
    'tu-4eca-5929', // 今天 jīntiān
    'tu-4e5d', // 九 jiǔ
    'tu-5f00', // 开 kāi
    'tu-770b', // 看 kàn
    'tu-770b-89c1', // 看见 kànjiàn
    'tu-6765', // 来 lái
    'tu-8001-5e08', // 老师 lǎoshī
    'tu-4e86', // 了 le
    'tu-51b7', // 冷 lěng
    'tu-91cc', // 里 lǐ
    'tu-516d', // 六 liù
    'tu-5988-5988', // 妈妈 māma
    'tu-5417', // 吗 ma
    'tu-4e70', // 买 mǎi
    'tu-732b', // 猫 māo
    'tu-6ca1-5173-7cfb', // 没关系 méi guānxi
    'tu-6ca1-6709', // 没有 méiyǒu
    'tu-7c73-996d', // 米饭 mǐfàn
    'tu-540d-5b57', // 名字 míngzi
    'tu-660e-5929', // 明天 míngtiān
    'tu-54ea', // 哪 nǎ
    'tu-54ea-513f', // 哪儿 nǎr
    'tu-90a3', // 那 nà
  };
}
