# Hình minh hoạ 304 từ HSK 1–2 — hướng dẫn chạy (V-20261121-157)

Người dùng 2026-11-21: hình Gemini cho cả 304 từ HSK 1–2 (`web/src/zones/sach/hsk1.ts`, `hsk2.ts`); thẻ từ / Sổ từ dùng hình này thay ảnh chụp vật. 31 phiếu theo lô 10 từ (lô cuối 4 từ), mỗi phiếu `loai: hinh`, `ten: hinh-tu-hsk-NN`, mã hình `tu-<mã điểm>`.

## Cách chạy (Claude Desktop) — lưới nhiều hình (người dùng 2026-11-21)
Hình minh hoạ chỉ dùng nhỏ → mỗi lô **một ảnh Gemini chứa cả 10 hình** (lưới 5 cột × 2 hàng; lô 31: 2×2) rồi cắt ra. Phiếu 02–31 có
`luoi:` trong cấu hình; **lô 01 đã làm cách cũ (từng ảnh) — giữ nguyên**. Chi tiết: `.claude/skills/ui-design/references/gemini.md`
mục "Lưới nhiều hình".
1. Mỗi lô một chat: "làm ảnh Gemini phiếu 2026-11-21-hinh-tu-hsk-02", rồi 03 … 31 lần lượt.
   `C:/ai3d/gemini/venv/Scripts/python.exe .claude/skills/ui-design/scripts/gemini_tay.py <phiếu>` → câu lệnh MỘT ảnh lưới (tỉ lệ 2:1,
   không được thì 16:9) + đính kèm → Gemini → lưu `C:/ai3d/gemini/ra/hinh-tu-hsk-NN/luoi-1.png` (tạo lại → `luoi-2.png`).
2. Cắt: `bash .claude/skills/ui-design/scripts/gemini-anh.sh cat hinh-tu-hsk-NN` (`--so 2` cho `luoi-2.png`) → `<mã>-1.png` từng ô
   + `luoi-so.png`. Báo lỗi số ô → tạo lại ảnh lưới.
3. Read `luoi-so.png`: ô nào đúng nghĩa, không chữ / số, Tiểu Mặc đúng dáng → giữ trong lệnh `chot` script in sẵn (bỏ ô hỏng, vẽ
   lại riêng sau) → `chot` vào `design/icons/` như `loai: hinh`.
4. Báo ngay khi xong mỗi lô.
5. Đủ ảnh → phiên VS Code nối hình vào code (thẻ từ, Sổ từ, màn bài từ, ôn) thay ảnh chụp vật.

## Danh sách lô
| Lô | Từ |
|---|---|
| 01 | 爱 八 爸爸 杯子 北京 本 不 不客气 菜 茶 |
| 02 | 吃 出租车 打电话 大 的 点 电脑 电视 电影 东西 |
| 03 | 都 读 对不起 多 多少 儿子 二 饭店 飞机 分钟 |
| 04 | 高兴 个 工作 狗 汉语 好 号 喝 和 很 |
| 05 | 后面 回 会 几 家 叫 今天 九 开 看 |
| 06 | 看见 块 来 老师 了 冷 里 六 妈妈 吗 |
| 07 | 买 猫 没关系 没有 米饭 名字 明天 哪 哪儿 那 |
| 08 | 那儿 呢 能 你 年 女儿 朋友 漂亮 苹果 七 |
| 09 | 前面 钱 请 去 热 人 认识 三 商店 上 |
| 10 | 上午 少 谁 什么 十 时候 是 书 水 水果 |
| 11 | 睡觉 说 四 岁 他 她 太 天气 听 同学 |
| 12 | 喂 我 我们 五 喜欢 下 下午 下雨 先生 现在 |
| 13 | 想 小 小姐 些 写 谢谢 星期 学生 学习 学校 |
| 14 | 一 一点儿 衣服 医生 医院 椅子 有 月 在 再见 |
| 15 | 怎么 怎么样 这 这儿 中国 中午 住 桌子 字 昨天 |
| 16 | 坐 做 吧 白 百 帮助 报纸 比 别 宾馆 |
| 17 | 长 唱歌 出 穿 船 次 从 错 打篮球 大家 |
| 18 | 到 得 等 弟弟 第一 懂 对 房间 非常 服务员 |
| 19 | 高 告诉 哥哥 给 公共汽车 公斤 公司 贵 过 还 |
| 20 | 孩子 好吃 黑 红 欢迎 回答 机场 鸡蛋 件 教室 |
| 21 | 姐姐 介绍 进 近 就 觉得 咖啡 开始 考试 可能 |
| 22 | 可以 课 快 快乐 累 离 两 零 路 旅游 |
| 23 | 卖 慢 忙 每 妹妹 门 面条 男 您 牛奶 |
| 24 | 女 旁边 跑步 便宜 票 妻子 起床 千 铅笔 晴 |
| 25 | 去年 让 日 上班 身体 生病 生日 时间 事情 手表 |
| 26 | 手机 说话 送 虽然…但是 它 踢足球 题 跳舞 外 完 |
| 27 | 玩 晚上 往 为什么 问 问题 西瓜 希望 洗 小时 |
| 28 | 笑 新 姓 休息 雪 颜色 眼睛 羊肉 药 要 |
| 29 | 也 一下 已经 一起 意思 因为…所以 阴 游泳 右边 鱼 |
| 30 | 远 运动 再 早上 丈夫 找 着 真 正在 知道 |
| 31 | 准备 走 最 左边 |
