# Pivot — Despliegue rápido en modo dev (Windows / PowerShell)
#
# Uso:
#   1) Abrí una terminal PowerShell en la raíz del repo
#   2) powershell -ExecutionPolicy Bypass -File .\scripts\deploy-dev.ps1
#
# Hace todo solo: mata procesos previos, lanza el emulador, espera que
# bootee, abre Metro en background, configura adb reverse, y arranca la app.

param([switch]$ReuseEmu = $true)   # usar AVD que ya está corriendo si existe

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

function Step($msg) { Write-Host "`n==> $msg" -ForegroundColor Cyan }
function Ok($msg)   { Write-Host "    [OK] $msg" -ForegroundColor Green }
function Warn($msg) { Write-Host "    [!] $msg" -ForegroundColor Yellow }
function Err($msg)  { Write-Host "    [X] $msg" -ForegroundColor Red; exit 1 }

# ---------------------------------------------------------------
# 0) Verificar pre-requisitos
# ---------------------------------------------------------------
Step "Verificando pre-requisitos"

function Require($name, $cmd) {
    if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
        Err "$name no encontrado en PATH. Instalar antes de continuar."
    }
    Ok "$name -> $(Get-Command $cmd).Path"
}
Require "node"  "node"
Require "npm"   "npm"
Require "adb"   "adb"
Require "java"  "java"

$adbDev = & adb devices 2>$null | Select-String "emulator-\d+\s+device" | Select-Object -First 1
$emulatorRunning = $null -ne $adbDev

# ---------------------------------------------------------------
# 1) Matar Metro / adb previos
# ---------------------------------------------------------------
Step "Limpiando procesos previos"

# Metro: matar cualquier node que esté en el puerto 8081
$portPid = (Get-NetTCPConnection -LocalPort 8081 -ErrorAction SilentlyContinue |
            Select-Object -First 1 -ExpandProperty OwningProcess) 2>$null
if ($portPid) {
    try { Stop-Process -Id $portPid -Force -ErrorAction SilentlyContinue
         Warn "Proceso en :8081 (PID $portPid) terminado." } catch {}
} else { Ok "Puerto 8081 libre." }

# adb: reiniciar limpio
& adb kill-server 2>$null | Out-Null
& adb start-server 2>$null | Out-Null
Ok "adb reiniciado."

# ---------------------------------------------------------------
# 2) Lanzar emulador (si hace falta)
# ---------------------------------------------------------------
if (-not $emulatorRunning -or -not $ReuseEmu) {
    Step "Buscando un AVD para lanzar"
    $avdList = & emulator -list-avds 2>$null
    $avd = $avdList | Where-Object { $_ -match "Name:" } | Select-Object -First 1 |
           ForEach-Object { ($_ -replace "Name:\s*","").Trim() }
    if (-not $avd) {
        Err "No hay AVDs. Crear uno desde Android Studio (Tools > Device Manager)."
    }
    Ok "AVD elegido: $avd"
    Step "Lanzando emulador (puede tardar 1-2 min en arrancar)"
    Start-Process emulator -ArgumentList @("-avd", $avd, "-no-snapshot-load","-no-audio") -PassThru | Out-Null
    Ok "Emulador lanzado en proceso aparte."
} else {
    Ok "Emulador ya estaba corriendo: $adbDev"
}

# ---------------------------------------------------------------
# 3) Esperar a que el emulador termine de bootear
# ---------------------------------------------------------------
Step "Esperando a que el emulador esté listo (adb wait-for-device)"
& adb wait-for-device 2>$null
Ok "adb detecta el dispositivo."

# A veces 'device' aparece antes de que el sistema termine de bootear.
# Hacemos un check más estricto: que el boot haya completado.
$bootDone = $false
for ($i=0; $i -lt 60; $i++) {
    $b = & adb shell getprop sys.boot_completed 2>$null
    if ($b -and $b.Trim() -eq "1") { $bootDone = $true; break }
    Start-Sleep -Seconds 2
}
if ($bootDone) { Ok "Boot completo." }
else { Warn "Boot no terminó tras 2 min, continuando de todos modos." }

# ---------------------------------------------------------------
# 4) Lanzar Metro en background
# ---------------------------------------------------------------
Step "Lanzando Metro (npm run dev) en background"
$logFile = Join-Path $PSScriptRoot "..\.metro.log"
# -WindowStyle Hidden para no abrir ventana de consola
Start-Process npm -ArgumentList "run","dev" -WorkingDirectory (Resolve-Path "$PSScriptRoot\..") `
                  -RedirectStandardOutput $logFile `
                  -RedirectStandardError "$logFile.err" `
                  -WindowStyle Hidden
Ok "Metro arrancado (log: $logFile)."

# ---------------------------------------------------------------
# 5) Esperar a que Metro esté listo (busca "Metro Bundler" en el log)
# ---------------------------------------------------------------
Step "Esperando a que Metro esté listo"
$metroReady = $false
for ($i=0; $i -lt 60; $i++) {
    if (Test-Path $logFile) {
        $content = Get-Content $logFile -Raw -ErrorAction SilentlyContinue
        if ($content -and ($content -match "Metro Bundler" -or $content -match "Welcome to Expo" -or $content -match "http://localhost:8081")) {
            $metroReady = $true; break
        }
    }
    Start-Sleep -Seconds 1
}
if ($metroReady) { Ok "Metro listo." }
else { Warn "Metro no respondió tras 60s, pero seguimos." }

# ---------------------------------------------------------------
# 6) adb reverse
# ---------------------------------------------------------------
Step "Configurando adb reverse tcp:8081 tcp:8081"
& adb reverse tcp:8081 tcp:8081 2>$null
$rev = & adb reverse --list 2>$null
if ($rev -match "8081") { Ok "adb reverse OK." }
else { Warn "adb reverse no aparece. Lo reintentamos..."; & adb reverse tcp:8081 tcp:8081 }

# ---------------------------------------------------------------
# 7) Lanzar la app
# ---------------------------------------------------------------
Step "Cerrando y abriendo com.pivot.ar"
& adb shell am force-stop com.pivot.ar 2>$null
Start-Sleep -Seconds 1
& adb shell am start -n com.pivot.ar/.MainActivity 2>$null
Ok "App lanzada."

Write-Host ""
Write-Host "==========================================" -ForegroundColor Green
Write-Host "  Listo. Próximos pasos en el emulador:" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host "  1) Verás el DevLauncher (pantalla negra)" -ForegroundColor White
Write-Host "  2) Tocá el botón 'Connect'" -ForegroundColor White
Write-Host "  3) Escribí:  http://localhost:8081" -ForegroundColor White
Write-Host "  4) Tocá 'Connect' de nuevo" -ForegroundColor White
Write-Host "  5) Esperá 3-5s y aparecerá la UI de Pivot" -ForegroundColor White
Write-Host ""
Write-Host "  Para Hot Reload: editá src/app/*.tsx y guardá." -ForegroundColor Yellow
Write-Host "  Atajos en Metro: r (reload), m (menú dev), ? (todos)" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Si algo falla, mirá .metro.log" -ForegroundColor Gray
