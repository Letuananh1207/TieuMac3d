import type { WordRow } from '../sach/word';

/**
 * Sổ "Quanh ta" (R-VAT-1, R-VAT-6 — người dùng 2026-11-22: gắn từ cho mọi vật trên map mà sổ HSK không có): từ ngoài HSK 3.0 cấp 1–4
 * (V-261: từ nào có trong sổ HSK 3.0 cấp đã soạn thì chuyển sang sổ đó, giữ mã — 鸡 树 花 灯 山 酒 牛 石头 桥 玉米 松树; từ ở cấp 5+ còn ở đây chờ soạn cấp đó)
 * cho con vật, cây trồng, cây hoa, cảnh vật / đồ vật trong cảnh. Tự soạn như sổ HSK — nghĩa tiếng Việt + câu ví dụ ngắn dùng từ
 * trong phạm vi HSK 1–2, chữ giản thể; pinyin câu ghi biến điệu của 一 / 不 như sách học (yì zhī, bù hē). Không thuộc bài
 * giáo trình nào, tab riêng "Quanh ta" ở Sổ từ (cấp 0). Dạng hàng: [chữ, pinyin, nghĩa, câu ví dụ, pinyin câu, nghĩa câu].
 */
export const QUANH_TA: readonly WordRow[] = [
  // con vật
  ['鸭子', 'yāzi', 'con vịt', '鸭子在水里。', 'Yāzi zài shuǐ li.', 'Con vịt ở dưới nước.'],
  ['鹅', 'é', 'con ngỗng', '我家有两只鹅。', 'Wǒ jiā yǒu liǎng zhī é.', 'Nhà tôi có hai con ngỗng.'],
  ['兔子', 'tùzi', 'con thỏ', '我很喜欢兔子。', 'Wǒ hěn xǐhuan tùzi.', 'Tôi rất thích thỏ.'],
  ['鹤', 'hè', 'con hạc', '天上有一只鹤。', 'Tiān shang yǒu yì zhī hè.', 'Trên trời có một con hạc.'],
  // cây trồng
  ['南瓜', 'nánguā', 'bí đỏ, bí ngô', '这个南瓜很大。', 'Zhège nánguā hěn dà.', 'Quả bí đỏ này rất to.'],
  ['萝卜', 'luóbo', 'củ cải', '妈妈买了萝卜。', 'Māma mǎi le luóbo.', 'Mẹ đã mua củ cải.'],
  ['水稻', 'shuǐdào', 'lúa (lúa nước)', '这里有很多水稻。', 'Zhèlǐ yǒu hěn duō shuǐdào.', 'Ở đây có rất nhiều lúa.'],
  ['菊花', 'júhuā', 'hoa cúc', '菊花很漂亮。', 'Júhuā hěn piàoliang.', 'Hoa cúc rất đẹp.'],
  // cây, hoa
  ['竹子', 'zhúzi', 'cây trúc, cây tre', '这里有很多竹子。', 'Zhèlǐ yǒu hěn duō zhúzi.', 'Ở đây có rất nhiều trúc.'],
  ['柳树', 'liǔshù', 'cây liễu', '水边有柳树。', 'Shuǐ biān yǒu liǔshù.', 'Bên nước có cây liễu.'],
  ['梅花', 'méihuā', 'hoa mai', '梅花开了。', 'Méihuā kāi le.', 'Hoa mai nở rồi.'],
  ['桃花', 'táohuā', 'hoa đào', '桃花很漂亮。', 'Táohuā hěn piàoliang.', 'Hoa đào rất đẹp.'],
  ['荷花', 'héhuā', 'hoa sen', '水里有荷花。', 'Shuǐ li yǒu héhuā.', 'Dưới nước có hoa sen.'],
  // cảnh vật, đồ vật
  ['亭子', 'tíngzi', 'đình, chòi nghỉ', '我们在亭子里喝茶。', 'Wǒmen zài tíngzi li hē chá.', 'Chúng ta uống trà trong đình.'],
  ['琴', 'qín', 'đàn (đàn cầm)', '她会弹琴。', 'Tā huì tán qín.', 'Cô ấy biết chơi đàn.'],
  ['棋', 'qí', 'cờ (để chơi)', '我们下棋吧。', 'Wǒmen xià qí ba.', 'Chúng ta chơi cờ nhé.'],
  // từ giáo trình 50 bài cũ (HSK 2.0) ngoài HSK 3.0 cấp 1–4 (người dùng 2026-11-24: chuyển sang Quanh ta — giữ mã, tiến độ, âm;
  // vẫn ở bài cũ). 宾馆 (3.0 cấp 5), 铅笔 (cấp 6): khi có dữ liệu cấp đó thì chuyển về sổ cấp đó, giữ mã.
  ['宾馆', 'bīnguǎn', 'khách sạn, nhà khách', '我们住在宾馆。', 'Wǒmen zhù zài bīnguǎn.', 'Chúng tôi ở khách sạn.'],
  ['打篮球', 'dǎ lánqiú', 'chơi bóng rổ', '我们下午去打篮球。', 'Wǒmen xiàwǔ qù dǎ lánqiú.', 'Chiều nay chúng ta đi chơi bóng rổ.'],
  ['第一', 'dì-yī', 'thứ nhất, đầu tiên', '这是我第一次来中国。', 'Zhè shì wǒ dì-yī cì lái Zhōngguó.', 'Đây là lần đầu tiên tôi đến Trung Quốc.'],
  ['服务员', 'fúwùyuán', 'người phục vụ', '服务员，请给我一杯茶。', 'Fúwùyuán, qǐng gěi wǒ yì bēi chá.', 'Phục vụ ơi, cho tôi một cốc trà.'],
  ['面条', 'miàntiáo', 'mì sợi', '我中午吃面条。', 'Wǒ zhōngwǔ chī miàntiáo.', 'Buổi trưa tôi ăn mì.'],
  ['铅笔', 'qiānbǐ', 'bút chì', '我可以用你的铅笔吗？', 'Wǒ kěyǐ yòng nǐ de qiānbǐ ma?', 'Tôi dùng bút chì của bạn được không?'],
  ['虽然…但是', 'suīrán … dànshì', 'tuy … nhưng …', '虽然很累，但是我很高兴。', 'Suīrán hěn lèi, dànshì wǒ hěn gāoxìng.', 'Tuy rất mệt nhưng tôi rất vui.'],
  ['踢足球', 'tī zúqiú', 'đá bóng', '男孩子们在踢足球。', 'Nán háizimen zài tī zúqiú.', 'Các cậu bé đang đá bóng.'],
  ['玩', 'wán', 'chơi', '孩子们在外面玩。', 'Háizimen zài wàimiàn wán.', 'Bọn trẻ đang chơi bên ngoài.'],
  ['羊肉', 'yángròu', 'thịt cừu', '我不吃羊肉。', 'Wǒ bù chī yángròu.', 'Tôi không ăn thịt cừu.'],
  ['一下', 'yíxià', 'một chút, một lát (làm thử)', '你看一下这本书。', 'Nǐ kàn yíxià zhè běn shū.', 'Bạn xem qua quyển sách này đi.'],
  ['因为…所以', 'yīnwèi … suǒyǐ', 'vì … nên …', '因为下雨，所以我没去。', 'Yīnwèi xià yǔ, suǒyǐ wǒ méi qù.', 'Vì trời mưa nên tôi không đi.'],
];

/** Từ Quanh ta vẫn thuộc giáo trình 50 bài cũ (ngoài HSK 3.0 cấp 1–4) — được ở bài, khác các từ Quanh ta khác (R-TU-1, R-TU-4). */
export const TU_CU_GIAO_TRINH: readonly string[] = [
  '宾馆', '打篮球', '第一', '服务员', '面条', '铅笔', '虽然…但是', '踢足球', '玩', '羊肉', '一下', '因为…所以',
];
