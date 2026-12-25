<#
.SYNOPSIS
Runs the script tests and the documentation standard's check, bundles DOMQL, builds the package project, and checks its formatting.

.PARAMETER Clean
Removes every build output first, so the build starts from nothing.

.PARAMETER Browser
Also runs the tests that need a real browser's layout, in headless Chromium, and those of what browser engines decide differently in Chromium, Firefox and WebKit, each installed first if it is not.

.PARAMETER Full
Runs the full gate: the gate, then the npm package, the NuGet package and its symbols packed into artifacts/ as a release ships them, each checked against the files its list names and installed into a consumer outside the repository, by scripts/Test-Packages.ps1. A release's full gate runs with -Browser too.

.NOTES
A run that passes ends by writing each step's time and its own, which CI adds to the job's summary too.

DOMQL builds against Nexo's npm package, at the release package.json declares and the lock installs. Set NEXO_SOURCE to a Nexo checkout to build against that checkout's working tree instead, linked in the package's place, for a change made in both repositories. The link test reads Nexo's documents at the release's tag from Nexo's checkout: the one NEXO_SOURCE names, or formaui-net.Nexo beside this one, fetching the tag where the checkout lacks it.

The link test also reads the commit the tag of the release CLAUDE.md names, which the workflows pin Dev-Workflows' actions to, from a checkout of Dev-Workflows at that release: the one DEV_WORKFLOWS_SOURCE names, or ~/.dev-workflows/<tag>, which the tooling installs. Where that checkout is missing, the build stops before it restores or tests anything, and says how to clone it. Where the checkout lacks the tag, the build fetches it. The documentation standard's check, scripts/Test-DocumentStandard.ps1, runs from the same checkout.

.EXAMPLE
./build.ps1 -Clean

.EXAMPLE
./build.ps1 -Browser

