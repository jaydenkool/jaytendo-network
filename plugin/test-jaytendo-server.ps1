param(
    [string]$Domain = "jaytendo.network"
)

# Jaytendo server reachability test (PC-side precheck, free/local)
# This does NOT prove Wii U plugin compatibility. It only checks basic DNS/HTTPS reachability.

$ErrorActionPreference = "Continue"
$hosts = @(
    "account.$Domain",
    "npts.app.$Domain",
    "nppl.app.$Domain",
    "ecs.wup.shop.$Domain",
    "nus.wup.shop.$Domain",
    "idbe-wup.cdn.$Domain"
)

Write-Host "Jaytendo server precheck for domain: $Domain" -ForegroundColor Cyan
Write-Host "Note: DNS/HTTPS failures are expected until your Jaytendo servers are deployed." -ForegroundColor Yellow
Write-Host ""

foreach ($h in $hosts) {
    Write-Host "== $h ==" -ForegroundColor White
    try {
        $dns = Resolve-DnsName -Name $h -ErrorAction Stop | Select-Object -First 1
        $ip = $dns.IPAddress
        if (-not $ip) { $ip = $dns.NameHost }
        Write-Host "  DNS: OK ($ip)" -ForegroundColor Green
    } catch {
        Write-Host "  DNS: FAIL ($($_.Exception.Message))" -ForegroundColor DarkYellow
    }

    $url = "https://$h/"
    try {
        $resp = Invoke-WebRequest -Uri $url -Method GET -TimeoutSec 8 -UseBasicParsing -ErrorAction Stop
        Write-Host "  HTTPS: OK ($($resp.StatusCode))" -ForegroundColor Green
    } catch {
        $status = $null
        try { $status = $_.Exception.Response.StatusCode.value__ } catch {}
        if ($status) {
            Write-Host "  HTTPS: Reachable but HTTP status $status" -ForegroundColor Green
        } else {
            Write-Host "  HTTPS: FAIL ($($_.Exception.Message))" -ForegroundColor DarkYellow
        }
    }
    Write-Host ""
}

Write-Host "Done. Next: build/install plugin on Wii U and test real patched services." -ForegroundColor Cyan
