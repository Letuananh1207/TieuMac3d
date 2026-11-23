import type { WordRow } from './word';

/**
 * Từ **nạp sẵn** (R-TU-1, V-261): sổ cấp 3+ nạp khi cần (`napCap`), nhưng những từ dưới đây phải có ngay lúc mở app vì giáo
 * trình 50 bài cũ (HSK 2.0) hoặc vật gắn từ trong cảnh dùng chúng. Mỗi từ chỉ nằm một nơi: không lặp trong `hsk30-<cấp>.ts`.
 * Dạng hàng: [cấp, ...hàng sổ từ]. `NGOAI_30`: từ giáo trình cũ **không** thuộc HSK 3.0 cấp 1–4 — giữ cấp cũ (2) chờ người dùng
 * quyết (giữ / chuyển Quanh ta / bỏ — kế hoạch V-261 A1).
 */
export const NAP_SAN: readonly (readonly [number, ...WordRow])[] = [
  [3, '后面', 'hòumiàn', 'phía sau', '学校后面有一个商店。', 'Xuéxiào hòumiàn yǒu yí gè shāngdiàn.', 'Phía sau trường có một cửa hàng.'],
  [3, '咖啡', 'kāfēi', 'cà phê', '你喝咖啡吗？', 'Nǐ hē kāfēi ma?', 'Bạn có uống cà phê không?'],
  [3, '开始', 'kāishǐ', 'bắt đầu', '我们开始上课吧。', 'Wǒmen kāishǐ shàngkè ba.', 'Chúng ta bắt đầu học nhé.'],
  [3, '每', 'měi', 'mỗi', '我每天早上跑步。', 'Wǒ měi tiān zǎoshang pǎobù.', 'Mỗi sáng tôi đều chạy bộ.'],
  [3, '牛', 'niú', 'bò', '那是一头牛。', 'Nà shì yì tóu niú.', 'Kia là một con bò.'],
  [3, '跑步', 'pǎobù', 'chạy bộ', '他喜欢跑步。', 'Tā xǐhuan pǎobù.', 'Anh ấy thích chạy bộ.'],
  [3, '苹果', 'píngguǒ', 'quả táo', '我想吃苹果。', 'Wǒ xiǎng chī píngguǒ.', 'Tôi muốn ăn táo.'],
  [3, '前面', 'qiánmiàn', 'phía trước', '前面是我们学校。', 'Qiánmiàn shì wǒmen xuéxiào.', 'Phía trước là trường chúng tôi.'],
  [3, '桥', 'qiáo', 'cây cầu', '我们走过这座桥。', 'Wǒmen zǒu guò zhè zuò qiáo.', 'Chúng ta đi qua cây cầu này.'],
  [3, '石头', 'shítou', 'hòn đá', '这块石头很大。', 'Zhè kuài shítou hěn dà.', 'Hòn đá này rất to.'],
  [3, '跳舞', 'tiàowǔ', 'nhảy múa', '她跳舞跳得很好。', 'Tā tiàowǔ tiào de hěn hǎo.', 'Cô ấy nhảy rất đẹp.'],
  [3, '希望', 'xīwàng', 'hy vọng, mong', '我希望明天是晴天。', 'Wǒ xīwàng míngtiān shì qíngtiān.', 'Tôi mong ngày mai trời nắng.'],
  [3, '游泳', 'yóuyǒng', 'bơi', '我会游泳。', 'Wǒ huì yóuyǒng.', 'Tôi biết bơi.'],
  [4, '妻子', 'qīzi', 'vợ', '他妻子是医生。', 'Tā qīzi shì yīshēng.', 'Vợ anh ấy là bác sĩ.'],
  [4, '松树', 'sōngshù', 'cây tùng, cây thông', '这是一棵松树。', 'Zhè shì yì kē sōngshù.', 'Đây là một cây tùng.'],
  [4, '西瓜', 'xīguā', 'dưa hấu', '夏天我喜欢吃西瓜。', 'Xiàtiān wǒ xǐhuan chī xīguā.', 'Mùa hè tôi thích ăn dưa hấu.'],
  [4, '些', 'xiē', 'một vài, những', '这些书是我的。', 'Zhèxiē shū shì wǒ de.', 'Những quyển sách này là của tôi.'],
  [4, '玉米', 'yùmǐ', 'ngô, bắp', '我想吃玉米。', 'Wǒ xiǎng chī yùmǐ.', 'Tôi muốn ăn ngô.'],
  [4, '丈夫', 'zhàngfu', 'chồng', '她丈夫是老师。', 'Tā zhàngfu shì lǎoshī.', 'Chồng cô ấy là giáo viên.'],
  [2, '宾馆', 'bīnguǎn', 'khách sạn, nhà khách', '我们住在宾馆。', 'Wǒmen zhù zài bīnguǎn.', 'Chúng tôi ở khách sạn.'],
  [2, '打篮球', 'dǎ lánqiú', 'chơi bóng rổ', '我们下午去打篮球。', 'Wǒmen xiàwǔ qù dǎ lánqiú.', 'Chiều nay chúng ta đi chơi bóng rổ.'],
  [2, '第一', 'dì-yī', 'thứ nhất, đầu tiên', '这是我第一次来中国。', 'Zhè shì wǒ dì-yī cì lái Zhōngguó.', 'Đây là lần đầu tiên tôi đến Trung Quốc.'],
  [2, '服务员', 'fúwùyuán', 'người phục vụ', '服务员，请给我一杯茶。', 'Fúwùyuán, qǐng gěi wǒ yì bēi chá.', 'Phục vụ ơi, cho tôi một cốc trà.'],
  [2, '面条', 'miàntiáo', 'mì sợi', '我中午吃面条。', 'Wǒ zhōngwǔ chī miàntiáo.', 'Buổi trưa tôi ăn mì.'],
  [2, '铅笔', 'qiānbǐ', 'bút chì', '我可以用你的铅笔吗？', 'Wǒ kěyǐ yòng nǐ de qiānbǐ ma?', 'Tôi dùng bút chì của bạn được không?'],
  [2, '虽然…但是', 'suīrán … dànshì', 'tuy … nhưng …', '虽然很累，但是我很高兴。', 'Suīrán hěn lèi, dànshì wǒ hěn gāoxìng.', 'Tuy rất mệt nhưng tôi rất vui.'],
  [2, '踢足球', 'tī zúqiú', 'đá bóng', '男孩子们在踢足球。', 'Nán háizimen zài tī zúqiú.', 'Các cậu bé đang đá bóng.'],
  [2, '玩', 'wán', 'chơi', '孩子们在外面玩。', 'Háizimen zài wàimiàn wán.', 'Bọn trẻ đang chơi bên ngoài.'],
  [2, '羊肉', 'yángròu', 'thịt cừu', '我不吃羊肉。', 'Wǒ bù chī yángròu.', 'Tôi không ăn thịt cừu.'],
  [2, '一下', 'yíxià', 'một chút, một lát (làm thử)', '你看一下这本书。', 'Nǐ kàn yíxià zhè běn shū.', 'Bạn xem qua quyển sách này đi.'],
  [2, '因为…所以', 'yīnwèi … suǒyǐ', 'vì … nên …', '因为下雨，所以我没去。', 'Yīnwèi xià yǔ, suǒyǐ wǒ méi qù.', 'Vì trời mưa nên tôi không đi.'],
];

/** Từ giáo trình cũ ngoài HSK 3.0 cấp 1–4 (cấp 3.0 cao hơn, hoặc không có trong bảng chuẩn). */
export const NGOAI_30: readonly string[] = ['宾馆', '打篮球', '第一', '服务员', '面条', '铅笔', '虽然…但是', '踢足球', '玩', '羊肉', '一下', '因为…所以'];
