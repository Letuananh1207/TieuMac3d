# 摩尔 — Vòng khám phá các màn chính (khai thác 2026-11-21)
- Ảnh: `C:/ai3d/gemini/ref/moly-kham-pha-*.png` (ngoài repo) — 1 bản đồ · 2 túi · 2b túi đồ thu thập · 3 nhiệm vụ · 4 nhà ·
  4b cửa hàng nhà · 4c kho nhà · 5 thú cưng 摩靈 · 6 lãnh địa · 7 bản tin. Bạn bè: chỉ xem, **không chụp** (tên người chơi khác).
- Claude Desktop + Computer use, chỉ mở / đóng / di chuột. Một lần bấm 保存 để thoát chế độ sửa nhà (không đổi gì).
- Bổ sung cho `man-chinh.md` (mục lục nút) — giờ đã mở xem bên trong.

## Mở từ đâu
| Màn | Nút | Kiểu hiện |
|---|---|---|
| Bản đồ 地圖 | góc dưới trái | bảng gần toàn màn, nút X tròn góc trên phải |
| Túi 背包 | thanh đáy phải | bảng giữa màn, 2 nửa |
| Nhiệm vụ 任務 | góc trên phải (cuốn sổ) | sổ còng gần toàn màn |
| Nhà 家園 (我的家園) | thanh đáy | **chuyển map** sang sân nhà riêng |
| Thú cưng 摩靈 | thanh đáy | **màn riêng toàn khung** (che HUD) |
| Lãnh địa 地盤 | thanh đáy | cột dọc 7 nút tròn bung lên từ nút |
| Động tác 動作 / Ném 投擲 | thanh đáy | bảng nhỏ bung lên, bấm lại nút **không** đóng (chồng nhau) |
| Bản tin 時報 | góc trên trái | tờ báo trên bảng gỗ, X là bông hoa cam góc trên phải |

## Bố cục + cơ chế từng màn
**Bản đồ** — tranh minh hoạ một hòn đảo vẽ tay, mỗi khu là **một công trình nhỏ** đứng trên nền đất tròn. Ô "tìm trên bản đồ" +
nút 馬上就去 (đi ngay) góc trên trái; dòng đỏ góc dưới trái: máy chủ đang ở. Di chuột lên công trình → biển tên khu + **thẻ gợi ý
2 mục**: 莊園明星 (NPC … ở đâu) và 莊園遊戲 (trò chơi nhỏ … ở đâu); có khu thêm 區域場景 (các cảnh con). Bấm = dịch chuyển tới.
Khu đọc được: 城堡 (lâu đài: đại sảnh, nhà ăn, thư phòng, vườn), 遊樂園 (khu vui chơi, nhãn HOT — nhiều trò chơi nhỏ), 商業區
(phố mua sắm: quần áo, thú cưng, thương hội, nhà hàng), 教育區 (học viện, đại học, sân vận động — có trò "kiểm tra trí não"),
尼爾拉塔 (tháp phép trên núi tuyết), 黑森林 (rừng đen, trại huấn luyện kỵ sĩ), 神秘湖 (hồ bí ẩn: câu cá), 東部沙灘碼頭 (bến bãi biển).
**Túi** — nửa trái: thẻ nhân vật (tên, số ID, hình mặc đồ hiện tại, nút ngôi sao, nút lưu) + tiền 摩爾豆 dưới. Nửa phải: lưới
**3 × 4**, mỗi ô hình + số lượng góc dưới phải, lật trang "1/15" mũi tên hai bên; lọc thả xuống 全部 / 形象裝. Cột tab dọc bên phải
5 tab: trang phục · 特殊道具 (đồ đặc biệt) · 搜集道具 (đồ thu thập: hạt giống, hoa, cá… có số lượng lớn) · 班級道具 (đồ lớp học) ·
超級拉姆. Ô trống = ô vàng nhạt rỗng.
**Nhiệm vụ** — "sổ hồ sơ nhiệm vụ" có còng: tab dọc trái 莊園熱點 / 世界故事 / 經典任務; trang trái = danh sách **gom theo chương**
(thanh tím tiêu đề chương, bấm thu gọn), mỗi dòng nhiệm vụ có nhãn NEW / ổ khoá / 已完成; trang phải = thẻ nhiệm vụ: tranh tiêu đề
lớn, mô tả, nút 現在就去 (đi ngay), **3 ô phần thưởng** (đồ trang trí, hạt giống, 10000 đậu). Khoá → phủ mờ + "需要解鎖" + điều kiện
"cần làm xong nhiệm vụ X".
**Nhà (我的家園)** — sân tuyết riêng: **12 ô đất trồng (2 × 6)** giữa sân, đồ trang trí lớn quanh (vòng đu quay, xe, giường, hố câu
băng), biển số nhà 我的家居 + số. Cột phải đổi theo map: 卡片王手冊 (sổ sưu tập thẻ) · 摩爾家園 (cấp nhà, số 101) · 家園商店 ·
百寶集 (bộ sưu tập) · 倉庫.
- **Cửa hàng nhà** — bảng gỗ, tab lớn 種子 / 道具, tab con 速成 / 普通 / 長時作物 / 超拉專區 / 金豆專區; lưới **4 × 2** thẻ hạt
  giống: tên, hình, **giá · thời gian lớn · thu được** (vd. 500 đậu · 1 giờ · 600; 600 · 24 giờ · 500), nhãn new; lật trang 1/2,
  nút 植物的秘密 (bí mật cây trồng — hướng dẫn).
