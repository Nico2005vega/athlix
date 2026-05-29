-- =============================================
-- ATHLIX DATABASE SCHEMA
-- Ejecutar como usuario postgres en la BD Athlix
-- =============================================

-- Crear base de datos (ejecutar conectado a postgres)
-- CREATE DATABASE "Athlix" ENCODING 'UTF8';

-- =============================================
-- USUARIOS
-- =============================================
CREATE TABLE IF NOT EXISTS usuarios (
    usuario_id          SERIAL PRIMARY KEY,
    email               VARCHAR(255) UNIQUE NOT NULL,
    password_hash       VARCHAR(255) NOT NULL,
    nombre              VARCHAR(100) NOT NULL,
    apellido            VARCHAR(100) NOT NULL,
    fecha_nacimiento    DATE,
    genero              VARCHAR(20),  -- MASCULINO, FEMENINO, OTRO
    nivel_actividad     VARCHAR(20) DEFAULT 'MODERADO',  -- SEDENTARIO, LIGERO, MODERADO, INTENSO, MUY_INTENSO
    objetivo_peso       DECIMAL(5,2),
    objetivo_calorias   INTEGER,
    rol                 VARCHAR(20) DEFAULT 'USUARIO',  -- USUARIO, ADMINISTRADOR
    unidad_sistema      VARCHAR(10) DEFAULT 'METRICO',
    idioma_preferido    VARCHAR(10) DEFAULT 'es',
    notificaciones_activas BOOLEAN DEFAULT true,
    fecha_creacion      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultima_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- REFRESH TOKENS
-- =============================================
CREATE TABLE IF NOT EXISTS refresh_tokens (
    token_id        SERIAL PRIMARY KEY,
    usuario_id      INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE,
    token           TEXT NOT NULL,
    expira_en       TIMESTAMP NOT NULL,
    fecha_creacion  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (usuario_id)
);

-- =============================================
-- HISTORIAL BIOMÉTRICO
-- =============================================
CREATE TABLE IF NOT EXISTS historial_biometrico (
    biometrico_id       SERIAL PRIMARY KEY,
    usuario_id          INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE,
    peso                DECIMAL(6,2),
    altura              DECIMAL(5,2),
    porcentaje_grasa    DECIMAL(5,2),
    masa_muscular       DECIMAL(5,2),
    imc                 DECIMAL(5,2),
    tmb                 DECIMAL(8,2),
    tdee                DECIMAL(8,2),
    fecha_registro      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- RUTINAS
-- =============================================
CREATE TABLE IF NOT EXISTS rutinas (
    rutina_id           SERIAL PRIMARY KEY,
    usuario_id          INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE,
    nombre              VARCHAR(255) NOT NULL,
    descripcion         TEXT,
    tipo_plan           VARCHAR(50),
    duracion_semanas    INTEGER,
    dias_semana         INTEGER[],
    nivel_dificultad    VARCHAR(20),
    activa              BOOLEAN DEFAULT true,
    fecha_creacion      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sesiones_rutina (
    sesion_rutina_id    SERIAL PRIMARY KEY,
    rutina_id           INTEGER REFERENCES rutinas(rutina_id) ON DELETE CASCADE,
    dia_semana          INTEGER,
    nombre_sesion       VARCHAR(255),
    duracion_estimada   INTEGER,
    enfoque             VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS ejercicios_rutina (
    ejercicio_rutina_id SERIAL PRIMARY KEY,
    sesion_rutina_id    INTEGER REFERENCES sesiones_rutina(sesion_rutina_id) ON DELETE CASCADE,
    ejercicio_api_id    VARCHAR(100),
    nombre_ejercicio    VARCHAR(255) NOT NULL,
    series_objetivo     INTEGER,
    repeticiones_objetivo INTEGER,
    peso_inicial        DECIMAL(6,2) DEFAULT 0,
    descanso_segundos   INTEGER DEFAULT 90,
    notas               TEXT,
    orden_ejecucion     INTEGER,
    fecha_adaptacion    TIMESTAMP
);

-- =============================================
-- ENTRENAMIENTOS
-- =============================================
CREATE TABLE IF NOT EXISTS entrenamientos_completados (
    entrenamiento_id    SERIAL PRIMARY KEY,
    usuario_id          INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE,
    sesion_rutina_id    INTEGER REFERENCES sesiones_rutina(sesion_rutina_id) ON DELETE SET NULL,
    fecha_entrenamiento DATE NOT NULL,
    duracion_real       INTEGER,
    calorias_quemadas   DECIMAL(8,2),
    rpe_general         DECIMAL(3,1),
    notas               TEXT,
    fecha_creacion      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS entrenamientos_series (
    serie_id            SERIAL PRIMARY KEY,
    entrenamiento_id    INTEGER REFERENCES entrenamientos_completados(entrenamiento_id) ON DELETE CASCADE,
    ejercicio_rutina_id INTEGER REFERENCES ejercicios_rutina(ejercicio_rutina_id) ON DELETE SET NULL,
    numero_serie        INTEGER,
    peso_kg             DECIMAL(6,2),
    repeticiones        INTEGER,
    rpe                 DECIMAL(3,1),
    completada          BOOLEAN DEFAULT true
);

-- =============================================
-- NUTRICIÓN
-- =============================================
CREATE TABLE IF NOT EXISTS registros_alimentarios (
    registro_id         SERIAL PRIMARY KEY,
    usuario_id          INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE,
    nombre_alimento     VARCHAR(255) NOT NULL,
    tipo_comida         VARCHAR(50),  -- DESAYUNO, MEDIA_MAÑANA, ALMUERZO, MERIENDA, CENA, SNACK
    cantidad_gramos     DECIMAL(8,2),
    calorias            DECIMAL(8,2),
    proteinas           DECIMAL(8,2),
    carbohidratos       DECIMAL(8,2),
    grasas              DECIMAL(8,2),
    fibra               DECIMAL(8,2) DEFAULT 0,
    azucar              DECIMAL(8,2) DEFAULT 0,
    fecha_registro      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    hora_registro       TIME,
    notas               TEXT,
    alimento_api_id     VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS objetivos_nutricionales (
    objetivo_id             SERIAL PRIMARY KEY,
    usuario_id              INTEGER UNIQUE REFERENCES usuarios(usuario_id) ON DELETE CASCADE,
    calorias_objetivo       DECIMAL(8,2),
    proteinas_objetivo      DECIMAL(8,2),
    carbohidratos_objetivo  DECIMAL(8,2),
    grasas_objetivo         DECIMAL(8,2),
    fibra_objetivo          DECIMAL(8,2) DEFAULT 25,
    fecha_actualizacion     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS alimentos_favoritos (
    favorito_id         SERIAL PRIMARY KEY,
    usuario_id          INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE,
    nombre_alimento     VARCHAR(255) NOT NULL,
    alimento_api_id     VARCHAR(100),
    calorias_100g       DECIMAL(8,2),
    proteinas_100g      DECIMAL(8,2),
    carbohidratos_100g  DECIMAL(8,2),
    grasas_100g         DECIMAL(8,2),
    porcion_default     DECIMAL(8,2) DEFAULT 100,
    fecha_agregado      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (usuario_id, nombre_alimento)
);

CREATE TABLE IF NOT EXISTS alimentos_cache (
    cache_id            SERIAL PRIMARY KEY,
    api_id              VARCHAR(100),
    api_origen          VARCHAR(50),
    nombre              VARCHAR(255),
    marca               VARCHAR(255),
    calorias_100g       DECIMAL(8,2),
    proteinas_100g      DECIMAL(8,2),
    carbohidratos_100g  DECIMAL(8,2),
    grasas_100g         DECIMAL(8,2),
    fibra_100g          DECIMAL(8,2) DEFAULT 0,
    azucar_100g         DECIMAL(8,2) DEFAULT 0,
    datos_completos     JSONB,
    ultima_consulta     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (api_id, api_origen)
);

-- =============================================
-- HIDRATACIÓN
-- =============================================
CREATE TABLE IF NOT EXISTS registros_hidratacion (
    registro_id     SERIAL PRIMARY KEY,
    usuario_id      INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE,
    cantidad_ml     INTEGER NOT NULL,
    tipo_bebida     VARCHAR(50) DEFAULT 'AGUA',
    fecha_registro  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    hora_registro   TIME,
    notas           TEXT
);

CREATE TABLE IF NOT EXISTS objetivos_hidratacion (
    objetivo_id         SERIAL PRIMARY KEY,
    usuario_id          INTEGER UNIQUE REFERENCES usuarios(usuario_id) ON DELETE CASCADE,
    objetivo_diario_ml  INTEGER DEFAULT 2000,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- RECORDATORIOS
-- =============================================
CREATE TABLE IF NOT EXISTS configuracion_recordatorios (
    config_id           SERIAL PRIMARY KEY,
    usuario_id          INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE,
    tipo_recordatorio   VARCHAR(50),
    activo              BOOLEAN DEFAULT true,
    hora_inicio         TIME DEFAULT '08:00',
    hora_fin            TIME DEFAULT '22:00',
    intervalo_minutos   INTEGER DEFAULT 60,
    dias_semana         INTEGER[] DEFAULT '{1,2,3,4,5,6,7}',
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (usuario_id, tipo_recordatorio)
);

CREATE TABLE IF NOT EXISTS historial_recordatorios (
    historial_id        SERIAL PRIMARY KEY,
    usuario_id          INTEGER REFERENCES usuarios(usuario_id) ON DELETE CASCADE,
    tipo_recordatorio   VARCHAR(50),
    estado              VARCHAR(20) DEFAULT 'ENVIADO',
    fecha_envio         TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- AUDITORÍA
-- =============================================
CREATE TABLE IF NOT EXISTS auditoria_sistema (
    auditoria_id    SERIAL PRIMARY KEY,
    usuario_id      INTEGER REFERENCES usuarios(usuario_id) ON DELETE SET NULL,
    accion          VARCHAR(50),
    tabla_afectada  VARCHAR(100),
    metodo_http     VARCHAR(10),
    endpoint        TEXT,
    ip_origen       INET,
    user_agent      TEXT,
    codigo_estado   INTEGER,
    duracion_ms     INTEGER,
    detalles        JSONB,
    fecha_registro  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla usada por el admin controller (GET /api/admin/logs)
CREATE TABLE IF NOT EXISTS audit_logs (
    log_id          SERIAL PRIMARY KEY,
    usuario_id      INTEGER REFERENCES usuarios(usuario_id) ON DELETE SET NULL,
    tipo_accion     VARCHAR(50),
    descripcion     TEXT,
    ip_address      INET,
    fecha_accion    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- ÍNDICES DE RENDIMIENTO
-- =============================================
CREATE INDEX IF NOT EXISTS idx_historial_biometrico_usuario ON historial_biometrico(usuario_id, fecha_registro DESC);
CREATE INDEX IF NOT EXISTS idx_registros_hidratacion_usuario_fecha ON registros_hidratacion(usuario_id, fecha_registro);
CREATE INDEX IF NOT EXISTS idx_registros_alimentarios_usuario_fecha ON registros_alimentarios(usuario_id, fecha_registro);
CREATE INDEX IF NOT EXISTS idx_entrenamientos_usuario_fecha ON entrenamientos_completados(usuario_id, fecha_entrenamiento);
CREATE INDEX IF NOT EXISTS idx_rutinas_usuario_activa ON rutinas(usuario_id, activa);
CREATE INDEX IF NOT EXISTS idx_auditoria_usuario ON auditoria_sistema(usuario_id, fecha_registro DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_usuario ON audit_logs(usuario_id, fecha_accion DESC);
