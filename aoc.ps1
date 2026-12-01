#!/usr/bin/env pwsh
# Forwards every argument, and any piped input, to the aoc-toolkit. Example: ./aoc.ps1 status
$toolkit = Join-Path $PSScriptRoot '.github/skills/aoc-toolkit/scripts/aoc.mjs'
if ($MyInvocation.ExpectingInput) { $input | node $toolkit @args } else { node $toolkit @args }
exit $LASTEXITCODE
