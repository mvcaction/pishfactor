# Deploy pishfactor landing to GitHub Pages (push main + enable Pages via gh)
$Root = Split-Path -Parent $PSScriptRoot
$GhErr = $ErrorActionPreference
$ErrorActionPreference = "SilentlyContinue"
Set-Location $Root

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    Write-Error "gh not found. Install GitHub CLI: https://cli.github.com/"
}
gh auth status | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Run: gh auth login"
    exit 1
}

$owner = (gh api user -q .login)
$repoName = "pishfactor"
$remoteUrl = "https://github.com/$owner/$repoName.git"

Write-Host "GitHub user: $owner"
Write-Host "Target repo: $owner/$repoName"

$hasOrigin = git remote | Select-String -Pattern "^origin$"
if (-not $hasOrigin) {
    git remote add origin $remoteUrl
} else {
    git remote set-url origin $remoteUrl
}

gh repo view "$owner/$repoName" | Out-Null
$repoExists = ($LASTEXITCODE -eq 0)
if (-not $repoExists) {
    Write-Host "Creating public repo $owner/$repoName ..."
    gh repo create $repoName --public --description "Pishfactor landing — GitHub Pages"
    if ($LASTEXITCODE -ne 0) {
        $ErrorActionPreference = $GhErr
        Write-Error "gh repo create failed"
    }
}
$ErrorActionPreference = $GhErr

Write-Host "Pushing main ..."
git push -u origin main

gh api "repos/$owner/$repoName/pages" | Out-Null
if ($LASTEXITCODE -ne 0) {
    gh api -X POST "repos/$owner/$repoName/pages" `
        -f "build_type=legacy" -f "source[branch]=main" -f "source[path]=/" | Out-Null
}
if ($LASTEXITCODE -ne 0) {
    Write-Host "Pages API failed — enable manually: Settings > Pages > main / (root)"
} else {
    Write-Host "Pages configured."
}

Write-Host ""
Write-Host "Site (after build): https://$owner.github.io/$repoName/"
Write-Host "If index.html still cites mvcaction.github.io, update canonical/og URLs to your username."