# app/routes/imc_routes.py
# Endpoints de prediccion de riesgo IMC basados en el output de KNIME

from fastapi import APIRouter, HTTPException
from app.services.knime_reader import obtener_prediccion_imc, obtener_resumen_general

router = APIRouter(prefix="/api/prediccion", tags=["Prediccion IMC - KNIME"])


@router.get("/imc/{usuario_id}")
async def prediccion_riesgo_imc(usuario_id: int):
    """
    Retorna la prediccion de riesgo IMC para un usuario especifico.
    Consume el output CSV generado por KNIME Analytics Platform.

    - **usuario_id**: ID del usuario en la base de datos de Athlix
    """
    resultado = obtener_prediccion_imc(usuario_id)

    if resultado.get("error"):
        codigo = resultado.get("codigo", "ERROR")
        if codigo == "USER_NOT_FOUND":
            raise HTTPException(status_code=404, detail=resultado["mensaje"])
        elif codigo == "KNIME_NOT_READY":
            raise HTTPException(status_code=503, detail=resultado["mensaje"])
        else:
            raise HTTPException(status_code=500, detail=resultado["mensaje"])

    return resultado


@router.get("/imc/resumen/general")
async def resumen_general_imc():
    """
    Retorna estadisticas generales del modelo KNIME:
    distribucion de categorias IMC, promedio de semanas para riesgo, etc.
    """
    resultado = obtener_resumen_general()

    if resultado.get("error"):
        raise HTTPException(status_code=503, detail=resultado["mensaje"])

    return resultado
