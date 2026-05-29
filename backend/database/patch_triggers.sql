-- =============================================
-- PATCH: Corregir triggers incompatibles
-- Problema: actualizar_timestamp() usa NEW.ultima_actualizacion
--           pero objetivos_nutricionales, objetivos_hidratacion y
--           configuracion_recordatorios tienen fecha_actualizacion
-- =============================================

-- 1. Nueva función para tablas con fecha_actualizacion
CREATE OR REPLACE FUNCTION actualizar_fecha_actualizacion()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.fecha_actualizacion = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

-- 2. Reasignar trigger de objetivos_nutricionales
DROP TRIGGER IF EXISTS trigger_actualizar_objetivos_nutricionales ON objetivos_nutricionales;
CREATE TRIGGER trigger_actualizar_objetivos_nutricionales
    BEFORE UPDATE ON objetivos_nutricionales
    FOR EACH ROW EXECUTE FUNCTION actualizar_fecha_actualizacion();

-- 3. Reasignar trigger de objetivos_hidratacion
DROP TRIGGER IF EXISTS trigger_actualizar_objetivos_hidratacion ON objetivos_hidratacion;
CREATE TRIGGER trigger_actualizar_objetivos_hidratacion
    BEFORE UPDATE ON objetivos_hidratacion
    FOR EACH ROW EXECUTE FUNCTION actualizar_fecha_actualizacion();

-- 4. Reasignar trigger de configuracion_recordatorios
DROP TRIGGER IF EXISTS trigger_actualizar_configuracion_recordatorios ON configuracion_recordatorios;
CREATE TRIGGER trigger_actualizar_configuracion_recordatorios
    BEFORE UPDATE ON configuracion_recordatorios
    FOR EACH ROW EXECUTE FUNCTION actualizar_fecha_actualizacion();

-- 5. Agregar columna popularidad a alimentos_cache si no existe
ALTER TABLE alimentos_cache
    ADD COLUMN IF NOT EXISTS popularidad INTEGER DEFAULT 0;

-- 6. Agregar columnas de porcentajes a objetivos_nutricionales si no existen
--    (requeridas por trigger calcular_porcentajes_macros)
ALTER TABLE objetivos_nutricionales
    ADD COLUMN IF NOT EXISTS porcentaje_proteinas DECIMAL(5,2),
    ADD COLUMN IF NOT EXISTS porcentaje_carbohidratos DECIMAL(5,2),
    ADD COLUMN IF NOT EXISTS porcentaje_grasas DECIMAL(5,2);

-- 7. Verificar que el trigger de usuarios sigue usando actualizar_timestamp
--    (usuarios SI tiene ultima_actualizacion - no cambiar)

SELECT 'Patch aplicado correctamente' AS resultado;
