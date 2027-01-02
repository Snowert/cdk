param(
  [ValidateSet('antigravity', 'vscode', 'all')]
  [string]$Target = 'all',
  [switch]$SkipBuild,
  [switch]$SkipSkillsSync
)

$ErrorActionPreference = 'Stop'
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$RepoRootPosix = $RepoRoot -replace '\\', '/'
$McpDist = "$RepoRootPosix/mcp-server/dist"
$ImpeccableCli = "$RepoRootPosix/mcp-server/node_modules/impeccable/cli/bin/cli.js"

if (-not $SkipBuild) {
  Write-Host '[install-plugin] Compilation de mcp-server...'
  npm --prefix (Join-Path $RepoRoot 'mcp-server') run build
  if ($LASTEXITCODE -ne 0) {
    throw 'Échec de la compilation mcp-server.'
  }
}

if (-not $SkipSkillsSync) {
  Write-Host '[install-plugin] Synchronisation des skills design (Impeccable + Hallmark)...'
  node (Join-Path $RepoRoot 'scripts\sync-design-skills.mjs')
  if ($LASTEXITCODE -ne 0) {
    throw 'Échec de la synchronisation des skills design.'
  }
}

$Servers = @{
  'cdk-docs'   = @("$McpDist/index.js", '--cdk-root', $RepoRootPosix)
  'cdk-lint'   = @("$McpDist/lint-server.js", '--cdk-root', $RepoRootPosix)
  'cdk-audit'  = @("$McpDist/audit-server.js", '--cdk-root', $RepoRootPosix)
  'impeccable' = @($ImpeccableCli, 'mcp')
}

if ($Target -eq 'antigravity' -or $Target -eq 'all') {
  $PluginDir = Join-Path $env:USERPROFILE '.gemini\config\plugins\cdk-toolkit'
  $RulesDir = Join-Path $PluginDir 'rules'
  $DestSkillsDir = Join-Path $PluginDir 'skills'
  $SrcSkillsDir = Join-Path $RepoRoot '.agents\plugins\cdk-toolkit\skills'
  New-Item -ItemType Directory -Force -Path $RulesDir | Out-Null

  Copy-Item -Force (Join-Path $RepoRoot '.agents\plugins\cdk-toolkit\plugin.json') (Join-Path $PluginDir 'plugin.json')
  Copy-Item -Force (Join-Path $RepoRoot '.agents\plugins\cdk-toolkit\rules\AGENTS.md') (Join-Path $RulesDir 'AGENTS.md')

  if (Test-Path $SrcSkillsDir) {
    if (Test-Path $DestSkillsDir) {
      Remove-Item -Recurse -Force $DestSkillsDir
    }
    Copy-Item -Recurse -Force $SrcSkillsDir $DestSkillsDir
  }

  $McpMap = @{}
  foreach ($key in $Servers.Keys) {
    $McpMap[$key] = @{
      command = 'node'
      args    = $Servers[$key]
    }
  }
  $ConfigJson = @{ mcpServers = $McpMap } | ConvertTo-Json -Depth 5
  Set-Content -Path (Join-Path $PluginDir 'mcp_config.json') -Value $ConfigJson -Encoding UTF8
  Write-Host "[install-plugin] Plugin Antigravity installé : $PluginDir"
}

if ($Target -eq 'vscode' -or $Target -eq 'all') {
  $VsCodeMcpPath = Join-Path $env:APPDATA 'Code\User\mcp.json'
  $Existing = if (Test-Path $VsCodeMcpPath) {
    (Get-Content -Raw $VsCodeMcpPath).TrimStart([char]0xFEFF) | ConvertFrom-Json
  } else {
    [pscustomobject]@{ servers = [pscustomobject]@{} }
  }
  if (-not $Existing.servers) {
    $Existing | Add-Member -MemberType NoteProperty -Name 'servers' -Value ([pscustomobject]@{})
  }
  foreach ($key in $Servers.Keys) {
    $entry = [pscustomobject]@{
      type    = 'stdio'
      command = 'node'
      args    = $Servers[$key]
    }
    if ($Existing.servers.PSObject.Properties[$key]) {
      $Existing.servers.$key = $entry
    } else {
      $Existing.servers | Add-Member -MemberType NoteProperty -Name $key -Value $entry
    }
  }
  $Existing | ConvertTo-Json -Depth 6 | Set-Content -Path $VsCodeMcpPath -Encoding UTF8
  Write-Host "[install-plugin] VS Code mcp.json mis à jour : $VsCodeMcpPath"
}
