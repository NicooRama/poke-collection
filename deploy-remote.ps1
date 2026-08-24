<#
.SYNOPSIS
    Deploys poke-collection on the remote host via SSH.

.DESCRIPTION
    Connects to 192.168.1.38:22 as user "consus", then on the remote host:
      1. cd ~/Projects/poke-collection
      2. git pull origin master
      3. npm run deploy:docker   (levanta los servicios app, mcp y redis)
    Waits for the remote command to finish and prints SUCCESS or ERROR
    based on its exit code.

.PARAMETER Password
    The SSH password for the "consus" user. Required.

.EXAMPLE
    .\deploy-remote.ps1 -Password "myPassword"

.NOTES
    Requires plink (PuTTY) on PATH. Windows' built-in ssh.exe cannot accept
    a password as a command-line argument, so plink is used instead.
    Install with: winget install PuTTY.PuTTY
#>

param(
    [Parameter(Mandatory = $true, HelpMessage = "SSH password for user 'consus'")]
    [string]$Password
)

$ErrorActionPreference = "Stop"

$RemoteHost = "192.168.1.38"
$RemotePort = 22
$RemoteUser = "consus"
$ProjectDir = "~/Projects/poke-collection"

# Verify plink is available.
if (-not (Get-Command plink -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: 'plink' was not found on PATH." -ForegroundColor Red
    Write-Host "Install PuTTY (which provides plink), e.g.: winget install PuTTY.PuTTY" -ForegroundColor Yellow
    exit 1
}

# Remote command chain. `set -e` aborts on the first failing step so a failed
# git pull won't proceed to the deploy.
$RemoteCommand = "set -e; cd $ProjectDir; git pull origin master; npm run deploy:docker"

# ${RemoteHost} va delimitado: sin las llaves, PowerShell lee "$RemoteHost:" como
# una referencia con scope/drive y el script entero no parsea.
Write-Host "Connecting to $RemoteUser@${RemoteHost}:$RemotePort ..." -ForegroundColor Cyan
Write-Host "Running: $RemoteCommand" -ForegroundColor DarkGray
Write-Host ("-" * 60)

# -batch     : never prompt interactively (fail instead of hanging)
# -pw        : password
# -P         : port
# Streams remote stdout/stderr live to this console.
& plink -batch -ssh -P $RemotePort -pw $Password "$RemoteUser@$RemoteHost" $RemoteCommand
$exitCode = $LASTEXITCODE

Write-Host ("-" * 60)

if ($exitCode -eq 0) {
    Write-Host "SUCCESS: Deploy completed on $RemoteHost." -ForegroundColor Green
    exit 0
}
else {
    Write-Host "ERROR: Deploy failed on $RemoteHost (exit code $exitCode)." -ForegroundColor Red
    exit $exitCode
}
