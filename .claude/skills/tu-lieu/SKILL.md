---
name: tu-lieu
description: Tư liệu 摩尔 (Moly) — Claude tự điều khiển game 摩尔庄园 / Vương quốc chuột chũi người dùng đang mở trên máy (Claude Desktop + Computer use) để khai thác tư liệu, vào từng màn / tính năng, chụp ảnh lưu C:/ai3d/gemini/ref/, ghi bố cục + cơ chế vào docs/tham_khao/moly/ — CHỈ XEM, không mua bằng tiền thật, không chat, không đổi tài khoản. Dùng khi người dùng gõ /tu-lieu, hoặc nói "khai thác 摩尔", "vào game Moly xem …", "chụp màn … của 摩尔 làm tư liệu", "xem 摩尔 làm … thế nào".
argument-hint: "[<tính năng / màn> … | ds | chup <tên>]"
---

# /tu-lieu — khai thác tư liệu từ game 摩尔 đang mở

Người dùng mở game 摩尔 (bản web / client) trên máy rồi chạy skill này trong **Claude Desktop** (có Computer use). Claude tự
thao tác trong game để xem một tính năng, chụp các màn, ghi lại **bố cục + cơ chế** làm tư liệu cho `/y-tuong`, `/ui-design`
(câu lệnh Gemini), `/lead`. Học **cấu trúc / bố cục / cách chơi**, không chép nét vẽ, nhân vật, chữ của 摩尔 (CLAUDE.md: game gốc
của mình; chữ trong game mình chỉ tiếng Việt).

| Tham số | Làm gì |
|---|---|
| `<tính năng…>` | vd. `cửa hàng nông trại`, `kho nông trại`, `ao cá`, `nhà + trang trí` — khai thác từng tính năng (dưới) |
| `chup <tên>` | chỉ chụp màn đang hiện → `moly-<tên>.png` (người dùng tự mở sẵn màn) |
| `kham-pha` | đi một vòng các màn chính, lập sổ đường `duong-di.md` (mục 2) |
| `ds` | liệt kê tư liệu đã có (`docs/tham_khao/moly/README.md`) |
| *(trống)* | hỏi một câu: muốn khai thác tính năng nào |

## 0. Chuẩn bị

- Cần công cụ Computer use (đọc skill `anthropic-skills:computer-use` trước lần dùng đầu). Không có → báo: "mở dự án bằng Claude
  Desktop, bật Computer use", hoặc dùng `chup <tên>` (người dùng tự mở màn, Claude chỉ chụp bằng script).
- Chụp màn hình ra file: `powershell -ExecutionPolicy Bypass -File .claude/skills/tu-lieu/scripts/chup.ps1 -Ten <tên> [-CuaSo "<chữ trong tiêu đề cửa sổ>"]`
  → `C:/ai3d/gemini/ref/moly-<tên>.png` (cửa sổ game nếu tìm thấy, không thì cả màn hình chính). Ảnh **ngoài repo** (ảnh game
  người khác — không commit).
- Tìm cửa sổ game: `powershell -ExecutionPolicy Bypass -File .claude/skills/tu-lieu/scripts/cua-so.ps1` liệt kê cửa sổ (dòng `>>`
  = có vẻ là game); `… cua-so.ps1 -Mo "<chữ>"` khôi phục + đưa lên trước, in toạ độ khung. Máy người dùng (2026-11-21): game chạy trong
  **Adobe Flash Player 32** bản riêng (tiến trình `flashplayer_32_sa`, tiêu đề "Adobe Flash Player 32") → `-Mo flashplayer`, chụp
  `chup.ps1 -CuaSo "Flash Player"`. Không thấy / nhiều ứng viên → chụp màn hình xem, vẫn không chắc thì hỏi người dùng.

## 1. Luật an toàn (bắt buộc)

**Chỉ xem.** Được: bấm mở / đóng bảng, chuyển tab, cuộn, lật trang, di chuột xem gợi ý, đi lại trong map, chạm vật để xem bảng
hiện ra. **Không** được — dừng và hỏi người dùng:
- bất cứ gì dính **tiền thật** (nạp, VIP, mua bằng 米币 / thẻ / ví), nhập mật khẩu / mã / thông tin cá nhân, đăng nhập / đăng xuất;
- **mua / bán / dùng / vứt** đồ bằng tiền trong game, thả / bán vật nuôi, đổi trang trí nhà — trừ khi người dùng cho phép **rõ** cho
  lần đó (để xem bước xác nhận: bấm tới hộp xác nhận rồi **Huỷ**);
