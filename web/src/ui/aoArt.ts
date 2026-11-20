/**
 * Hình cá cắt từ ảnh mẫu bảng ao cá (`design/concept/bang-ao-ca/ban-1.png`, ảnh Gemini người dùng chọn 2026-11-20) bằng
 * `tool/cat_bang_ao_ca.py` → `ui/ao/*.webp` (Vite đóng gói vào bản build — không mạng). Cá diếc = cá xanh xám, cá chép = koi
 * trắng đỏ, cá vàng = cá vàng. Cá lớn dùng cùng hình, vẽ to hơn. Chỉ dùng qua `nongArt.itemPicture` (bảng ao, kho, túi, cửa hàng) — một chỗ đổi hình.
 */
import type { FishKind } from '../zones/nong';
import caDiec from './ao/ca-diec.webp';
import caChep from './ao/ca-chep.webp';
import caVang from './ao/ca-vang.webp';

export const FISH_IMG: Readonly<Record<FishKind, string>> = { 'ca-diec': caDiec, 'ca-chep': caChep, 'ca-vang': caVang };

