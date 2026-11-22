#!/usr/bin/env bash
# Luồng Tripo (chốt 2026-11-16): file GLB người dùng xuất từ Tripo (Retopo Triangle ~16k + Rig humanoid, clip idle/walk)
# → bỏ texture pháp tuyến / nhám, ảnh màu 1024 → model:clean --khong-sang (nén meshopt, giữ xương + clip) → ảnh so thiết kế
# → nhân vật: dò mắt cho mí chớp (model:mat — ảnh soát <tên>-mat-do.png; --dat ghi design/models/mat.json).
#   bash .claude/skills/tai-nguyen/scripts/tripo.sh <tên> [<file Tripo.glb>] [--loai nhan-vat|cong-trinh] [--ra <thư mục>] [--dat]
#        [--xoa-mat-sau [--truoc -z|+z|+x|-x|tu]]
# --xoa-mat-sau (con vật / nhân vật — V-135): sau bước nén, xoá 2 mắt Tripo chiếu lỗi ra sau lưng (model:xoa-mat-sau, mặc định
#   --truoc -z = hướng con vật Tripo nhìn); có xoá → <tên>-final.glb là bản sạch, bản cũ <tên>-final-goc.glb. Read ảnh soát
#   <tên>-final-tex-truoc.png / -tex-sau.png / -4goc.png (hàng trên trước, dưới sau: mắt lưng mất, mắt trước còn).
# Mặc định file vào: C:/ai3d/tripo/<tên>-lowpoly.glb. --dat: chép bản nén vào design/models/<tên>.glb.
# --loai (mặc định nhan-vat — như cũ): cong-trinh = công trình tĩnh Tripo (Generate, không Rig, ~18k — nhà, V-88): ngân sách
#   công trình của model:clean (20k tam giác, 3 MB — không giảm lưới thêm, giữ UV), ảnh so co vừa khung (xem.py --vua).
# --tex <cạnh> (mặc định 1024): công trình nổi bật nhìn gần (Học Đường — V-242) dùng --tex 2048: texture Tripo 2K giữ nguyên
#   ảnh gốc (không nén lại); nhỏ hơn ảnh gốc thì thu nhỏ + JPEG 88.
set -e
ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
PY=/c/ai3d/Hunyuan3D2_WinPortable/python_standalone/python.exe
# Bản Hunyuan portable đã gỡ (2026-11-22) → dùng venv TTS (có thư viện ảnh cho xem.py)
[ -x "$PY" ] || PY=/c/ai3d/tts/venv/Scripts/python.exe
SC="$ROOT/.claude/skills/tai-nguyen/scripts"
TEN=$1; shift || { echo "Cach dung: tripo.sh <ten> [<file.glb>] [--loai nhan-vat|cong-trinh] [--ra <thu muc>] [--dat] [--xoa-mat-sau [--truoc -z]]"; exit 1; }
IN=/c/ai3d/tripo/$TEN-lowpoly.glb; OUT=/c/ai3d/tripo/ra; DAT=0; LOAI=nhan-vat; XMS=0; TRUOC=-z; TEX=1024
while [ $# -gt 0 ]; do
  case $1 in
    --ra) OUT=$2; shift ;;
    --dat) DAT=1 ;;
    --loai) LOAI=$2; shift ;;
    --xoa-mat-sau) XMS=1 ;;
    --truoc) TRUOC=$2; shift ;;
    --tex) TEX=$2; shift ;;
    *) IN=$1 ;;
  esac; shift
done
[ -f "$IN" ] || { echo "khong thay $IN"; exit 1; }
case $LOAI in nhan-vat) VUA= ;; cong-trinh) VUA=--vua ;; *) echo "--loai chi nhan-vat | cong-trinh"; exit 1 ;; esac
mkdir -p "$OUT"
INW=$(cygpath -m "$IN"); OUTW=$(cygpath -m "$OUT")
cd "$ROOT/web"
echo "== 1. texture mau $TEX, bo phap tuyen / nham"
IN="$INW" RA="$OUTW/$TEN-tex.glb" TEX=$TEX node --input-type=module -e "
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune } from '@gltf-transform/functions';
import sharp from 'sharp';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(process.env.IN);
const r = doc.getRoot();
for (const m of r.listMaterials()) {
  m.setNormalTexture(null); m.setMetallicRoughnessTexture(null);
  const t = m.getBaseColorTexture();
  const tex = Number(process.env.TEX);
  const big = t && (await sharp(Buffer.from(t.getImage())).metadata()).width > tex;
  if (t && (big || t.getMimeType() !== 'image/jpeg')) { t.setImage(await sharp(Buffer.from(t.getImage())).resize(tex, tex).jpeg({ quality: 88 }).toBuffer()); t.setMimeType('image/jpeg'); }
}
await doc.transform(prune());
await io.write(process.env.RA, doc);
console.log('xuong', r.listSkins().length, '· clip', r.listAnimations().map((a) => a.getName()).join(', ') || 'khong');
" 2>&1 | grep -v '^prune'
echo "== 2. nen (model:clean --loai $LOAI --khong-sang)"
npm run -s model:clean -- "$OUTW/$TEN-tex.glb" --loai $LOAI --ra "$OUTW/$TEN-final.glb" --khong-sang 2>&1 | grep -vE '^prune|^Nhớ'
if [ $XMS = 1 ]; then
  echo "== 2b. xoa mat sau lung (model:xoa-mat-sau --truoc $TRUOC)"
  rm -f "$OUT/$TEN-final-sach.glb"
  npm run -s model:xoa-mat-sau -- "$OUTW/$TEN-final.glb" --truoc "$TRUOC"
  if [ -f "$OUT/$TEN-final-sach.glb" ]; then
    mv -f "$OUT/$TEN-final.glb" "$OUT/$TEN-final-goc.glb"; mv -f "$OUT/$TEN-final-sach.glb" "$OUT/$TEN-final.glb"
    echo "-> $TEN-final.glb = ban sach (cu: $TEN-final-goc.glb)"
  fi
fi
echo "== 3. anh so thiet ke (tu the goc)"
cd "$ROOT"
$PY -s "$SC/xem.py" "$OUTW/$TEN-tex.glb" design/models/anh "$TEN" "$OUTW/$TEN-so.png" $VUA 2>&1 | tail -1
if [ $DAT = 1 ]; then cp "$OUT/$TEN-final.glb" "design/models/$TEN.glb"; echo "-> design/models/$TEN.glb"; fi
if [ $LOAI = nhan-vat ]; then
  # 4. mắt (R-MAT-1): dò cặp mắt cho mí chớp → design/models/mat.json (file sinh); chưa --dat = chỉ thử + ảnh soát
  echo "== 4. do mat (model:mat)"
  cd "$ROOT/web"
  if [ $DAT = 1 ]; then npm run -s model:mat -- "$TEN" --anh "$OUTW"; else npm run -s model:mat -- --file "$OUTW/$TEN-final.glb" --ten "$TEN" --thu --anh "$OUTW"; fi
fi
