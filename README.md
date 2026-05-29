# Athlix — Plataforma de Fitness Inteligente

Aplicación web full-stack para seguimiento de entrenamientos, nutrición, hidratación y predicción de IMC mediante Machine Learning.

## Arquitectura

```
athlix/
├── frontend/          React 19 + Vite + TailwindCSS  (puerto 80)
├── backend/           Node.js 20 + Express 5          (puerto 3000)
├── ml-service/        Python 3.11 + FastAPI            (puerto 8000)
├── athlix-analytics/  Kotlin + Spring Boot 3.4         (puerto 8080)
└── athlix-prediccion/ Java + Spring Boot 3.3           (puerto 8080)
```

**Base de datos:** PostgreSQL (externa — instalada en el host o como servicio en la nube)

---

## Requisitos previos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) >= 24
- [PostgreSQL](https://www.postgresql.org/download/) >= 13 (local) **o** una instancia en la nube (Supabase, Railway, Neon)
- PowerShell 5+ (solo Windows, para el script de setup)

---

## Configuración de variables de entorno

```bash
# Backend
cp backend/.env.example backend/.env
# Edita backend/.env con tus valores

# ML Service
cp ml-service/.env.example ml-service/.env
# Edita ml-service/.env con tus valores
```

Variables obligatorias en `backend/.env`:

| Variable | Descripción |
|---|---|
| `DB_HOST` | Host de PostgreSQL (`host.docker.internal` para local) |
| `DB_PASSWORD` | Contraseña de PostgreSQL |
| `JWT_SECRET` | Clave secreta JWT (mínimo 64 chars aleatorios) |
| `JWT_REFRESH_SECRET` | Clave secreta refresh JWT |
| `EXERCISEDB_API_KEY` | API Key de [RapidAPI ExerciseDB](https://rapidapi.com/justin-WFnsXH_t6/api/exercisedb) |

Generar claves JWT seguras:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

## Ejecución local (Windows)

```powershell
# 1. Configura las variables de entorno (ver arriba)

# 2. Ejecuta el script de setup (crea la BD y levanta Docker)
.\setup.ps1
```

El script:
1. Detecta PostgreSQL instalado
2. Crea la base de datos `Athlix`
3. Aplica el schema y los triggers
4. Construye y levanta los contenedores con Docker Compose

### Accesos locales

| Servicio | URL |
|---|---|
| Frontend | http://localhost |
| Backend API | http://localhost:3000 |
| ML Service | http://localhost:8000 |
| Health check | http://localhost:3000/api/health |

---

## Ejecución manual con Docker Compose

```bash
# Levantar todos los servicios
docker compose up -d --build

# Ver logs en tiempo real
docker compose logs -f

# Detener servicios
docker compose down
```

---

## Deploy en Railway (recomendado — gratuito)

Railway puede desplegar múltiples servicios desde un monorepo.

### Backend (Node.js)

1. Crear nuevo proyecto en [railway.app](https://railway.app)
2. Conectar repositorio GitHub
3. Seleccionar directorio `backend/`
4. Agregar servicio PostgreSQL desde el marketplace de Railway
5. Configurar variables de entorno en el panel de Railway (las mismas de `.env.example`)
6. Railway detecta automáticamente Node.js y hace el deploy

### ML Service (Python/FastAPI)

1. En el mismo proyecto Railway, agregar nuevo servicio
2. Seleccionar directorio `ml-service/`
3. Railway detecta Python y usa el `Dockerfile`

### Frontend (React)

Opciones:
- **Vercel** (recomendado para frontend estático): conectar repo, configurar `frontend/` como root, `npm run build` como comando de build, `dist/` como directorio de salida
- **Netlify**: similar a Vercel
- **Railway**: también soporta frontend con Docker

### Variables de entorno en producción

En Railway, configura en cada servicio:
```
# Backend
DB_HOST=<host de Railway PostgreSQL>
DB_PORT=5432
DB_NAME=Athlix
DB_USER=postgres
DB_PASSWORD=<generado por Railway>
JWT_SECRET=<clave aleatoria>
JWT_REFRESH_SECRET=<clave aleatoria>
ML_SERVICE_URL=<URL interna del ml-service en Railway>
EXERCISEDB_API_KEY=<tu API key>
NODE_ENV=production
```

---

## Deploy en Render

1. Crear cuenta en [render.com](https://render.com)
2. Nuevo servicio Web → conectar repositorio
3. Para backend: Root Directory `backend`, Build Command `npm ci --omit=dev`, Start Command `node src/index.js`
4. Para ML service: Root Directory `ml-service`, usar Docker
5. Para frontend: Static Site → Root Directory `frontend`, Build Command `npm run build`, Publish Directory `dist`
6. Agregar PostgreSQL desde el marketplace de Render

---

## Base de datos en la nube (Supabase — gratuito)

1. Crear proyecto en [supabase.com](https://supabase.com)
2. Ir a SQL Editor y ejecutar `backend/database/schema.sql`
3. Luego ejecutar `backend/database/patch_triggers.sql`
4. Copiar la connection string y configurarla en `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`

---

## Endpoints principales de la API

```
POST   /api/auth/register      Registro de usuario
POST   /api/auth/login         Login (retorna JWT)
POST   /api/auth/refresh       Refresh token
GET    /api/usuarios/perfil    Perfil del usuario
POST   /api/usuarios/biometrico Guardar datos biométricos
GET    /api/rutinas            Listar rutinas
POST   /api/rutinas            Crear rutina
GET    /api/nutricion          Registros de nutrición
POST   /api/hidratacion        Registrar agua
GET    /api/dashboard          Resumen estadísticas
GET    /api/prediccion/imc     Predicción IMC (ML)
GET    /api/health             Health check
```

---

## Estructura de archivos clave

```
backend/
├── src/
│   ├── config/         Configuración DB, JWT, Circuit Breaker
│   ├── controllers/    Lógica de cada endpoint
│   ├── middlewares/    Auth, CORS, Rate Limit, Auditoría
│   ├── routes/         Definición de rutas
│   └── index.js        Punto de entrada
├── database/
│   ├── schema.sql      Schema completo de tablas
│   └── patch_triggers.sql  Triggers de auditoría
└── .env.example        Variables requeridas

frontend/
├── src/
│   ├── views/          Páginas (Auth, Dashboard, Rutinas, etc.)
│   ├── components/     Componentes reutilizables
│   ├── stores/         Estado global (Zustand)
│   └── services/api.js Cliente HTTP con refresh automático
└── nginx.conf          Configuración de proxy

ml-service/
├── app/
│   ├── routes/         Endpoints FastAPI
│   └── services/       Lógica de predicción KNIME
├── knime_output/       CSV con predicciones
└── main.py             Punto de entrada FastAPI
```

---

## Tecnologías utilizadas

| Capa | Tecnología |
|---|---|
| Frontend | React 19, Vite 7, TailwindCSS 4, Zustand, React Router 7 |
| Backend | Node.js 20, Express 5, JWT, bcrypt, WebSocket, Helmet |
| ML Service | Python 3.11, FastAPI, Pandas, NumPy, psycopg2 |
| Analytics | Kotlin, Spring Boot 3.4, Gradle |
| Predicción | Java, Spring Boot 3.3, Maven |
| Base de datos | PostgreSQL 13+ |
| Contenedores | Docker, Docker Compose |
| Servidor web | Nginx (frontend) |

---

## Licencia

Proyecto académico — Unidades Tecnológicas de Santander (UTS), 2025.
