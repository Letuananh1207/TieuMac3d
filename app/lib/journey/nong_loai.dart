/// Bảng loài nông trại (V-195/196 — R-NONG-13/17): vật nuôi mới **vịt · ngỗng · thỏ** (chuồng chung: vịt / ngỗng ở chuồng gà, thỏ ở
/// chuồng bò — R-NONG-18), sức chứa, sản phẩm; **cá giống từng loài**. Một nguồn luật cùng `nong.dart` (export file này); bản TS
/// chép ở `web/src/zones/nongLoai.ts`.
library;

/// Vật nuôi mới (đợt 1 — V-196); lưu từng con ở `NongState.thu`.
const thuKinds = ['vit', 'ngong', 'tho'];

/// Chuồng của loài (R-NONG-18) — ăn cùng món chủ chuồng (chuồng gà → Thóc, chuồng bò → Cỏ khô — R-NONG-17).
const thuPen = {'vit': 'ga', 'ngong': 'ga', 'tho': 'bo'};

/// Sức chứa riêng từng loài (R-NONG-17).
const thuMax = {'vit': 6, 'ngong': 3, 'tho': 4};

/// Sản phẩm sau 24 giờ no (R-NONG-17).
const thuProduct = {'vit': 'trung-vit', 'ngong': 'trung-ngong', 'tho': 'long-tho'};

/// Cá giống từng loài (V-195 — R-NONG-13): mã kho → loài cá thả xuống ao.
const fishSeeds = {'ca-diec-giong': 'ca-diec', 'ca-chep-giong': 'ca-chep', 'ca-vang-giong': 'ca-vang'};

/// Mã "cá giống" chung bản lưu cũ (trước V-195) → đọc thành cá diếc giống.
const oldSeed = 'ca-giong';
