/**
 * Câu tiếng Trung của Hồi 1 (R-TRUYEN-2, V-363): **chỉ từ HSK 1** (sổ `data/hsk30/` — test `hoi1.test.ts`), chữ Hán + pinyin + nghĩa Việt +
 * mã âm (R-AM-11, `hoi1-<tên>` — âm sinh ở nhiệm vụ 4 sau khi người dùng duyệt lời `docs/tasks/2026-12-12-hoi-1-loi-thoai.md`).
 * Tên người chơi chưa có → "我叫……". Thuần dữ liệu.
 */
import type { CauTrung } from './canh';

const c = (han: string, py: string, nghia: string, am: string): CauTrung => ({ han, py, nghia, am: `hoi1-${am}` });

export const CAU = {
  chao: c('你好！', 'nǐ hǎo!', 'xin chào', 'chao'),
  hao: c('好！', 'hǎo!', 'hay lắm', 'hao'),
  camOnNghe: c('谢谢你听我说。', 'xièxie nǐ tīng wǒ shuō.', 'cảm ơn cháu đã nghe ta nói', 'cam-on-nghe'),
  camOn: c('谢谢！', 'xièxie!', 'cảm ơn', 'cam-on'),
  khongCo: c('不客气。', 'bú kèqi.', 'không có gì', 'khong-co'),
  tamBiet: c('再见！', 'zàijiàn!', 'tạm biệt', 'tam-biet'),
  xinLoi: c('对不起！', 'duìbuqǐ!', 'xin lỗi', 'xin-loi'),
  khongSao: c('没关系。', 'méi guānxi.', 'không sao', 'khong-sao'),
  tenGi: c('你叫什么名字？', 'nǐ jiào shénme míngzi?', 'bạn tên là gì?', 'ten-gi'),
  tenGiCham: c('你……叫……什么……名字？', 'nǐ… jiào… shénme… míngzi?', 'cháu… tên… là… gì?', 'ten-gi-cham'),
  toiTen: c('我叫……。', 'wǒ jiào …', 'tôi tên là … (nói kèm tên mình)', 'toi-ten'),
  rasVui: c('很高兴认识你。', 'hěn gāoxìng rènshi nǐ.', 'rất vui được quen ngài', 'ras-vui'),
  chaoThay: c('老师好！', 'lǎoshī hǎo!', 'chào thầy', 'chao-thay'),
  moiNgoi: c('请坐。', 'qǐng zuò.', 'mời ngồi', 'moi-ngoi'),
  hoiLai: c('请问，你说什么？', 'qǐngwèn, nǐ shuō shénme?', 'xin hỏi, anh nói gì cơ?', 'hoi-lai'),
  monAn: c('包子 · 米饭 · 茶', 'bāozi · mǐfàn · chá', 'bánh bao · cơm · trà', 'mon-an'),
  ten: c('名字', 'míngzi', 'tên', 'ten'),
  hocSinh: c('我是学生。', 'wǒ shì xuéshēng.', 'tôi là học sinh', 'hoc-sinh'),
  laThay: c('我是老师。', 'wǒ shì lǎoshī.', 'tôi là thầy giáo', 'la-thay'),
  anComChua: c('你吃饭了吗？', 'nǐ chīfàn le ma?', 'cậu ăn cơm chưa?', 'an-com-chua'),
  mayTuoi: c('你几岁？', 'nǐ jǐ suì?', 'cậu mấy tuổi?', 'may-tuoi'),
  muoiTuoi: c('我十岁！', 'wǒ shí suì!', 'tớ mười tuổi!', 'muoi-tuoi'),
  hoiDau: c('请问……', 'qǐngwèn…', 'xin hỏi…', 'hoi-dau'),
  bonThanh: c('', 'mā · má · mǎ · mà', 'bốn thanh: cao ngang · đi lên · võng xuống · giáng xuống', 'bon-thanh'),
} as const satisfies Record<string, CauTrung>;
