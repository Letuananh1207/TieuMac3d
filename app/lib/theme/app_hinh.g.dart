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
  /// Dấu 'có từ mới để học' trên vật xa (R-VAT-2) (đợt 3)
  static const dauTu = 'assets/scene/hinh/dau-tu.webp';
  /// Tab Trang phục túi đồ (R-TUI-1, V-164) (đợt 3)
  static const trangPhuc = 'assets/scene/hinh/trang-phuc.webp';
  /// Vịt trắng mỏ cam (tab Vật nuôi, Cửa hàng nông trại) (đợt 3)
  static const vit = 'assets/scene/hinh/vit.webp';
  /// Ngỗng trắng cổ dài mỏ cam (tab Vật nuôi) (đợt 3)
  static const ngong = 'assets/scene/hinh/ngong.webp';
  /// Thỏ trắng kem tai hồng (tab Vật nuôi) (đợt 3)
  static const tho = 'assets/scene/hinh/tho.webp';
  /// Trứng vịt xanh nhạt trong giỏ tre (sản phẩm vịt) (đợt 3)
  static const trungVit = 'assets/scene/hinh/trung-vit.webp';
  /// Trứng ngỗng to trắng ngà trong giỏ tre (sản phẩm ngỗng) (đợt 3)
  static const trungNgong = 'assets/scene/hinh/trung-ngong.webp';
  /// Cuộn len lông thỏ trắng (sản phẩm thỏ) (đợt 3)
  static const longTho = 'assets/scene/hinh/long-tho.webp';
  /// Trang phục (đợt 3)
  static const tpKhanVuong = 'assets/scene/hinh/tp-khan-vuong.webp';
  /// Trang phục (đợt 3)
  static const tpAoGiaoLinh = 'assets/scene/hinh/tp-ao-giao-linh.webp';
  /// Trang phục (đợt 3)
  static const tpGiayVai = 'assets/scene/hinh/tp-giay-vai.webp';
  /// Trang phục (đợt 3)
  static const tpTuiSach = 'assets/scene/hinh/tp-tui-sach.webp';
  /// Trang phục (đợt 3)
  static const tpNonLa = 'assets/scene/hinh/tp-non-la.webp';
  /// Trang phục (đợt 3)
  static const tpAoNgan = 'assets/scene/hinh/tp-ao-ngan.webp';
  /// Trang phục (đợt 3)
  static const tpGiayCo = 'assets/scene/hinh/tp-giay-co.webp';
  /// Trang phục (đợt 3)
  static const tpTramHoaDao = 'assets/scene/hinh/tp-tram-hoa-dao.webp';
  /// Trang phục (đợt 3)
  static const tpKhanLua = 'assets/scene/hinh/tp-khan-lua.webp';
  /// Trang phục (đợt 3)
  static const tpQuatTron = 'assets/scene/hinh/tp-quat-tron.webp';
  /// Con giáp Tý (đợt 1)
  static const cgTy = 'assets/scene/hinh/cg-ty.webp';
  /// Con giáp Sửu (đợt 1)
  static const cgSuu = 'assets/scene/hinh/cg-suu.webp';
  /// Con giáp Dần (đợt 1)
  static const cgDan = 'assets/scene/hinh/cg-dan.webp';
  /// Con giáp Mão (đợt 1)
  static const cgMao = 'assets/scene/hinh/cg-mao.webp';
  /// Con giáp Thìn (đợt 1)
  static const cgThin = 'assets/scene/hinh/cg-thin.webp';
  /// Con giáp Tỵ (đợt 1)
  static const cgTyRan = 'assets/scene/hinh/cg-ty-ran.webp';
  /// Con giáp Ngọ (đợt 1)
  static const cgNgo = 'assets/scene/hinh/cg-ngo.webp';
  /// Con giáp Mùi (đợt 1)
  static const cgMui = 'assets/scene/hinh/cg-mui.webp';
  /// Con giáp Thân (đợt 1)
  static const cgThan = 'assets/scene/hinh/cg-than.webp';
  /// Con giáp Dậu (đợt 1)
  static const cgDau = 'assets/scene/hinh/cg-dau.webp';
  /// Con giáp Tuất (đợt 1)
  static const cgTuat = 'assets/scene/hinh/cg-tuat.webp';
  /// Con giáp Hợi (đợt 1)
  static const cgHoi = 'assets/scene/hinh/cg-hoi.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaCanCauTre = 'assets/scene/hinh/qua-can-cau-tre.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaAoToi = 'assets/scene/hinh/qua-ao-toi.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaDenCaChep = 'assets/scene/hinh/qua-den-ca-chep.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaCoLenh = 'assets/scene/hinh/qua-co-lenh.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaTrongCua = 'assets/scene/hinh/qua-trong-cua.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaBeCaTron = 'assets/scene/hinh/qua-be-ca-tron.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaNonBoSanHo = 'assets/scene/hinh/qua-non-bo-san-ho.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaVongNgocTrai = 'assets/scene/hinh/qua-vong-ngoc-trai.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaTramNgocRong = 'assets/scene/hinh/qua-tram-ngoc-rong.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaDenNgoc = 'assets/scene/hinh/qua-den-ngoc.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaRuongXaCu = 'assets/scene/hinh/qua-ruong-xa-cu.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaTuiLuoi = 'assets/scene/hinh/qua-tui-luoi.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaDenVoSo = 'assets/scene/hinh/qua-den-vo-so.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaVoTraiLon = 'assets/scene/hinh/qua-vo-trai-lon.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaHopQuanCo = 'assets/scene/hinh/qua-hop-quan-co.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaTranhDanhCo = 'assets/scene/hinh/qua-tranh-danh-co.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaBanCoGo = 'assets/scene/hinh/qua-ban-co-go.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaBanCoDa = 'assets/scene/hinh/qua-ban-co-da.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaChuongGio = 'assets/scene/hinh/qua-chuong-gio.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaSaoTruc = 'assets/scene/hinh/qua-sao-truc.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaAoCamSu = 'assets/scene/hinh/qua-ao-cam-su.webp';
  /// Quà đổi điểm trò (đợt 4)
  static const quaCoCam = 'assets/scene/hinh/qua-co-cam.webp';
  /// Cấy (đợt 5)
  static const boMa = 'assets/scene/hinh/bo-ma.webp';
  /// Gặt (đợt 5)
  static const liem = 'assets/scene/hinh/liem.webp';
  /// Lúa (đợt 5)
  static const bongLua = 'assets/scene/hinh/bong-lua.webp';
  /// Dấu thửa tới lượt giữ nước (đợt 5)
  static const dauGiotNuoc = 'assets/scene/hinh/dau-giot-nuoc.webp';
  /// Dấu thửa chín (đợt 5)
  static const dauLapLanh = 'assets/scene/hinh/dau-lap-lanh.webp';
  /// Huy hiệu Viện Rùa (đợt 5)
  static const huyHieuRua = 'assets/scene/hinh/huy-hieu-rua.webp';
  /// Huy hiệu Viện Sóng (đợt 5)
  static const huyHieuSong = 'assets/scene/hinh/huy-hieu-song.webp';
  /// Huy hiệu Viện Chép (đợt 5)
  static const huyHieuChep = 'assets/scene/hinh/huy-hieu-chep.webp';
  /// Huy hiệu Viện Thác (đợt 5)
  static const huyHieuThac = 'assets/scene/hinh/huy-hieu-thac.webp';

  /// Mã hình từ vựng HSK có sẵn (`tu-<mã điểm>`, file `assets/scene/hinh/<mã>.webp`; 304 hình) — tra bằng `HinhTu.asset`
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
    'tu-51b7', // 冷 lěng
    'tu-91cc', // 里 lǐ
    'tu-516d', // 六 liù
    'tu-5988-5988', // 妈妈 māma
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
    'tu-90a3-513f', // 那儿 nàr
    'tu-5462', // 呢 ne
    'tu-80fd', // 能 néng
    'tu-4f60', // 你 nǐ
    'tu-5e74', // 年 nián
    'tu-5973-513f', // 女儿 nǚ'ér
    'tu-670b-53cb', // 朋友 péngyou
    'tu-6f02-4eae', // 漂亮 piàoliang
    'tu-82f9-679c', // 苹果 píngguǒ
    'tu-4e03', // 七 qī
    'tu-524d-9762', // 前面 qiánmiàn
    'tu-94b1', // 钱 qián
    'tu-8bf7', // 请 qǐng
    'tu-53bb', // 去 qù
    'tu-70ed', // 热 rè
    'tu-4eba', // 人 rén
    'tu-8ba4-8bc6', // 认识 rènshi
    'tu-4e09', // 三 sān
    'tu-5546-5e97', // 商店 shāngdiàn
    'tu-4e0a', // 上 shàng
    'tu-4e0a-5348', // 上午 shàngwǔ
    'tu-5c11', // 少 shǎo
    'tu-8c01', // 谁 shéi
    'tu-4ec0-4e48', // 什么 shénme
    'tu-5341', // 十 shí
    'tu-65f6-5019', // 时候 shíhou
    'tu-662f', // 是 shì
    'tu-4e66', // 书 shū
    'tu-6c34', // 水 shuǐ
    'tu-6c34-679c', // 水果 shuǐguǒ
    'tu-7761-89c9', // 睡觉 shuìjiào
    'tu-8bf4', // 说 shuō
    'tu-56db', // 四 sì
    'tu-5c81', // 岁 suì
    'tu-4ed6', // 他 tā
    'tu-5979', // 她 tā
    'tu-592a', // 太 tài
    'tu-5929-6c14', // 天气 tiānqì
    'tu-542c', // 听 tīng
    'tu-540c-5b66', // 同学 tóngxué
    'tu-5582', // 喂 wèi
    'tu-6211', // 我 wǒ
    'tu-6211-4eec', // 我们 wǒmen
    'tu-4e94', // 五 wǔ
    'tu-559c-6b22', // 喜欢 xǐhuan
    'tu-4e0b', // 下 xià
    'tu-4e0b-5348', // 下午 xiàwǔ
    'tu-4e0b-96e8', // 下雨 xià yǔ
    'tu-5148-751f', // 先生 xiānsheng
    'tu-73b0-5728', // 现在 xiànzài
    'tu-60f3', // 想 xiǎng
    'tu-5c0f', // 小 xiǎo
    'tu-5c0f-59d0', // 小姐 xiǎojiě
    'tu-4e9b', // 些 xiē
    'tu-5199', // 写 xiě
    'tu-8c22-8c22', // 谢谢 xièxie
    'tu-661f-671f', // 星期 xīngqī
    'tu-5b66-751f', // 学生 xuésheng
    'tu-5b66-4e60', // 学习 xuéxí
    'tu-5b66-6821', // 学校 xuéxiào
    'tu-4e00', // 一 yī
    'tu-4e00-70b9-513f', // 一点儿 yìdiǎnr
    'tu-8863-670d', // 衣服 yīfu
    'tu-533b-751f', // 医生 yīshēng
    'tu-533b-9662', // 医院 yīyuàn
    'tu-6905-5b50', // 椅子 yǐzi
    'tu-6709', // 有 yǒu
    'tu-6708', // 月 yuè
    'tu-5728', // 在 zài
    'tu-518d-89c1', // 再见 zàijiàn
    'tu-600e-4e48', // 怎么 zěnme
    'tu-600e-4e48-6837', // 怎么样 zěnmeyàng
    'tu-8fd9', // 这 zhè
    'tu-8fd9-513f', // 这儿 zhèr
    'tu-4e2d-56fd', // 中国 Zhōngguó
    'tu-4e2d-5348', // 中午 zhōngwǔ
    'tu-4f4f', // 住 zhù
    'tu-684c-5b50', // 桌子 zhuōzi
    'tu-5b57', // 字 zì
    'tu-6628-5929', // 昨天 zuótiān
    'tu-540e-9762', // 后面 hòumian
    'tu-5757', // 块 kuài
    'tu-4e86', // 了 le
    'tu-5417', // 吗 ma
    'tu-5750', // 坐 zuò
    'tu-505a', // 做 zuò
    'tu-5427', // 吧 ba
    'tu-767d', // 白 bái
    'tu-767e', // 百 bǎi
    'tu-5e2e-52a9', // 帮助 bāngzhù
    'tu-62a5-7eb8', // 报纸 bàozhǐ
    'tu-6bd4', // 比 bǐ
    'tu-522b', // 别 bié
    'tu-5bbe-9986', // 宾馆 bīnguǎn
    'tu-957f', // 长 cháng
    'tu-5531-6b4c', // 唱歌 chàng gē
    'tu-51fa', // 出 chū
    'tu-7a7f', // 穿 chuān
    'tu-8239', // 船 chuán
    'tu-6b21', // 次 cì
    'tu-4ece', // 从 cóng
    'tu-9519', // 错 cuò
    'tu-6253-7bee-7403', // 打篮球 dǎ lánqiú
    'tu-5927-5bb6', // 大家 dàjiā
    'tu-5230', // 到 dào
    'tu-5f97', // 得 de
    'tu-7b49', // 等 děng
    'tu-5f1f-5f1f', // 弟弟 dìdi
    'tu-7b2c-4e00', // 第一 dì-yī
    'tu-61c2', // 懂 dǒng
    'tu-5bf9', // 对 duì
    'tu-623f-95f4', // 房间 fángjiān
    'tu-975e-5e38', // 非常 fēicháng
    'tu-670d-52a1-5458', // 服务员 fúwùyuán
    'tu-9ad8', // 高 gāo
    'tu-544a-8bc9', // 告诉 gàosu
    'tu-54e5-54e5', // 哥哥 gēge
    'tu-7ed9', // 给 gěi
    'tu-516c-5171-6c7d-8f66', // 公共汽车 gōnggòng qìchē
    'tu-516c-65a4', // 公斤 gōngjīn
    'tu-516c-53f8', // 公司 gōngsī
    'tu-8d35', // 贵 guì
    'tu-8fc7', // 过 guo
    'tu-8fd8', // 还 hái
    'tu-5b69-5b50', // 孩子 háizi
    'tu-597d-5403', // 好吃 hǎochī
    'tu-9ed1', // 黑 hēi
    'tu-7ea2', // 红 hóng
    'tu-6b22-8fce', // 欢迎 huānyíng
    'tu-56de-7b54', // 回答 huídá
    'tu-673a-573a', // 机场 jīchǎng
    'tu-9e21-86cb', // 鸡蛋 jīdàn
    'tu-4ef6', // 件 jiàn
    'tu-6559-5ba4', // 教室 jiàoshì
    'tu-59d0-59d0', // 姐姐 jiějie
    'tu-4ecb-7ecd', // 介绍 jièshào
    'tu-8fdb', // 进 jìn
    'tu-8fd1', // 近 jìn
    'tu-5c31', // 就 jiù
    'tu-89c9-5f97', // 觉得 juéde
    'tu-5496-5561', // 咖啡 kāfēi
    'tu-5f00-59cb', // 开始 kāishǐ
    'tu-8003-8bd5', // 考试 kǎoshì
    'tu-53ef-80fd', // 可能 kěnéng
    'tu-53ef-4ee5', // 可以 kěyǐ
    'tu-8bfe', // 课 kè
    'tu-5feb', // 快 kuài
    'tu-5feb-4e50', // 快乐 kuàilè
    'tu-7d2f', // 累 lèi
    'tu-79bb', // 离 lí
    'tu-4e24', // 两 liǎng
    'tu-96f6', // 零 líng
    'tu-8def', // 路 lù
    'tu-65c5-6e38', // 旅游 lǚyóu
    'tu-5356', // 卖 mài
    'tu-6162', // 慢 màn
    'tu-5fd9', // 忙 máng
    'tu-6bcf', // 每 měi
    'tu-59b9-59b9', // 妹妹 mèimei
    'tu-95e8', // 门 mén
    'tu-9762-6761', // 面条 miàntiáo
    'tu-7537', // 男 nán
    'tu-60a8', // 您 nín
    'tu-725b-5976', // 牛奶 niúnǎi
    'tu-5973', // 女 nǚ
    'tu-65c1-8fb9', // 旁边 pángbiān
    'tu-8dd1-6b65', // 跑步 pǎobù
    'tu-4fbf-5b9c', // 便宜 piányi
    'tu-7968', // 票 piào
    'tu-59bb-5b50', // 妻子 qīzi
    'tu-8d77-5e8a', // 起床 qǐchuáng
    'tu-5343', // 千 qiān
    'tu-94c5-7b14', // 铅笔 qiānbǐ
    'tu-6674', // 晴 qíng
    'tu-53bb-5e74', // 去年 qùnián
    'tu-8ba9', // 让 ràng
    'tu-65e5', // 日 rì
    'tu-4e0a-73ed', // 上班 shàngbān
    'tu-8eab-4f53', // 身体 shēntǐ
    'tu-751f-75c5', // 生病 shēngbìng
    'tu-751f-65e5', // 生日 shēngrì
    'tu-65f6-95f4', // 时间 shíjiān
    'tu-4e8b-60c5', // 事情 shìqing
    'tu-624b-8868', // 手表 shǒubiǎo
    'tu-624b-673a', // 手机 shǒujī
    'tu-8bf4-8bdd', // 说话 shuōhuà
    'tu-9001', // 送 sòng
    'tu-867d-7136-4f46-662f', // 虽然…但是 suīrán … dànshì
    'tu-5b83', // 它 tā
    'tu-8e22-8db3-7403', // 踢足球 tī zúqiú
    'tu-9898', // 题 tí
    'tu-8df3-821e', // 跳舞 tiàowǔ
    'tu-5916', // 外 wài
    'tu-5b8c', // 完 wán
    'tu-73a9', // 玩 wán
    'tu-665a-4e0a', // 晚上 wǎnshang
    'tu-5f80', // 往 wǎng
    'tu-4e3a-4ec0-4e48', // 为什么 wèi shénme
    'tu-95ee', // 问 wèn
    'tu-95ee-9898', // 问题 wèntí
    'tu-897f-74dc', // 西瓜 xīguā
    'tu-5e0c-671b', // 希望 xīwàng
    'tu-6d17', // 洗 xǐ
    'tu-5c0f-65f6', // 小时 xiǎoshí
    'tu-7b11', // 笑 xiào
    'tu-65b0', // 新 xīn
    'tu-59d3', // 姓 xìng
    'tu-4f11-606f', // 休息 xiūxi
    'tu-96ea', // 雪 xuě
    'tu-989c-8272', // 颜色 yánsè
    'tu-773c-775b', // 眼睛 yǎnjing
    'tu-7f8a-8089', // 羊肉 yángròu
    'tu-836f', // 药 yào
    'tu-8981', // 要 yào
    'tu-4e5f', // 也 yě
    'tu-4e00-4e0b', // 一下 yíxià
    'tu-5df2-7ecf', // 已经 yǐjīng
    'tu-4e00-8d77', // 一起 yìqǐ
    'tu-610f-601d', // 意思 yìsi
    'tu-56e0-4e3a-6240-4ee5', // 因为…所以 yīnwèi … suǒyǐ
    'tu-9634', // 阴 yīn
    'tu-6e38-6cf3', // 游泳 yóuyǒng
    'tu-53f3-8fb9', // 右边 yòubian
    'tu-9c7c', // 鱼 yú
    'tu-8fdc', // 远 yuǎn
    'tu-8fd0-52a8', // 运动 yùndòng
    'tu-518d', // 再 zài
    'tu-65e9-4e0a', // 早上 zǎoshang
    'tu-4e08-592b', // 丈夫 zhàngfu
    'tu-627e', // 找 zhǎo
    'tu-7740', // 着 zhe
    'tu-771f', // 真 zhēn
    'tu-6b63-5728', // 正在 zhèngzài
    'tu-77e5-9053', // 知道 zhīdào
    'tu-51c6-5907', // 准备 zhǔnbèi
    'tu-8d70', // 走 zǒu
    'tu-6700', // 最 zuì
    'tu-5de6-8fb9', // 左边 zuǒbian
  };
}
