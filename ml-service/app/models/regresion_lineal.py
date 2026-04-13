# app/models/regresion_lineal.py
import numpy as np
from sklearn.linear_model import LinearRegression as SklearnLinearRegression


class RegresionLineal:
    """
    Encapsula el modelo de regresión lineal de scikit-learn (RF-11).
    Separa la lógica del modelo de la orquestación del servicio.
    """

    def __init__(self):
        self._modelo = SklearnLinearRegression()
        self._entrenado = False

    def entrenar(self, X: np.ndarray, y: np.ndarray) -> None:
        """
        Entrena el modelo con los datos históricos.

        Args:
            X: Array 2D de días desde el inicio (shape: [n, 1])
            y: Array 1D de pesos registrados
        """
        self._modelo.fit(X, y)
        self._entrenado = True

    def predecir(self, dia: int) -> float:
        """
        Predice el peso para un día futuro.

        Args:
            dia: Número de días desde el inicio del historial

        Returns:
            Peso predicho en kg
        """
        if not self._entrenado:
            raise RuntimeError("El modelo debe ser entrenado antes de predecir.")
        return self._modelo.predict([[dia]])[0]

    def r2_score(self, X: np.ndarray, y: np.ndarray) -> float:
        """
        Calcula el coeficiente de determinación R² del modelo.

        Returns:
            R² entre 0.0 y 1.0
        """
        if not self._entrenado:
            raise RuntimeError("El modelo debe ser entrenado antes de evaluar.")
        return self._modelo.score(X, y)
