# Create a new GitHub repository for this app and push it (Windows PowerShell). Needs Git and the GitHub CLI (gh auth login once).
# Usage: .\push.ps1 [-Name enquira-uk] [-Visibility private|public]
param([string]$Name = "enquira-uk", [ValidateSet("private","public")][string]$Visibility = "private")
Set-Location $PSScriptRoot
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { Write-Host "Install the GitHub CLI first: https://cli.github.com"; exit 1 }
gh auth status *> $null; if ($LASTEXITCODE -ne 0) { Write-Host "Sign in first: gh auth login"; exit 1 }
if (-not (Test-Path .git)) { git init -q -b main }
git add -A
git commit -q -m "Enquira UK MVP demo"
git remote get-url origin *> $null
if ($LASTEXITCODE -eq 0) { git push -u origin main } else { gh repo create $Name --$Visibility --source=. --remote=origin --push }
Write-Host "Repository: $(gh repo view --json url -q .url)"
