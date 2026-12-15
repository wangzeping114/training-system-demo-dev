$ErrorActionPreference = 'Stop'

$repoRootPath = Join-Path (Join-Path (Join-Path $PSScriptRoot '..') '..') '..'
$repoRoot = (Resolve-Path $repoRootPath).Path
$gateScript = Join-Path (Join-Path (Join-Path $repoRoot '.github') 'scripts') 'check-artifacts.ps1'
$testRoot = Join-Path ([IO.Path]::GetTempPath()) "training-system-artifact-gates-$([guid]::NewGuid().ToString('N'))"

function Invoke-Git {
    param([string[]]$Arguments)

    $output = & git -C $testRoot @Arguments 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "git $($Arguments -join ' ') failed: $output"
    }
    return $output
}

function Invoke-Gate {
    param([string]$Base)

    $output = & pwsh -NoProfile -File $gateScript -Base $Base -RepoRoot $testRoot 2>&1
    return [pscustomobject]@{
        ExitCode = $LASTEXITCODE
        Output = ($output -join "`n")
    }
}

function Assert-True {
    param([bool]$Condition, [string]$Message)
    if (-not $Condition) {
        throw $Message
    }
}

try {
    New-Item -ItemType Directory -Path $testRoot | Out-Null
    Invoke-Git -Arguments @('init', '--quiet')
    Invoke-Git -Arguments @('config', 'user.name', 'Artifact Gate Test')
    Invoke-Git -Arguments @('config', 'user.email', 'artifact-gate-test@example.invalid')

    Set-Content -Path (Join-Path $testRoot 'README.md') -Value 'baseline'
    Invoke-Git -Arguments @('add', 'README.md')
    Invoke-Git -Arguments @('commit', '--quiet', '-m', 'baseline')
    $base = (Invoke-Git -Arguments @('rev-parse', 'HEAD') | Select-Object -Last 1).ToString()

    $appSource = Join-Path (Join-Path (Join-Path $testRoot 'apps') 'web') 'src'
    New-Item -ItemType Directory -Path $appSource -Force | Out-Null
    Set-Content -Path (Join-Path $appSource 'app.tsx') -Value 'export const value = 1'
    Invoke-Git -Arguments @('add', 'apps/web/src/app.tsx')
    Invoke-Git -Arguments @('commit', '--quiet', '-m', 'code without artifacts')
    $result = Invoke-Gate -Base $base
    Assert-True ($result.ExitCode -ne 0 -and $result.Output.Contains('ART-01')) 'Code-only changes must fail ART-01.'

    $specPath = Join-Path (Join-Path $testRoot 'specs') '001-demo'
    New-Item -ItemType Directory -Path $specPath -Force | Out-Null
    @'
ID: "PLAN-001"
Feature: "001-demo"
Status: "Approved"
Author: "test"
Source Record: "test"
Policy Version: "1.0"

Files that change:
- apps/web/src/app.tsx
'@ | Set-Content -Path (Join-Path $specPath 'plan.md')
    Invoke-Git -Arguments @('add', 'specs/001-demo/plan.md')
    Invoke-Git -Arguments @('commit', '--quiet', '-m', 'approved plan')
    $result = Invoke-Gate -Base $base
    Assert-True ($result.ExitCode -eq 0 -and $result.Output.Contains('ARTIFACT GATES OK')) 'An approved plan listing the changed file must pass.'

    @'
ID: "PLAN-001"
Feature: "001-demo"
Status: "Approved"
Author: "test"
Source Record: "test"

Files that change:
- apps/web/src/app.tsx
'@ | Set-Content -Path (Join-Path $specPath 'plan.md')
    Invoke-Git -Arguments @('add', 'specs/001-demo/plan.md')
    Invoke-Git -Arguments @('commit', '--quiet', '-m', 'plan header regression')
    $result = Invoke-Gate -Base $base
    Assert-True ($result.ExitCode -ne 0 -and $result.Output.Contains('ART-02')) 'Missing required artifact headers must fail ART-02.'

    Write-Output 'ARTIFACT GATE TESTS OK'
}
finally {
    if (Test-Path $testRoot) {
        Remove-Item -LiteralPath $testRoot -Recurse -Force
    }
}
