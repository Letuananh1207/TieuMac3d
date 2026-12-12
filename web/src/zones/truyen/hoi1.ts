/**
 * Kịch bản Hồi 1 "Ngược dòng" — Tuần 1 (R-TRUYEN-1…7, V-363 — kịch bản `docs/y_tuong/2026-12-12-kich-ban-hoc-vien.md` §9, cảnh 3–12):
 * mỗi cảnh = NPC + cảnh + các phần (thoại theo nhịp · Nghe thanh · chọn viện). Lời Việt gọn, giọng phiêu lưu / hài / ngầu; xưng hô R-NPC-11
 * (+ bạn cùng lứa "tớ" / "cậu" — R-NPC-16); lời kể trong ngoặc, người chơi = "mình". Câu tiếng Trung chỉ HSK 1 (`cau.ts`). Bảng duyệt lời:
 * `docs/tasks/2026-12-12-hoi-1-loi-thoai.md` (giữ khớp khi sửa). Tuần 2–3 + việc truyện: `hoi1Sau.ts`. Thuần dữ liệu.
 */
import { CAU } from './cau';
import type { Nhip } from './canh';
import type { AmTiet } from './ngheThanh';
import type { TheCanh } from './theCanh';

export type Phan =
  | { k: 'thoai'; nhip: readonly Nhip[] }
  /** Nghe thanh: [so] lượt, qua khi ≥ [dat] (0 = không xét qua — Chuông Rùa chỉ chấm) */
  | { k: 'nghe'; so: number; dat: number; amTiet?: readonly AmTiet[]; tag?: string }
  /** chọn viện từ hai chuông gợi ý (R-VIEN-2) */
  | { k: 'vien' }
  /** chuỗi thẻ cảnh chuyển (R-TRUYEN-3) — chỉ sinh lúc mở cảnh từ nhịp `the` (`theCanh.ts`), không viết tay */
  | { k: 'the'; the: readonly TheCanh[] };

export interface CanhTruyen {
  /** mã cảnh — sự kiện khi xong `truyen:<id>` */
  id: string;
  /** NPC mở cảnh (cảnh tự mở: NPC nói đầu tiên, có thể không đứng trong cảnh) */
  npc: string;
  /** mã cảnh 3D */
  canh: string;
  phan: readonly Phan[];
  /** tự mở khi vào cảnh (không cần nói chuyện — R-TRUYEN-5) */
  tuDong?: true;
  /** hết cảnh → đi thẳng tới cảnh 3D này (cá chép "Ra bến đò" → Học Viện, cảnh đò tự mở ở chỗ xuất phát — R-TRUYEN-5, L-?1) */
  diSau?: string;
}

/** Tên NPC Hồi 1 (khung thoại, sổ nhiệm vụ). */
export const TEN_NPC_TRUYEN: Readonly<Record<string, string>> = {
  me: 'Mẹ',
  'nguoi-buon': 'Người buôn phương xa',
  'to-hu': 'Tô Hũ',
  'lang-ba': 'Tạ Lăng Ba',
  'lam-yen': 'Lam Yên',
  cang: 'Càng',
  ninh: 'Phó viện trưởng Ninh',
  'hoc-sinh-1': 'Tiểu Lục',
  'hoc-sinh-2': 'Tiểu Đậu',
  'hoc-sinh-3': 'Tiểu Ngư',
  'lai-do': 'Người lái đò',
};

export const su = (id: string): string => `truyen:${id}`;
const LANG = 'lang-que';
const TRAN = 'tong-mon';

