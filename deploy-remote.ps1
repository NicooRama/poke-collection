<#
.SYNOPSIS
    Deploys poke-collection on the remote host via SSH.

.DESCRIPTION
    Connects to 192.168.1.38:22 as user "consus", then on the remote host:
      1. cd ~/Projects/poke-collection
      2. git pull origin master
      3. build + up de los servicios pedidos (todos por defecto)
    Waits for the remote command to finish and prints SUCCESS or ERROR
    based on its exit code.

.PARAMETER Password
    The SSH password for the "consus" user. Required.

.PARAMETER Service
    Servicios de docker-compose a redeployar. Si se omite, deploya todos.

.EXAMPLE
    .\deploy-remote.ps1 -Password "myPassword"

.EXAMPLE
    .\deploy-remote.ps1 -Password "myPassword" -Service mcp

.EXAMPLE
    .\deploy-remote.ps1 -Password "myPassword" -Service app,mcp

.NOTES
    Requires plink (PuTTY) on PATH. Windows' built-in ssh.exe cannot accept
    a password as a command-line argument, so plink is used instead.
    Install with: winget install PuTTY.PuTTY
#>

param(
    [Parameter(Mandatory = $true, HelpMessage = "SSH password for user 'consus'")]
    [string]$Password,

    [Parameter(Mandatory = $false, HelpMessage = "Servicios a redeployar (default: todos)")]
    [string[]]$Service = @()
)

$ErrorActionPreference = "Stop"

$RemoteHost = "192.168.1.38"
$RemotePort = 22
$RemoteUser = "consus"
$ProjectDir = "~/Projects/poke-collection"
$EnvFile = ".env.production"

# Verify plink is available.
if (-not (Get-Command plink -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: 'plink' was not found on PATH." -ForegroundColor Red
    Write-Host "Install PuTTY (which provides plink), e.g.: winget install PuTTY.PuTTY" -ForegroundColor Yellow
    exit 1
}

# Los nombres van interpolados en un comando de shell remoto, asi que sean
# nombres de servicio de compose y nada mas.
$invalid = $Service | Where-Object { $_ -notmatch '^[a-z0-9][a-z0-9_.-]*$' }
if ($invalid) {
    Write-Host "ERROR: Invalid service name(s): $($invalid -join ', ')" -ForegroundColor Red
    exit 1
}

# Sin servicios, delegamos en el script de package.json para no duplicar
# el comportamiento del deploy completo.
if ($Service.Count -gt 0) {
    $names = $Service -join " "
    $compose = "docker compose --env-file $EnvFile"
    $DeployStep = "$compose build --no-cache $names; $compose up -d $names"
    $Target = $Service -join ", "
}
else {
    $DeployStep = "npm run deploy:docker"
    $Target = "all services"
}

# Remote command chain. `set -e` aborta en el primer paso que falle, asi un
# git pull fallido no sigue con el deploy.
$RemoteCommand = "set -e; cd $ProjectDir; git pull origin master; $DeployStep"

# ${RemoteHost} va delimitado: sin las llaves, PowerShell lee "$RemoteHost:" como
# una referencia con scope/drive y el script entero no parsea.
Write-Host "Connecting to $RemoteUser@${RemoteHost}:$RemotePort ..." -ForegroundColor Cyan
Write-Host "Deploying: $Target" -ForegroundColor Cyan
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
