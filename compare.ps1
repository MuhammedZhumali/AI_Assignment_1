param(
    [string]$Suite,
    [switch]$CheckJava
)

$ErrorActionPreference = 'Stop'
# A failed test is a valid comparison result. Handle native exit codes below.
$PSNativeCommandUseErrorActionPreference = $false
$revision = '2cb26063fd7d978df23c449ec3c5b70264978e07'
$privateSuite = Join-Path $PSScriptRoot '../eval-tests/final.json'
if ($Suite) {
    $Suite = (Resolve-Path -LiteralPath $Suite).Path
} elseif (Test-Path -LiteralPath $privateSuite -PathType Leaf) {
    $Suite = (Resolve-Path -LiteralPath $privateSuite).Path
}

git -C $PSScriptRoot cat-file -e "$revision^{commit}"
if ($LASTEXITCODE -ne 0) {
    throw 'The experiment requires the repository history. Use a full git clone.'
}

$tempRoot = [IO.Path]::GetTempPath()
$studyDir = Join-Path $tempRoot ('telemetry-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $studyDir | Out-Null
try {
    $archive = Join-Path $studyDir 'study.zip'
    $files = @(
        'tools/compare.mjs', 'tools/run-case.mjs',
        'src/pipeline.mjs', 'src/input.mjs', 'src/budget.mjs',
        'examples/schema.json', 'examples/satellites.json', 'tests/dev/cases.json',
        'experiments/A2/select.mjs', 'experiments/B2/select.mjs'
    )
    if ($CheckJava) {
        $files += 'tools/check-java.mjs', 'src/select.mjs'
    }
    git -C $PSScriptRoot archive --format=zip -o $archive $revision -- @files
    if ($LASTEXITCODE -ne 0) { throw 'Could not export the original test harness.' }
    Expand-Archive -LiteralPath $archive -DestinationPath $studyDir
    if ($CheckJava) {
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'java') -Destination $studyDir -Recurse
    }

    Push-Location -LiteralPath $studyDir
    try {
        $suites = @('tests/dev/cases.json')
        if ($Suite) { $suites += $Suite }
        foreach ($path in $suites) {
            Write-Host "Suite: $path"
            $report = node tools/compare.mjs $path experiments/A2/select.mjs experiments/B2/select.mjs
            if ($LASTEXITCODE -notin 0,1 -or !($report -match '^\| Passed \|')) {
                throw "Comparison could not run for $path."
            }
            Write-Output $report
        }
        if ($CheckJava) {
            Write-Host 'Java selection: indices and critical overflow'
            if ($Suite) { node tools/check-java.mjs $Suite }
            else { node tools/check-java.mjs }
            if ($LASTEXITCODE -ne 0) { throw 'Java check failed.' }
        }
    } finally {
        Pop-Location
    }
} finally {
    $actual = (Resolve-Path -LiteralPath $studyDir).Path
    if ($actual -eq [IO.Path]::GetFullPath($studyDir) -and
        (Split-Path $actual -Leaf) -match '^telemetry-[0-9a-f-]{36}$') {
        Remove-Item -LiteralPath $actual -Recurse -Force
    }
}
