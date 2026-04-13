--
-- PostgreSQL database dump
--

\restrict 4Xcknh71oX1fdzSWNE8AV6szIosKiw5btEDcGmqfXIkdxclYJAt3YpHG4K8lEX3

-- Dumped from database version 17.9
-- Dumped by pg_dump version 17.9

-- Started on 2026-04-11 13:49:58

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 3 (class 3079 OID 16399)
-- Name: pg_trgm; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;


--
-- TOC entry 5389 (class 0 OID 0)
-- Dependencies: 3
-- Name: EXTENSION pg_trgm; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pg_trgm IS 'text similarity measurement and index searching based on trigrams';


--
-- TOC entry 4 (class 3079 OID 17040)
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- TOC entry 5390 (class 0 OID 0)
-- Dependencies: 4
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- TOC entry 2 (class 3079 OID 16388)
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- TOC entry 5391 (class 0 OID 0)
-- Dependencies: 2
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- TOC entry 1003 (class 1247 OID 16558)
-- Name: estado_notificacion; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.estado_notificacion AS ENUM (
    'ENVIADO',
    'LEIDO',
    'DESCARTADO'
);


ALTER TYPE public.estado_notificacion OWNER TO postgres;

--
-- TOC entry 982 (class 1247 OID 16486)
-- Name: genero; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.genero AS ENUM (
    'M',
    'F',
    'OTRO'
);


ALTER TYPE public.genero OWNER TO postgres;

--
-- TOC entry 985 (class 1247 OID 16494)
-- Name: nivel_actividad; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.nivel_actividad AS ENUM (
    'SEDENTARIO',
    'LIGERO',
    'MODERADO',
    'INTENSO',
    'MUY_INTENSO'
);


ALTER TYPE public.nivel_actividad OWNER TO postgres;

--
-- TOC entry 991 (class 1247 OID 16516)
-- Name: nivel_dificultad; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.nivel_dificultad AS ENUM (
    'PRINCIPIANTE',
    'INTERMEDIO',
    'AVANZADO'
);


ALTER TYPE public.nivel_dificultad OWNER TO postgres;

--
-- TOC entry 979 (class 1247 OID 16481)
-- Name: rol_usuario; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.rol_usuario AS ENUM (
    'USUARIO',
    'ADMINISTRADOR'
);


ALTER TYPE public.rol_usuario OWNER TO postgres;

--
-- TOC entry 997 (class 1247 OID 16538)
-- Name: tipo_bebida; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.tipo_bebida AS ENUM (
    'AGUA',
    'TE',
    'CAFE',
    'JUGO',
    'BEBIDA_DEPORTIVA',
    'OTRO'
);


ALTER TYPE public.tipo_bebida OWNER TO postgres;

--
-- TOC entry 994 (class 1247 OID 16524)
-- Name: tipo_comida; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.tipo_comida AS ENUM (
    'DESAYUNO',
    'MEDIA_MANANA',
    'ALMUERZO',
    'MERIENDA',
    'CENA',
    'SNACK',
    'MEDIA_MAÑANA'
);


ALTER TYPE public.tipo_comida OWNER TO postgres;

--
-- TOC entry 988 (class 1247 OID 16506)
-- Name: tipo_plan; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.tipo_plan AS ENUM (
    'PERDER_GRASA',
    'GANAR_MUSCULO',
    'MANTENIMIENTO',
    'RENDIMIENTO'
);


ALTER TYPE public.tipo_plan OWNER TO postgres;

--
-- TOC entry 1000 (class 1247 OID 16552)
-- Name: unidad_sistema; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.unidad_sistema AS ENUM (
    'METRICO',
    'IMPERIAL'
);


ALTER TYPE public.unidad_sistema OWNER TO postgres;

