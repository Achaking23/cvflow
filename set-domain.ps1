param(
  [Parameter(Mandatory = $true)]
  [string]$Url
)

$ErrorActionPreference = "Stop"

$normalized = $Url.Trim().TrimEnd("/")
if ($normalized -notmatch "^https://") {
  $normalized = "https://$normalized"
}

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$files = @(
  "index.html",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "README-DEPLOIEMENT.md"
)

$olds = @(
  "https://cvflow.pages.dev",
  "https://cvflow-2hu.pages.dev"
)
foreach ($file in $files) {
  $path = Join-Path $root $file
  if (-not (Test-Path $path)) { continue }
  $content = Get-Content -Raw -Encoding UTF8 $path
  foreach ($old in $olds) {
    $content = $content.Replace($old, $normalized)
  }
  [System.IO.File]::WriteAllText($path, $content, (New-Object System.Text.UTF8Encoding $false))
  Write-Host "Mis a jour : $file"
}

Write-Host ""
Write-Host "Domaine canonique : $normalized"
Write-Host "Redéployez ensuite le site (npx wrangler pages deploy . --project-name=cvflow)"
