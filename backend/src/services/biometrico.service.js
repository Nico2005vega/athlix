import biometricoRepository from '../repositories/biometrico.repository.js';
import usuarioRepository from '../repositories/usuario.repository.js';

class BiometricoService {
    // ==========================================
    // CONSTANTES Y FACTORES
    // ==========================================

    // Factores de actividad para TDEE (Mifflin-St Jeor)
    FACTORES_ACTIVIDAD = {
        SEDENTARIO: 1.2,      // Poco o ningún ejercicio
        LIGERO: 1.375,        // Ejercicio ligero 1-3 días/semana
        MODERADO: 1.55,       // Ejercicio moderado 3-5 días/semana
        INTENSO: 1.725,       // Ejercicio intenso 6-7 días/semana
        MUY_INTENSO: 1.9,     // Ejercicio muy intenso, trabajo físico
    };

    // Rangos de IMC según OMS
    RANGOS_IMC = {
        BAJO_PESO: { min: 0, max: 18.5, label: 'Bajo peso' },
        NORMAL: { min: 18.5, max: 24.9, label: 'Peso normal' },
        SOBREPESO: { min: 25, max: 29.9, label: 'Sobrepeso' },
        OBESIDAD_1: { min: 30, max: 34.9, label: 'Obesidad grado I' },
        OBESIDAD_2: { min: 35, max: 39.9, label: 'Obesidad grado II' },
        OBESIDAD_3: { min: 40, max: 100, label: 'Obesidad grado III' },
    };

    // ==========================================
    // REGISTRO DE DATOS BIOMÉTRICOS (RF-01, RF-03)
    // ==========================================

    async registrarDatosBiometricos(usuario_id, datos) {

        const usuario = await usuarioRepository.buscarPorId(usuario_id);
        if (!usuario) throw new Error('Usuario no encontrado');

        if (!usuario.fecha_nacimiento || !usuario.genero) {
            throw new Error('Completa tu perfil antes de registrar biométricos');
        }

        const edad = this.calcularEdad(usuario.fecha_nacimiento);
        const imc = this.calcularIMC(datos.peso, datos.altura);
        const tmb = this.calcularTMB(datos.peso, datos.altura, edad, usuario.genero);
        const tdee = this.calcularTDEE(tmb, usuario.nivel_actividad);

        // ✅ AGREGAR ESTOS DOS CÁLCULOS
        // En registrarDatosBiometricos reemplaza esto:
        const porcentaje_grasa = this.calcularGrasaCorporalNavy(datos, usuario.genero);
        const masa_muscular = porcentaje_grasa !== null
            ? Math.round((datos.peso * (1 - porcentaje_grasa / 100)) * 100) / 100
            : null;

        // Por esto:
        const grasa_calculada = datos.porcentaje_grasa
            ?? this.calcularGrasaCorporalNavy(datos, usuario.genero)
            ?? this.calcularGrasaPorIMC(imc, edad, usuario.genero);

        const musculo_calculado = datos.masa_muscular
            ?? (grasa_calculada !== null
                ? Math.round((datos.peso * (1 - grasa_calculada / 100)) * 100) / 100
                : null);

        const registro = await biometricoRepository.crear(usuario_id, {
            ...datos,
            imc: Math.round(imc * 100) / 100,
            tmb: Math.round(tmb),
            tdee: Math.round(tdee),
            porcentaje_grasa: grasa_calculada,  
            masa_muscular: musculo_calculado,    
        });

        const analisis = this.analizarRegistro(registro, datos);
        return { registro, analisis };
    }

    // ==========================================
    // CÁLCULOS BIOMÉTRICOS
    // ==========================================

    calcularIMC(peso, alturaCm) {
        const alturaM = alturaCm / 100;
        return peso / (alturaM * alturaM);
    }

    calcularTMB(peso, altura, edad, genero) {
        const base = (10 * peso) + (6.25 * altura) - (5 * edad);

        if (genero === 'M') {
            return base + 5;
        } else if (genero === 'F') {
            return base - 161;
        } else {
            return base - 78;
        }
    }

    /**
     * Calcular TDEE (Gasto Energético Total Diario)
     * Fórmula: TMB × Factor de Actividad
     */
    calcularTDEE(tmb, nivelActividad) {
        const factor = this.FACTORES_ACTIVIDAD[nivelActividad] || 1.55;
        return tmb * factor;
    }

