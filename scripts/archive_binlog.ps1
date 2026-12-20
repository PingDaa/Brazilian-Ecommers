
$ErrorActionPreference = "Stop"

# Konfigurasi MySQL
$MysqlBin = "C:\laragon\bin\mysql\mysql-8.4.3-winx64\bin"
$MysqlExe = Join-Path $MysqlBin "mysql.exe"
$DataDir = "C:\laragon\data\mysql-8.4"

# Folder penyimpanan arsip
$BackupRoot = "C:\backups\brazilian_mart"
$ArchiveDir = Join-Path $BackupRoot "binlog_archive"
$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"

# Periksa MySQL
if (!(Test-Path $MysqlExe)) {
    throw "MySQL tidak ditemukan."
}

New-Item -ItemType Directory -Force -Path $ArchiveDir | Out-Null

# Menutup binary log aktif
& $MysqlExe -u root -e "FLUSH BINARY LOGS;"

if ($LASTEXITCODE -ne 0) {
    throw "Rotasi binary log gagal."
}

# Membaca binary log aktif
$Status = & $MysqlExe -u root -N -B -e "SHOW BINARY LOG STATUS;"

if ($LASTEXITCODE -ne 0 -or !$Status) {
    throw "Gagal membaca status binary log."
}

$StatusRow = [string]($Status | Select-Object -First 1)
$ActiveLog = ($StatusRow -split "`t")[0].Trim()

# Membaca daftar binary log
$Logs = & $MysqlExe -u root -N -B -e "SHOW BINARY LOGS;"

if ($LASTEXITCODE -ne 0) {
    throw "Gagal membaca daftar binary log."
}

# Folder arsip setiap pelaksanaan
$RunDir = Join-Path $ArchiveDir $Timestamp
New-Item -ItemType Directory -Force -Path $RunDir | Out-Null

$Copied = @()
$Skipped = @()

foreach ($Row in $Logs) {

    $LogName = (([string]$Row) -split "`t")[0].Trim()

    # Lewati file yang masih aktif
    if ($LogName -eq $ActiveLog) {
        continue
    }

    $Source = Join-Path $DataDir $LogName

    if (!(Test-Path $Source)) {
        throw "File tidak ditemukan: $LogName"
    }

    $SourceSize = (Get-Item $Source).Length

    # Memeriksa arsip berdasarkan isi file SHA-256
$SourceHash = (Get-FileHash -LiteralPath $Source -Algorithm SHA256).Hash

$Candidates = @(
    Get-ChildItem $ArchiveDir -Recurse -File -Filter $LogName
)

$MatchingCopy = $false

foreach ($Candidate in $Candidates) {

    if ($Candidate.Length -eq $SourceSize) {

        $CandidateHash = (Get-FileHash -LiteralPath $Candidate.FullName -Algorithm SHA256).Hash

        if ($CandidateHash -eq $SourceHash) {
            $MatchingCopy = $true
            break
        }
    }
}

if ($MatchingCopy) {
    $Skipped += $LogName
    continue
}

    Copy-Item -LiteralPath $Source -Destination $RunDir

    $Destination = Join-Path $RunDir $LogName

    if ((Get-Item $Destination).Length -ne $SourceSize) {
        throw "Verifikasi salinan gagal: $LogName"
    }

    $Copied += $LogName
}

# Membuat manifest
$Manifest = Join-Path $RunDir "manifest_$Timestamp.txt"

@(
    "Tanggal arsip: $Timestamp"
    "Binary log aktif: $ActiveLog"
    "Log berhasil disalin: $($Copied -join ', ')"
    "Log yang sudah tersedia: $($Skipped -join ', ')"
) | Set-Content $Manifest -Encoding UTF8

Write-Host "`n========== ARSIP BINLOG BERHASIL =========="
Write-Host "Binary log aktif : $ActiveLog"
Write-Host "Log disalin      : $($Copied -join ', ')"
Write-Host "Log sudah ada    : $($Skipped -join ', ')"
Write-Host "Folder arsip     : $RunDir"
Write-Host "Manifest         : $Manifest"
