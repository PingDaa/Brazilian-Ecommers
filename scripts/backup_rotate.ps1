$ErrorActionPreference = "Stop"

$MysqlBin      = (Get-ChildItem "C:\laragon\bin\mysql\mysql-*\bin" | Select-Object -First 1).FullName
$BackupRoot    = "C:\backups\brazilian_mart"
$FullDir       = "$BackupRoot\full"
$BinlogDir     = "$BackupRoot\binlog"
$RetentionDays = 7
$Timestamp     = Get-Date -Format "yyyyMMdd_HHmmss"

New-Item -ItemType Directory -Force -Path $FullDir, $BinlogDir | Out-Null

$SqlFile = "$FullDir\brazilian_mart_full_$Timestamp.sql"
$ZipFile = "$SqlFile.zip"
& "$MysqlBin\mysqldump.exe" -u root --single-transaction --routines --triggers --events --result-file="$SqlFile" brazilian_mart
Compress-Archive -Path $SqlFile -DestinationPath $ZipFile -Force
Remove-Item $SqlFile

& "$MysqlBin\mysql.exe" -u root -e "FLUSH BINARY LOGS;"
$BinlogRow  = & "$MysqlBin\mysql.exe" -u root -N -e "SHOW VARIABLES LIKE 'log_bin_basename';"
$BinlogBase = ($BinlogRow -split "`t")[1].Trim()
$BinlogSrc  = Split-Path $BinlogBase -Parent
if (Test-Path $BinlogSrc) {
    Get-ChildItem "$BinlogSrc\mysql-bin.*" | Copy-Item -Destination $BinlogDir -Force
}

Get-ChildItem $FullDir -Filter "*.zip" | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-$RetentionDays) } | Remove-Item -Force

Write-Host "Backup otomatis & rotasi selesai pada $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')."
