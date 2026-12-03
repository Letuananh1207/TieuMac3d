> Sổ luật — mục lục, cách đọc cột: [../quy_tac.md](../quy_tac.md)

## AO — ao cảnh trong trấn: cho cá ăn

Code: `web/src/zones/choCa.ts` (luật thuần), `web/src/choCa.ts` (ghép), `web/src/scene/caAo.ts` (đàn cá chép, mồi, gợn), nút
`web/src/ui/choCaButton.ts`; kế hoạch `docs/tasks/2026-12-03-mac-tri-thuy-ta.md`.

| Mã | Quy tắc | Ví dụ | Xác nhận | App |
|---|---|---|---|---|
| R-AO-1 | **Cho cá ăn ở Mặc Trì Thuỷ Tạ** (V-317, concept 2026-12-03.4): ao Mặc Trì có **đàn cá chép** (8 con đỏ cam / trắng / vàng) bơi lượn chậm gần mặt nước. Giữa mặt trước thuỷ tạ có **khe + 2 bậc đá xuống nước**; đứng (không ngồi, không thoại, không bay, không bảng nào mở) cách chỗ cho cá (bậc trên của khe) **dưới 1,2 m**, cùng tầng → **nút nổi "Cho cá ăn"** (cùng kiểu nút "Ngồi" R-NGOI-1, treo trên khe; máy tính: phím **E** theo R-DIEU-10); ra ngoài tầm → ẩn. Bấm → nhân vật **tự bước tới bậc trên, quay mặt ra ao** và **rắc mồi 2 lần** (dáng gieo hạt R-VUON-13, ≈ 1,8 giây; nút ẩn trong lúc rắc); mỗi lần rắc một nắm hạt mồi rơi xuống mặt nước trước bậc + **gợn nước tròn**; **cả đàn cá bơi nhanh lại xoáy quanh chỗ mồi** và đớp trong **8 giây** kể từ lần rắc cuối, rồi tản ra lượn như cũ; hạt mồi trên mặt nước mất dần trong lúc đó. Rắc xong nút hiện lại, bấm tiếp được ngay (cá tụ lại tính lại 8 giây). Mồi **miễn phí, không giới hạn**, không tốn Văn tiền, không thưởng (chờ người dùng quyết — có thể tính phí / giới hạn sau). Điều khiển đi trong lúc rắc → diễn nốt lần đang rắc rồi thôi. | Đứng trên sàn thuỷ tạ cạnh khe bậc (0,8 m) → nút "Cho cá ăn" trên khe; bấm → nhân vật bước lên bậc, quay ra ao, rắc 2 lần, hạt rơi + gợn; trong 2 giây cá đầu đàn tới quanh chỗ mồi; sau 8 giây cá tản ra. Đi ra ghế mỹ nhân kháo xa 2 m → nút "Cho cá ăn" ẩn, nút "Ngồi" hiện. Máy tính đứng giữa khe: ô "E" trên "Cho cá ăn", bấm E → rắc. Bấm 10 lần liền → lần nào cũng rắc, ví không đổi. | chờ | ok · `web/src/zones/choCa.test.ts`, `web/src/thuyTa.test.ts` |
