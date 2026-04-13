import hidratacionRepository from '../repositories/hidratacion.repository.js';
import biometricoRepository from '../repositories/biometrico.repository.js';
import usuarioRepository from '../repositories/usuario.repository.js';
import pool from '../config/db.js';

class HidratacionService {
    // ==========================================
    // CONSTANTES
    // ==========================================

    getFechaLocal() {
        const now = new Date();
        const offset = now.getTimezoneOffset();
        const local = new Date(now.getTime() - offset * 60 * 1000);
        return local.toISOString().split('T')[0];
    }

    // ✅ FIX 1: 35ml/kg base (IEEE 830 RF-09)
    ML_POR_KG_BASE = 35;

    // ✅ FIX 1: +10% fijo si entrenó hoy (IEEE 830 RF-09)
    FACTOR_ENTRENAMIENTO = 0.10;

    FACTORES_ACTIVIDAD = {
        SEDENTARIO: 1.0,
        LIGERO: 1.1,
        MODERADO: 1.2,
        INTENSO: 1.35,
        MUY_INTENSO: 1.5,
    };

    FACTOR_CALOR = 1.2;
    FACTOR_EJERCICIO = 500;

    // ==========================================
    // REGISTRO DE HIDRATACIÓN (RF-09)
    // ==========================================

    async registrarConsumo(usuario_id, datos) {
        const registro = await hidratacionRepository.registrarConsumo(usuario_id, datos);
        const fecha = datos.fecha || this.getFechaLocal();
        const progreso = await this.obtenerProgresoDia(usuario_id, fecha);
        const objetivoAlcanzado = progreso.porcentaje >= 100;

        return {
            registro,
            progreso,
            objetivoAlcanzado,
            mensaje: objetivoAlcanzado
                ? '🎉 ¡Felicidades! Has alcanzado tu objetivo de hidratación del día.'
                : `Te faltan ${progreso.restante_ml} ml para alcanzar tu objetivo.`,
        };
    }

    async registroRapido(usuario_id, cantidad_ml = 250) {
        const registro = await hidratacionRepository.registroRapido(usuario_id, cantidad_ml);
        const fecha = this.getFechaLocal();
        const progreso = await this.obtenerProgresoDia(usuario_id, fecha);
        return { registro, progreso };
    }

    async actualizarRegistro(registro_id, usuario_id, datos) {
        return await hidratacionRepository.actualizarRegistro(registro_id, usuario_id, datos);
    }

    async eliminarRegistro(registro_id, usuario_id) {
        return await hidratacionRepository.eliminarRegistro(registro_id, usuario_id);
    }

    // ==========================================
    // CÁLCULO DE OBJETIVO (RF-09)
    // ==========================================

    /**
     * ✅ FIX 1: Verifica si el usuario entrenó hoy consultando
     * entrenamientos_completados, y aplica +10% si es así.
     * Fórmula IEEE: 35ml/kg + 10% por entrenamiento
     */
    async entrenoHoy(usuario_id) {
        const fecha = this.getFechaLocal();
        const result = await pool.query(
            `SELECT COUNT(*) as total
             FROM entrenamientos_completados
             WHERE usuario_id = $1
               AND DATE(fecha_entrenamiento) = $2`,
            [usuario_id, fecha]
        );
        return parseInt(result.rows[0].total) > 0;
    }

    async calcularObjetivoHidratacion(usuario_id) {
        const usuario = await usuarioRepository.buscarPorId(usuario_id);
        const biometrico = await biometricoRepository.obtenerUltimo(usuario_id);

        if (!biometrico) {
            return {
                objetivo_ml: 2000,
                mensaje: 'Objetivo basado en recomendación general. Registra tus datos biométricos para un cálculo personalizado.',
            };
        }

        // ✅ FIX 1: Base = 35ml × peso (IEEE RF-09)
        let objetivoBase = biometrico.peso * this.ML_POR_KG_BASE;

        // Ajustar por nivel de actividad general
        const factorActividad = this.FACTORES_ACTIVIDAD[usuario.nivel_actividad] || 1.0;
        objetivoBase *= factorActividad;

        // ✅ FIX 1: +10% si entrenó hoy (IEEE RF-09: "+10% por entrenamiento")
        const entrenoHoy = await this.entrenoHoy(usuario_id);
        if (entrenoHoy) {
            objetivoBase *= (1 + this.FACTOR_ENTRENAMIENTO);
        }

        const objetivoFinal = Math.round(objetivoBase / 100) * 100;

        await hidratacionRepository.guardarObjetivo(usuario_id, objetivoFinal);

        return {
            objetivo_ml: objetivoFinal,
            calculo: {
                peso: biometrico.peso,
                base_35ml_kg: biometrico.peso * this.ML_POR_KG_BASE,
                factor_actividad: factorActividad,
                nivel_actividad: usuario.nivel_actividad,
                entreno_hoy: entrenoHoy,
                ajuste_entrenamiento: entrenoHoy ? '+10%' : 'No aplica',
            },
            recomendaciones: this.generarRecomendacionesHidratacion(objetivoFinal),
        };
    }

