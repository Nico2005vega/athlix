# app/routes/prediccion.routes.py
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from app.services.prediccion_service import PrediccionService
from app.repositories.biometrico_repository import BiometricoRepository

router = APIRouter(tags=["Predicción"])

# Inicializar servicios
_biometrico_repo   = BiometricoRepository()
_prediccion_service = PrediccionService(_biometrico_repo)


# ==========================================
# MODELOS DE RESPUESTA
# ==========================================

class PrediccionResponse(BaseModel):
    usuario_id:       int
    dias_prediccion:  int
    peso_actual:      float
    peso_predicho:    float
    cambio_estimado:  float
    confianza:        float
    datos_historicos: int
    mensaje:          str


# ==========================================
# ENDPOINTS
# ==========================================

@router.get("/predict/{usuario_id}", response_model=PrediccionResponse)
async def predecir_peso(
    usuario_id: int,
    dias: int = Query(default=30, ge=1, le=365, description="Días a predecir")
):
    """
    Predecir el peso del usuario en N días (RF-11)
    """
    try:
        return _prediccion_service.predecir_peso_futuro(usuario_id, dias)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en predicción: {str(e)}")


@router.get("/analisis/{usuario_id}")
async def analizar_tendencia(usuario_id: int):
    """
    Analizar tendencia de peso del usuario
    """
    try:
        return _prediccion_service.analizar_tendencia(usuario_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error en análisis: {str(e)}")
