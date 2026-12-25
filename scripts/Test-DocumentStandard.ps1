<#
.SYNOPSIS
Holds DOMQL's documents to Dev-Workflows' documentation standard.

.DESCRIPTION
Runs the standard's own check, Test-DocumentStandard, from the checkout of the Dev-Workflows release CLAUDE.md names: the one DEV_WORKFLOWS_SOURCE names, or the tooling's, ~/.dev-workflows/<tag>, which the link test reads too. Where that checkout is missing, it stops and says how to clone it. It checks each document's place and name, the README's links, the roadmap, the changelog, and the decision record's entries and index.

It fails on each problem the check names, and on each document in docs/accepted or docs/rejected that no decision links. It lists each advisory finding, which fails nothing.

.EXAMPLE
./scripts/Test-DocumentStandard.ps1
#>
[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$root = Split-Path $PSScriptRoot -Parent
$tag = [regex]::Match((Get-Content -LiteralPath (Join-Path $root 'CLAUDE.md') -Raw), 'https://github\.com/AlonSoft-net/Dev-Workflows/blob/(v[^/]+)/README\.md').Groups[1].Value

if (-not $tag) {
    throw 'CLAUDE.md links to no release of Dev-Workflows, whose documentation standard the documents are held to.'
}

$checkout = if ($env:DEV_WORKFLOWS_SOURCE) { [System.IO.Path]::GetFullPath($env:DEV_WORKFLOWS_SOURCE, $PWD.ProviderPath) } else { Join-Path $HOME '.dev-workflows' $tag }
$module = Join-Path $checkout 'modules' 'Dev-Workflows.psd1'

if (-not (Test-Path -LiteralPath $module)) {
    throw "The documentation standard's check runs from Dev-Workflows' $tag at $checkout, which holds no Dev-Workflows module; clone it with 'git clone --branch $tag https://github.com/AlonSoft-net/Dev-Workflows.git $checkout', or set DEV_WORKFLOWS_SOURCE to a checkout."
}

Import-Module $module -Force

$result = Test-DocumentStandard -Root $root -Repository 'FormaUI/DOMQL'
$problems = @($result.Problems) + @($result.Unrecorded | ForEach-Object { "$_ is in docs/accepted or docs/rejected, and no decision links it" })

foreach ($finding in $result.Findings) {
    Write-Host "  Advisory: $finding"
}

Write-Host "Checked $($result.Documents) documents against Dev-Workflows $tag's documentation standard."

if ($problems.Count -gt 0) {
    foreach ($problem in $problems) {
        Write-Host "  $problem"
    }

    throw "The documentation standard's check found $($problems.Count) $(if ($problems.Count -eq 1) { 'problem' } else { 'problems' })."
}
