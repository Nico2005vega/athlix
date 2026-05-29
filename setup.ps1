# =============================================
# ATHLIX - Script de Setup y Arranque
# Ejecutar desde la raiz del proyecto:
#   .\setup.ps1
# =============================================

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  ATHLIX - Setup e Inicializacion del Proyecto   " -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# ---- Detectar PostgreSQL ----
$pgVersions = @("17", "16", "15", "14", "13")
$psql = $null

foreach ($v in $pgVersions) {
    $candidate = "C:\Program Files\PostgreSQL\$v\bin\psql.exe"
    if (Test-Path $candidate) {
        $psql = $candidate
        Write-Host "[OK] PostgreSQL $v encontrado: $psql" -ForegroundColor Green
        break
    }
}

if (-not $psql) {
    Write-Host "[ERROR] No se encontro PostgreSQL en C:\Program Files\PostgreSQL\" -ForegroundColor Red
    Write-Host "        Instala PostgreSQL desde https://www.postgresql.org/download/windows/" -ForegroundColor Yellow
    exit 1
}

# ---- Crear base de datos Athlix si no existe ----
Write-Host ""
Write-Host "[1/3] Verificando base de datos Athlix..." -ForegroundColor Yellow

$env:PGPASSWORD = "2005"

$dbExists = & $psql -U postgres -h localhost -p 5432 -tc "SELECT 1 FROM pg_database WHERE datname='Athlix';" 2>&1

if ($dbExists -match "1") {
    Write-Host "[OK] Base de datos 'Athlix' ya existe." -ForegroundColor Green
} else {
    Write-Host "     Creando base de datos 'Athlix'..." -ForegroundColor Yellow
    & $psql -U postgres -h localhost -p 5432 -c "CREATE DATABASE ""Athlix"" ENCODING 'UTF8';" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Base de datos 'Athlix' creada." -ForegroundColor Green
    } else {
        Write-Host "[ERROR] No se pudo crear la base de datos." -ForegroundColor Red
        Write-Host "        Verifica que PostgreSQL este corriendo y la contrasena sea '2005'." -ForegroundColor Yellow
        exit 1
    }
}

# ---- Aplicar schema ----
Write-Host ""
Write-Host "[2/3] Aplicando schema de tablas..." -ForegroundColor Yellow

$schemaPath = Join-Path $PSScriptRoot "backend\database\schema.sql"
$patchPath  = Join-Path $PSScriptRoot "backend\database\patch_triggers.sql"

& $psql -U postgres -h localhost -p 5432 -d "Athlix" -f $schemaPath 2>&1
Write-Host "[OK] Schema aplicado." -ForegroundColor Green

& $psql -U postgres -h localhost -p 5432 -d "Athlix" -f $patchPath 2>&1
Write-Host "[OK] Patch de triggers aplicado." -ForegroundColor Green

# ---- Docker Compose ----
Write-Host ""
Write-Host "[3/3] Levantando servicios con Docker Compose..." -ForegroundColor Yellow

$composeFile = Join-Path $PSScriptRoot "docker-compose.yml"

docker compose -f $composeFile build --no-cache
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Fallo el build de Docker Compose." -ForegroundColor Red
    exit 1
}

docker compose -f $composeFile up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Fallo al iniciar los contenedores." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "==================================================" -ForegroundColor Green
Write-Host "  Todos los servicios estan corriendo!" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend:   http://localhost" -ForegroundColor Cyan
Write-Host "  Backend:    http://localhost:3000" -ForegroundColor Cyan
Write-Host "  ML Service: http://localhost:8000" -ForegroundColor Cyan
Write-Host "  API Health: http://localhost:3000/api/health" -ForegroundColor Cyan
Write-Host ""
Write-Host "Para ver los logs en tiempo real:" -ForegroundColor Yellow
Write-Host "  docker compose logs -f" -ForegroundColor White
Write-Host ""
Write-Host "Para detener:" -ForegroundColor Yellow
Write-Host "  docker compose down" -ForegroundColor White
Write-Host ""
