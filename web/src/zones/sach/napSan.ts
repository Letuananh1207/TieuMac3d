import type { WordRow } from './word';

/**
 * Từ **nạp sẵn** (R-TU-1, V-261): sổ cấp 3+ nạp khi cần (`napCap`), nhưng những từ dưới đây phải có ngay lúc mở app vì giáo
 * trình 50 bài cũ (HSK 2.0) hoặc vật gắn từ trong cảnh dùng chúng. Mỗi từ chỉ nằm một nơi: không lặp trong `hsk30-<cấp>.ts`.
 * Dạng hàng: [cấp, ...hàng sổ từ]. (Từ giáo trình cũ ngoài HSK 3.0 cấp 1–4 nằm ở sổ Quanh ta — `tuNgoai.ts` `TU_CU_GIAO_TRINH`.)
 */
export const NAP_SAN: readonly (readonly [number, ...WordRow])[] = [
  [3, '后面', 'hòumiàn', 'phía sau', '学校后面有一个商店。', 'Xuéxiào hòumiàn yǒu yí gè shāngdiàn.', 'Phía sau trường có một cửa hàng.'],
  [3, '咖啡', 'kāfēi', 'cà phê', '你喝咖啡吗？', 'Nǐ hē kāfēi ma?', 'Bạn có uống cà phê không?'],
  [3, '开始', 'kāishǐ', 'bắt đầu', '我们开始上课吧。', 'Wǒmen kāishǐ shàngkè ba.', 'Chúng ta bắt đầu học nhé.'],
  [3, '每', 'měi', 'mỗi', '我每天早上跑步。', 'Wǒ měi tiān zǎoshang pǎobù.', 'Mỗi sáng tôi đều chạy bộ.'],
  [3, '牛', 'niú', 'trâu, bò', '那是一头牛。', 'Nà shì yì tóu niú.', 'Kia là một con bò.'],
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
];