    async obtenerObjetivo(usuario_id) {
        let objetivo = await hidratacionRepository.obtenerObjetivo(usuario_id);
        if (!objetivo) {
            const resultado = await this.calcularObjetivoHidratacion(usuario_id);
            objetivo = { objetivo_diario_ml: resultado.objetivo_ml };
        }
        return objetivo;
    }

    async actualizarObjetivo(usuario_id, objetivo_ml) {
        if (objetivo_ml < 1000 || objetivo_ml > 6000) {
            throw new Error('El objetivo debe estar entre 1000ml y 6000ml');
        }
        return await hidratacionRepository.guardarObjetivo(usuario_id, objetivo_ml);
    }

    // ==========================================
    // PROGRESO Y ESTADÍSTICAS
    // ==========================================

    async obtenerProgresoDia(usuario_id, fecha) {
        const progreso = await hidratacionRepository.calcularProgresoDia(usuario_id, fecha);
        const mlPorVaso = 250;
        const vasosConsumidos = Math.floor(progreso.consumido_ml / mlPorVaso);
        const vasosObjetivo = Math.ceil(progreso.objetivo_diario_ml / mlPorVaso);

        return {
            ...progreso,
            vasos: {
                consumidos: vasosConsumidos,
                objetivo: vasosObjetivo,
                restantes: Math.max(0, vasosObjetivo - vasosConsumidos),
            },
            estado: this.determinarEstadoHidratacion(progreso.porcentaje),
        };
    }

    determinarEstadoHidratacion(porcentaje) {
        if (porcentaje >= 100) return { nivel: 'OPTIMO', emoji: '💧✨', mensaje: '¡Excelente hidratación!' };
        if (porcentaje >= 75) return { nivel: 'BUENO', emoji: '💧', mensaje: 'Vas muy bien, sigue así' };
        if (porcentaje >= 50) return { nivel: 'REGULAR', emoji: '💦', mensaje: 'A mitad de camino' };
        if (porcentaje >= 25) return { nivel: 'BAJO', emoji: '🏜️', mensaje: 'Necesitas beber más agua' };
        return { nivel: 'CRITICO', emoji: '⚠️', mensaje: '¡Es hora de hidratarte!' };
    }

    async obtenerHistorialSemanal(usuario_id, fecha_inicio) {
        const historial = await hidratacionRepository.obtenerHistorialSemanal(usuario_id, fecha_inicio);
        const objetivo = await this.obtenerObjetivo(usuario_id);

        return historial.map((dia) => ({
            ...dia,
            porcentaje: Math.round((dia.total_ml / objetivo.objetivo_diario_ml) * 100),
            cumplido: dia.total_ml >= objetivo.objetivo_diario_ml,
        }));
    }

    async obtenerEstadisticas(usuario_id, dias = 30) {
        const [generales, porHora, racha, porTipo] = await Promise.all([
            hidratacionRepository.obtenerEstadisticasGenerales(usuario_id, dias),
            hidratacionRepository.obtenerDistribucionPorHora(usuario_id, 7),
            hidratacionRepository.obtenerRachaActual(usuario_id),
            hidratacionRepository.obtenerConsumoPorTipo(usuario_id, dias),
        ]);

        const patronConsumo = this.analizarPatronConsumo(porHora);

        return {
            generales,
            distribucionHoraria: porHora,
            racha_actual: racha,
            por_tipo_bebida: porTipo,
            patron_consumo: patronConsumo,
        };
    }

    analizarPatronConsumo(distribucionPorHora) {
        if (!distribucionPorHora || distribucionPorHora.length === 0) {
            return { mensaje: 'No hay suficientes datos para analizar patrones.' };
        }

        const horaPico = distribucionPorHora.reduce((max, h) =>
            h.total_ml > max.total_ml ? h : max
        );

        const horasDiurnas = distribucionPorHora.filter(h => h.hora >= 8 && h.hora <= 22);
        const gaps = [];

        for (let i = 0; i < horasDiurnas.length - 1; i++) {
            const actual = parseInt(horasDiurnas[i].hora);
            const siguiente = parseInt(horasDiurnas[i + 1]?.hora);
            if (siguiente && siguiente - actual > 2) {
                gaps.push({ desde: actual, hasta: siguiente });
            }
        }

        return {
            hora_pico: `${horaPico.hora}:00`,
            promedio_ml_por_hora: Math.round(
                distribucionPorHora.reduce((sum, h) => sum + h.promedio_ml, 0) / distribucionPorHora.length
            ),
            gaps_hidratacion: gaps,
            recomendaciones: gaps.length > 0
                ? `Intenta beber más agua entre las ${gaps[0].desde}:00 y ${gaps[0].hasta}:00`
                : 'Tu distribución de hidratación es consistente durante el día',
        };
    }

