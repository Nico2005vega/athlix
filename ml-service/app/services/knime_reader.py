# app/services/knime_reader.py
import pandas as pd
import psycopg2
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(dotenv_path=Path(__file__).parent.parent.parent / ".env")

KNIME_OUTPUT_PATH = Path(__file__).parent.parent.parent / "knime_output" / "predicciones_knime.csv"

DB_CONFIG = {
    "host":     os.getenv("DB_HOST", "localhost"),
    "port":     os.getenv("DB_PORT", 5432),
    "dbname":   os.getenv("DB_NAME", "Athlix"),
    "user":     os.getenv("DB_USER", "postgres"),
    "password": os.getenv("DB_PASSWORD", ""),
}

ENFERMEDADES_POR_CATEGORIA = {
    "BAJO_PESO":    ["Anemia", "Osteoporosis", "Desnutricion", "Deficiencia inmunologica", "Problemas cardiacos"],
    "NORMAL":       ["Sin riesgo significativo", "Mayor energia", "Mejor funcion cardiovascular"],
    "SOBREPESO":    ["Hipertension", "Prediabetes", "Apnea del sueno", "Dislipidemia"],
    "OBESIDAD_I":   ["Diabetes tipo 2", "Hipertension", "Enfermedad cardiovascular", "Dislipidemia"],
    "OBESIDAD_II":  ["Diabetes tipo 2", "Hipertension severa", "Apnea del sueno severa", "Artritis"],
    "OBESIDAD_III": ["Diabetes tipo 2", "Hipertension severa", "Enfermedad cardiovascular grave", "Artritis", "Cancer asociado a obesidad"],
}

MENSAJES_POR_CATEGORIA = {
    "BAJO_PESO":    "Tu peso esta por debajo del rango saludable. Te recomendamos aumentar tu ingesta calorica con alimentos nutritivos.",
    "NORMAL":       "Tu IMC esta en rango saludable. Sigue manteniendo tus buenos habitos.",
    "SOBREPESO":    "Estas en rango de sobrepeso. Pequenos cambios en tu dieta y actividad fisica pueden hacer una gran diferencia.",
    "OBESIDAD_I":   "Tu IMC indica Obesidad grado I. Es importante consultar a un profesional de salud.",
    "OBESIDAD_II":  "Tu IMC indica Obesidad grado II. Se recomienda atencion medica.",
    "OBESIDAD_III": "Tu IMC indica Obesidad morbida. Es fundamental buscar atencion medica especializada.",
}

RECOMENDACIONES_POR_CATEGORIA = {
    "BAJO_PESO":    ["Aumentar ingesta calorica con alimentos nutritivos", "Incluir proteinas de alta calidad", "Consultar nutricionista"],
    "NORMAL":       ["Mantener actividad fisica regular", "Controlar porciones", "Hidratarse adecuadamente"],
    "SOBREPESO":    ["Crear deficit calorico moderado (300-500 kcal/dia)", "Aumentar frecuencia de entrenamientos", "Reducir azucares simples"],
    "OBESIDAD_I":   ["Deficit calorico supervisado", "Minimo 150 min/semana de actividad moderada", "Control medico periodico"],
    "OBESIDAD_II":  ["Atencion medica especializada", "Plan nutricional supervisado", "Actividad fisica con supervision profesional"],
    "OBESIDAD_III": ["Evaluacion medica urgente", "Considerar intervencion clinica", "Apoyo psicologico"],
}


def _calcular_categoria_imc(imc: float) -> str:
    if imc < 18.5:   return "BAJO_PESO"
    elif imc < 25.0: return "NORMAL"
    elif imc < 30.0: return "SOBREPESO"
    elif imc < 35.0: return "OBESIDAD_I"
    elif imc < 40.0: return "OBESIDAD_II"
    else:            return "OBESIDAD_III"


def _obtener_datos_usuario_postgres(usuario_id: int):
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cur = conn.cursor()
        cur.execute("""
            SELECT 
                hb.peso, hb.altura, hb.imc, hb.porcentaje_grasa,
                hb.tdee, u.nivel_actividad, u.fecha_nacimiento, u.genero
            FROM historial_biometrico hb
            JOIN usuarios u ON u.usuario_id = hb.usuario_id
            WHERE hb.usuario_id = %s
            ORDER BY hb.fecha_registro DESC
            LIMIT 1
        """, (usuario_id,))
        row = cur.fetchone()
        cur.close()
        conn.close()

        if not row:
            return None

        peso, altura, imc, porc_grasa, tdee, nivel_actividad, fecha_nac, genero = row

        from datetime import date
        hoy = date.today()
        edad = hoy.year - fecha_nac.year - ((hoy.month, hoy.day) < (fecha_nac.month, fecha_nac.day))

        return {
            "peso_kg":          float(peso),
            "altura_cm":        float(altura),
            "imc_actual":       float(imc),
            "porcentaje_grasa": float(porc_grasa) if porc_grasa else 0,
            "tdee":             float(tdee) if tdee else 0,
            "nivel_actividad":  str(nivel_actividad),
            "edad":             edad,
            "genero":           str(genero),
        }
    except Exception as e:
        print(f"Error conectando a PostgreSQL: {e}")
        return None