--
-- TOC entry 308 (class 1255 OID 17001)
-- Name: actualizar_timestamp(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.actualizar_timestamp() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.ultima_actualizacion = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.actualizar_timestamp() OWNER TO postgres;

--
-- TOC entry 309 (class 1255 OID 17006)
-- Name: calcular_porcentajes_macros(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.calcular_porcentajes_macros() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.porcentaje_proteinas = ROUND((NEW.proteinas_objetivo * 4 * 100.0) / NEW.calorias_objetivo, 2);
    NEW.porcentaje_carbohidratos = ROUND((NEW.carbohidratos_objetivo * 4 * 100.0) / NEW.calorias_objetivo, 2);
    NEW.porcentaje_grasas = ROUND((NEW.grasas_objetivo * 9 * 100.0) / NEW.calorias_objetivo, 2);
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.calcular_porcentajes_macros() OWNER TO postgres;

--
-- TOC entry 310 (class 1255 OID 17008)
-- Name: desactivar_rutinas_anteriores(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.desactivar_rutinas_anteriores() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.activa = true THEN
        UPDATE rutinas 
        SET activa = false 
        WHERE usuario_id = NEW.usuario_id 
        AND rutina_id != NEW.rutina_id
        AND activa = true;
    END IF;
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.desactivar_rutinas_anteriores() OWNER TO postgres;

--
-- TOC entry 311 (class 1255 OID 17010)
-- Name: incrementar_popularidad_alimento(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.incrementar_popularidad_alimento() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF NEW.alimento_api_id IS NOT NULL THEN
        UPDATE alimentos_cache
        SET popularidad = popularidad + 1,
            ultima_consulta = CURRENT_TIMESTAMP
        WHERE api_id = NEW.alimento_api_id;
    END IF;
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.incrementar_popularidad_alimento() OWNER TO postgres;

--
-- TOC entry 312 (class 1255 OID 17012)
-- Name: incrementar_uso_favorito(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.incrementar_uso_favorito() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    UPDATE alimentos_favoritos
    SET veces_usado = veces_usado + 1
    WHERE usuario_id = NEW.usuario_id
    AND nombre_alimento = NEW.nombre_alimento;
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.incrementar_uso_favorito() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 243 (class 1259 OID 16786)
-- Name: alimentos_cache; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.alimentos_cache (
    cache_id integer NOT NULL,
    api_id character varying(100) NOT NULL,
    api_origen character varying(50) NOT NULL,
    nombre character varying(255) NOT NULL,
    nombre_alt character varying(255),
    marca character varying(255),
    codigo_barras character varying(50),
    calorias_100g numeric(6,2),
    proteinas_100g numeric(6,2),
    carbohidratos_100g numeric(6,2),
    grasas_100g numeric(6,2),
    fibra_100g numeric(5,2),
    azucar_100g numeric(6,2),
    datos_completos jsonb,
    fecha_cache timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    ultima_consulta timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    popularidad integer DEFAULT 0
);


ALTER TABLE public.alimentos_cache OWNER TO postgres;

--
-- TOC entry 242 (class 1259 OID 16785)
-- Name: alimentos_cache_cache_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.alimentos_cache_cache_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.alimentos_cache_cache_id_seq OWNER TO postgres;

--
-- TOC entry 5392 (class 0 OID 0)
-- Dependencies: 242
-- Name: alimentos_cache_cache_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.alimentos_cache_cache_id_seq OWNED BY public.alimentos_cache.cache_id;


--
-- TOC entry 241 (class 1259 OID 16767)
-- Name: alimentos_favoritos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.alimentos_favoritos (
    favorito_id integer NOT NULL,
    usuario_id integer NOT NULL,
    nombre_alimento character varying(255) NOT NULL,
    alimento_api_id character varying(100),
    marca character varying(255),
    calorias_100g numeric(6,2),
    proteinas_100g numeric(6,2),
    carbohidratos_100g numeric(6,2),
    grasas_100g numeric(6,2),
    porcion_default numeric(6,2) DEFAULT 100,
    fecha_agregado timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    veces_usado integer DEFAULT 0
);


ALTER TABLE public.alimentos_favoritos OWNER TO postgres;

--
-- TOC entry 240 (class 1259 OID 16766)
-- Name: alimentos_favoritos_favorito_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.alimentos_favoritos_favorito_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.alimentos_favoritos_favorito_id_seq OWNER TO postgres;

--
-- TOC entry 5393 (class 0 OID 0)
-- Dependencies: 240
-- Name: alimentos_favoritos_favorito_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.alimentos_favoritos_favorito_id_seq OWNED BY public.alimentos_favoritos.favorito_id;


--
-- TOC entry 255 (class 1259 OID 16893)
-- Name: auditoria_sistema; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.auditoria_sistema (
    auditoria_id integer NOT NULL,
    usuario_id integer,
    accion character varying(100) NOT NULL,
    tabla_afectada character varying(100),
    registro_afectado_id integer,
    metodo_http character varying(10),
    endpoint character varying(255),
    ip_origen character varying(45),
    user_agent text,
    codigo_estado integer,
    duracion_ms integer,
    detalles jsonb,
    datos_antes jsonb,
    datos_despues jsonb,
    fecha_accion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    nivel_criticidad character varying(20) DEFAULT 'INFO'::character varying
);


ALTER TABLE public.auditoria_sistema OWNER TO postgres;

--
-- TOC entry 266 (class 1259 OID 17093)
-- Name: audit_logs; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.audit_logs AS
 SELECT auditoria_id AS log_id,
    usuario_id,
    accion AS tipo_accion,
    (detalles)::text AS descripcion,
    ip_origen AS ip_address,
    fecha_accion,
    tabla_afectada,
    metodo_http,
    endpoint,
    codigo_estado,
    nivel_criticidad
   FROM public.auditoria_sistema;


ALTER VIEW public.audit_logs OWNER TO postgres;

--
-- TOC entry 254 (class 1259 OID 16892)
-- Name: auditoria_sistema_auditoria_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.auditoria_sistema_auditoria_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.auditoria_sistema_auditoria_id_seq OWNER TO postgres;

--
-- TOC entry 5394 (class 0 OID 0)
-- Dependencies: 254
-- Name: auditoria_sistema_auditoria_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.auditoria_sistema_auditoria_id_seq OWNED BY public.auditoria_sistema.auditoria_id;


--
-- TOC entry 249 (class 1259 OID 16838)
-- Name: configuracion_recordatorios; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.configuracion_recordatorios (
    config_id integer NOT NULL,
    usuario_id integer NOT NULL,
    tipo_recordatorio character varying(50) NOT NULL,
    activo boolean DEFAULT true,
    hora_inicio time without time zone DEFAULT '08:00:00'::time without time zone,
    hora_fin time without time zone DEFAULT '22:00:00'::time without time zone,
    intervalo_minutos integer DEFAULT 60,
    dias_semana integer[] DEFAULT ARRAY[1, 2, 3, 4, 5, 6, 7],
    mensaje_custom text,
    sonido_activo boolean DEFAULT true,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT intervalo_valido CHECK (((intervalo_minutos >= 15) AND (intervalo_minutos <= 480)))
);


ALTER TABLE public.configuracion_recordatorios OWNER TO postgres;

--
-- TOC entry 248 (class 1259 OID 16837)
-- Name: configuracion_recordatorios_config_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.configuracion_recordatorios_config_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.configuracion_recordatorios_config_id_seq OWNER TO postgres;

--
-- TOC entry 5395 (class 0 OID 0)
-- Dependencies: 248
-- Name: configuracion_recordatorios_config_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.configuracion_recordatorios_config_id_seq OWNED BY public.configuracion_recordatorios.config_id;


--
-- TOC entry 253 (class 1259 OID 16879)
-- Name: ejercicios_cache; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ejercicios_cache (
    cache_id integer NOT NULL,
    api_id character varying(100) NOT NULL,
    nombre character varying(255) NOT NULL,
    nombre_alt character varying(255),
    grupo_muscular character varying(100),
    musculo_secundario jsonb,
    equipamiento character varying(100),
    mecanica character varying(50),
    gif_url text,
    imagen_url text,
    video_url text,
    instrucciones jsonb,
    descripcion text,
    nivel_dificultad public.nivel_dificultad,
    popularidad integer DEFAULT 0,
    fecha_cache timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    ultima_actualizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.ejercicios_cache OWNER TO postgres;

--
-- TOC entry 252 (class 1259 OID 16878)
-- Name: ejercicios_cache_cache_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ejercicios_cache_cache_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ejercicios_cache_cache_id_seq OWNER TO postgres;

--
-- TOC entry 5396 (class 0 OID 0)
-- Dependencies: 252
-- Name: ejercicios_cache_cache_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ejercicios_cache_cache_id_seq OWNED BY public.ejercicios_cache.cache_id;


--
-- TOC entry 231 (class 1259 OID 16660)
-- Name: ejercicios_rutina; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ejercicios_rutina (
    ejercicio_rutina_id integer NOT NULL,
    sesion_rutina_id integer NOT NULL,
    ejercicio_api_id character varying(100),
    nombre_ejercicio character varying(255) NOT NULL,
    series_objetivo integer NOT NULL,
    repeticiones_objetivo character varying(50) NOT NULL,
    peso_inicial numeric(5,2) DEFAULT 0,
    descanso_segundos integer DEFAULT 90,
    orden_ejecucion integer NOT NULL,
    notas text,
    video_url text,
    fecha_adaptacion timestamp without time zone,
    CONSTRAINT descanso_valido CHECK (((descanso_segundos >= 10) AND (descanso_segundos <= 600))),
    CONSTRAINT peso_valido CHECK (((peso_inicial >= (0)::numeric) AND (peso_inicial <= (500)::numeric))),
    CONSTRAINT series_validas CHECK (((series_objetivo >= 1) AND (series_objetivo <= 10)))
);


ALTER TABLE public.ejercicios_rutina OWNER TO postgres;

--
-- TOC entry 230 (class 1259 OID 16659)
-- Name: ejercicios_rutina_ejercicio_rutina_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ejercicios_rutina_ejercicio_rutina_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ejercicios_rutina_ejercicio_rutina_id_seq OWNER TO postgres;

--
-- TOC entry 5397 (class 0 OID 0)
-- Dependencies: 230
-- Name: ejercicios_rutina_ejercicio_rutina_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ejercicios_rutina_ejercicio_rutina_id_seq OWNED BY public.ejercicios_rutina.ejercicio_rutina_id;


--
-- TOC entry 233 (class 1259 OID 16679)
-- Name: entrenamientos_completados; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.entrenamientos_completados (
    entrenamiento_id integer NOT NULL,
    usuario_id integer NOT NULL,
    sesion_rutina_id integer,
    fecha_entrenamiento timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    duracion_real integer NOT NULL,
    calorias_quemadas integer,
    rpe_general integer,
    notas text,
    ubicacion character varying(255),
    CONSTRAINT calorias_validas CHECK (((calorias_quemadas IS NULL) OR ((calorias_quemadas >= 0) AND (calorias_quemadas <= 2000)))),
    CONSTRAINT duracion_valida CHECK (((duracion_real >= 1) AND (duracion_real <= 300))),
    CONSTRAINT rpe_valido CHECK (((rpe_general IS NULL) OR ((rpe_general >= 1) AND (rpe_general <= 10))))
);


ALTER TABLE public.entrenamientos_completados OWNER TO postgres;

--
-- TOC entry 232 (class 1259 OID 16678)
-- Name: entrenamientos_completados_entrenamiento_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.entrenamientos_completados_entrenamiento_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.entrenamientos_completados_entrenamiento_id_seq OWNER TO postgres;

--
-- TOC entry 5398 (class 0 OID 0)
-- Dependencies: 232
-- Name: entrenamientos_completados_entrenamiento_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.entrenamientos_completados_entrenamiento_id_seq OWNED BY public.entrenamientos_completados.entrenamiento_id;


--
-- TOC entry 235 (class 1259 OID 16702)
-- Name: entrenamientos_series; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.entrenamientos_series (
    serie_id integer NOT NULL,
    entrenamiento_id integer NOT NULL,
    ejercicio_rutina_id integer NOT NULL,
    numero_serie integer NOT NULL,
    peso_kg numeric(5,2) NOT NULL,
    repeticiones integer NOT NULL,
    rpe integer,
    tempo character varying(20),
    completada boolean DEFAULT true,
    "timestamp" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT numero_serie_valido CHECK (((numero_serie >= 1) AND (numero_serie <= 20))),
    CONSTRAINT peso_valido CHECK (((peso_kg >= (0)::numeric) AND (peso_kg <= (500)::numeric))),
    CONSTRAINT repeticiones_validas CHECK (((repeticiones >= 1) AND (repeticiones <= 100))),
    CONSTRAINT rpe_valido CHECK (((rpe IS NULL) OR ((rpe >= 1) AND (rpe <= 10))))
);


ALTER TABLE public.entrenamientos_series OWNER TO postgres;

--
-- TOC entry 234 (class 1259 OID 16701)
-- Name: entrenamientos_series_serie_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.entrenamientos_series_serie_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.entrenamientos_series_serie_id_seq OWNER TO postgres;

--
-- TOC entry 5399 (class 0 OID 0)
-- Dependencies: 234
-- Name: entrenamientos_series_serie_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.entrenamientos_series_serie_id_seq OWNED BY public.entrenamientos_series.serie_id;


--
-- TOC entry 225 (class 1259 OID 16607)
-- Name: historial_biometrico; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.historial_biometrico (
    biometrico_id integer NOT NULL,
    usuario_id integer NOT NULL,
    peso numeric(5,2) NOT NULL,
    altura integer NOT NULL,
    porcentaje_grasa numeric(4,2),
    masa_muscular numeric(5,2),
    circunferencia_cintura numeric(5,2),
    circunferencia_cadera numeric(5,2),
    circunferencia_cuello numeric(5,2),
    imc numeric(4,2) NOT NULL,
    tmb integer NOT NULL,
    tdee integer NOT NULL,
    fecha_registro timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    notas text,
    CONSTRAINT altura_valida CHECK (((altura >= 100) AND (altura <= 250))),
    CONSTRAINT masa_muscular_valida CHECK (((masa_muscular IS NULL) OR (masa_muscular >= (0)::numeric))),
    CONSTRAINT peso_valido CHECK (((peso >= (30)::numeric) AND (peso <= (300)::numeric))),
    CONSTRAINT porcentaje_grasa_valido CHECK (((porcentaje_grasa IS NULL) OR ((porcentaje_grasa >= (3)::numeric) AND (porcentaje_grasa <= (60)::numeric))))
);


ALTER TABLE public.historial_biometrico OWNER TO postgres;

--
-- TOC entry 224 (class 1259 OID 16606)
-- Name: historial_biometrico_biometrico_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.historial_biometrico_biometrico_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.historial_biometrico_biometrico_id_seq OWNER TO postgres;

--
-- TOC entry 5400 (class 0 OID 0)
-- Dependencies: 224
-- Name: historial_biometrico_biometrico_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.historial_biometrico_biometrico_id_seq OWNED BY public.historial_biometrico.biometrico_id;


--
-- TOC entry 251 (class 1259 OID 16863)
-- Name: historial_recordatorios; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.historial_recordatorios (
    recordatorio_id integer NOT NULL,
    usuario_id integer NOT NULL,
    tipo_recordatorio character varying(50) NOT NULL,
    mensaje text,
    fecha_envio timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    estado public.estado_notificacion DEFAULT 'ENVIADO'::public.estado_notificacion,
    fecha_leido timestamp without time zone,
    canal character varying(20),
    dispositivo_id character varying(255)
);


ALTER TABLE public.historial_recordatorios OWNER TO postgres;

--
-- TOC entry 250 (class 1259 OID 16862)
-- Name: historial_recordatorios_recordatorio_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.historial_recordatorios_recordatorio_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.historial_recordatorios_recordatorio_id_seq OWNER TO postgres;

--
-- TOC entry 5401 (class 0 OID 0)
-- Dependencies: 250
-- Name: historial_recordatorios_recordatorio_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.historial_recordatorios_recordatorio_id_seq OWNED BY public.historial_recordatorios.recordatorio_id;


--
-- TOC entry 257 (class 1259 OID 16909)
-- Name: logros_usuario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.logros_usuario (
    logro_id integer NOT NULL,
    usuario_id integer NOT NULL,
    codigo_logro character varying(50) NOT NULL,
    nombre_logro character varying(255) NOT NULL,
    descripcion text,
    icono character varying(10),
    categoria character varying(50),
    fecha_obtenido timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    progreso_actual integer DEFAULT 100,
    progreso_requerido integer DEFAULT 100
);


ALTER TABLE public.logros_usuario OWNER TO postgres;

--
-- TOC entry 256 (class 1259 OID 16908)
-- Name: logros_usuario_logro_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.logros_usuario_logro_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.logros_usuario_logro_id_seq OWNER TO postgres;

--
-- TOC entry 5402 (class 0 OID 0)
-- Dependencies: 256
-- Name: logros_usuario_logro_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.logros_usuario_logro_id_seq OWNED BY public.logros_usuario.logro_id;


--
-- TOC entry 259 (class 1259 OID 16928)
-- Name: metas_personalizadas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.metas_personalizadas (
    meta_id integer NOT NULL,
    usuario_id integer NOT NULL,
    titulo character varying(255) NOT NULL,
    descripcion text,
    categoria character varying(50),
    valor_inicial numeric(10,2),
    valor_objetivo numeric(10,2),
    valor_actual numeric(10,2),
    unidad character varying(20),
    fecha_inicio date DEFAULT CURRENT_DATE,
    fecha_objetivo date,
    completada boolean DEFAULT false,
    fecha_completada timestamp without time zone,
    publica boolean DEFAULT false,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.metas_personalizadas OWNER TO postgres;

--
-- TOC entry 258 (class 1259 OID 16927)
-- Name: metas_personalizadas_meta_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.metas_personalizadas_meta_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.metas_personalizadas_meta_id_seq OWNER TO postgres;

--
-- TOC entry 5403 (class 0 OID 0)
-- Dependencies: 258
-- Name: metas_personalizadas_meta_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.metas_personalizadas_meta_id_seq OWNED BY public.metas_personalizadas.meta_id;


--
-- TOC entry 247 (class 1259 OID 16818)
-- Name: objetivos_hidratacion; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.objetivos_hidratacion (
    objetivo_id integer NOT NULL,
    usuario_id integer NOT NULL,
    objetivo_diario_ml integer DEFAULT 2000 NOT NULL,
    ajuste_clima integer DEFAULT 0,
    ajuste_ejercicio integer DEFAULT 0,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT objetivo_valido CHECK (((objetivo_diario_ml >= 1000) AND (objetivo_diario_ml <= 6000)))
);


ALTER TABLE public.objetivos_hidratacion OWNER TO postgres;

--
-- TOC entry 246 (class 1259 OID 16817)
-- Name: objetivos_hidratacion_objetivo_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.objetivos_hidratacion_objetivo_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.objetivos_hidratacion_objetivo_id_seq OWNER TO postgres;

--
-- TOC entry 5404 (class 0 OID 0)
-- Dependencies: 246
-- Name: objetivos_hidratacion_objetivo_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.objetivos_hidratacion_objetivo_id_seq OWNED BY public.objetivos_hidratacion.objetivo_id;


--
-- TOC entry 239 (class 1259 OID 16746)
-- Name: objetivos_nutricionales; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.objetivos_nutricionales (
    objetivo_id integer NOT NULL,
    usuario_id integer NOT NULL,
    calorias_objetivo integer NOT NULL,
    proteinas_objetivo numeric(6,2) NOT NULL,
    carbohidratos_objetivo numeric(6,2) NOT NULL,
    grasas_objetivo numeric(6,2) NOT NULL,
    fibra_objetivo numeric(5,2) DEFAULT 25,
    porcentaje_proteinas numeric(4,2),
    porcentaje_carbohidratos numeric(4,2),
    porcentaje_grasas numeric(4,2),
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT calorias_objetivo_valido CHECK (((calorias_objetivo >= 1000) AND (calorias_objetivo <= 5000))),
    CONSTRAINT carbohidratos_objetivo_valido CHECK (((carbohidratos_objetivo >= (50)::numeric) AND (carbohidratos_objetivo <= (800)::numeric))),
    CONSTRAINT grasas_objetivo_valido CHECK (((grasas_objetivo >= (20)::numeric) AND (grasas_objetivo <= (300)::numeric))),
    CONSTRAINT proteinas_objetivo_valido CHECK (((proteinas_objetivo >= (30)::numeric) AND (proteinas_objetivo <= (500)::numeric)))
);


ALTER TABLE public.objetivos_nutricionales OWNER TO postgres;

--
-- TOC entry 238 (class 1259 OID 16745)
-- Name: objetivos_nutricionales_objetivo_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.objetivos_nutricionales_objetivo_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.objetivos_nutricionales_objetivo_id_seq OWNER TO postgres;

--
-- TOC entry 5405 (class 0 OID 0)
-- Dependencies: 238
-- Name: objetivos_nutricionales_objetivo_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.objetivos_nutricionales_objetivo_id_seq OWNED BY public.objetivos_nutricionales.objetivo_id;


--
-- TOC entry 223 (class 1259 OID 16588)
-- Name: refresh_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.refresh_tokens (
    token_id integer NOT NULL,
    usuario_id integer NOT NULL,
    token character varying(500) NOT NULL,
    expira_en timestamp without time zone NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    ip_origen character varying(45),
    user_agent text
);


ALTER TABLE public.refresh_tokens OWNER TO postgres;

--
-- TOC entry 222 (class 1259 OID 16587)
-- Name: refresh_tokens_token_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.refresh_tokens_token_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.refresh_tokens_token_id_seq OWNER TO postgres;

--
-- TOC entry 5406 (class 0 OID 0)
-- Dependencies: 222
-- Name: refresh_tokens_token_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.refresh_tokens_token_id_seq OWNED BY public.refresh_tokens.token_id;


--
-- TOC entry 237 (class 1259 OID 16725)
-- Name: registros_alimentarios; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.registros_alimentarios (
    registro_id integer NOT NULL,
    usuario_id integer NOT NULL,
    nombre_alimento character varying(255) NOT NULL,
    tipo_comida public.tipo_comida NOT NULL,
    cantidad_gramos numeric(7,2) NOT NULL,
    calorias numeric(6,2) NOT NULL,
    proteinas numeric(6,2) NOT NULL,
    carbohidratos numeric(6,2) NOT NULL,
    grasas numeric(6,2) NOT NULL,
    fibra numeric(5,2) DEFAULT 0,
    azucar numeric(6,2) DEFAULT 0,
    sodio numeric(6,2),
    potasio numeric(6,2),
    colesterol numeric(5,2),
    grasas_saturadas numeric(6,2),
    grasas_trans numeric(6,2),
    grasas_monoinsaturadas numeric(6,2),
    grasas_poliinsaturadas numeric(6,2),
    fecha_registro date DEFAULT CURRENT_DATE,
    hora_registro time without time zone DEFAULT CURRENT_TIME,
    notas text,
    alimento_api_id character varying(100),
    marca character varying(255),
    codigo_barras character varying(50),
    CONSTRAINT calorias_validas CHECK (((calorias >= (0)::numeric) AND (calorias <= (5000)::numeric))),
    CONSTRAINT cantidad_valida CHECK (((cantidad_gramos >= (1)::numeric) AND (cantidad_gramos <= (5000)::numeric))),
    CONSTRAINT macros_validos CHECK (((proteinas >= (0)::numeric) AND (proteinas <= (500)::numeric) AND (carbohidratos >= (0)::numeric) AND (carbohidratos <= (500)::numeric) AND (grasas >= (0)::numeric) AND (grasas <= (500)::numeric)))
);


ALTER TABLE public.registros_alimentarios OWNER TO postgres;

--
-- TOC entry 236 (class 1259 OID 16724)
-- Name: registros_alimentarios_registro_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.registros_alimentarios_registro_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.registros_alimentarios_registro_id_seq OWNER TO postgres;

--
-- TOC entry 5407 (class 0 OID 0)
-- Dependencies: 236
-- Name: registros_alimentarios_registro_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.registros_alimentarios_registro_id_seq OWNED BY public.registros_alimentarios.registro_id;


--
-- TOC entry 245 (class 1259 OID 16800)
-- Name: registros_hidratacion; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.registros_hidratacion (
    registro_id integer NOT NULL,
    usuario_id integer NOT NULL,
    cantidad_ml integer NOT NULL,
    tipo_bebida public.tipo_bebida DEFAULT 'AGUA'::public.tipo_bebida,
    fecha_registro date DEFAULT CURRENT_DATE,
    hora_registro time without time zone DEFAULT CURRENT_TIME,
    notas text,
    temperatura character varying(20),
    CONSTRAINT cantidad_valida CHECK (((cantidad_ml >= 50) AND (cantidad_ml <= 2000)))
);


ALTER TABLE public.registros_hidratacion OWNER TO postgres;

--
-- TOC entry 244 (class 1259 OID 16799)
-- Name: registros_hidratacion_registro_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.registros_hidratacion_registro_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.registros_hidratacion_registro_id_seq OWNER TO postgres;

--
-- TOC entry 5408 (class 0 OID 0)
-- Dependencies: 244
-- Name: registros_hidratacion_registro_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.registros_hidratacion_registro_id_seq OWNED BY public.registros_hidratacion.registro_id;


--
-- TOC entry 227 (class 1259 OID 16626)
-- Name: rutinas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.rutinas (
    rutina_id integer NOT NULL,
    usuario_id integer NOT NULL,
    nombre character varying(255) NOT NULL,
    descripcion text,
    tipo_plan public.tipo_plan NOT NULL,
    duracion_semanas integer NOT NULL,
    dias_semana integer NOT NULL,
    nivel_dificultad public.nivel_dificultad NOT NULL,
    activa boolean DEFAULT true,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    fecha_inicio date,
    fecha_finalizacion date,
    CONSTRAINT dias_semana_valido CHECK (((dias_semana >= 1) AND (dias_semana <= 7))),
    CONSTRAINT duracion_valida CHECK (((duracion_semanas >= 1) AND (duracion_semanas <= 52)))
);


ALTER TABLE public.rutinas OWNER TO postgres;

--
-- TOC entry 226 (class 1259 OID 16625)
-- Name: rutinas_rutina_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.rutinas_rutina_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.rutinas_rutina_id_seq OWNER TO postgres;

--
-- TOC entry 5409 (class 0 OID 0)
-- Dependencies: 226
-- Name: rutinas_rutina_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.rutinas_rutina_id_seq OWNED BY public.rutinas.rutina_id;


--
-- TOC entry 229 (class 1259 OID 16644)
-- Name: sesiones_rutina; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sesiones_rutina (
    sesion_rutina_id integer NOT NULL,
    rutina_id integer NOT NULL,
    dia_semana integer NOT NULL,
    nombre_sesion character varying(255) NOT NULL,
    duracion_estimada integer NOT NULL,
    enfoque character varying(100),
    orden_dia integer,
    descripcion text,
    CONSTRAINT dia_semana_valido CHECK (((dia_semana >= 1) AND (dia_semana <= 7))),
    CONSTRAINT duracion_valida CHECK (((duracion_estimada >= 10) AND (duracion_estimada <= 300)))
);


ALTER TABLE public.sesiones_rutina OWNER TO postgres;

--
-- TOC entry 228 (class 1259 OID 16643)
-- Name: sesiones_rutina_sesion_rutina_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.sesiones_rutina_sesion_rutina_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.sesiones_rutina_sesion_rutina_id_seq OWNER TO postgres;

--
-- TOC entry 5410 (class 0 OID 0)
-- Dependencies: 228
-- Name: sesiones_rutina_sesion_rutina_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.sesiones_rutina_sesion_rutina_id_seq OWNED BY public.sesiones_rutina.sesion_rutina_id;


--
-- TOC entry 261 (class 1259 OID 16946)
-- Name: sesiones_usuario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sesiones_usuario (
    sesion_id integer NOT NULL,
    usuario_id integer NOT NULL,
    token_sesion uuid DEFAULT public.uuid_generate_v4(),
    ip_origen character varying(45),
    user_agent text,
    dispositivo character varying(100),
    navegador character varying(100),
    sistema_operativo character varying(100),
    pais character varying(100),
    ciudad character varying(100),
    fecha_inicio timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    fecha_ultimo_acceso timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    duracion_segundos integer,
    activa boolean DEFAULT true
);


ALTER TABLE public.sesiones_usuario OWNER TO postgres;

--
-- TOC entry 260 (class 1259 OID 16945)
-- Name: sesiones_usuario_sesion_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.sesiones_usuario_sesion_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.sesiones_usuario_sesion_id_seq OWNER TO postgres;

--
-- TOC entry 5411 (class 0 OID 0)
-- Dependencies: 260
-- Name: sesiones_usuario_sesion_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.sesiones_usuario_sesion_id_seq OWNED BY public.sesiones_usuario.sesion_id;


--
-- TOC entry 221 (class 1259 OID 16566)
-- Name: usuarios; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuarios (
    usuario_id integer NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    nombre character varying(100) NOT NULL,
    apellido character varying(100) NOT NULL,
    fecha_nacimiento date NOT NULL,
    genero public.genero NOT NULL,
    nivel_actividad public.nivel_actividad DEFAULT 'MODERADO'::public.nivel_actividad NOT NULL,
    objetivo_peso numeric(5,2),
    objetivo_calorias integer,
    rol public.rol_usuario DEFAULT 'USUARIO'::public.rol_usuario NOT NULL,
    unidad_sistema public.unidad_sistema DEFAULT 'METRICO'::public.unidad_sistema,
    idioma_preferido character varying(5) DEFAULT 'es'::character varying,
    notificaciones_activas boolean DEFAULT true,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    ultima_actualizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    ultimo_acceso timestamp without time zone,
    CONSTRAINT edad_minima CHECK ((fecha_nacimiento <= (CURRENT_DATE - '13 years'::interval))),
    CONSTRAINT email_formato CHECK (((email)::text ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'::text)),
    CONSTRAINT objetivo_calorias_valido CHECK (((objetivo_calorias IS NULL) OR ((objetivo_calorias >= 1000) AND (objetivo_calorias <= 5000)))),
    CONSTRAINT objetivo_peso_valido CHECK (((objetivo_peso IS NULL) OR ((objetivo_peso >= (30)::numeric) AND (objetivo_peso <= (300)::numeric))))
);


ALTER TABLE public.usuarios OWNER TO postgres;

--
-- TOC entry 220 (class 1259 OID 16565)
-- Name: usuarios_usuario_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.usuarios_usuario_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.usuarios_usuario_id_seq OWNER TO postgres;

--
-- TOC entry 5412 (class 0 OID 0)
-- Dependencies: 220
-- Name: usuarios_usuario_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.usuarios_usuario_id_seq OWNED BY public.usuarios.usuario_id;


--
-- TOC entry 264 (class 1259 OID 17023)
-- Name: v_estadisticas_entrenamientos; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.v_estadisticas_entrenamientos AS
 SELECT usuario_id,
    count(*) AS total_entrenamientos,
    sum(duracion_real) AS minutos_totales,
    avg(duracion_real) AS duracion_promedio,
    sum(calorias_quemadas) AS calorias_totales,
    avg(rpe_general) AS rpe_promedio,
    max(fecha_entrenamiento) AS ultimo_entrenamiento,
    count(DISTINCT date(fecha_entrenamiento)) AS dias_entrenados
   FROM public.entrenamientos_completados
  GROUP BY usuario_id;


ALTER VIEW public.v_estadisticas_entrenamientos OWNER TO postgres;

--
-- TOC entry 263 (class 1259 OID 17018)
-- Name: v_progreso_hidratacion_diario; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.v_progreso_hidratacion_diario AS
 SELECT rh.usuario_id,
    rh.fecha_registro,
    sum(rh.cantidad_ml) AS total_consumido_ml,
    oh.objetivo_diario_ml,
    round((((sum(rh.cantidad_ml))::numeric * 100.0) / (oh.objetivo_diario_ml)::numeric), 2) AS porcentaje_cumplimiento,
    count(*) AS numero_registros,
    sum(
        CASE
            WHEN (rh.tipo_bebida = 'AGUA'::public.tipo_bebida) THEN rh.cantidad_ml
            ELSE 0
        END) AS agua_pura_ml
   FROM (public.registros_hidratacion rh
     JOIN public.objetivos_hidratacion oh ON ((rh.usuario_id = oh.usuario_id)))
  GROUP BY rh.usuario_id, rh.fecha_registro, oh.objetivo_diario_ml;


ALTER VIEW public.v_progreso_hidratacion_diario OWNER TO postgres;

--
-- TOC entry 262 (class 1259 OID 17014)
-- Name: v_resumen_nutricional_diario; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.v_resumen_nutricional_diario AS
 SELECT usuario_id,
    fecha_registro,
    count(*) AS total_alimentos,
    sum(calorias) AS calorias_totales,
    sum(proteinas) AS proteinas_totales,
    sum(carbohidratos) AS carbohidratos_totales,
    sum(grasas) AS grasas_totales,
    sum(fibra) AS fibra_total,
    sum(azucar) AS azucar_total,
    array_agg(DISTINCT tipo_comida ORDER BY tipo_comida) AS comidas_registradas
   FROM public.registros_alimentarios
  GROUP BY usuario_id, fecha_registro;


ALTER VIEW public.v_resumen_nutricional_diario OWNER TO postgres;

--
-- TOC entry 265 (class 1259 OID 17027)
-- Name: v_ultimos_biometricos; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.v_ultimos_biometricos AS
 SELECT hb1.usuario_id,
    hb1.peso AS peso_actual,
    hb1.imc AS imc_actual,
    hb1.porcentaje_grasa AS grasa_actual,
    hb1.fecha_registro AS fecha_actual,
    hb2.peso AS peso_anterior,
    hb2.fecha_registro AS fecha_anterior,
    round((hb1.peso - hb2.peso), 2) AS cambio_peso,
    round((((hb1.peso - hb2.peso) / hb2.peso) * (100)::numeric), 2) AS cambio_porcentaje
   FROM (public.historial_biometrico hb1
     LEFT JOIN LATERAL ( SELECT historial_biometrico.peso,
            historial_biometrico.fecha_registro
           FROM public.historial_biometrico
          WHERE ((historial_biometrico.usuario_id = hb1.usuario_id) AND (historial_biometrico.fecha_registro < hb1.fecha_registro))
          ORDER BY historial_biometrico.fecha_registro DESC
         LIMIT 1) hb2 ON (true))
  WHERE (hb1.biometrico_id IN ( SELECT max(historial_biometrico.biometrico_id) AS max
           FROM public.historial_biometrico
          GROUP BY historial_biometrico.usuario_id));


ALTER VIEW public.v_ultimos_biometricos OWNER TO postgres;

--
-- TOC entry 5027 (class 2604 OID 16789)
-- Name: alimentos_cache cache_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alimentos_cache ALTER COLUMN cache_id SET DEFAULT nextval('public.alimentos_cache_cache_id_seq'::regclass);


--
-- TOC entry 5023 (class 2604 OID 16770)
-- Name: alimentos_favoritos favorito_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alimentos_favoritos ALTER COLUMN favorito_id SET DEFAULT nextval('public.alimentos_favoritos_favorito_id_seq'::regclass);


--
-- TOC entry 5057 (class 2604 OID 16896)
-- Name: auditoria_sistema auditoria_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.auditoria_sistema ALTER COLUMN auditoria_id SET DEFAULT nextval('public.auditoria_sistema_auditoria_id_seq'::regclass);


--
-- TOC entry 5041 (class 2604 OID 16841)
-- Name: configuracion_recordatorios config_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.configuracion_recordatorios ALTER COLUMN config_id SET DEFAULT nextval('public.configuracion_recordatorios_config_id_seq'::regclass);


--
-- TOC entry 5053 (class 2604 OID 16882)
-- Name: ejercicios_cache cache_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ejercicios_cache ALTER COLUMN cache_id SET DEFAULT nextval('public.ejercicios_cache_cache_id_seq'::regclass);


--
-- TOC entry 5006 (class 2604 OID 16663)
-- Name: ejercicios_rutina ejercicio_rutina_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ejercicios_rutina ALTER COLUMN ejercicio_rutina_id SET DEFAULT nextval('public.ejercicios_rutina_ejercicio_rutina_id_seq'::regclass);


--
-- TOC entry 5009 (class 2604 OID 16682)
-- Name: entrenamientos_completados entrenamiento_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entrenamientos_completados ALTER COLUMN entrenamiento_id SET DEFAULT nextval('public.entrenamientos_completados_entrenamiento_id_seq'::regclass);


--
-- TOC entry 5011 (class 2604 OID 16705)
-- Name: entrenamientos_series serie_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entrenamientos_series ALTER COLUMN serie_id SET DEFAULT nextval('public.entrenamientos_series_serie_id_seq'::regclass);


--
-- TOC entry 5000 (class 2604 OID 16610)
-- Name: historial_biometrico biometrico_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historial_biometrico ALTER COLUMN biometrico_id SET DEFAULT nextval('public.historial_biometrico_biometrico_id_seq'::regclass);


--
-- TOC entry 5050 (class 2604 OID 16866)
-- Name: historial_recordatorios recordatorio_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historial_recordatorios ALTER COLUMN recordatorio_id SET DEFAULT nextval('public.historial_recordatorios_recordatorio_id_seq'::regclass);


--
-- TOC entry 5060 (class 2604 OID 16912)
-- Name: logros_usuario logro_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.logros_usuario ALTER COLUMN logro_id SET DEFAULT nextval('public.logros_usuario_logro_id_seq'::regclass);


--
-- TOC entry 5064 (class 2604 OID 16931)
-- Name: metas_personalizadas meta_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.metas_personalizadas ALTER COLUMN meta_id SET DEFAULT nextval('public.metas_personalizadas_meta_id_seq'::regclass);


--
-- TOC entry 5035 (class 2604 OID 16821)
-- Name: objetivos_hidratacion objetivo_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.objetivos_hidratacion ALTER COLUMN objetivo_id SET DEFAULT nextval('public.objetivos_hidratacion_objetivo_id_seq'::regclass);


--
-- TOC entry 5019 (class 2604 OID 16749)
-- Name: objetivos_nutricionales objetivo_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.objetivos_nutricionales ALTER COLUMN objetivo_id SET DEFAULT nextval('public.objetivos_nutricionales_objetivo_id_seq'::regclass);


--
-- TOC entry 4998 (class 2604 OID 16591)
-- Name: refresh_tokens token_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refresh_tokens ALTER COLUMN token_id SET DEFAULT nextval('public.refresh_tokens_token_id_seq'::regclass);


--
-- TOC entry 5014 (class 2604 OID 16728)
-- Name: registros_alimentarios registro_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registros_alimentarios ALTER COLUMN registro_id SET DEFAULT nextval('public.registros_alimentarios_registro_id_seq'::regclass);


--
-- TOC entry 5031 (class 2604 OID 16803)
-- Name: registros_hidratacion registro_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registros_hidratacion ALTER COLUMN registro_id SET DEFAULT nextval('public.registros_hidratacion_registro_id_seq'::regclass);


--
-- TOC entry 5002 (class 2604 OID 16629)
-- Name: rutinas rutina_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.rutinas ALTER COLUMN rutina_id SET DEFAULT nextval('public.rutinas_rutina_id_seq'::regclass);


--
-- TOC entry 5005 (class 2604 OID 16647)
-- Name: sesiones_rutina sesion_rutina_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sesiones_rutina ALTER COLUMN sesion_rutina_id SET DEFAULT nextval('public.sesiones_rutina_sesion_rutina_id_seq'::regclass);


--
-- TOC entry 5069 (class 2604 OID 16949)
-- Name: sesiones_usuario sesion_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sesiones_usuario ALTER COLUMN sesion_id SET DEFAULT nextval('public.sesiones_usuario_sesion_id_seq'::regclass);


--
-- TOC entry 4990 (class 2604 OID 16569)
-- Name: usuarios usuario_id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN usuario_id SET DEFAULT nextval('public.usuarios_usuario_id_seq'::regclass);


--
-- TOC entry 5157 (class 2606 OID 16796)
-- Name: alimentos_cache alimentos_cache_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alimentos_cache
    ADD CONSTRAINT alimentos_cache_pkey PRIMARY KEY (cache_id);


--
-- TOC entry 5152 (class 2606 OID 16777)
-- Name: alimentos_favoritos alimentos_favoritos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alimentos_favoritos
    ADD CONSTRAINT alimentos_favoritos_pkey PRIMARY KEY (favorito_id);


--
-- TOC entry 5187 (class 2606 OID 16902)
-- Name: auditoria_sistema auditoria_sistema_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.auditoria_sistema
    ADD CONSTRAINT auditoria_sistema_pkey PRIMARY KEY (auditoria_id);


--
-- TOC entry 5172 (class 2606 OID 16854)
-- Name: configuracion_recordatorios configuracion_recordatorios_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.configuracion_recordatorios
    ADD CONSTRAINT configuracion_recordatorios_pkey PRIMARY KEY (config_id);


--
-- TOC entry 5180 (class 2606 OID 16891)
-- Name: ejercicios_cache ejercicios_cache_api_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ejercicios_cache
    ADD CONSTRAINT ejercicios_cache_api_id_key UNIQUE (api_id);


--
-- TOC entry 5182 (class 2606 OID 16889)
-- Name: ejercicios_cache ejercicios_cache_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ejercicios_cache
    ADD CONSTRAINT ejercicios_cache_pkey PRIMARY KEY (cache_id);


--
-- TOC entry 5132 (class 2606 OID 16672)
-- Name: ejercicios_rutina ejercicios_rutina_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ejercicios_rutina
    ADD CONSTRAINT ejercicios_rutina_pkey PRIMARY KEY (ejercicio_rutina_id);


--
-- TOC entry 5135 (class 2606 OID 16690)
-- Name: entrenamientos_completados entrenamientos_completados_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entrenamientos_completados
    ADD CONSTRAINT entrenamientos_completados_pkey PRIMARY KEY (entrenamiento_id);


--
-- TOC entry 5139 (class 2606 OID 16713)
-- Name: entrenamientos_series entrenamientos_series_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entrenamientos_series
    ADD CONSTRAINT entrenamientos_series_pkey PRIMARY KEY (serie_id);


--
-- TOC entry 5121 (class 2606 OID 16619)
-- Name: historial_biometrico historial_biometrico_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historial_biometrico
    ADD CONSTRAINT historial_biometrico_pkey PRIMARY KEY (biometrico_id);


--
-- TOC entry 5176 (class 2606 OID 16872)
-- Name: historial_recordatorios historial_recordatorios_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historial_recordatorios
    ADD CONSTRAINT historial_recordatorios_pkey PRIMARY KEY (recordatorio_id);


--
-- TOC entry 5196 (class 2606 OID 16919)
-- Name: logros_usuario logros_usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.logros_usuario
    ADD CONSTRAINT logros_usuario_pkey PRIMARY KEY (logro_id);


--
-- TOC entry 5201 (class 2606 OID 16939)
-- Name: metas_personalizadas metas_personalizadas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.metas_personalizadas
    ADD CONSTRAINT metas_personalizadas_pkey PRIMARY KEY (meta_id);


--
-- TOC entry 5168 (class 2606 OID 16829)
-- Name: objetivos_hidratacion objetivos_hidratacion_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.objetivos_hidratacion
    ADD CONSTRAINT objetivos_hidratacion_pkey PRIMARY KEY (objetivo_id);


--
-- TOC entry 5170 (class 2606 OID 16831)
-- Name: objetivos_hidratacion objetivos_hidratacion_usuario_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.objetivos_hidratacion
    ADD CONSTRAINT objetivos_hidratacion_usuario_id_key UNIQUE (usuario_id);


--
-- TOC entry 5148 (class 2606 OID 16758)
-- Name: objetivos_nutricionales objetivos_nutricionales_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.objetivos_nutricionales
    ADD CONSTRAINT objetivos_nutricionales_pkey PRIMARY KEY (objetivo_id);


--
-- TOC entry 5150 (class 2606 OID 16760)
-- Name: objetivos_nutricionales objetivos_nutricionales_usuario_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.objetivos_nutricionales
    ADD CONSTRAINT objetivos_nutricionales_usuario_id_key UNIQUE (usuario_id);


--
-- TOC entry 5115 (class 2606 OID 16596)
-- Name: refresh_tokens refresh_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_pkey PRIMARY KEY (token_id);


--
-- TOC entry 5117 (class 2606 OID 16598)
-- Name: refresh_tokens refresh_tokens_token_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_token_key UNIQUE (token);


--
-- TOC entry 5146 (class 2606 OID 16739)
-- Name: registros_alimentarios registros_alimentarios_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registros_alimentarios
    ADD CONSTRAINT registros_alimentarios_pkey PRIMARY KEY (registro_id);


--
-- TOC entry 5166 (class 2606 OID 16811)
-- Name: registros_hidratacion registros_hidratacion_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registros_hidratacion
    ADD CONSTRAINT registros_hidratacion_pkey PRIMARY KEY (registro_id);


--
-- TOC entry 5127 (class 2606 OID 16637)
-- Name: rutinas rutinas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.rutinas
    ADD CONSTRAINT rutinas_pkey PRIMARY KEY (rutina_id);


--
-- TOC entry 5130 (class 2606 OID 16653)
-- Name: sesiones_rutina sesiones_rutina_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sesiones_rutina
    ADD CONSTRAINT sesiones_rutina_pkey PRIMARY KEY (sesion_rutina_id);


--
-- TOC entry 5205 (class 2606 OID 16957)
-- Name: sesiones_usuario sesiones_usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sesiones_usuario
    ADD CONSTRAINT sesiones_usuario_pkey PRIMARY KEY (sesion_id);


--
-- TOC entry 5162 (class 2606 OID 16798)
-- Name: alimentos_cache un_alimento_por_api; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alimentos_cache
    ADD CONSTRAINT un_alimento_por_api UNIQUE (api_id, api_origen);


--
-- TOC entry 5155 (class 2606 OID 16779)
-- Name: alimentos_favoritos un_favorito_por_usuario; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alimentos_favoritos
    ADD CONSTRAINT un_favorito_por_usuario UNIQUE (usuario_id, nombre_alimento);


--
-- TOC entry 5198 (class 2606 OID 16921)
-- Name: logros_usuario un_logro_por_usuario; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.logros_usuario
    ADD CONSTRAINT un_logro_por_usuario UNIQUE (usuario_id, codigo_logro);


--
-- TOC entry 5174 (class 2606 OID 16856)
-- Name: configuracion_recordatorios un_tipo_por_usuario; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.configuracion_recordatorios
    ADD CONSTRAINT un_tipo_por_usuario UNIQUE (usuario_id, tipo_recordatorio);


--
-- TOC entry 5119 (class 2606 OID 16600)
-- Name: refresh_tokens un_usuario_un_token; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT un_usuario_un_token UNIQUE (usuario_id);


--
-- TOC entry 5108 (class 2606 OID 16586)
-- Name: usuarios usuarios_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_email_key UNIQUE (email);


--
-- TOC entry 5110 (class 2606 OID 16584)
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (usuario_id);


--
-- TOC entry 5142 (class 1259 OID 16979)
-- Name: idx_alimentarios_fecha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_alimentarios_fecha ON public.registros_alimentarios USING btree (fecha_registro DESC);


--
-- TOC entry 5143 (class 1259 OID 16978)
-- Name: idx_alimentarios_tipo_comida; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_alimentarios_tipo_comida ON public.registros_alimentarios USING btree (tipo_comida);


--
-- TOC entry 5144 (class 1259 OID 16977)
-- Name: idx_alimentarios_usuario_fecha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_alimentarios_usuario_fecha ON public.registros_alimentarios USING btree (usuario_id, fecha_registro DESC);


--
-- TOC entry 5158 (class 1259 OID 16982)
-- Name: idx_alimentos_cache_api; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_alimentos_cache_api ON public.alimentos_cache USING btree (api_id, api_origen);


--
-- TOC entry 5159 (class 1259 OID 16981)
-- Name: idx_alimentos_cache_nombre; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_alimentos_cache_nombre ON public.alimentos_cache USING gin (nombre public.gin_trgm_ops);


--
-- TOC entry 5160 (class 1259 OID 16983)
-- Name: idx_alimentos_cache_popularidad; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_alimentos_cache_popularidad ON public.alimentos_cache USING btree (popularidad DESC);


--
-- TOC entry 5188 (class 1259 OID 16993)
-- Name: idx_auditoria_accion; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_auditoria_accion ON public.auditoria_sistema USING btree (accion);


--
-- TOC entry 5189 (class 1259 OID 16995)
-- Name: idx_auditoria_criticidad; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_auditoria_criticidad ON public.auditoria_sistema USING btree (nivel_criticidad, fecha_accion DESC);


--
-- TOC entry 5190 (class 1259 OID 16992)
-- Name: idx_auditoria_fecha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_auditoria_fecha ON public.auditoria_sistema USING btree (fecha_accion DESC);


--
-- TOC entry 5191 (class 1259 OID 16994)
-- Name: idx_auditoria_tabla; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_auditoria_tabla ON public.auditoria_sistema USING btree (tabla_afectada);


--
-- TOC entry 5192 (class 1259 OID 16991)
-- Name: idx_auditoria_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_auditoria_usuario ON public.auditoria_sistema USING btree (usuario_id, fecha_accion DESC);


--
-- TOC entry 5122 (class 1259 OID 16968)
-- Name: idx_biometrico_fecha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_biometrico_fecha ON public.historial_biometrico USING btree (fecha_registro DESC);


--
-- TOC entry 5123 (class 1259 OID 16967)
-- Name: idx_biometrico_usuario_fecha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_biometrico_usuario_fecha ON public.historial_biometrico USING btree (usuario_id, fecha_registro DESC);


--
-- TOC entry 5183 (class 1259 OID 16990)
-- Name: idx_ejercicios_equipamiento; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ejercicios_equipamiento ON public.ejercicios_cache USING btree (equipamiento);


--
-- TOC entry 5184 (class 1259 OID 16989)
-- Name: idx_ejercicios_grupo; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ejercicios_grupo ON public.ejercicios_cache USING btree (grupo_muscular);


--
-- TOC entry 5185 (class 1259 OID 16988)
-- Name: idx_ejercicios_nombre; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ejercicios_nombre ON public.ejercicios_cache USING gin (nombre public.gin_trgm_ops);


--
-- TOC entry 5133 (class 1259 OID 16972)
-- Name: idx_ejercicios_sesion; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ejercicios_sesion ON public.ejercicios_rutina USING btree (sesion_rutina_id, orden_ejecucion);


--
-- TOC entry 5136 (class 1259 OID 16974)
-- Name: idx_entrenamientos_sesion; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_entrenamientos_sesion ON public.entrenamientos_completados USING btree (sesion_rutina_id);


--
-- TOC entry 5137 (class 1259 OID 16973)
-- Name: idx_entrenamientos_usuario_fecha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_entrenamientos_usuario_fecha ON public.entrenamientos_completados USING btree (usuario_id, fecha_entrenamiento DESC);


--
-- TOC entry 5153 (class 1259 OID 16980)
-- Name: idx_favoritos_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_favoritos_usuario ON public.alimentos_favoritos USING btree (usuario_id, veces_usado DESC);


--
-- TOC entry 5163 (class 1259 OID 16985)
-- Name: idx_hidratacion_fecha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_hidratacion_fecha ON public.registros_hidratacion USING btree (fecha_registro DESC);


--
-- TOC entry 5164 (class 1259 OID 16984)
-- Name: idx_hidratacion_usuario_fecha; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_hidratacion_usuario_fecha ON public.registros_hidratacion USING btree (usuario_id, fecha_registro DESC);


--
-- TOC entry 5193 (class 1259 OID 16997)
-- Name: idx_logros_categoria; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_logros_categoria ON public.logros_usuario USING btree (categoria);


--
-- TOC entry 5194 (class 1259 OID 16996)
-- Name: idx_logros_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_logros_usuario ON public.logros_usuario USING btree (usuario_id, fecha_obtenido DESC);


--
-- TOC entry 5199 (class 1259 OID 16998)
-- Name: idx_metas_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_metas_usuario ON public.metas_personalizadas USING btree (usuario_id, completada);


--
-- TOC entry 5177 (class 1259 OID 16987)
-- Name: idx_recordatorios_estado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_recordatorios_estado ON public.historial_recordatorios USING btree (estado);


--
-- TOC entry 5178 (class 1259 OID 16986)
-- Name: idx_recordatorios_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_recordatorios_usuario ON public.historial_recordatorios USING btree (usuario_id, fecha_envio DESC);


--
-- TOC entry 5111 (class 1259 OID 16966)
-- Name: idx_refresh_tokens_expiracion; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_refresh_tokens_expiracion ON public.refresh_tokens USING btree (expira_en);


--
-- TOC entry 5112 (class 1259 OID 16965)
-- Name: idx_refresh_tokens_token; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_refresh_tokens_token ON public.refresh_tokens USING btree (token);


--
-- TOC entry 5113 (class 1259 OID 16964)
-- Name: idx_refresh_tokens_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_refresh_tokens_usuario ON public.refresh_tokens USING btree (usuario_id);


--
-- TOC entry 5124 (class 1259 OID 16970)
-- Name: idx_rutinas_tipo_plan; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_rutinas_tipo_plan ON public.rutinas USING btree (tipo_plan);


--
-- TOC entry 5125 (class 1259 OID 16969)
-- Name: idx_rutinas_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_rutinas_usuario ON public.rutinas USING btree (usuario_id, activa);


--
-- TOC entry 5140 (class 1259 OID 16976)
-- Name: idx_series_ejercicio; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_series_ejercicio ON public.entrenamientos_series USING btree (ejercicio_rutina_id, "timestamp" DESC);


--
-- TOC entry 5141 (class 1259 OID 16975)
-- Name: idx_series_entrenamiento; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_series_entrenamiento ON public.entrenamientos_series USING btree (entrenamiento_id);


--
-- TOC entry 5202 (class 1259 OID 17000)
-- Name: idx_sesiones_activas; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sesiones_activas ON public.sesiones_usuario USING btree (activa, fecha_ultimo_acceso DESC);


--
-- TOC entry 5128 (class 1259 OID 16971)
-- Name: idx_sesiones_rutina; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sesiones_rutina ON public.sesiones_rutina USING btree (rutina_id, dia_semana);


--
-- TOC entry 5203 (class 1259 OID 16999)
-- Name: idx_sesiones_usuario; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sesiones_usuario ON public.sesiones_usuario USING btree (usuario_id, fecha_inicio DESC);


--
-- TOC entry 5106 (class 1259 OID 16963)
-- Name: idx_usuarios_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_usuarios_email ON public.usuarios USING btree (email);


--
-- TOC entry 5233 (class 2620 OID 17005)
-- Name: configuracion_recordatorios trigger_actualizar_configuracion_recordatorios; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trigger_actualizar_configuracion_recordatorios BEFORE UPDATE ON public.configuracion_recordatorios FOR EACH ROW EXECUTE FUNCTION public.actualizar_timestamp();


--
-- TOC entry 5232 (class 2620 OID 17004)
-- Name: objetivos_hidratacion trigger_actualizar_objetivos_hidratacion; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trigger_actualizar_objetivos_hidratacion BEFORE UPDATE ON public.objetivos_hidratacion FOR EACH ROW EXECUTE FUNCTION public.actualizar_timestamp();


--
-- TOC entry 5230 (class 2620 OID 17003)
-- Name: objetivos_nutricionales trigger_actualizar_objetivos_nutricionales; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trigger_actualizar_objetivos_nutricionales BEFORE UPDATE ON public.objetivos_nutricionales FOR EACH ROW EXECUTE FUNCTION public.actualizar_timestamp();


--
-- TOC entry 5226 (class 2620 OID 17002)
-- Name: usuarios trigger_actualizar_usuarios; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trigger_actualizar_usuarios BEFORE UPDATE ON public.usuarios FOR EACH ROW EXECUTE FUNCTION public.actualizar_timestamp();


--
-- TOC entry 5231 (class 2620 OID 17007)
-- Name: objetivos_nutricionales trigger_calcular_porcentajes; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trigger_calcular_porcentajes BEFORE INSERT OR UPDATE ON public.objetivos_nutricionales FOR EACH ROW EXECUTE FUNCTION public.calcular_porcentajes_macros();


--
-- TOC entry 5227 (class 2620 OID 17009)
-- Name: rutinas trigger_desactivar_rutinas; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trigger_desactivar_rutinas BEFORE INSERT OR UPDATE ON public.rutinas FOR EACH ROW EXECUTE FUNCTION public.desactivar_rutinas_anteriores();


--
-- TOC entry 5228 (class 2620 OID 17011)
-- Name: registros_alimentarios trigger_popularidad_alimento; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trigger_popularidad_alimento AFTER INSERT ON public.registros_alimentarios FOR EACH ROW EXECUTE FUNCTION public.incrementar_popularidad_alimento();


--
-- TOC entry 5229 (class 2620 OID 17013)
-- Name: registros_alimentarios trigger_uso_favorito; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trigger_uso_favorito AFTER INSERT ON public.registros_alimentarios FOR EACH ROW EXECUTE FUNCTION public.incrementar_uso_favorito();


--
-- TOC entry 5217 (class 2606 OID 16780)
-- Name: alimentos_favoritos alimentos_favoritos_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alimentos_favoritos
    ADD CONSTRAINT alimentos_favoritos_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE CASCADE;


--
-- TOC entry 5222 (class 2606 OID 16903)
-- Name: auditoria_sistema auditoria_sistema_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.auditoria_sistema
    ADD CONSTRAINT auditoria_sistema_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE SET NULL;


--
-- TOC entry 5220 (class 2606 OID 16857)
-- Name: configuracion_recordatorios configuracion_recordatorios_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.configuracion_recordatorios
    ADD CONSTRAINT configuracion_recordatorios_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE CASCADE;


--
-- TOC entry 5210 (class 2606 OID 16673)
-- Name: ejercicios_rutina ejercicios_rutina_sesion_rutina_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ejercicios_rutina
    ADD CONSTRAINT ejercicios_rutina_sesion_rutina_id_fkey FOREIGN KEY (sesion_rutina_id) REFERENCES public.sesiones_rutina(sesion_rutina_id) ON DELETE CASCADE;


--
-- TOC entry 5211 (class 2606 OID 16696)
-- Name: entrenamientos_completados entrenamientos_completados_sesion_rutina_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entrenamientos_completados
    ADD CONSTRAINT entrenamientos_completados_sesion_rutina_id_fkey FOREIGN KEY (sesion_rutina_id) REFERENCES public.sesiones_rutina(sesion_rutina_id) ON DELETE SET NULL;


--
-- TOC entry 5212 (class 2606 OID 16691)
-- Name: entrenamientos_completados entrenamientos_completados_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entrenamientos_completados
    ADD CONSTRAINT entrenamientos_completados_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE CASCADE;


--
-- TOC entry 5213 (class 2606 OID 16719)
-- Name: entrenamientos_series entrenamientos_series_ejercicio_rutina_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entrenamientos_series
    ADD CONSTRAINT entrenamientos_series_ejercicio_rutina_id_fkey FOREIGN KEY (ejercicio_rutina_id) REFERENCES public.ejercicios_rutina(ejercicio_rutina_id) ON DELETE CASCADE;


--
-- TOC entry 5214 (class 2606 OID 16714)
-- Name: entrenamientos_series entrenamientos_series_entrenamiento_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.entrenamientos_series
    ADD CONSTRAINT entrenamientos_series_entrenamiento_id_fkey FOREIGN KEY (entrenamiento_id) REFERENCES public.entrenamientos_completados(entrenamiento_id) ON DELETE CASCADE;


--
-- TOC entry 5207 (class 2606 OID 16620)
-- Name: historial_biometrico historial_biometrico_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historial_biometrico
    ADD CONSTRAINT historial_biometrico_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE CASCADE;


--
-- TOC entry 5221 (class 2606 OID 16873)
-- Name: historial_recordatorios historial_recordatorios_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.historial_recordatorios
    ADD CONSTRAINT historial_recordatorios_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE CASCADE;


--
-- TOC entry 5223 (class 2606 OID 16922)
-- Name: logros_usuario logros_usuario_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.logros_usuario
    ADD CONSTRAINT logros_usuario_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE CASCADE;


--
-- TOC entry 5224 (class 2606 OID 16940)
-- Name: metas_personalizadas metas_personalizadas_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.metas_personalizadas
    ADD CONSTRAINT metas_personalizadas_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE CASCADE;


--
-- TOC entry 5219 (class 2606 OID 16832)
-- Name: objetivos_hidratacion objetivos_hidratacion_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.objetivos_hidratacion
    ADD CONSTRAINT objetivos_hidratacion_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE CASCADE;


--
-- TOC entry 5216 (class 2606 OID 16761)
-- Name: objetivos_nutricionales objetivos_nutricionales_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.objetivos_nutricionales
    ADD CONSTRAINT objetivos_nutricionales_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE CASCADE;


--
-- TOC entry 5206 (class 2606 OID 16601)
-- Name: refresh_tokens refresh_tokens_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refresh_tokens
    ADD CONSTRAINT refresh_tokens_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE CASCADE;


--
-- TOC entry 5215 (class 2606 OID 16740)
-- Name: registros_alimentarios registros_alimentarios_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registros_alimentarios
    ADD CONSTRAINT registros_alimentarios_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE CASCADE;


--
-- TOC entry 5218 (class 2606 OID 16812)
-- Name: registros_hidratacion registros_hidratacion_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.registros_hidratacion
    ADD CONSTRAINT registros_hidratacion_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE CASCADE;


--
-- TOC entry 5208 (class 2606 OID 16638)
-- Name: rutinas rutinas_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.rutinas
    ADD CONSTRAINT rutinas_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE CASCADE;


--
-- TOC entry 5209 (class 2606 OID 16654)
-- Name: sesiones_rutina sesiones_rutina_rutina_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sesiones_rutina
    ADD CONSTRAINT sesiones_rutina_rutina_id_fkey FOREIGN KEY (rutina_id) REFERENCES public.rutinas(rutina_id) ON DELETE CASCADE;


--
-- TOC entry 5225 (class 2606 OID 16958)
-- Name: sesiones_usuario sesiones_usuario_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sesiones_usuario
    ADD CONSTRAINT sesiones_usuario_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(usuario_id) ON DELETE CASCADE;


-- Completed on 2026-04-11 13:49:58

--
-- PostgreSQL database dump complete
--

\unrestrict 4Xcknh71oX1fdzSWNE8AV6szIosKiw5btEDcGmqfXIkdxclYJAt3YpHG4K8lEX3

