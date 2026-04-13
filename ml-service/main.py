# main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
from pathlib import Path
from dotenv import load_dotenv

from app.routes.prediccion_routes import router as prediccion_router

load_dotenv(dotenv_path=Path(__file__).parent / ".env")

app = FastAPI(
    title="Athlix ML Service",
    description="Microservicio de Machine Learning para predicción de peso",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# REGISTRO DE ROUTERS
# ==========================================

app.include_router(prediccion_router)


# ==========================================
# ENDPOINTS BASE
# ==========================================

@app.get("/")
async def root():
    return {
        "servicio": "Athlix ML Service",
        "version": "1.0.0",
        "estado": "activo"
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "ml-service"
    }


# ==========================================
# ARRANQUE
# ==========================================

if __name__ == "__main__":
    port = int(os.getenv("ML_PORT", 8000))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=True
    )