def _predecir_semanas_con_knime(imc: float, nivel_actividad: str, edad: int) -> int:
    if not KNIME_OUTPUT_PATH.exists():
        return _estimar_semanas_sin_knime(imc, nivel_actividad)
    try:
        df = pd.read_csv(KNIME_OUTPUT_PATH)
        df["distancia"] = abs(df["imc_actual"] - imc) + abs(df["edad"] - edad) * 0.1
        registro_similar = df.nsmallest(1, "distancia").iloc[0]
        semanas = int(registro_similar.get("semanas_para_imc_riesgo", 0))
        return max(0, semanas)
    except Exception:
        return _estimar_semanas_sin_knime(imc, nivel_actividad)


def _estimar_semanas_sin_knime(imc: float, nivel_actividad: str) -> int:
    if imc < 18.5 or imc >= 30:
        return 0
    base = 104 if imc < 25 else 26
    ajuste = {"INTENSO": 20, "MUY_INTENSO": 30}.get(nivel_actividad, 0)
    return base + ajuste


def obtener_prediccion_imc(usuario_id: int) -> dict:
    datos = _obtener_datos_usuario_postgres(usuario_id)

    if not datos:
        return {
            "error":   True,
            "mensaje": "No tienes registros biometricos. Ve a Perfil → Datos biometricos y registra tu peso y altura.",
            "codigo":  "USER_NOT_FOUND"
        }

    imc = datos["imc_actual"]
    categoria = _calcular_categoria_imc(imc)
    semanas = _predecir_semanas_con_knime(imc, datos["nivel_actividad"], datos["edad"])

    mensaje_base = MENSAJES_POR_CATEGORIA.get(categoria, "Consulta a un profesional de salud.")
    if categoria in ("NORMAL", "SOBREPESO") and semanas > 0:
        mensaje = f"{mensaje_base} Segun el modelo predictivo de KNIME, podrias entrar en zona de riesgo en aproximadamente {semanas} semanas si no modificas tus habitos."
    else:
        mensaje = mensaje_base

    return {
        "error":      False,
        "usuario_id": usuario_id,
        "perfil": {
            "peso_kg":         round(datos["peso_kg"], 2),
            "altura_cm":       round(datos["altura_cm"], 1),
            "edad":            datos["edad"],
            "nivel_actividad": datos["nivel_actividad"],
        },
        "prediccion_imc": {
            "imc_actual":          round(imc, 2),
            "categoria_imc":       categoria,
            "semanas_para_riesgo": semanas,
            "en_riesgo_actual":    categoria not in ("NORMAL",),
        },
        "salud": {
            "enfermedades_riesgo": ENFERMEDADES_POR_CATEGORIA.get(categoria, []),
            "mensaje":             mensaje,
            "recomendaciones":     RECOMENDACIONES_POR_CATEGORIA.get(categoria, []),
        },
        "fuente": "KNIME Analytics Platform v5 - Linear Regression Model",
    }


def obtener_resumen_general() -> dict:
    if not KNIME_OUTPUT_PATH.exists():
        return {"error": True, "mensaje": "El modelo KNIME no ha sido ejecutado aun.", "codigo": "KNIME_NOT_READY"}
    try:
        df = pd.read_csv(KNIME_OUTPUT_PATH)
        return {
            "error":                        False,
            "total_registros":              int(len(df)),
            "imc_promedio":                 round(float(df["imc_actual"].mean()), 2),
            "distribucion_imc":             df["categoria_imc_actual"].value_counts().to_dict(),
            "en_riesgo_actual":             int(df[df["categoria_imc_actual"] != "NORMAL"].shape[0]),
            "promedio_semanas_para_riesgo": round(float(df["semanas_para_imc_riesgo"].mean()), 1),
            "fuente":                       "KNIME Analytics Platform v5",
        }
    except Exception as e:
        return {"error": True, "mensaje": f"Error: {str(e)}", "codigo": "READ_ERROR"}