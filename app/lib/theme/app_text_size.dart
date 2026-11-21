/// Cỡ chữ (px logic) theo token `fontSize.*` trong design/tokens/design_tokens.json.
abstract final class AppTextSize {
  static const eyebrow = 11.0;
  static const detail = 14.0;
  static const body = 15.0;
  static const cardTitle = 18.0;
  static const accent = 22.0;
  static const hanHero = 140.0;

  /// thẻ bộ thủ (thiết kế 2026-11-13.9 "Thẻ học bộ thủ"): bộ thủ lớn · dạng đủ · chữ ví dụ · chú thích ô hình
  static const radicalHero = 120.0;
  static const radicalFull = 56.0;
  static const hanExample = 20.0;
  static const caption = 12.0;

  /// khung màn bài học (thiết kế 2026-11-13.25; tiêu đề tiếng Việt — R-HUD-4): dòng phụ · việc · số lớn
  static const small = 13.0;
  static const task = 16.0;
  static const countLarge = 28.0;

  /// triện son: chữ chính · chữ nhỏ (chỉ tiếng Việt — R-HUD-4)
  static const seal = 15.0;
  static const sealCaption = 9.0;

  /// tiêu đề gọn khi màn ngang (2026-11-14.10)
  static const titleCompact = 19.0;
}

/// Kích thước cố định theo token `size.*` (design_tokens.json).
abstract final class AppSize {
  /// chiều cao tối thiểu phương án câu đố (token `option-row` 58; ngang 50) — 2026-11-13.25
  static const optionRow = 58.0;
  static const optionRowLandscape = 50.0;

  /// ví Văn tiền: viên kính cao 36, đồng xu 26 (token `wallet` — 2026-11-14.12)
  static const wallet = 36.0;
  static const walletCoin = 26.0;
}