- chat, gửi tin, kết bạn, vào nhà người khác thao tác, báo cáo người chơi;
- đổi cài đặt tài khoản / game, tải hoặc cài thêm gì, mở link ngoài game.
Hộp thoại lạ (cảnh báo, quảng cáo nạp) → đóng bằng nút X / Huỷ; không chắc → dừng, hỏi.

## 2. Tìm đường tới tính năng (Claude không biết sẵn menu của 摩尔)

Thứ tự, rẻ → đắt:
1. **Sổ đường** `docs/tham_khao/moly/duong-di.md` — mỗi tính năng đã tìm ra: màn / map bắt đầu, chuỗi bấm (vd. "map 牧场 → mép phải
   thùng gỗ 牧場商店 → tab 动物"), ảnh `moly-*-0-vao.png`. Có → đi theo, sai (game đổi) → tìm lại và sửa dòng.
2. **Mô tả của người dùng**: người dùng nói "như ảnh này" / gửi ảnh chụp → so ảnh với màn đang thấy để biết đích; người dùng chỉ đường
   ("vào nông trại, bấm thùng gỗ bên phải") → làm đúng vậy.
3. **Đọc màn hình**: chữ Hán trên nút / biển / tooltip (vd. 商店 cửa hàng, 仓库 kho, 背包 túi, 牧场 nông trại, 家园 / 小屋 nhà, 鱼塘 ao cá,
   地图 bản đồ, 任务 nhiệm vụ, 好友 bạn bè) + hình biểu tượng; di chuột lên nút để hiện tên; mở **bản đồ** game để thấy tên các khu.
4. **Thử có kiểm soát**: bấm nút / vật nghi là đúng → chụp → không phải thì đóng (X / Esc) quay lại; mỗi tính năng tối đa ~15 lần thử;
   không bấm thứ dính luật an toàn (mục 1).
5. Vẫn không thấy → dừng, gửi người dùng ảnh màn đang đứng + 2–3 chỗ nghi ngờ, hỏi "bấm chỗ nào".
Tìm được → ghi ngay một dòng vào `duong-di.md` (tính năng · bắt đầu · chuỗi bấm · ảnh) để lần sau đi thẳng.

`/tu-lieu kham-pha` (lần đầu nên chạy): đi một vòng các màn chính (màn đầu, bản đồ, nhà, nông trại, túi, cửa hàng, nhiệm vụ…), chỉ mở
xem từng nút trên thanh công cụ / mép màn, chụp + ghi `duong-di.md` — thành mục lục để các lần sau biết tính năng nằm đâu.

## 3. Khai thác một tính năng

1. Tới màn bắt đầu theo mục 2; chụp **màn vào** (`moly-<mã>-0-vao.png`): nơi nút mở tính năng nằm trên màn.
2. Mở từng trạng thái, mỗi trạng thái một ảnh `moly-<mã>-<n>-<trạng thái>.png` (vd. `-1-mo`, `-2-tab-con-non`, `-3-xac-nhan`,
   `-4-rong`, `-5-day`). Tối đa ~12 ảnh / tính năng; đủ thì dừng.
3. Mỗi ảnh xem lại (Read) và ghi ngay vào hồ sơ — không để cuối mới ghi.
4. Thao tác lặp lại được (lật, cuộn) thì thử để biết hành vi: số ô / trang, khi rỗng hiện gì, khi đầy báo gì, cách đóng.

## 4. Hồ sơ `docs/tham_khao/moly/<mã>.md` (tham khảo, chưa chốt)

```markdown
# 摩尔 — <tính năng> (khai thác <ngày>)
- Ảnh: `C:/ai3d/gemini/ref/moly-<mã>-*.png` (ngoài repo)
## Mở từ đâu        — nút / vật nào, vị trí trên màn (mép phải, đáy…), nhãn
## Bố cục           — khung, tab, lưới (cột × hàng), ô (hình, số, khoá), nút, mũi tên, đóng; tỉ lệ so với màn
## Cơ chế           — chạm gì ra gì; xác nhận; giới hạn (đầy, thiếu tiền); thời gian / hồi; phần thưởng
## Các trạng thái   — rỗng / đầy / thiếu tiền / lỗi: hiện gì
## Dịch sang game mình — điểm nên học (bố cục / vòng chơi), điểm KHÔNG học (nạp tiền, chữ Hán trên giao diện…), gợi ý việc
```

Thêm một dòng vào `docs/tham_khao/moly/README.md` (mã · tính năng · ngày · số ảnh). Commit hồ sơ (chỉ `.md`).

## 5. Báo

Bảng ngắn: tính năng · ảnh đã chụp · 3–5 điều đáng học · gợi ý bước sau (`/y-tuong`, phiếu Gemini `/ui-design` dùng ảnh làm
`tham-chieu`, `/lead`). Không tự mở việc code — người dùng chọn.
