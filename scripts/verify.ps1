#!/usr/bin/env pwsh
# Single verification entry point for agents and CI.
# Prints [SKIP] for assets not created yet; fails (non-zero) on any real command failure.

$ErrorActionPreference = 'Continue'
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $repoRoot

function Invoke-Step {
    param(
        [Parameter(Mandatory = $true)][string]$Name,
        [Parameter(Mandatory = $true)][string]$Command,
        [string[]]$Arguments = @()
    )
    Write-Host "== $Name =="
    & $Command @Arguments
    $code = $LASTEXITCODE
    if ($code -ne 0) {
        Write-Host "[FAIL] $Name exited with code $code"
        exit $code
    }
}

# --- Backend ---
$sln = 'apps/api/TrainingSystem.sln'
if (Get-Command dotnet -ErrorAction SilentlyContinue) {
    if (Test-Path $sln) {
        Invoke-Step -Name 'dotnet build' -Command 'dotnet' -Arguments @('build', $sln, '--configuration', 'Release', '--nologo')
        Invoke-Step -Name 'dotnet test'  -Command 'dotnet' -Arguments @('test', $sln, '--no-build', '--configuration', 'Release', '--nologo')
    } else {
        Write-Host "[SKIP] $sln not created yet"
    }
} else {
    Write-Host '[SKIP] dotnet SDK not found on PATH'
}

# --- Frontend ---
$webDir = 'apps/web'
$pkgPath = Join-Path $webDir 'package.json'
if (Get-Command pnpm -ErrorAction SilentlyContinue) {
    if (Test-Path $pkgPath) {
        $pkg = Get-Content $pkgPath -Raw | ConvertFrom-Json
        $lock = Join-Path $webDir 'pnpm-lock.yaml'
        if (Test-Path $lock) {
            Invoke-Step -Name 'pnpm install' -Command 'pnpm' -Arguments @('--dir', $webDir, 'install', '--frozen-lockfile')
        } else {
            Invoke-Step -Name 'pnpm install' -Command 'pnpm' -Arguments @('--dir', $webDir, 'install')
        }
        foreach ($scriptName in @('lint', 'build')) {
            if ($pkg.scripts.PSObject.Properties.Name -contains $scriptName) {
                Invoke-Step -Name "pnpm $scriptName" -Command 'pnpm' -Arguments @('--dir', $webDir, $scriptName)
            } else {
                Write-Host "[SKIP] package.json has no '$scriptName' script yet"
            }
        }
    } else {
        Write-Host "[SKIP] $pkgPath not created yet"
    }
} else {
    Write-Host '[SKIP] pnpm not found on PATH'
}

# --- SDLC tooling ---
Invoke-Step -Name 'Artifact gate self-tests' -Command 'pwsh' -Arguments @(
    '-NoProfile',
    '-File',
    '.github/scripts/tests/check-artifacts.tests.ps1'
)

Write-Host 'VERIFY OK'
