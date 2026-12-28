# Token Almanac installer for Windows. Made by Fyzur Rahman, https://fyzurrahman.com
# Downloads the desktop version into your user folder, adds a desktop icon, and opens it.
# It doesn't need administrator rights. Run it again any time to update. Your history is kept.

function Install-TokenAlmanac {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    $target = Join-Path $env:USERPROFILE 'TokenAlmanac'
    $source = 'https://github.com/Fyzur/token-almanac/archive/refs/heads/main.zip'
    if ($env:TOKEN_ALMANAC_ARCHIVE) { $source = $env:TOKEN_ALMANAC_ARCHIVE } # a local ZIP, used by the tests

    function Test-Node {
        if (-not (Get-Command node -ErrorAction SilentlyContinue)) { return $false }
        $major = 0
        [void][int]::TryParse(((& node -v) -replace '^v', '').Split('.')[0], [ref]$major)
        return $major -ge 18
    }

    Write-Host ''
    Write-Host 'Token Almanac' -ForegroundColor Yellow

    if (-not (Test-Node)) {
        Write-Host 'It needs Node.js 18 or newer, a free program that runs it.'
        if (Get-Command winget -ErrorAction SilentlyContinue) {
            if ((Read-Host 'Install Node.js now? (y/n)') -notmatch '^\s*y') { Write-Host 'Nothing was installed.'; return }
            & winget install -e --id OpenJS.NodeJS.LTS
            $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
        }
        if (-not (Test-Node)) {
            Write-Host 'Get Node.js from https://nodejs.org, install it, open a new window and run this again.'
            return
        }
    }

    $temp = Join-Path ([IO.Path]::GetTempPath()) ('token-almanac-' + [Guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $temp | Out-Null
    try {
        Write-Host 'Downloading...'
        $zip = Join-Path $temp 'download.zip'
        if (Test-Path -LiteralPath $source) { Copy-Item -LiteralPath $source -Destination $zip }
        else {
            [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
            Invoke-WebRequest -Uri $source -OutFile $zip -UseBasicParsing
        }
        Expand-Archive -LiteralPath $zip -DestinationPath $temp
        $root = Get-ChildItem -LiteralPath $temp -Directory | Where-Object { Test-Path (Join-Path $_.FullName 'desktop-app\index.js') } | Select-Object -First 1
        if (-not $root) { throw 'The download is not complete. Please try again.' }

        New-Item -ItemType Directory -Path $target -Force | Out-Null
        foreach ($item in 'desktop-app', 'LICENSE', 'PRIVACY.md', 'THIRD_PARTY_NOTICES.md') {
            Copy-Item -LiteralPath (Join-Path $root.FullName $item) -Destination $target -Recurse -Force
        }
    }
    finally { Remove-Item -LiteralPath $temp -Recurse -Force -ErrorAction SilentlyContinue }

    $app = Join-Path $target 'desktop-app'
    $shell = New-Object -ComObject WScript.Shell
    $icon = $null
    foreach ($place in 'Programs', 'Desktop') {
        $folder = [Environment]::GetFolderPath($place)
        if (-not $folder) { continue }
        $icon = Join-Path $folder 'Token Almanac.lnk'
        $link = $shell.CreateShortcut($icon)
        $link.TargetPath = Join-Path $app 'start-windows.bat'
        $link.WorkingDirectory = $app
        $link.IconLocation = Join-Path $app 'icon.ico'
        $link.Description = 'See how much you use Claude and Gemini'
        $link.WindowStyle = 7
        $link.Save()
    }

    $extension = Join-Path $app 'extension'
    Write-Host 'Installed. Open it any time with the Token Almanac icon on your desktop.' -ForegroundColor Green
    Write-Host ''
    Write-Host 'To count website chats too, add the extension once:'
    Write-Host '  1. In Chrome, open chrome://extensions and turn on Developer mode.'
    Write-Host '  2. Press Load unpacked, then paste this folder and press Enter twice:'
    Write-Host "     $extension" -ForegroundColor Yellow
    Write-Host '  3. Refresh your Claude and Gemini tabs.'
    if ($env:TOKEN_ALMANAC_NO_START) { return }
    try { Set-Clipboard -Value $extension; Write-Host 'The folder is already copied, so you can paste it now.' } catch { }
    Start-Process -FilePath $icon
}

try { Install-TokenAlmanac }
catch {
    Write-Host "Token Almanac could not be installed: $($_.Exception.Message)" -ForegroundColor Red
    if ($env:TOKEN_ALMANAC_NO_START) { throw }
}
