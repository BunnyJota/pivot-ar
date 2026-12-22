# Arranca el AVD Pixel_4 con el SDK de Android Studio, no el de Scoop.
$sdk = Join-Path $env:LOCALAPPDATA "Android\Sdk"
$env:ANDROID_HOME = $sdk
$env:ANDROID_SDK_ROOT = $sdk
& "$sdk\emulator\emulator.exe" -avd Pixel_4 -netdelay none -netspeed full
