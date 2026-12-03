# Bàn ghế cổ trang trong gian (V-312) — tham khảo, chưa chốt

Mục đích: thay đôn trụ tròn + bàn khối hộp (dáng "đồ chơi", không ra thời nào) trong các gian vào được bằng kiểu gỗ
Tống – Minh đúng công năng. Số đo đời thật lấy từ đồ còn lại (phần lớn Minh – Thanh, bản sao hiện đại); số dựng game nhân
`FURN = 1,3` (nhân vật chibi to — L-8) **chỉ ở kích thước ngang**, độ cao mặt ngồi / mặt bàn giữ đúng số luật đang dùng
(R-NHAC-2 đôn 0,58 m, bàn trà 0,975 m; R-NGOI-1, R-LOP-8 không đổi chỗ ngồi). Code: `web/src/scene/kien_truc/ban_ghe.ts`.

## Số đo đời thật (tra nhanh)

| Món | Đời thật | Ghi chú |
|---|---|---|
| Bàn bát tiên 八仙桌 | vuông ≥ 90 cm (thường 90–100), cao ~80–83 cm | ba bộ phận: chân, khung mặt, nha bản; sớm không thắt eo, về sau có 束腰 |
| Ghế quan mạo 官帽椅 | mặt ngồi cao ~50–55 cm, rộng ~58, sâu ~47; cao tổng ~100–122 cm | tay vịn 76 cm; "nam quan mạo" chóp tựa không vươn tai, "tứ xuất đầu" vươn |
| Ghế tựa 靠背椅 | như quan mạo, không tay vịn | ván tựa cong chữ S, giằng chân "bộ bộ cao" (trước thấp nhất) |
| Đôn trống 鼓墩 / tú đôn 绣墩 | cao ~41–51 cm, mặt ∅ ~30–35 cm | thân phình như trống, hai vành đinh trống trên dưới, ô khoét 开光; mùa lạnh phủ đệm thêu → "tú đôn" |
| Án thư 翘头案 / điều án 条案 | cao ~80–85 cm (án ngồi bệt ~35–42) | mặt hai đầu vểnh 翘头, chân lùi vào trong, nha đầu; chân tấm có đế 托泥 cuộn mây |
| Sập La Hán 罗汉床 | mặt ngồi cao ~45 cm, ~200–220 × 100–120 | ba mặt vây 围子, sau cao hai đầu thấp; không vây = 榻 |
| Kỷ trà 茶几 / bàn thấp 炕桌 | cao ~30–40 cm | đặt trên sập / trước bồ đoàn; chân ngựa ngắn, nha bản |
| Ghế đẩu trúc | cao ~40–45 cm | chân trúc có đốt, vòng giằng, mặt nan / ván ghép — đồ dân gian, quán xá |

## Chi tiết đặc trưng (dựng low-poly)

- **Chân ngựa 马蹄足**: chân vuông, sát đất thu cổ rồi bẻ móng ra ngoài — 3 hộp (thân, cổ thu, móng lệch ra 16 % cạnh chân).
- **Nha bản 牙板**: tấm mỏng dưới mặt bàn nối các chân, mặt ngoài lùi 1 cm sau mặt chân (tránh trùng mặt — V-314).
- **Thắt eo 束腰**: nẹp tối lùi 3 cm ngay dưới mặt bàn (màu hồng mộc sẫm) — thấy rõ đường bóng dưới mặt.
- **Giằng lưng gù 罗锅枨**: thanh mảnh nối chân, đoạn giữa vồng lên gần nha bản — dựng hai đoạn thẳng (thấp ở chân, cao ở giữa).
- **Ghế**: hai chân sau vươn thành cột tựa, chóp tựa 搭脑 (quan mạo: vươn tai), ván tựa hai đoạn nghiêng (chữ S), đệm mỏng đỏ
  son; quan mạo thêm cột trước + tay vịn ngả.
- **Đôn trống**: thân xoay 8 cạnh phình giữa (0,8 r → r → 0,8 r), hai vành tối (đinh trống), mặt đệm tròn.
- **Án thư**: mặt + hai đầu vểnh (hộp nghiêng 0,35 rad), chân tấm lùi vào, giằng ngang, đế 托泥 + đầu cuộn mây.

## Màu gỗ

