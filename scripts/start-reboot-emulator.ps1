param([ValidatePattern('^[a-z0-9-]+$')][string]$Run = 'reboot-2026-12-09')

$ErrorActionPreference = 'Stop'
$taskRoot = Split-Path -Parent $PSScriptRoot
$taskConfig = Get-Content (Join-Path $taskRoot '.tools/android-reboot-qa.json') -Raw | ConvertFrom-Json
foreach ($taskKey in @('sdkRoot','avdHome','javaHome','tempDirectory')) {
    if ($taskConfig.$taskKey -notmatch '^[A-Za-z]:[\\/]') { throw "Absolute local path required: $taskKey" }
}
$taskAvd = 'TrifelleRebootAPI36'
$taskOut = Join-Path $taskRoot "artifacts/qa/$Run"
$taskAvdPath = [IO.Path]::GetFullPath((Join-Path $taskConfig.avdHome "$taskAvd.avd"))
$taskAvdRoot = [IO.Path]::GetFullPath($taskConfig.avdHome).TrimEnd('\') + '\'
if (!$taskAvdPath.StartsWith($taskAvdRoot, [StringComparison]::OrdinalIgnoreCase)) { throw 'AVD path escapes its configured directory' }
$taskMarker = Join-Path $taskConfig.avdHome "$taskAvd.trifelle-qa.json"
$taskEmulator = Join-Path $taskConfig.sdkRoot 'emulator/emulator.exe'
$taskProps = Get-Content (Join-Path $taskConfig.sdkRoot 'emulator/source.properties') -Raw
if ($taskProps -notmatch '(?m)^Pkg.Revision=37\.3\.10\s*$') { throw 'This verified launcher requires emulator 37.3.10' }
if (Get-Process -Name emulator,qemu-system-x86_64,qemu-system-x86_64-headless -ErrorAction SilentlyContinue) { throw 'An emulator is already running; inspect it before starting this QA instance' }
if ((Test-Path -LiteralPath $taskAvdPath) -and !(Test-Path -LiteralPath $taskMarker)) { throw 'Existing AVD is not owned by this QA launcher' }
New-Item -ItemType Directory -Path $taskOut,$taskConfig.avdHome,$taskConfig.tempDirectory -Force | Out-Null
$env:JAVA_HOME = $taskConfig.javaHome
# The SDK batch check mistakes the JDK's bare "22" version for a value below 170.
$taskJavaVersion = & (Join-Path $env:JAVA_HOME 'bin/java.exe') -version 2>&1 | Out-String
if ($taskJavaVersion -notmatch 'version "22(?:[.\"]|$)') { throw 'Verify the configured JDK before bypassing the batch version parser' }
$env:SKIP_JDK_VERSION_CHECK = '1'
$env:ANDROID_HOME = $taskConfig.sdkRoot
$env:ANDROID_SDK_ROOT = $taskConfig.sdkRoot
$env:ANDROID_AVD_HOME = $taskConfig.avdHome
$env:TEMP = $taskConfig.tempDirectory
$env:TMP = $taskConfig.tempDirectory
if (!(Test-Path -LiteralPath (Join-Path $taskAvdPath 'config.ini'))) {
    'no' | & (Join-Path $taskConfig.sdkRoot 'cmdline-tools/latest/bin/avdmanager.bat') create avd --name $taskAvd --package 'system-images;android-36;default;x86_64' --device pixel_7 --path $taskAvdPath *> (Join-Path $taskOut 'avd-create.log')
    if ($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath (Join-Path $taskAvdPath 'config.ini'))) { throw 'Dedicated AVD creation failed; inspect avd-create.log' }
    @{ name=$taskAvd; purpose='Fictional Trifelle reboot QA'; api=36 } | ConvertTo-Json | Set-Content -LiteralPath $taskMarker -Encoding utf8
}
$taskOwner = Get-Content -LiteralPath $taskMarker -Raw | ConvertFrom-Json
if ($taskOwner.name -ne $taskAvd -or $taskOwner.api -ne 36) { throw 'Wrong AVD owner' }
# Persistent userdata survives host restarts; no disposable read-only overlay or Quick Boot state.
$taskArgs = @('-avd',$taskAvd,'-port','5582','-no-window','-no-audio','-no-snapshot','-no-boot-anim','-gpu','host','-feature','-Vulkan','-memory','3072','-cores','4','-timezone','America/New_York','-virtio-console')
$taskStamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$taskProcess = Start-Process $taskEmulator -ArgumentList $taskArgs -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $taskOut "emulator-$taskStamp.log") -RedirectStandardError (Join-Path $taskOut "emulator-$taskStamp-error.log")
@{ avd=$taskAvd; serial='emulator-5582'; emulatorVersion='37.3.10'; processId=$taskProcess.Id; arguments=$taskArgs; logStem="emulator-$taskStamp" } | ConvertTo-Json | Set-Content (Join-Path $taskOut 'launch.json') -Encoding utf8
Get-Content (Join-Path $taskOut 'launch.json')
