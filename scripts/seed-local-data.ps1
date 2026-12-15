$ErrorActionPreference = 'Stop'

$projectPath = Join-Path $PSScriptRoot '..\apps\api\src\TrainingSystem.Api\TrainingSystem.Api.csproj'
$projectPath = [System.IO.Path]::GetFullPath($projectPath)
$sqlPath = [System.IO.Path]::GetFullPath(
    (Join-Path $PSScriptRoot '..\refs\database\SeedData.sql')
)

$connectionString = [Environment]::GetEnvironmentVariable('ConnectionStrings__TrainingSystem')
if (-not $connectionString) {
    $secretLines = @(& dotnet user-secrets list --project $projectPath 2>$null)
    if ($LASTEXITCODE -ne 0) {
        throw 'Unable to read local user secrets. Configure the TrainingSystem connection string locally.'
    }

    $connectionLine = $secretLines |
        Where-Object { $_ -like 'ConnectionStrings:TrainingSystem*' } |
        Select-Object -First 1
    if (-not $connectionLine) {
        throw 'Configure ConnectionStrings:TrainingSystem in local user secrets or the environment.'
    }

    $connectionString = $connectionLine.Substring($connectionLine.IndexOf('=') + 1).Trim()
}

$connectionParts = @{}
foreach ($part in $connectionString.Split(';')) {
    $separator = $part.IndexOf('=')
    if ($separator -gt 0) {
        $key = $part.Substring(0, $separator).Trim().ToLowerInvariant()
        $value = $part.Substring($separator + 1).Trim()
        $connectionParts[$key] = $value
    }
}

$server = $connectionParts['server']
if (-not $server) {
    $server = $connectionParts['data source']
}
$database = $connectionParts['database']
if (-not $database) {
    $database = $connectionParts['initial catalog']
}
$integratedAuthentication =
    $connectionParts['trusted_connection'] -match '^(?i:true|sspi|yes)$' -or
    $connectionParts['integrated security'] -match '^(?i:true|sspi|yes)$'

if ($database -ne 'TrainingDB' -or -not $integratedAuthentication -or -not $server) {
    throw 'Refusing to seed: only the Windows-integrated TrainingDB target is allowed.'
}

$sqlcmd = Get-Command sqlcmd -ErrorAction Stop
$runtimeRoot = Join-Path $env:ProgramFiles 'dotnet\shared\Microsoft.AspNetCore.App'
$identityAssembly = Get-ChildItem -LiteralPath $runtimeRoot `
        -Filter 'Microsoft.Extensions.Identity.Core.dll' -Recurse |
    Sort-Object { [Version]$_.Directory.Name } -Descending |
    Select-Object -First 1
if (-not $identityAssembly) {
    throw 'The ASP.NET Core Identity runtime assembly was not found.'
}

Add-Type -Path $identityAssembly.FullName
[System.Text.Encoding]::RegisterProvider([System.Text.CodePagesEncodingProvider]::Instance)
$hasher = [Microsoft.AspNetCore.Identity.PasswordHasher[string]]::new()
$securePassword = Read-Host 'Enter the local student password' -AsSecureString
if ($securePassword.Length -lt 6) {
    $securePassword.Dispose()
    throw 'The student password must contain at least 6 characters.'
}

$passwordPointer = [IntPtr]::Zero
$password = $null
$passwordHash = $null
try {
    $passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
    $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
    $passwordHash = $hasher.HashPassword('TrainingSystem', $password)
}
finally {
    if ($passwordPointer -ne [IntPtr]::Zero) {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
    }
    $securePassword.Dispose()
    $password = $null
}

$sqlText = [System.IO.File]::ReadAllText($sqlPath)
$passwordHashMarker = '__STUDENT_PASSWORD_HASH_RUNTIME__'
if ($sqlText.Split($passwordHashMarker).Length -ne 2) {
    $passwordHash = $null
    throw 'SeedData.sql must contain exactly one runtime password-hash marker.'
}

$sqlcmdInput = $sqlText.Replace($passwordHashMarker, $passwordHash)
$sqlText = $null
$previousOutputEncoding = $OutputEncoding
try {
    # sqlcmd stdin uses the Windows code page; pin it to Simplified Chinese for SQL literals.
    $OutputEncoding = [System.Text.Encoding]::GetEncoding(936)
    $sqlcmdInput | & $sqlcmd.Source -S $server -d TrainingDB -E -b -W -f 'i:936,o:65001'
    if ($LASTEXITCODE -ne 0) {
        throw 'SeedData.sql execution failed; no success was reported.'
    }
}
finally {
    $OutputEncoding = $previousOutputEncoding
    $passwordHash = $null
    $sqlcmdInput = $null
}