.EXAMPLE
./build.ps1 -Browser -Full
#>
[CmdletBinding()]
param(
    [switch] $Clean,
    [switch] $Browser,
    [switch] $Full
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
# Each native command's exit code is checked where it runs, so one that fails is never thrown for first.
$PSNativeCommandUseErrorActionPreference = $false

$root = $PSScriptRoot
$nuget = Join-Path $root 'nuget'
$solution = 'Forma.DOMQL.slnx'
$tests = Join-Path $root 'tests'
$artifacts = Join-Path $root 'artifacts'
$nodeModules = Join-Path $root 'node_modules'
$nexoInstalled = Join-Path $nodeModules '@formaui-net' 'nexo'
$nexoCheckout = if ($env:NEXO_SOURCE) { (Resolve-Path -LiteralPath $env:NEXO_SOURCE).ProviderPath } else { Join-Path (Split-Path $root -Parent) 'formaui-net.Nexo' }
# The link test resolves a relative path against tests/, so it is given the absolute one.
if ($env:NEXO_SOURCE) {
    $env:NEXO_SOURCE = $nexoCheckout
}

# Each step's time, written as a run that passes ends, so a change to the gate is measured step by step.
$stepTimes = [System.Collections.Generic.List[object]]::new()
$stepClock = [System.Diagnostics.Stopwatch]::new()
$runClock = [System.Diagnostics.Stopwatch]::StartNew()
$stepName = $null

# Records the time of the step that is running, if one is.
function Stop-Step {
    if ($script:stepName) {
        $stepTimes.Add([pscustomobject]@{ Step = $script:stepName; Seconds = $stepClock.Elapsed.TotalSeconds })
        $script:stepName = $null
    }
}

# Ends the step that is running, and starts the one named.
function Start-Step {
    param([Parameter(Mandatory)] [string] $Name)

    Stop-Step
    Write-Host $Name
    $script:stepName = $Name
    $stepClock.Restart()
}

# Writes each step's time and the run's, and in CI adds them to the job's summary.
function Write-StepTime {
    Stop-Step
    $lines = @($stepTimes | ForEach-Object { '{0,8:N1} s  {1}' -f $_.Seconds, $_.Step }) + ('{0,8:N1} s  The run' -f $runClock.Elapsed.TotalSeconds)
    Write-Host "Each step's time:"
    $lines | ForEach-Object { Write-Host $_ }

    if ($env:GITHUB_STEP_SUMMARY) {
        $rows = @($stepTimes | ForEach-Object { '| {0} | {1:N1} s |' -f $_.Step, $_.Seconds }) + ('| The run | {0:N1} s |' -f $runClock.Elapsed.TotalSeconds)
        Add-Content -LiteralPath $env:GITHUB_STEP_SUMMARY -Value (@("### Each step's time", '', '| Step | Time |', '| --- | --- |') + $rows + '')
    }
}

# The Nexo release DOMQL builds against: the version the lock installs, which package.json declares as the lowest it works with.
$nexoRelease = (Get-Content (Join-Path $root 'package-lock.json') -Raw | ConvertFrom-Json -AsHashtable).packages['node_modules/@formaui-net/nexo'].version
$nexoTag = "v$nexoRelease"

# Removes node_modules, a link inside it first, so removing it never reaches into the checkout the link leads to.
function Remove-NodeModules {
    $link = Get-Item -LiteralPath $nexoInstalled -Force -ErrorAction SilentlyContinue
    if ($link -and $link.LinkType) {
        $link.Delete()
    }

    Remove-Item -LiteralPath $nodeModules -Recurse -Force
}

if ($Clean) {
    # The package project's bin and obj, its bundle, and the packed artifacts, which dotnet clean alone leaves behind.
    Start-Step 'Cleaning'
    Get-ChildItem $nuget -Directory -Recurse -Include 'bin', 'obj', 'wwwroot' | Remove-Item -Recurse -Force
    if (Test-Path $artifacts) {
        Remove-Item $artifacts -Recurse -Force
    }
}

# The link test reads, from a Dev-Workflows checkout at the release CLAUDE.md names, the commit that release's tag names, which the workflows pin Dev-Workflows' actions to: the checkout DEV_WORKFLOWS_SOURCE names, or the one the tooling installs for that release. The test resolves a relative path against tests/, so it is given the absolute one.
Start-Step "Preparing Dev-Workflows' checkout"
$devWorkflowsTag = [regex]::Match((Get-Content (Join-Path $root 'CLAUDE.md') -Raw), 'https://github\.com/AlonSoft-net/Dev-Workflows/blob/([^/]+)/').Groups[1].Value
if (-not $devWorkflowsTag) {
    throw "CLAUDE.md links to no release of Dev-Workflows, whose tag the link test reads the workflows' pins from."
}

$devWorkflowsCheckout = if ($env:DEV_WORKFLOWS_SOURCE) { [System.IO.Path]::GetFullPath($env:DEV_WORKFLOWS_SOURCE, $PWD.ProviderPath) } else { Join-Path $HOME '.dev-workflows' $devWorkflowsTag }
if ($env:DEV_WORKFLOWS_SOURCE) {
    $env:DEV_WORKFLOWS_SOURCE = $devWorkflowsCheckout
}

if (-not (Test-Path -LiteralPath (Join-Path $devWorkflowsCheckout '.git'))) {
    throw "The link test reads Dev-Workflows' $devWorkflowsTag from a Git checkout at $devWorkflowsCheckout, and there is none there; clone it with 'git clone --branch $devWorkflowsTag https://github.com/AlonSoft-net/Dev-Workflows.git $devWorkflowsCheckout', or set DEV_WORKFLOWS_SOURCE to a checkout."
}

git -C $devWorkflowsCheckout cat-file -e "refs/tags/$devWorkflowsTag^{commit}" 2>$null
if ($LASTEXITCODE -ne 0) {
    git -C $devWorkflowsCheckout fetch origin "refs/tags/${devWorkflowsTag}:refs/tags/${devWorkflowsTag}"
    if ($LASTEXITCODE -ne 0) {
        throw "Dev-Workflows' checkout at $devWorkflowsCheckout does not have the tag $devWorkflowsTag, and fetching it failed."
    }
}

# Nexo as DOMQL builds against it: the npm package the lock installs, or, with NEXO_SOURCE set, a link in its place to that checkout's working tree. An installation that is neither is made again.
Start-Step "Checking Nexo's installation"
$installed = Get-Item -LiteralPath $nexoInstalled -Force -ErrorAction SilentlyContinue
# A link's target is relative on Linux and macOS and absolute on Windows, so it resolves against the link's own folder.
$linkedToSource = $env:NEXO_SOURCE -and $installed -and $installed.LinkType -and ([System.IO.Path]::GetFullPath($installed.Target, (Split-Path $installed.FullName -Parent)) -eq [System.IO.Path]::GetFullPath($nexoCheckout))
$installedRelease = $installed -and -not $installed.LinkType -and ((Get-Content (Join-Path $nexoInstalled 'package.json') -Raw | ConvertFrom-Json).version -eq $nexoRelease)
if ((Test-Path $nodeModules) -and -not $linkedToSource -and -not $installedRelease) {
    Remove-NodeModules
}

# The tree, or the link to a checkout, a build kept Nexo in before it installed Nexo's package, which a checkout made then may still hold; a link alone is removed.
$extracted = Get-Item -LiteralPath (Join-Path $root '.nexo') -Force -ErrorAction SilentlyContinue
if ($extracted -and $extracted.LinkType) {
    $extracted.Delete()
}
elseif ($extracted) {
    Remove-Item -LiteralPath $extracted.FullName -Recurse -Force
}

foreach ($folder in $root, $tests) {
    if (-not (Test-Path (Join-Path $folder 'node_modules'))) {
        Start-Step "Restoring $(Split-Path $folder -Leaf)"
        npm ci --prefix $folder --no-audit --no-fund
        if ($LASTEXITCODE -ne 0) {
            throw "npm ci failed for $folder."
        }
    }
}

Start-Step "Preparing Nexo's checkout"
if ($env:NEXO_SOURCE -and -not $linkedToSource) {
    Remove-Item -LiteralPath $nexoInstalled -Recurse -Force
    $linkType = if ($IsWindows) { 'Junction' } else { 'SymbolicLink' }
    New-Item -ItemType $linkType -Path $nexoInstalled -Target $nexoCheckout | Out-Null
    Write-Host "Linking Nexo at $nexoCheckout"
}

# DOMQL's documents link to Nexo's at the release's tag, which the link test reads from Nexo's checkout.
if (-not (Test-Path -LiteralPath (Join-Path $nexoCheckout '.git'))) {
    throw "DOMQL's documents link to Nexo's at $nexoTag, which the link test reads from a checkout of Nexo at $nexoCheckout; clone Nexo there, or set NEXO_SOURCE to a checkout."
}

git -C $nexoCheckout cat-file -e "refs/tags/$nexoTag^{commit}" 2>$null
if ($LASTEXITCODE -ne 0) {
    git -C $nexoCheckout fetch origin "refs/tags/${nexoTag}:refs/tags/${nexoTag}"
    if ($LASTEXITCODE -ne 0) {
        throw "Nexo's checkout does not have the tag $nexoTag, and fetching it failed."
    }
}

Start-Step 'Testing the scripts'
npm test --prefix $tests
if ($LASTEXITCODE -ne 0) {
    throw 'The script tests failed.'
}

# Dev-Workflows' documentation standard, from the checkout prepared above: each document's place, the README's links, the roadmap, the changelog and the decision record.
Start-Step 'Checking the documentation standard'
pwsh -NoProfile -NonInteractive -File (Join-Path $root 'scripts' 'Test-DocumentStandard.ps1')
if ($LASTEXITCODE -ne 0) {
    throw "The documentation standard's check failed."
}

if ($Browser) {
    Start-Step 'Installing the browsers'
    npx --prefix $tests playwright install chromium firefox webkit
    if ($LASTEXITCODE -ne 0) {
        throw 'Installing the browsers failed.'
    }

    Start-Step 'Testing in a browser'
    npm run test:browser --prefix $tests
    if ($LASTEXITCODE -ne 0) {
        throw 'The browser tests failed.'
    }

    Start-Step 'Testing scrollbars in a browser'
    npm run test:scrollbars --prefix $tests
    if ($LASTEXITCODE -ne 0) {
        throw 'The browser tests of scrollbars failed.'
    }

    Start-Step 'Testing in each browser engine'
    npm run test:engines --prefix $tests
    if ($LASTEXITCODE -ne 0) {
        throw 'The tests in each browser engine failed.'
    }
}

# The bundle, the package and the sources all take their version from src/Versions.mjs.
Start-Step 'Bundling'
npm run bundle --prefix $root
if ($LASTEXITCODE -ne 0) {
    throw 'The bundle failed.'
}

# dotnet finds global.json from the working directory up, so the SDK it pins applies from the package project's folder.
Push-Location $nuget
try {
    Start-Step 'Building'
    dotnet build $solution -nologo
    if ($LASTEXITCODE -ne 0) {
        throw 'dotnet build failed.'
    }

    Start-Step 'Checking formatting'
    dotnet format $solution --verify-no-changes
    if ($LASTEXITCODE -ne 0) {
        throw 'dotnet format found changes to make; run: dotnet format Forma.DOMQL.slnx from nuget/'
    }
}
finally {
    Pop-Location
}

if (-not $Full) {
    Write-StepTime
    return
}

# The packages a release publishes: packed afresh, the NuGet package by a build that records its source as a release's does.
Start-Step 'Packing the NuGet package'
if (Test-Path $artifacts) {
    Remove-Item $artifacts -Recurse -Force
}

Push-Location $nuget
try {
    dotnet pack Forma.DOMQL.csproj -c Release -nologo -o $artifacts -p:ContinuousIntegrationBuild=true
    if ($LASTEXITCODE -ne 0) {
        throw 'dotnet pack failed.'
    }
}
finally {
    Pop-Location
}

Start-Step 'Packing the npm package'
npm pack $root --pack-destination $artifacts --loglevel=error
if ($LASTEXITCODE -ne 0) {
    throw 'npm pack failed.'
}

Start-Step 'Testing the packages'
$version = [regex]::Match((Get-Content (Join-Path $root 'src' 'Versions.mjs') -Raw), "runtime = '([^']+)'").Groups[1].Value
& (Join-Path $root 'scripts' 'Test-Packages.ps1') -Directory $artifacts -Version $version

Write-StepTime