- Hồng mộc 紅木 (đồ quý, trà lâu, thư phòng): nâu đỏ sẫm `#5e2f1f`, nẹp / đế sẫm hơn `#45221a`.
- Nam mộc 楠木 (vàng nâu, Tàng Thư / thư phòng thanh nhã): `#9a6a3a` — dự phòng.
- Sơn son 朱漆 (đôn trống, đồ quán xá đỏ): `#8c2a1e`; đệm vải đỏ son `#8a3b2c` viền vàng `#c9a86a`.
- Trúc già: `#b49a5c`, đốt `#8a7240`.

## Đặt theo công năng (đã dựng)

| Gian | Đồ |
|---|---|
| Trà lâu tầng 1 | 3 bàn bát tiên, mỗi bàn ghế tựa đông / tây + đôn trống nam / bắc (4 chỗ ngồi giữ toạ độ + cao R-NHAC-2), cầm trác chân ngựa |
| Trà lâu tầng 2 | sập La Hán (ba vây, chân ngựa, kỷ trà 炕桌), kỷ nhỏ chân ngựa ở ghế lan can, án dài đầu vểnh ở bàn tụ hội, kỷ trà đôi |
| Tàng Thư Các | án đọc thấp đầu vểnh + bồ đoàn; án đọc giữa 翘头案 cao 0,78 |
| Học Đường | án thư thấp đầu vểnh + đệm vuông viền vàng; án thầy 翘头案 trên bục |
| Tạp hoá (mọi cửa hàng phố) | quầy 柜台: thân trên chân đế lùi, mặt quầy nhô, mặt trước chia ô bằng đố; ghế đẩu trúc cho khách |
| Tiệm may | ghế đẩu trúc (thay ghế bốn chân trơn) |

Gộp khối: mọi món dùng màu Lambert → gộp chung theo màu (không thêm draw call theo món); "instanced" không cần vì gộp tĩnh
đã cho cùng số draw call.

## Nguồn

- [maigoo — 八仙桌 尺寸 (≥ 90 cm, cao ~80)](https://www.maigoo.com/goomai/182322.html)
- [Epoch Times — 八仙桌 cấu tạo chân / khung / nha bản, thắt eo về sau](https://www.epochtimes.com/b5/11/4/5/n3219297.htm)
- [Curtis Evarts — inserted shoulder joint table (nha bản chạy xuống chân, móng ngựa vểnh)](https://chinese-furniture.com/c_resources/curtisevarts_media/2023_inserted%20shoulder%20joint%20table_ch.pdf)
- [Christie's lot 6546498 — giằng lưng gù "giant's arm braces"](https://www.christies.com.cn/lot/lot-6546498)
- [Met Museum 39493 — ghế quan mạo hoàng hoa lê cao 121,9 cm](https://www.metmuseum.org/art/collection/search/39493)
- [Liang Yi Museum — nam quan mạo lưng thấp 101 cm](https://www.liangyimuseum.com/search-collection/lymf-026)
- [Chairish — ghế quan mạo sơn đỏ, mặt ngồi 54,6 cm](https://chairish.com/product/15463324/1980s-chinese-ming-style-red-lacquer-southern-officials-hat-armchair)
- [Christie's lot 3043959 — đôn trống tử đàn cao 50,5 cm, vành đinh trống](https://www.christies.com.cn/lot/lot-3043959)
- [Sotheby's 2015 lot 172 — đôn trống, khoét ô](https://sothebys.com/zh/auctions/ecatalogue/2015/important-chinese-art-n09393/lot.172.html)
- [NCKU — đôn sơn vẽ cao 29,5 cm](https://collections.culture.tw/ncku_collectionsweb/en/collection.aspx?GID=MGMCM2)
- [163.com — 翘头案 Minh: mặt hai đầu vểnh, nha đầu đơn giản](https://www.163.com/dy/article/L3IBIFTK05382F7J.html)
- [Curtis Evarts — sập tử đàn, "三面靠背，後背少高"](https://chinese-furniture.com/c_resources/curtisevarts_media/2020_zitan%20chuang.pdf)
- [to8to — 罗汉床 ba mặt vây; không vây là 榻](https://www.to8to.com/baike/33607)
- [aisixiang — Dương Chi Thuỷ: đồ gỗ Đường – Tống, ngồi cao thay ngồi bệt](https://www.aisixiang.com/data/89266.html)
