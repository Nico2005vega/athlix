# app/services/prediccion_service.py
import numpy as np
from scipy import stats
from typing import Dict

from app.models.regresion_lineal import RegresionLineal


class PrediccionService:
    def __init__(self, biometrico_repository):
        self.biometrico_repo = biometrico_repository

    def predecir_peso_futuro(self, usuario_id: int, dias: int = 30) -> Dict:
        """
        Predecir el peso del usuario en N dias usando regresion lineal (RF-11).
        Incluye intervalo de confianza al 80% (IEEE 830).
        """
        historial = self.biometrico_repo.obtener_historial(usuario_id)

        if len(historial) < 3:
            raise ValueError(
                f"Se necesitan al menos 3 registros para prediccion. "
                f"Tienes {len(historial)} registros."
            )

        # Preparar datos
        fecha_inicial = historial[0]['fecha_registro']
        fechas = [(r['fecha_registro'] - fecha_inicial).days for r in historial]
        pesos  = [float(r['peso']) for r in historial]

        # ✅ Validar que los registros sean de días distintos
        dias_unicos = len(set(fechas))
        if dias_unicos < 2:
            raise ValueError(
                "Los registros deben ser de al menos 2 días distintos para generar una proyección. "
                "Registra tu peso en días diferentes."
            )

        X = np.array(fechas).reshape(-1, 1)
        y = np.array(pesos)
        n = len(pesos)

        # Entrenar modelo
        modelo = RegresionLineal()
        modelo.entrenar(X, y)

        # Confianza (R2)
        r2 = modelo.r2_score(X, y)
        confianza = max(0.0, min(r2 * 100, 100.0))

        # Prediccion puntual
        dia_futuro      = fechas[-1] + dias
        peso_predicho   = modelo.predecir(dia_futuro)
        peso_actual     = pesos[-1]
        cambio_estimado = peso_predicho - peso_actual

        # Intervalo de confianza al 80%
        y_pred_train = np.array([modelo.predecir(x) for x in fechas])
        residuos     = y - y_pred_train
        s2           = np.sum(residuos ** 2) / max(n - 2, 1)
        s            = np.sqrt(s2)

        x_mean = np.mean(fechas)
        Sxx    = np.sum((np.array(fechas) - x_mean) ** 2)

        # ✅ Sxx=0 significa todos los registros son del mismo día
        if Sxx == 0:
            raise ValueError(
                "Los registros deben ser de días distintos para generar una proyección."
            )

        se_pred   = s * np.sqrt(1 + 1/n + (dia_futuro - x_mean)**2 / Sxx)
        t_critico = stats.t.ppf(0.90, df=max(n - 2, 1))

        limite_inferior = round(peso_predicho - t_critico * se_pred, 2)
        limite_superior = round(peso_predicho + t_critico * se_pred, 2)

        # Mensaje
        if cambio_estimado > 0.5:
            mensaje = f"Se estima un aumento de {abs(cambio_estimado):.1f}kg en {dias} dias"
        elif cambio_estimado < -0.5:
            mensaje = f"Se estima una perdida de {abs(cambio_estimado):.1f}kg en {dias} dias"
        else:
            mensaje = f"Se estima un peso estable (~{cambio_estimado:+.1f}kg) en {dias} dias"

        return {
            "usuario_id":        usuario_id,
            "dias_prediccion":   dias,
            "peso_actual":       round(peso_actual, 2),
            "peso_predicho":     round(peso_predicho, 2),
            "cambio_estimado":   round(cambio_estimado, 2),
            "confianza":         round(confianza, 2),
            "datos_historicos":  n,
            "mensaje":           mensaje,
            "intervalo_confianza_80": {
                "inferior":    limite_inferior,
                "superior":    limite_superior,
                "nivel":       "80%",
                "descripcion": (
                    f"Con un 80% de confianza, tu peso estara entre "
                    f"{limite_inferior}kg y {limite_superior}kg en {dias} dias"
                ),
            },
        }

    def analizar_tendencia(self, usuario_id: int) -> Dict:
        historial = self.biometrico_repo.obtener_historial(usuario_id)

        if len(historial) < 2:
            raise ValueError("Se necesitan al menos 2 registros para analisis")

        primer_registro = historial[0]
        ultimo_registro = historial[-1]

        peso_inicial = float(primer_registro['peso'])
        peso_actual  = float(ultimo_registro['peso'])
        cambio_total = peso_actual - peso_inicial

        fecha_inicial = primer_registro['fecha_registro']
        fecha_actual  = ultimo_registro['fecha_registro']
        dias_totales  = (fecha_actual - fecha_inicial).days

        cambio_por_semana = (cambio_total / dias_totales) * 7 if dias_totales > 0 else 0

        if cambio_total > 1:
            tendencia   = "SUBIENDO"
            descripcion = "Tu peso esta aumentando"
        elif cambio_total < -1:
            tendencia   = "BAJANDO"
            descripcion = "Tu peso esta disminuyendo"
        else:
            tendencia   = "ESTABLE"
            descripcion = "Tu peso se mantiene estable"

        pesos = [float(r['peso']) for r in historial]

        return {
            "usuario_id":        usuario_id,
            "peso_inicial":      round(peso_inicial, 2),
            "peso_actual":       round(peso_actual, 2),
            "peso_promedio":     round(float(np.mean(pesos)), 2),
            "cambio_total":      round(cambio_total, 2),
            "cambio_por_semana": round(cambio_por_semana, 2),
            "dias_analizados":   dias_totales,
            "tendencia":         tendencia,
            "descripcion":       descripcion,
            "variabilidad":      round(float(np.std(pesos)), 2),
            "registros_totales": len(historial),
        }