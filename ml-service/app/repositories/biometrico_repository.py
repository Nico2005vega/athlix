import psycopg2
from psycopg2.extras import RealDictCursor
import os
from typing import List, Dict


class BiometricoRepository:
    def __init__(self):
        self.connection_params = {
            'host':     'localhost',
            'port':     5432,
            'database': 'Athlix',        
            'user':     'postgres',
            'password': '0402Sar!?',
        }
    
    def get_connection(self):
        """Obtener conexión a la base de datos"""
        return psycopg2.connect(**self.connection_params)
    
    def obtener_historial(self, usuario_id: int, limite: int = 100) -> List[Dict]:
        """
        Obtener historial biométrico del usuario para ML
        """
        query = """
            SELECT 
                biometrico_id,
                usuario_id,
                peso,
                altura,
                imc,
                porcentaje_grasa,
                masa_muscular,
                fecha_registro
            FROM historial_biometrico
            WHERE usuario_id = %s
            ORDER BY fecha_registro ASC
            LIMIT %s
        """
        
        conn = self.get_connection()
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cursor:
                cursor.execute(query, (usuario_id, limite))
                resultados = cursor.fetchall()
                return [dict(row) for row in resultados]
        finally:
            conn.close()
    
    def obtener_ultimo_registro(self, usuario_id: int) -> Dict:
        """Obtener el último registro biométrico"""
        query = """
            SELECT *
            FROM historial_biometrico
            WHERE usuario_id = %s
            ORDER BY fecha_registro DESC
            LIMIT 1
        """
        
        conn = self.get_connection()
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cursor:
                cursor.execute(query, (usuario_id,))
                resultado = cursor.fetchone()
                return dict(resultado) if resultado else None
        finally:
            conn.close()