    // ==========================================
    // RECORDATORIOS (RF-10)
    // ==========================================

    async configurarRecordatorios(usuario_id, config) {
        if (config.intervalo_minutos && (config.intervalo_minutos < 30 || config.intervalo_minutos > 240)) {
            throw new Error('El intervalo debe estar entre 30 y 240 minutos');
        }
        return await hidratacionRepository.guardarConfiguracionRecordatorios(usuario_id, config);
    }

    async obtenerConfiguracionRecordatorios(usuario_id) {
        let config = await hidratacionRepository.obtenerConfiguracionRecordatorios(usuario_id);
        if (!config) {
            config = {
                activo: true,
                hora_inicio: '08:00',
                hora_fin: '22:00',
                intervalo_minutos: 60,
                dias_semana: [1, 2, 3, 4, 5, 6, 7],
            };
        }
        return config;
    }

    async obtenerUsuariosParaRecordatorio() {
        const usuarios = await hidratacionRepository.obtenerUsuariosParaRecordatorio();
        const ahora = new Date();

        return usuarios.filter((u) => {
            if (!u.ultimo_recordatorio) return true;
            const ultimoRecordatorio = new Date(u.ultimo_recordatorio);
            const minutosPasados = (ahora - ultimoRecordatorio) / (1000 * 60);
            return minutosPasados >= u.intervalo_minutos;
        });
    }

    async registrarRecordatorioEnviado(usuario_id) {
        return await hidratacionRepository.registrarRecordatorioEnviado(usuario_id, 'HIDRATACION');
    }

    // ==========================================
    // RECOMENDACIONES
    // ==========================================

    generarRecomendacionesHidratacion(objetivo_ml) {
        const vasosObjetivo = Math.ceil(objetivo_ml / 250);
        return [
            {
                tipo: 'DISTRIBUCION',
                mensaje: `Divide tu consumo en ${vasosObjetivo} vasos de 250ml distribuidos durante el día.`,
            },
            {
                tipo: 'HORARIO',
                mensaje: 'Bebe un vaso de agua al despertar y uno antes de cada comida.',
            },
            {
                tipo: 'EJERCICIO',
                mensaje: 'Añade 500ml extra por cada hora de ejercicio intenso.',
            },
            {
                tipo: 'SEÑALES',
                mensaje: 'No esperes a tener sed. Si tu orina es oscura, necesitas más agua.',
            },
        ];
    }

    async generarRecomendacionesPersonalizadas(usuario_id) {
        const fecha = this.getFechaLocal();
        const progreso = await this.obtenerProgresoDia(usuario_id, fecha);
        const estadisticas = await this.obtenerEstadisticas(usuario_id, 7);
        const recomendaciones = [];
        const horaActual = new Date().getHours();

        if (progreso.porcentaje < 30 && horaActual >= 12) {
            recomendaciones.push({
                prioridad: 'ALTA',
                mensaje: '¡Alerta! Tu consumo de agua hoy es muy bajo. Intenta beber un vaso cada hora.',
            });
        }

        if (estadisticas.racha_actual >= 7) {
            recomendaciones.push({
                prioridad: 'POSITIVA',
                mensaje: `¡Excelente! Llevas ${estadisticas.racha_actual} días cumpliendo tu objetivo. ¡Sigue así!`,
            });
        } else if (estadisticas.racha_actual === 0 && estadisticas.generales.dias_con_registro > 3) {
            recomendaciones.push({
                prioridad: 'MEDIA',
                mensaje: 'Ayer no cumpliste tu objetivo. ¡Hoy es un nuevo día para retomar el hábito!',
            });
        }

        if (estadisticas.patron_consumo.gaps_hidratacion?.length > 0) {
            const gap = estadisticas.patron_consumo.gaps_hidratacion[0];
            recomendaciones.push({
                prioridad: 'MEDIA',
                mensaje: `Sueles olvidar beber agua entre las ${gap.desde}:00 y ${gap.hasta}:00. Configura un recordatorio.`,
            });
        }

        return recomendaciones;
    }
}

export default new HidratacionService();