export const TUAN_1: readonly CanhTruyen[] = [
  {
    id: 'nguoi-buon',
    npc: 'nguoi-buon',
    canh: LANG,
    phan: [
      {
        k: 'thoai',
        nhip: [
          { k: 'trung', viet: 'Hàng phương xa đây!', cau: CAU.chao },
          { k: 'noi', ai: '', viet: '(Lũ trẻ làng nhại loạn cả thanh: "Nỉ hào! Nì hạo!" Người buôn quay sang, chỉ đúng vào mình.)' },
          { k: 'trung', cau: CAU.chao },
          { k: 'chon', hoi: 'Ông ấy vừa nói gì?', dung: 'xin chào', sai: ['cảm ơn', 'tạm biệt'], nhac: CAU.chao },
          { k: 'noi-theo', viet: 'Nói to theo ông ấy:', cau: CAU.chao },
          { k: 'trung', viet: '(giơ ngón cái)', cau: CAU.hao },
          { k: 'trung', viet: 'Bó rơm đây — quà cho người có tai.', cau: CAU.camOnNghe },
          { k: 'noi', ai: '', viet: '(Câu đầu tiên đã vào tai: 你好 · nǐ hǎo — xin chào. Giờ mang rơm về cho Trưởng làng.)', nut: 'Mang rơm về' },
        ],
      },
    ],
  },
  {
    id: 'ca-chep',
    npc: 'truong-lang',
    canh: LANG,
    diSau: TRAN,
    phan: [
      {
        k: 'thoai',
        nhip: [
          { k: 'noi', viet: 'Rơm đây hả? Được. Ơ… sao nước ruộng lại sủi bọt thế kia?' },
          { k: 'noi', ai: '', the: 'ca-chep-dong', viet: '(Một con cá chép bằng đồng vọt khỏi ruộng như pháo thăng thiên, đáp trúng đầu bù nhìn. Bù nhìn đổ cái rụp.)' },
          { k: 'trung', ai: 'Cá chép đồng', viet: '(giọng kèn đồng)', cau: CAU.chao },
          { k: 'chon', hoi: 'Đáp lại con cá:', dung: CAU.chao, sai: [CAU.camOn, CAU.tamBiet], nhac: CAU.chao },
          { k: 'trung', ai: 'Cá chép đồng', viet: '(mắt sáng xanh)', cau: CAU.tenGi },
          { k: 'chon', hoi: 'Nó hỏi tên mình. Đáp:', dung: CAU.toiTen, sai: [CAU.tenGi, CAU.tamBiet], nhac: CAU.toiTen },
          { k: 'noi-theo', viet: 'Nói to, kèm tên mình:', cau: CAU.toiTen },
          { k: 'trung', ai: 'Cá chép đồng', cau: CAU.hao },
          { k: 'noi', ai: '', viet: '(Nó nhả ra một vảy đồng to bằng bàn tay, chữ khắc sáng rực: "Học Viện Vũ Môn — Tân sinh — Ngày Mở Cửa".)' },
          { k: 'noi', ai: '', viet: '(Rồi nó… ngoạm luôn cái mũ của Trưởng làng, quẫy đuôi lao xuống mương, bơi ngược dòng mất hút.)' },
          { k: 'noi', viet: 'Trăm năm nay chưa con cá đồng nào lên làng này. Lần trước là hồi ông cố nhà cháu — nó cũng ăn mất mũ của ông ta.' },
          { k: 'noi', viet: 'Đò tân sinh chạy lúc trưa. Đi đi. Gặp con cá đó thì đòi mũ lại cho lão!' },
          { k: 'noi', ai: 'Mẹ', viet: '(dúi gói xôi) Đỗ thì gửi thư. Trượt thì về gặt — ruộng không chờ ai. (Rồi quay vào, quên cả vẫy tay.)', nut: 'Ra bến đò' },
        ],
      },
    ],
  },
  {
    id: 'do',
    npc: 'lai-do',
    canh: TRAN,
    tuDong: true,
    phan: [
      {
        k: 'thoai',
        nhip: [
          { k: 'noi', ai: '', the: 'do-nguoc-song', viet: '(Đò chật trẻ con, đứa nào cũng cầm vảy đồng. Xa xa, một dải thác chín bậc trắng xoá đổ từ cao nguyên.)' },
          { k: 'noi', the: 'do-nguoc-song', viet: 'Kia là Vũ Môn. Chín bậc. Vượt hết thì thành rồng. Vượt một bậc thì… được ăn cơm căng tin.' },
          { k: 'noi', ai: '', the: 'cang-treo-do', viet: '(Hai cái càng đỏ bám lên mạn đò. Một cậu bé cua trèo vào, nước nhỏ tong tong.)' },
          {
            k: 'dap3',
            ai: 'Càng',
            viet: 'Đò chậm quá! Tớ bơi từ biển lên đây. Thách! Ai bơi thắng tớ?',
            hai: { noi: 'Tớ bơi chó. Cậu bơi ngang. Hoà nhé.', dap: 'Càng: Bơi ngang mới là bơi chuẩn! Được — cậu là đối thủ của tớ!' },
            ngau: { noi: 'Lên tới đỉnh thác rồi tính.', dap: 'Càng: Ngầu! Cậu là đối thủ của tớ! (Chưa ai đồng ý cả.)' },
            that: { noi: 'Tớ… say sóng. Để lần khác.', dap: 'Càng: Thế thì tớ thắng sẵn rồi! Cậu vẫn là đối thủ của tớ!' },
          },
          { k: 'noi', ai: '', the: 'thuyen-rong-ta', viet: '(Một thuyền rồng sơn bạc lướt vượt lên, sóng hất ướt cả đò.)' },
          { k: 'noi', ai: '', the: 'thuyen-rong-ta', viet: '(Trên mũi thuyền, cậu bé áo bạc phe phẩy quạt, không thèm quay lại. Cả đò lẩm bẩm: "Nhà Tạ đấy.")' },
          { k: 'noi', ai: '', the: 'cong-man-nuoc', viet: '(Đò cập chân núi. Trên bậc đá, cổng học viện bị một màn nước đổ xuống che kín.)', nut: 'Lên cổng' },
        ],
      },
    ],
  },
  {
    id: 'cong',
    npc: 'quy-thua-tuong',
    canh: TRAN,
    phan: [
      {
        k: 'thoai',
        nhip: [
          { k: 'noi', ai: '', viet: '(Quy Thừa Tướng ngồi sau bàn đá trước màn nước, kính trễ mũi. Một cậu bé áo bạc bước lên trước.)' },
          { k: 'trung', viet: '(chậm như rùa)', cau: CAU.tenGiCham },
          { k: 'trung', ai: 'Tạ Lăng Ba', viet: '(xưng tên, rồi nói chuẩn từng thanh)', cau: CAU.rasVui },
          { k: 'noi', ai: '', viet: '(Màn nước tách đôi. Lăng Ba bước qua, không ướt một sợi tóc.)' },
          { k: 'noi', ai: 'Lam Yên', viet: '"rènshi", thanh bốn. Cậu vừa nói như thanh hai. (Cô đi qua, màn nước tự tách. Lăng Ba đỏ mặt.)' },
          { k: 'trung', viet: 'Tới lượt… cháu.', cau: CAU.tenGiCham },
          { k: 'chon', hoi: 'Xưng tên với Quy Thừa Tướng:', dung: CAU.toiTen, sai: [CAU.chao, CAU.xinLoi], nhac: CAU.toiTen },
          { k: 'noi-theo', viet: 'Nói to, rõ từng thanh:', cau: CAU.toiTen },
          { k: 'noi', viet: '(Màn nước tách — chậm, nước bắn ướt nửa người.) Thanh… hơi quê… nhưng… đúng. Qua.' },
          {
            k: 'dap3',
            ai: 'Tạ Lăng Ba',
            viet: 'Thôn Hạnh Hoa. Chép ruộng mà đòi vượt Vũ Môn? Ở quê người ta học tiếng phương xa bằng cách hét vào con trâu à?',
            hai: { noi: 'Trâu nhà tôi nói 你好 giỏi lắm.', dap: 'Tạ Lăng Ba: …Vô vị.' },
            ngau: { noi: '我叫…… Nhớ lấy tên đó.', dap: 'Tạ Lăng Ba: Hừ. Nói thì dễ.' },
            that: { noi: 'Ừ. Tôi mới biết 你好. Vào đây học tiếp.', dap: 'Tạ Lăng Ba: …Thật thà quá mức cần thiết.' },
          },
          { k: 'noi', ai: '', viet: '(Mình bước qua cổng. Lần đầu tiên thấy trọn Học Viện Vũ Môn.)', nut: 'Vào học viện' },
        ],
      },
    ],
  },
  {
    id: 'tieu-mac',
    npc: 'tieu-mac',
    canh: TRAN,
    phan: [{ k: 'thoai', nhip: [{ k: 'noi', viet: '{Goi} là tân sinh hả? Lên Học Đường gặp sư phụ trước nha — ông kiểm tai. Ai không qua thì… về đò!', nut: 'Đi ngay' }] }],
  },
  {
    id: 'an-bon-thanh',
    npc: 'su-phu',
    canh: TRAN,
    phan: [
      {
        k: 'thoai',
        nhip: [
          { k: 'noi', viet: '(nhìn vảy đồng, nhìn mình, lại nhìn vảy) Thôn Hạnh Hoa? Con cá đồng già rồi, mắt kém.' },
          { k: 'noi', viet: 'Lễ Bốn Chuông còn nửa canh giờ. Lão dạy cháu bốn thanh. Học được ba thanh rưỡi cũng được.' },
          { k: 'trung', viet: 'Nghe đây —', cau: CAU.bonThanh },
          { k: 'noi', viet: 'mā là mẹ, mǎ là ngựa. Nói sai thanh là cháu gọi mẹ là ngựa. Mẹ cháu cầm chổi đấy.' },
          { k: 'noi', viet: 'Lão đọc tám âm, cháu chỉ thanh. Sáu trên tám là qua.', nut: 'Bắt đầu' },
        ],
      },
      { k: 'nghe', so: 8, dat: 6 },
      {
        k: 'thoai',
        nhip: [
          { k: 'noi-theo', viet: 'Giờ nói theo lão, rõ từng thanh:', cau: CAU.bonThanh },
          { k: 'noi', viet: '(gật, vẫn cau có) Tai được. Miệng thì quê. Quê cũng được — miễn người ta hiểu.' },
          { k: 'noi', ai: '', viet: '(Mặc Ông đặt vào tay mình Ấn Bốn Thanh — con dấu đầu tiên.)' },
          { k: 'noi', viet: '(nói nhỏ khi mình ra cửa) Đêm thì đừng đi một mình vào Hang Thác. Lão nói vậy thôi.', nut: 'Dạ' },
        ],
      },
    ],
  },
  {
    id: 'to-hu',
    npc: 'to-hu',
    canh: TRAN,
    phan: [
      {
        k: 'thoai',
        nhip: [
          { k: 'noi', viet: '(đang nghẹn bánh bao) Tân sinh à? Tớ cũng thế! Mười năm rửa bát ở đây, năm nay mới được vào lớp.' },
          { k: 'trung', viet: 'Tớ biết tiếng phương xa đấy:', cau: CAU.monAn },
          { k: 'noi', viet: '…Hết. Tớ chỉ biết tên đồ ăn. Đưa tớ cốc nước nhé — tớ nói cảm ơn, cậu đáp lại. Thử đi!' },
          { k: 'trung', viet: '(nhận cốc nước)', cau: CAU.camOn },
          { k: 'chon', hoi: 'Đáp Tô Hũ:', dung: CAU.khongCo, sai: [CAU.xinLoi, CAU.tamBiet], nhac: CAU.khongCo },
          { k: 'trung', viet: '(uống thêm ngụm nữa) Lại nào:', cau: CAU.camOn },
          { k: 'chon', hoi: 'Đáp lần nữa:', dung: CAU.khongCo, sai: [CAU.camOn, CAU.chao], nhac: CAU.khongCo },
          { k: 'trung', viet: '(ợ một tiếng) Lần cuối!', cau: CAU.camOn },
          { k: 'chon', hoi: 'Đáp thật nhanh:', dung: CAU.khongCo, sai: [CAU.khongSao, CAU.tamBiet], nhac: CAU.khongCo },
          { k: 'noi', viet: 'Học viện cá chép mà tớ không biết bơi. Đời trớ trêu. Thôi đi — Lễ Bốn Chuông, tớ biết đường tắt!', nut: 'Tới Quảng Trường' },
        ],
      },
    ],
  },
  {
    id: 'le-chuong',
    npc: 'ninh',
    canh: TRAN,
    phan: [
      {
        k: 'thoai',
        nhip: [
          { k: 'noi', ai: '', viet: '(Bốn cổng Quảng Trường treo bốn chuông đồng, mỗi chuông một dải lụa màu viện. Phó viện trưởng Ninh tươi cười cầm danh sách.)' },
          { k: 'noi', viet: 'Chào mừng các con đến Vũ Môn. Ở đây các con sẽ học nói. Ta già rồi — ta để các con nói.' },
          { k: 'noi', viet: 'Bốn chuông, bốn thử thách. Trước tiên: Chuông Rùa — nghe bốn âm "ma", chỉ đúng thanh.', nut: 'Đánh Chuông Rùa' },
        ],
      },
      { k: 'nghe', so: 4, dat: 0, amTiet: ['ma'], tag: 'rua' },
      {
        k: 'thoai',
        nhip: [
          { k: 'noi', viet: 'Chuông Sóng — hỏi lại. Một anh khoá trên sắp nói rất nhanh.' },
          { k: 'noi', ai: 'Anh khoá trên', viet: '(nói nhanh như gió — không nghe kịp chữ nào)' },
          { k: 'chon', tag: 'song', hoi: 'Hỏi lại cho lịch sự:', dung: CAU.hoiLai, sai: [CAU.camOn, CAU.tamBiet], nhac: CAU.hoiLai },
          { k: 'noi', viet: 'Chuông Chép — nhận từ. Năm thẻ từ trôi qua mặt nước, chạm đúng nghĩa.' },
          { k: 'chon', tag: 'chep', hoi: '你好 · nǐ hǎo nghĩa là gì?', dung: 'xin chào', sai: ['tạm biệt', 'cảm ơn'], nhac: CAU.chao },
          { k: 'chon', tag: 'chep', hoi: '谢谢 · xièxie nghĩa là gì?', dung: 'cảm ơn', sai: ['xin lỗi', 'không có gì'], nhac: CAU.camOn },
          { k: 'chon', tag: 'chep', hoi: '再见 · zàijiàn nghĩa là gì?', dung: 'tạm biệt', sai: ['xin chào', 'không sao'], nhac: CAU.tamBiet },
          { k: 'chon', tag: 'chep', hoi: '不客气 · bú kèqi nghĩa là gì?', dung: 'không có gì', sai: ['cảm ơn', 'mời ngồi'], nhac: CAU.khongCo },
          { k: 'chon', tag: 'chep', hoi: '名字 · míngzi nghĩa là gì?', dung: 'tên', sai: ['thầy giáo', 'học sinh'], nhac: CAU.ten },
          { k: 'noi', viet: 'Chuông Thác — nói to. Đứng sát chuông, nói tên mình.' },
          { k: 'noi-theo', tag: 'thac', viet: 'Nói thật to vào chuông:', cau: CAU.toiTen },
        ],
      },
      { k: 'vien' },
    ],
  },
  {
    id: 'dem-dau',
    npc: 'to-hu',
    canh: 'nha-ta',
    tuDong: true,
    phan: [
      {
        k: 'thoai',
        nhip: [
          { k: 'noi', ai: '', viet: '(Đêm đầu. Rương quà tân sinh: trúc cảnh, đèn lồng, tranh chữ — đã nằm sẵn trong túi đồ. Đặt món nào cũng được.)' },
          { k: 'noi', viet: '(gõ vách) Còn thức không? Tớ không ngủ được. Thác ồn quá.' },
          { k: 'noi', viet: '(Nửa đêm, tiếng thác nhỏ dần, rồi gần như im.) …Giờ thì im quá. Tớ sợ hơn.' },
          { k: 'noi', ai: '', the: 'bong-mat-na', viet: '(Bên nhật quỹ, một bóng đeo mặt nạ trắng không có miệng cúi xuống miệng ống đồng. Bóng quay lại. Biến mất.)' },
          { k: 'noi', ai: 'Tạ Lăng Ba', the: 'lang-ba-toc-uot', viet: '(áo khoác ngoài áo ngủ, tóc ướt sũng) Cậu không thấy gì cả. Tôi cũng không thấy cậu.' },
          { k: 'noi', ai: '', viet: '(Sổ nhiệm vụ có mạch mới: "Kẻ không có miệng".)', nut: 'Đi ngủ' },
        ],
      },
    ],
  },
  {
    id: 'lop-dau',
    npc: 'thanh-truc',
    canh: TRAN,
    phan: [
      {
        k: 'thoai',
        nhip: [
          { k: 'noi', viet: 'Tân sinh đủ cả rồi chứ? Bài đầu: chào hỏi, lễ phép. Cả lớp chào thầy nào.' },
          { k: 'chon', hoi: 'Chào thầy:', dung: CAU.chaoThay, sai: [CAU.tamBiet, CAU.camOn], nhac: CAU.chaoThay },
          { k: 'noi', viet: 'Trò Tạ, mời bạn ngồi.' },
          { k: 'trung', ai: 'Tạ Lăng Ba', viet: '(chuẩn từng thanh)', cau: CAU.moiNgoi },
          { k: 'noi', viet: 'Còn cháu — vừa giẫm lên chân trò Tạ đấy.' },
          { k: 'chon', hoi: 'Nói với Lăng Ba:', dung: CAU.xinLoi, sai: [CAU.khongSao, CAU.moiNgoi], nhac: CAU.xinLoi },
          { k: 'trung', ai: 'Tạ Lăng Ba', viet: '(miễn cưỡng)', cau: CAU.khongSao },
          { k: 'noi', ai: 'Tạ Lăng Ba', viet: '(nói nhỏ) …Lần sau nhìn đường, chép ruộng.' },
          { k: 'noi', viet: 'Đúng bài! Hai trò giẫm chân nhau giỏi lắm. Giờ vào lớp: bài 1 — Chào hỏi, lễ phép.', nut: 'Vào lớp' },
        ],
      },
    ],
  },
];