    /**
     * Calcular edad a partir de fecha de nacimiento
     */
    calcularEdad(fechaNacimiento) {
        const hoy = new Date();
        const nacimiento = new Date(fechaNacimiento);
        let edad = hoy.getFullYear() - nacimiento.getFullYear();
        const mes = hoy.getMonth() - nacimiento.getMonth();

        if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
            edad--;
        }

        return edad;
    }

    /**
     * Clasificar IMC según rangos OMS
     */
    clasificarIMC(imc) {
        for (const [categoria, rango] of Object.entries(this.RANGOS_IMC)) {
            if (imc >= rango.min && imc < rango.max) {
                return {
                    categoria,
                    label: rango.label,
                    rango: `${rango.min} - ${rango.max}`,
                };
            }
        }
        return { categoria: 'DESCONOCIDO', label: 'No clasificado' };
    }

    /**
     * Calcular peso ideal usando fórmula de Devine
     * Hombres: 50 + 2.3 × (altura(pulgadas) - 60)
     * Mujeres: 45.5 + 2.3 × (altura(pulgadas) - 60)
     */
    calcularPesoIdeal(alturaCm, genero) {
        const alturaPulgadas = alturaCm / 2.54;

        if (genero === 'M') {
            return 50 + 2.3 * (alturaPulgadas - 60);
        } else {
            return 45.5 + 2.3 * (alturaPulgadas - 60);
        }
    }

    /**
     * Calcular rango de peso saludable basado en IMC 18.5-24.9
     */
    calcularRangoPesoSaludable(alturaCm) {
        const alturaM = alturaCm / 100;
        return {
            minimo: Math.round(18.5 * alturaM * alturaM * 10) / 10,
            maximo: Math.round(24.9 * alturaM * alturaM * 10) / 10,
        };
    }

    /**
     * Calcular porcentaje de grasa corporal estimado (fórmula Navy)
     * Solo si se proporcionan medidas de circunferencia
     */
    calcularGrasaCorporalNavy(datos, genero) {
        if (genero === 'M') {
            // Hombres: 495 / (1.0324 - 0.19077 × log10(cintura - cuello) + 0.15456 × log10(altura)) - 450
            if (!datos.cintura || !datos.cuello) return null;

            const logCinturaCuello = Math.log10(datos.cintura - datos.cuello);
            const logAltura = Math.log10(datos.altura);

            return 495 / (1.0324 - 0.19077 * logCinturaCuello + 0.15456 * logAltura) - 450;
        } else {
            // Mujeres: 495 / (1.29579 - 0.35004 × log10(cintura + cadera - cuello) + 0.22100 × log10(altura)) - 450
            if (!datos.cintura || !datos.cadera || !datos.cuello) return null;

            const logMedidas = Math.log10(datos.cintura + datos.cadera - datos.cuello);
            const logAltura = Math.log10(datos.altura);

            return 495 / (1.29579 - 0.35004 * logMedidas + 0.22100 * logAltura) - 450;
        }
    }

    // ==========================================
    // ANÁLISIS Y RECOMENDACIONES
    // ==========================================

    analizarRegistro(registro, datosOriginales) {
        const clasificacionIMC = this.clasificarIMC(registro.imc);
        const rangoPesoSaludable = this.calcularRangoPesoSaludable(registro.altura);

        const analisis = {
            imc: {
                valor: registro.imc,
                clasificacion: clasificacionIMC,
                enRangoSaludable: clasificacionIMC.categoria === 'NORMAL',
            },
            peso: {
                actual: registro.peso,
                rangoSaludable: rangoPesoSaludable,
                diferenciaMinimo: Math.round((registro.peso - rangoPesoSaludable.minimo) * 10) / 10,
                diferenciaMaximo: Math.round((registro.peso - rangoPesoSaludable.maximo) * 10) / 10,
            },
            metabolismo: {
                tmb: registro.tmb,
                tdee: registro.tdee,
                descripcion: `Tu cuerpo quema aproximadamente ${registro.tmb} kcal en reposo y ${registro.tdee} kcal considerando tu actividad diaria.`,
            },
            recomendaciones: this.generarRecomendaciones(registro, clasificacionIMC),
        };

        return analisis;
    }

    generarRecomendaciones(registro, clasificacionIMC) {
        const recomendaciones = [];

        switch (clasificacionIMC.categoria) {
            case 'BAJO_PESO':
                recomendaciones.push({
                    tipo: 'NUTRICION',
                    mensaje: 'Considera aumentar tu ingesta calórica de forma saludable',
                    prioridad: 'ALTA',
                });
                recomendaciones.push({
                    tipo: 'EJERCICIO',
                    mensaje: 'El entrenamiento de fuerza puede ayudarte a ganar masa muscular',
                    prioridad: 'MEDIA',
                });
                break;

            case 'SOBREPESO':
            case 'OBESIDAD_1':
                recomendaciones.push({
                    tipo: 'NUTRICION',
                    mensaje: `Un déficit de 500 kcal diarias (${registro.tdee - 500} kcal/día) te ayudará a perder ~0.5kg por semana`,
                    prioridad: 'ALTA',
                });
                recomendaciones.push({
                    tipo: 'EJERCICIO',
                    mensaje: 'Combina cardio con entrenamiento de fuerza para mejores resultados',
                    prioridad: 'ALTA',
                });
                break;

            case 'OBESIDAD_2':
            case 'OBESIDAD_3':
                recomendaciones.push({
                    tipo: 'SALUD',
                    mensaje: 'Te recomendamos consultar con un profesional de la salud',
                    prioridad: 'ALTA',
                });
                break;

            case 'NORMAL':
                recomendaciones.push({
                    tipo: 'MANTENIMIENTO',
                    mensaje: `Mantén tu ingesta alrededor de ${registro.tdee} kcal diarias`,
                    prioridad: 'MEDIA',
                });
                break;
        }

        return recomendaciones;
    }

    // ==========================================
    // CONSULTAS DE HISTORIAL
    // ==========================================

    async obtenerUltimoRegistro(usuario_id) {
        return await biometricoRepository.obtenerUltimo(usuario_id);
    }

    async obtenerHistorial(usuario_id, limite = 30) {
        const historial = await biometricoRepository.obtenerHistorial(usuario_id, limite);

        // Agregar análisis de tendencia
        if (historial.length >= 2) {
            const primero = historial[historial.length - 1];
            const ultimo = historial[0];

            return {
                registros: historial,
                tendencia: {
                    peso: {
                        cambio: Math.round((ultimo.peso - primero.peso) * 100) / 100,
                        porcentaje: Math.round(((ultimo.peso - primero.peso) / primero.peso) * 1000) / 10,
                        direccion: ultimo.peso > primero.peso ? 'AUMENTO' : ultimo.peso < primero.peso ? 'DISMINUCION' : 'ESTABLE',
                    },
                    imc: {
                        cambio: Math.round((ultimo.imc - primero.imc) * 100) / 100,
                        direccion: ultimo.imc > primero.imc ? 'AUMENTO' : ultimo.imc < primero.imc ? 'DISMINUCION' : 'ESTABLE',
                    },
                    periodo: {
                        desde: primero.fecha_registro,
                        hasta: ultimo.fecha_registro,
                    },
                },
            };
        }

        return { registros: historial, tendencia: null };
    }

    async obtenerEstadisticas(usuario_id, dias = 30) {
        return await biometricoRepository.obtenerEstadisticas(usuario_id, dias);
    }

    // ==========================================
    // CÁLCULOS PARA OBJETIVOS
    // ==========================================

    /**
     * Calcular calorías objetivo según meta
     */
    calcularCaloriasObjetivo(tdee, objetivo) {
        switch (objetivo) {
            case 'PERDER_GRASA':
                // Déficit del 20% (máximo recomendado para preservar músculo)
                return Math.round(tdee * 0.8);

            case 'PERDER_GRASA_AGRESIVO':
                // Déficit del 25% (más agresivo, riesgo de pérdida muscular)
                return Math.round(tdee * 0.75);

            case 'GANAR_MUSCULO':
                // Superávit del 10-15% para ganancia muscular limpia
                return Math.round(tdee * 1.1);

            case 'GANAR_MUSCULO_AGRESIVO':
                // Superávit del 20% (bulk más agresivo)
                return Math.round(tdee * 1.2);

            case 'MANTENIMIENTO':
            default:
                return Math.round(tdee);
        }
    }

    /**
     * Estimar tiempo para alcanzar peso objetivo
     * Asumiendo déficit/superávit seguro de 500 kcal/día = ~0.5kg/semana
     */
    estimarTiempoObjetivo(pesoActual, pesoObjetivo) {
        const diferencia = Math.abs(pesoActual - pesoObjetivo);
        const semanasEstimadas = diferencia / 0.5; // 0.5 kg por semana

        return {
            diferenciaPeso: diferencia,
            semanasEstimadas: Math.round(semanasEstimadas),
            mesesEstimados: Math.round(semanasEstimadas / 4.33),
            fechaEstimada: new Date(Date.now() + semanasEstimadas * 7 * 24 * 60 * 60 * 1000),
        };
    }
}

export default new BiometricoService();