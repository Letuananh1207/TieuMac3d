# Chụp màn hình làm tư liệu 摩尔 → C:/ai3d/gemini/ref/moly-<Ten>.png (ngoài repo).
# Dùng: powershell -ExecutionPolicy Bypass -File chup.ps1 -Ten cua-hang-1-mo [-CuaSo "摩尔"] [-Thu "C:/ai3d/gemini/ref"]
# -CuaSo: chữ có trong tiêu đề cửa sổ game → chụp đúng khung cửa sổ đó; không thấy → cả màn hình chính.
param(
  [Parameter(Mandatory = $true)][string]$Ten,
  [string]$CuaSo = '',
  [string]$Thu = 'C:/ai3d/gemini/ref'
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing, System.Windows.Forms
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class W32 {
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
}
'@
[void][W32]::SetProcessDPIAware()

$vung = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$nguon = 'man-hinh'
if ($CuaSo -ne '') {
  $p = Get-Process | Where-Object { $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -like "*$CuaSo*" } | Select-Object -First 1
  if ($p) {
    $r = New-Object W32+RECT
    [void][W32]::GetWindowRect($p.MainWindowHandle, [ref]$r)
    if ($r.R -gt $r.L -and $r.B -gt $r.T) {
      $vung = New-Object System.Drawing.Rectangle($r.L, $r.T, ($r.R - $r.L), ($r.B - $r.T))
      $nguon = "cua-so: $($p.MainWindowTitle)"
    }
  } else { Write-Output "Không thấy cửa sổ có '$CuaSo' — chụp cả màn hình chính." }
}

New-Item -ItemType Directory -Force $Thu | Out-Null
$ra = Join-Path $Thu ("moly-" + $Ten + ".png")
$bmp = New-Object System.Drawing.Bitmap($vung.Width, $vung.Height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($vung.Location, [System.Drawing.Point]::Empty, $vung.Size)
$bmp.Save($ra, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Output "Đã chụp ($nguon, $($vung.Width)x$($vung.Height)) → $ra"
