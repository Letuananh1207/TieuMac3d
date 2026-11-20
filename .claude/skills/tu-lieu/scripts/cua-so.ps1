# Liệt kê cửa sổ đang mở (tiêu đề, tiến trình) / đưa một cửa sổ lên trước — để /tu-lieu tìm game 摩尔.
# Dùng: powershell -ExecutionPolicy Bypass -File cua-so.ps1            → danh sách
#       powershell -ExecutionPolicy Bypass -File cua-so.ps1 -Mo "摩尔"  → khôi phục (nếu thu nhỏ) + đưa lên trước, in toạ độ khung
# Tự tìm game khi không có -Mo: tiêu đề có 摩尔 / Mole / Moly / 淘米 / 4399 / Flash.
param([string]$Mo = '')
$ErrorActionPreference = 'Stop'
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class W32b {
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
}
'@
[void][W32b]::SetProcessDPIAware()
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$ds = Get-Process | Where-Object { $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle } |
  Select-Object Id, ProcessName, MainWindowTitle, MainWindowHandle
$goiY = '摩尔|Mole|Moly|淘米|4399|Flash|moer'
if ($Mo -eq '') {
  foreach ($p in $ds) {
    $dau = if ($p.MainWindowTitle -match $goiY) { '>> ' } else { '   ' }
    Write-Output ("{0}[{1}] {2} — {3}" -f $dau, $p.Id, $p.ProcessName, $p.MainWindowTitle)
  }
  Write-Output '(>> = có vẻ là game 摩尔; trình duyệt chỉ hiện tiêu đề TAB ĐANG MỞ của mỗi cửa sổ)'
  exit 0
}
$p = $ds | Where-Object { $_.MainWindowTitle -like "*$Mo*" -or $_.ProcessName -like "*$Mo*" } | Select-Object -First 1
if (-not $p) { Write-Output "Không thấy cửa sổ có '$Mo'."; exit 1 }
$h = $p.MainWindowHandle
if ([W32b]::IsIconic($h)) { [void][W32b]::ShowWindow($h, 9) }
[void][W32b]::SetForegroundWindow($h)
$r = New-Object W32b+RECT; [void][W32b]::GetWindowRect($h, [ref]$r)
Write-Output ("Đã đưa lên trước: [{0}] {1} — khung x {2}..{3}, y {4}..{5}" -f $p.Id, $p.MainWindowTitle, $r.L, $r.R, $r.T, $r.B)
