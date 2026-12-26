# Direct deploy pishfactor landing to Cloudflare Pages (Wrangler). Git push also works if CI is connected.
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

$project = "pishfactor"
Write-Host "Deploying $Root to Cloudflare Pages project: $project"
Write-Host "First time: npm exec wrangler@latest login"
Write-Host ""

node scripts/build-dist.mjs
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm exec wrangler@latest -- pages deploy dist --project-name $project --branch main
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "If the project does not exist yet, create it in the dashboard (Connect Git) or run:"
    Write-Host "  npm exec wrangler@latest -- pages project create $project --production-branch main"
    exit $LASTEXITCODE
}

Write-Host ""
Write-Host "Done. Attach custom domain pishfakctor.ir in Pages settings if not already."