[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [ValidateSet('TrainingDB', 'TrainingDB-Test')]
    [string]$Database,

    [Parameter(Mandatory)]
    [string]$ConfirmDatabase,

    [Parameter(Mandatory)]
    [guid]$SyntheticUserId,

    [Parameter(Mandatory)]
    [ValidatePattern('^(course-demo-[A-Za-z0-9][A-Za-z0-9-]{0,51}|student1)$')]
    [string]$SyntheticUsername,

    [switch]$AllowStudent1,

    [switch]$BackupConfirmed,

    [switch]$PermissionConfirmed
)

$ErrorActionPreference = 'Stop'

if ($ConfirmDatabase -cne $Database) {
    throw 'The confirmation value must exactly match the selected database.'
}

if ($SyntheticUserId -eq [guid]::Empty) {
    throw 'A non-empty synthetic user ID is required.'
}

if ($SyntheticUsername -ceq 'student1' -and -not $AllowStudent1) {
    throw 'Explicit confirmation is required to seed the student1 demo account.'
}

if ($AllowStudent1 -and $SyntheticUsername -cne 'student1') {
    throw 'The student1 confirmation cannot be used with another account.'
}

if (-not $BackupConfirmed) {
    throw 'Confirm that the target database backup is verified before seeding.'
}

if (-not $PermissionConfirmed) {
    throw 'Confirm that write permissions on the target database are authorized.'
}

$connectionString = $env:TRAININGSYSTEM_COURSE_SEED_CONNECTION_STRING
if ([string]::IsNullOrWhiteSpace($connectionString)) {
    $connectionString = $env:ConnectionStrings__TrainingSystem
}

if ([string]::IsNullOrWhiteSpace($connectionString)) {
    throw 'Set the local course seed connection string in an environment variable.'
}

$connection = [System.Data.Common.DbConnectionStringBuilder]::new()
$connection.set_ConnectionString($connectionString)

$serverKey = if ($connection.ContainsKey('Data Source')) { 'Data Source' } else { 'Server' }
$catalogKey = if ($connection.ContainsKey('Initial Catalog')) { 'Initial Catalog' } else { 'Database' }
$server = [string]$connection[$serverKey]
$catalog = [string]$connection[$catalogKey]
$integratedSecurity = if ($connection.ContainsKey('Integrated Security')) {
    [string]$connection['Integrated Security']
} else {
    ''
}
$trustedConnection = if ($connection.ContainsKey('Trusted_Connection')) {
    [string]$connection['Trusted_Connection']
} else {
    ''
}
$hasUserId = $connection.ContainsKey('User ID') -or $connection.ContainsKey('UID')
$hasPassword = $connection.ContainsKey('Password') -or $connection.ContainsKey('PWD')

$usesIntegratedSecurity = $integratedSecurity -in @('true', 'yes', 'sspi') `
    -or $trustedConnection -in @('true', 'yes', 'sspi')

if ($server -cne 'localhost' -or $catalog -cne $Database -or -not $usesIntegratedSecurity `
    -or $hasUserId -or $hasPassword) {
    throw 'Course seeding requires localhost, the exact confirmed database, and Windows Integrated Authentication.'
}

$sqlcmd = Get-Command 'sqlcmd' -ErrorAction Stop
$seedPath = Join-Path $PSScriptRoot '..\refs\database\CourseSeedData.sql'
if (-not (Test-Path -LiteralPath $seedPath -PathType Leaf)) {
    throw 'Course seed SQL file was not found.'
}

$arguments = @(
    '-S', $server,
    '-d', $Database,
    '-E',
    '-b',
    '-r', '1',
    '-f', 'i:65001,o:65001',
    '-v',
    "TargetDatabase=$Database",
    "SyntheticUserId=$SyntheticUserId",
    "SyntheticUsername=$SyntheticUsername",
    "AllowStudent1=$([int]$AllowStudent1.IsPresent)",
    '-i', (Resolve-Path -LiteralPath $seedPath).Path
)

& $sqlcmd.Source @arguments
if ($LASTEXITCODE -ne 0) {
    throw "Course seed failed with sqlcmd exit code $LASTEXITCODE."
}
