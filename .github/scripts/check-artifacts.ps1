#!/usr/bin/env pwsh
# Lightweight artifact-chain checks for pull requests. No third-party dependencies.
# Usage: pwsh ./.github/scripts/check-artifacts.ps1 -Base "origin/main"

param(
    [string]$Base = '',
    [string]$RepoRoot = ''
)

$ErrorActionPreference = 'Continue'
if ([string]::IsNullOrWhiteSpace($RepoRoot)) {
    $RepoRoot = Join-Path $PSScriptRoot '..\..'
}
if (-not (Test-Path -LiteralPath $RepoRoot -PathType Container)) {
    throw "Repository root does not exist: $RepoRoot"
}
$repoRoot = (Resolve-Path -LiteralPath $RepoRoot).Path
Set-Location $repoRoot

if ([string]::IsNullOrWhiteSpace($Base)) {
    if ($env:GITHUB_BASE_REF) { $Base = "origin/$($env:GITHUB_BASE_REF)" } else { $Base = 'HEAD' }
}

$diff = @(git diff --name-only --diff-filter=ACMR "$Base...HEAD")
if ($LASTEXITCODE -ne 0) {
    Write-Host "[FAIL] cannot diff against base '$Base'"
    exit 1
}

$failures = New-Object System.Collections.Generic.List[string]
$warnings = New-Object System.Collections.Generic.List[string]

function Fail-Check([string]$message) { $failures.Add($message) | Out-Null }

# ART-01: code changes need an artifact chain (changed artifacts or an approved plan).
$codeChanged = @($diff | Where-Object { $_ -match '^apps/.+\.(cs|ts|tsx)$' })
$specsChanged = @($diff | Where-Object { $_ -like 'specs/*' })
if ($codeChanged.Count -gt 0 -and $specsChanged.Count -eq 0) {
    $approved = @(Get-ChildItem -Path 'specs' -Recurse -Filter 'plan.md' -ErrorAction SilentlyContinue |
        Where-Object { (Get-Content $_.FullName -Raw) -match '(?m)^Status:\s*"?Approved"?' })
    if ($approved.Count -eq 0) {
        Fail-Check 'ART-01 code diff without changed artifacts or an Approved plan.md'
    }
}

# ART-02: required frontmatter fields on changed artifact files.
$required = @('ID:', 'Feature:', 'Status:', 'Author:', 'Source Record:', 'Policy Version:')
foreach ($file in @($diff | Where-Object { $_ -like 'specs/*.md' })) {
    if (-not (Test-Path $file)) { continue }
    $raw = Get-Content $file -Raw
    foreach ($field in $required) {
        if ($raw -notmatch "(?m)^$([regex]::Escape($field))") {
            Fail-Check "ART-02 $file missing header field '$field'"
        }
    }
}

# ART-03 / ART-04: plan status and plan-vs-diff reconciliation when plan changed.
foreach ($plan in @($diff | Where-Object { $_ -like 'specs/*/plan.md' -and (Test-Path $_) })) {
    $raw = Get-Content $plan -Raw
    if ($codeChanged.Count -gt 0 -and $raw -notmatch '(?m)^Status:\s*"?Approved"?') {
        Fail-Check "ART-03 $plan is not Approved but code files changed"
    }
    foreach ($file in $codeChanged) {
        if ($raw -notlike "*$file*" -and $raw -notlike "*Deviation log*") {
            Fail-Check "ART-04 $file not listed in $plan and no deviation recorded"
        }
    }
}

# ART-08: obvious secrets in changed text files.
foreach ($file in @($diff | Where-Object { $_ -match '\.(cs|ts|tsx|json|ya?ml|md|env|config)$' })) {
    if (-not (Test-Path $file)) { continue }
    $raw = Get-Content $file -Raw
    if ($raw -match '-----BEGIN [A-Z ]*PRIVATE KEY-----') {
        Fail-Check "ART-08 private key literal in $file"
    }
    if ($raw -match 'AKIA[0-9A-Z]{16}') {
        Fail-Check "ART-08 AWS access key pattern in $file"
    }
    if ($raw -match '(?i)(password|secret|token)\s*[:=]\s*["''][^"'']{8,}["'']') {
        $warnings.Add("ART-08 review possible literal credential in $file") | Out-Null
    }
}

foreach ($warning in $warnings) { Write-Host "[WARN] $warning" }
if ($failures.Count -gt 0) {
    foreach ($failure in $failures) { Write-Host "[FAIL] $failure" }
    Write-Host "ARTIFACT GATES FAILED ($($failures.Count))"
    exit 1
}
Write-Host 'ARTIFACT GATES OK'
