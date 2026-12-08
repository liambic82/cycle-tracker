# Optional machine-local paths. Keep this JSON under ignored .tools/.
$taskDevelopmentRoot = Split-Path -Parent $PSScriptRoot
$taskDevelopmentConfig = Join-Path $taskDevelopmentRoot '.tools\development-paths.json'
$taskDevelopmentPaths = @{}
if (Test-Path -LiteralPath $taskDevelopmentConfig) {
    $taskDevelopmentData = Get-Content -LiteralPath $taskDevelopmentConfig -Raw | ConvertFrom-Json
    if ($taskDevelopmentData -isnot [pscustomobject]) { throw 'Development paths must be a JSON object.' }
    foreach ($taskDevelopmentProperty in $taskDevelopmentData.PSObject.Properties) {
        $taskDevelopmentPaths[$taskDevelopmentProperty.Name] = $taskDevelopmentProperty.Value
    }
    $taskDevelopmentEnvironment = @{
        projectRoot = 'TRIFELLE_PROJECT_ROOT'
        androidSdk = 'ANDROID_HOME'
        javaHome = 'JAVA_HOME'
        gradleUserHome = 'GRADLE_USER_HOME'
        androidUserHome = 'ANDROID_USER_HOME'
        previewBuildRoot = 'TRIFELLE_PREVIEW_BUILD_ROOT'
        storeBuildRoot = 'TRIFELLE_STORE_BUILD_ROOT'
        nodeRuntime = 'TRIFELLE_NODE_RUNTIME'
        tempDirectory = 'TEMP'
        pnpmStoreDir = 'pnpm_config_store_dir'
        npmCache = 'npm_config_cache'
    }
    foreach ($taskDevelopmentKey in $taskDevelopmentPaths.Keys) {
        if (!$taskDevelopmentEnvironment.ContainsKey($taskDevelopmentKey)) {
            throw "Unknown development path: $taskDevelopmentKey"
        }
        $taskDevelopmentValue = $taskDevelopmentPaths[$taskDevelopmentKey]
        if ($taskDevelopmentValue -isnot [string] -or $taskDevelopmentValue -notmatch '^(?:[A-Za-z]:[\\/]|\\\\[^\\/]+[\\/][^\\/]+)') {
            throw "Development path must be absolute: $taskDevelopmentKey"
        }
    }
    foreach ($taskDevelopmentKey in $taskDevelopmentPaths.Keys) {
        [Environment]::SetEnvironmentVariable($taskDevelopmentEnvironment[$taskDevelopmentKey], $taskDevelopmentPaths[$taskDevelopmentKey], 'Process')
    }
    if ($taskDevelopmentPaths.ContainsKey('tempDirectory')) {
        New-Item -ItemType Directory -Path $taskDevelopmentPaths.tempDirectory -Force | Out-Null
        $env:TMP = $env:TEMP
    }
    if ($taskDevelopmentPaths.ContainsKey('nodeRuntime')) {
        $env:PATH = (Join-Path $taskDevelopmentPaths.nodeRuntime 'bin') + [IO.Path]::PathSeparator + $env:PATH
    }
}
