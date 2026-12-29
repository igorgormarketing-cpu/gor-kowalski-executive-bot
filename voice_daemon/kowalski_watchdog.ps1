# KOWALSKI 360° AUTO-RECOVERY WATCHDOG
# Ensures BOTH Kowalski Unified Brain (bot.js on :3000) AND Offline Voice Daemon stay running 24/7.

$ErrorActionPreference = 'SilentlyContinue'
$waDir = 'C:\Users\igorg\GOR_WORKSPACE\03_בוטים_ואוטומציות_AI\GOR_EXECUTIVE_WHATSAPP_ASSISTANT'
$pyExe = 'C:\Users\igorg\AppData\Local\Programs\Python\Python311\python.exe'
$nodeExe = 'C:\Program Files\nodejs\node.exe'
$voiceScript = "$waDir\voice_daemon\kowalski_voice_daemon.py"
$watchLog = "$waDir\voice_daemon\watchdog.log"

function Write-WatchLog($m) {
    $line = "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $m"
    Add-Content -Path $watchLog -Value $line -Encoding UTF8
}

Write-WatchLog "Watchdog started."

while ($true) {
    # 1. Ensure Kowalski Brain + WhatsApp (bot.js on :3000) is alive
    $botAlive = $false
    try {
        $h = Invoke-RestMethod 'http://127.0.0.1:3000/health' -TimeoutSec 3
        if ($h.status -eq 'ok') { $botAlive = $true }
    } catch {}

    if (-not $botAlive) {
        Write-WatchLog "bot.js offline -> starting Kowalski Unified Brain..."
        Start-Process -FilePath $nodeExe -ArgumentList 'bot.js' -WorkingDirectory $waDir -WindowStyle Hidden
        Start-Sleep -Seconds 5
    }

    # 2. Ensure Offline Wake-Word Voice Daemon is alive
    $voiceAlive = Get-CimInstance Win32_Process -Filter "Name='python.exe'" | Where-Object { $_.CommandLine -match 'kowalski_voice_daemon\.py' }
    if (-not $voiceAlive -and (Test-Path $pyExe) -and (Test-Path $voiceScript)) {
        Write-WatchLog "kowalski_voice_daemon.py offline -> starting..."
        Start-Process -FilePath $pyExe -ArgumentList "`"$voiceScript`"" -WorkingDirectory "$waDir\voice_daemon" -WindowStyle Hidden
    }

    Start-Sleep -Seconds 20
}
