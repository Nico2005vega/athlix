import pytest
from app.services.prediccion_service import PrediccionService
from app.repositories.biometrico_repository import BiometricoRepository
from datetime import datetime, timedelta


class MockBiometricoRepository:
    """Mock del repositorio para testing"""
    
    def obtener_historial(self, usuario_id):
        # Simular datos de 30 días con pérdida gradual de peso
        fecha_inicio = datetime.now() - timedelta(days=30)
        historial = []
        
        for i in range(30):
            fecha = fecha_inicio + timedelta(days=i)
            # Peso disminuyendo de 80kg a 78kg
            peso = 80 - (i * 0.067)  # -2kg en 30 días
            
            historial.append({
                'biometrico_id': i + 1,
                'usuario_id': usuario_id,
                'peso': peso,
                'altura': 175,
                'imc': peso / (1.75 ** 2),
                'fecha_registro': fecha
            })
        
        return historial


def test_prediccion_peso():
    """Test de predicción de peso (RF-11)"""
    repo = MockBiometricoRepository()
    service = PrediccionService(repo)
    
    # Predecir peso en 30 días
    resultado = service.predecir_peso_futuro(usuario_id=1, dias=30)
    
    assert resultado['usuario_id'] == 1
    assert resultado['dias_prediccion'] == 30
    assert resultado['peso_actual'] > 0
    assert resultado['peso_predicho'] > 0
    assert resultado['datos_historicos'] == 30
    assert 0 <= resultado['confianza'] <= 100


def test_analisis_tendencia():
    """Test de análisis de tendencia"""
    repo = MockBiometricoRepository()
    service = PrediccionService(repo)
    
    resultado = service.analizar_tendencia(usuario_id=1)
    
    assert resultado['usuario_id'] == 1
    assert resultado['tendencia'] in ['SUBIENDO', 'BAJANDO', 'ESTABLE']
    assert resultado['registros_totales'] == 30
    assert resultado['dias_analizados'] > 0


def test_datos_insuficientes():
    """Test con datos insuficientes"""
    
    class MockPocosDatos:
        def obtener_historial(self, usuario_id):
            return [
                {
                    'biometrico_id': 1,
                    'usuario_id': 1,
                    'peso': 80,
                    'fecha_registro': datetime.now()
                }
            ]
    
    repo = MockPocosDatos()
    service = PrediccionService(repo)
    
    with pytest.raises(ValueError, match="al menos 3 registros"):
        service.predecir_peso_futuro(usuario_id=1)


if __name__ == "__main__":
    pytest.main([__file__, "-v"])