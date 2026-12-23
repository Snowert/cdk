param(
  [ValidateSet('antigravity', 'vscode', 'all')]
  [string]$Target = 'all',
  [switch]$SkipBuild
)

$ErrorActionPreference = 'Stop'
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$RepoRootPosix = $RepoRoot -replace '\\', '/'
$McpDist = "$RepoRootPosix/mcp-server/dist"

if (-not $SkipBuild) {
  Write-Host '[install-plugin] Compilation de mcp-server...'
  npm --prefix (Join-Path $RepoRoot 'mcp-server') run build
  if ($LASTEXITCODE -ne 0) {
    throw 'Échec de la compilation mcp-server.'
  }
}

$Servers = @{
  'cdk-docs'  = "$McpDist/index.js"
  'cdk-lint'  = "$McpDist/lint-server.js"
  'cdk-audit' = "$McpDist/audit-server.js"
}

if ($Target -eq 'antigravity' -or $Target -eq 'all') {
  $PluginDir = Join-Path $env:USERPROFILE '.gemini\config\plugins\cdk-toolkit'
  $RulesDir = Join-Path $PluginDir 'rules'
  New-Item -ItemType Directory -Force -Path $RulesDir | Out-Null

  Copy-Item -Force (Join-Path $RepoRoot '.agents\plugins\cdk-toolkit\plugin.json') (Join-Path $PluginDir 'plugin.json')
  Copy-Item -Force (Join-Path $RepoRoot '.agents\plugins\cdk-toolkit\rules\AGENTS.md') (Join-Path $RulesDir 'AGENTS.md')

  $McpMap = @{}
  foreach ($key in $Servers.Keys) {
    $McpMap[$key] = @{
      command = 'node'
      args    = @($Servers[$key], '--cdk-root', $RepoRootPosix)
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
      args    = @($Servers[$key], '--cdk-root', $RepoRootPosix)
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