- **Kho nhà** = vào **chế độ sửa nhà**: HUD ẩn, dải đáy 1 hàng 10 ô + mũi tên, tab 所有 · 背景 · 裝飾 · 家具 · 禮物 · 種子 · 榮譽 ·
  其他; X chỉ đóng dải; thoát hẳn bằng 保存 ở cột phải (Esc không thoát).
**Thú cưng 摩靈** — màn đấu thẻ riêng: góc trên trái thẻ người chơi (cấp, máu, tiền, thể lực 125/120), giữa trên 戰鬥力 (sức chiến);
3 thú đứng trên 3 vòng phép; hàng nút 背包 · 召喚 · 強化 · 圖鑑 · 商店 · 競技場; đáy = dải thú sở hữu (ảnh + LV), nút tròn lớn
冒險 góc dưới trái; cột phải 幫幫 / 成就 / 熱門活動 / 排行榜.
**Lãnh địa 地盤** — cột 7 nút tròn = **dịch chuyển nhanh tới các nơi của mình**: 元素騎士 · 我的牧場 · 我的海妖館 · 我的肥肥館 ·
我的天使園 · 我的餐廳 · một nơi nữa. Tên hiện khi di chuột.
**Bạn bè 好友** — bảng hẹp mép phải: tiêu đề + 3 nút tròn nhỏ, đếm 100/100, danh sách cuộn (ảnh đại diện xám, tên, bong bóng chat),
ô tìm dưới.
**Động tác / Ném** — bảng bung nhỏ: 3 động tác (nhảy, ngồi, đi 8 hướng); ném: lưới 4 × 4 đồ ném có số lượng, lật trang.
**Bản tin 摩爾時報** — tờ báo dán trên bảng gỗ: ngày + số kỳ, tên báo, 3 nút tròn (thư, quả cầu, loa); trang = tranh lớn tin chính
+ dòng chú thích; tab bookmark phải theo mục (sự kiện, văn thiếu nhi, hồi ký…); tab trái 上期回顧 / 最新一期; góc dưới 上一頁 / 下一頁.

## Các trạng thái
- Nhiệm vụ khoá: phủ mờ + ổ khoá + điều kiện mở. Ô túi rỗng: ô vàng trống, trang 1/1. Đổi màn (bản tin → map) có hộp "đang tải cảnh".
- Panel nổi đáy (động tác / ném / lãnh địa) không tự đóng khi mở panel khác → chồng nhau, rối.

## Dịch sang game mình
- **Học**:
  1. **Bản đồ = tranh minh hoạ, mỗi khu một công trình** + thẻ gợi ý "ai ở đây · chơi gì ở đây" khi chạm — rất hợp bản đồ Khởi
     Nguyên Trấn: chạm khu → biết NPC + trò học từ vựng ở đó, nút "đi ngay".
  2. **Sổ nhiệm vụ gom theo chương** + thẻ phải có tranh / mô tả / nút đi ngay / 3 ô thưởng; nhiệm vụ khoá ghi rõ điều kiện —
     khung tốt cho chuỗi bài học HSK (chương = chủ đề từ vựng).
  3. **Thẻ hạt giống: giá · thời gian · thu được** trên một ô — vòng nông trại rõ ràng, trẻ so sánh được; tab theo thời gian lớn
     (nhanh / thường / lâu).
  4. **Túi: thẻ nhân vật trái + lưới 3 × 4 phải + tab dọc theo loại đồ** — gọn cho điện thoại nằm ngang.
  5. **Sửa nhà = chế độ riêng** (ẩn HUD, dải đồ đáy, nút Lưu) — tách rõ "xem nhà" và "bày nhà".
  6. **Lãnh địa = dịch chuyển nhanh tới các nơi của mình** (nông trại, nhà, ao…) — đỡ phải đi bộ.
- **Không học**: màn thú đấu thẻ (sức chiến, cấp, xếp hạng, triệu hồi) — lệch trụ cột học, nặng gacha; panel nổi chồng nhau;
  quá nhiều tab con trong cửa hàng (金豆專區 / 超拉專區 gắn tiền thật / VIP); chữ Hán trên giao diện (game mình chỉ tiếng Việt).
- **Gợi ý việc**: `/y-tuong bản đồ khu vực` (thẻ "ai ở đây · học gì ở đây"), `/y-tuong sổ nhiệm vụ theo chương HSK`; phiếu Gemini
  `/ui-design` dùng `moly-kham-pha-3-nhiem-vu.png`, `moly-kham-pha-4b-cua-hang-nha.png` làm tham chiếu bố cục.
