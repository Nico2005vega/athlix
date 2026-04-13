import rutinasRepository from '../repositories/rutinas.repository.js';
import biometricoRepository from '../repositories/biometrico.repository.js';
import usuarioRepository from '../repositories/usuario.repository.js';
import exerciseDBService from './exercisedb.service.js';

class RutinasService {
    // ==========================================
    // CONFIGURACIÓN DE RUTINAS
    // ==========================================

    // Distribución de ejercicios por grupo muscular y objetivo
    PLANTILLAS_RUTINA = {
        PERDER_GRASA: {
            cardio_porcentaje: 30,
            fuerza_porcentaje: 70,
            descanso_entre_series: 45, // segundos
            repeticiones_rango: { min: 12, max: 15 },
            series_por_ejercicio: 3,
        },
        GANAR_MUSCULO: {
            cardio_porcentaje: 10,
            fuerza_porcentaje: 90,
            descanso_entre_series: 90,
            repeticiones_rango: { min: 8, max: 12 },
            series_por_ejercicio: 4,
        },
        MANTENIMIENTO: {
            cardio_porcentaje: 20,
            fuerza_porcentaje: 80,
            descanso_entre_series: 60,
            repeticiones_rango: { min: 10, max: 12 },
            series_por_ejercicio: 3,
        },
        RENDIMIENTO: {
            cardio_porcentaje: 15,
            fuerza_porcentaje: 85,
            descanso_entre_series: 120,
            repeticiones_rango: { min: 4, max: 8 },
            series_por_ejercicio: 5,
        },
    };

    // Splits según días de entrenamiento
    SPLITS = {
        2: ['FULL_BODY', 'FULL_BODY'],
        3: ['EMPUJE', 'JALON', 'PIERNAS'],
        4: ['PECHO_TRICEPS', 'ESPALDA_BICEPS', 'PIERNAS', 'HOMBROS_CORE'],
        5: ['PECHO', 'ESPALDA', 'PIERNAS', 'HOMBROS', 'BRAZOS'],
        6: ['PECHO', 'ESPALDA', 'PIERNAS_CUADRICEPS', 'HOMBROS', 'BRAZOS', 'PIERNAS_ISQUIOS'],
    };

    // Mapeo de enfoque a grupos musculares
    GRUPOS_POR_ENFOQUE = {
        FULL_BODY: ['PECHO', 'ESPALDA', 'PIERNAS', 'HOMBROS', 'BRAZOS', 'CORE'],
        EMPUJE: ['PECHO', 'HOMBROS', 'TRICEPS'],
        JALON: ['ESPALDA', 'BICEPS'],
        PIERNAS: ['CUADRICEPS', 'ISQUIOTIBIALES', 'GLUTEOS', 'PANTORRILLAS'],
        PECHO: ['PECHO'],
        PECHO_TRICEPS: ['PECHO', 'TRICEPS'],
        ESPALDA: ['ESPALDA'],
        ESPALDA_BICEPS: ['ESPALDA', 'BICEPS'],
        HOMBROS: ['HOMBROS'],
        HOMBROS_CORE: ['HOMBROS', 'CORE'],
        BRAZOS: ['BICEPS', 'TRICEPS', 'ANTEBRAZOS'],
        PIERNAS_CUADRICEPS: ['CUADRICEPS', 'GLUTEOS'],
        PIERNAS_ISQUIOS: ['ISQUIOTIBIALES', 'GLUTEOS', 'PANTORRILLAS'],
    };

    // ==========================================
    // GENERACIÓN DE RUTINA (RF-04)
    // ==========================================

    async generarRutina(usuario_id, preferencias) {
        // Obtener datos del usuario
        const usuario = await usuarioRepository.buscarPorId(usuario_id);
        const ultimoBiometrico = await biometricoRepository.obtenerUltimo(usuario_id);

        if (!ultimoBiometrico) {
            throw new Error('Debes registrar tus datos biométricos antes de generar una rutina');
        }

        // Obtener plantilla según objetivo
        const plantilla = this.PLANTILLAS_RUTINA[preferencias.tipo_plan];

        // Obtener split según días
        const split = this.SPLITS[preferencias.dias_semana] || this.SPLITS[3];

        // Generar sesiones
        const sesiones = await this.generarSesiones(
            split,
            preferencias,
            plantilla,
            usuario
        );

        // Crear estructura de rutina
        const datosRutina = {
            nombre: this.generarNombreRutina(preferencias),
            descripcion: this.generarDescripcionRutina(preferencias, usuario),
            tipo_plan: preferencias.tipo_plan,
            duracion_semanas: 8, // Programa de 8 semanas por defecto
            dias_semana: preferencias.dias_semana,
            nivel_dificultad: preferencias.nivel_experiencia,
            sesiones,
        };

        // Desactivar rutinas anteriores
        await this.desactivarRutinasAnteriores(usuario_id);

        // Guardar en base de datos
        const rutina_id = await rutinasRepository.crearRutina(usuario_id, datosRutina);

        // Obtener rutina completa para devolver
        return await rutinasRepository.obtenerRutinaActiva(usuario_id);
    }

    async generarSesiones(split, preferencias, plantilla, usuario) {
        const sesiones = [];

        for (let i = 0; i < split.length; i++) {
            const enfoque = split[i];
            const gruposMusculares = this.GRUPOS_POR_ENFOQUE[enfoque];

            // Obtener ejercicios para esta sesión
            const ejercicios = await this.seleccionarEjercicios(
                gruposMusculares,
                preferencias,
                plantilla,
                usuario
            );

            sesiones.push({
                dia_semana: i + 1,
                nombre_sesion: this.generarNombreSesion(enfoque, i + 1),
                duracion_estimada: preferencias.duracion_sesion,
                enfoque,
                ejercicios,
            });
        }

        return sesiones;
    }

    async seleccionarEjercicios(gruposMusculares, preferencias, plantilla, usuario) {
        const ejercicios = [];
        let orden = 1;

        // Calcular ejercicios por grupo muscular
        const ejerciciosPorGrupo = Math.ceil(6 / gruposMusculares.length);

        for (const grupo of gruposMusculares) {
            // Intentar obtener ejercicios de la API
            let ejerciciosGrupo = [];

            try {
                ejerciciosGrupo = await exerciseDBService.buscarPorGrupoMuscular(
                    grupo,
                    preferencias.equipamiento
                );
            } catch (error) {
                console.warn(`Error al obtener ejercicios de API: ${error.message}`);
                // Usar ejercicios predefinidos como fallback
                ejerciciosGrupo = this.obtenerEjerciciosFallback(grupo, preferencias.equipamiento);
            }

            console.log(`Grupo ${grupo}: ${ejerciciosGrupo.length} ejercicios obtenidos`);

            // Seleccionar ejercicios según nivel y preferencias
            const seleccionados = this.filtrarYSeleccionar(
                ejerciciosGrupo,
                ejerciciosPorGrupo,
                preferencias.nivel_experiencia
            );

            // Agregar a la lista con configuración
            for (const ej of seleccionados) {
                const pesoInicial = this.calcularPesoInicial(
                    ej,
                    usuario,
                    preferencias.nivel_experiencia
                );

                ejercicios.push({
                    ejercicio_api_id: ej.id,
                    nombre_ejercicio: ej.name,
                    series_objetivo: plantilla.series_por_ejercicio,
                    repeticiones_objetivo: `${plantilla.repeticiones_rango.min}-${plantilla.repeticiones_rango.max}`,
                    peso_inicial: pesoInicial,
                    descanso_segundos: plantilla.descanso_entre_series,
                    notas: ej.instructions ? ej.instructions.slice(0, 200) : null,
                    orden_ejecucion: orden++,
                });
            }
        }
        return ejercicios;
    }

    filtrarYSeleccionar(ejercicios, cantidad, nivel) {
        let filtrados = ejercicios;

        if (nivel === 'PRINCIPIANTE') {
            filtrados = ejercicios.filter(
                (e) => {
                    const eq = Array.isArray(e.equipment)
                        ? e.equipment.join(' ')
                        : (e.equipment || '');
                    return eq.includes('machine') || eq.includes('cable') || !eq.includes('barbell');
                }
            );
        } else if (nivel === 'AVANZADO') {
            filtrados = ejercicios.filter(
                (e) => {
                    const eq = Array.isArray(e.equipment)
                        ? e.equipment.join(' ')
                        : (e.equipment || '');
                    return eq.includes('barbell') || eq.includes('dumbbell');
                }
            );
        }

        if (filtrados.length < cantidad) {
            filtrados = ejercicios;
        }

        return this.mezclarArray(filtrados).slice(0, cantidad);
    }

    calcularPesoInicial(ejercicio, usuario, nivel) {
        // Cálculo básico basado en peso corporal y nivel
        const pesoBase = usuario.peso || 70;

        const factoresNivel = {
            PRINCIPIANTE: 0.1,
            INTERMEDIO: 0.2,
            AVANZADO: 0.3,
        };

        const factor = factoresNivel[nivel] || 0.15;

        // Ajustar según tipo de ejercicio
        if (ejercicio.name?.toLowerCase().includes('squat') ||
            ejercicio.name?.toLowerCase().includes('deadlift')) {
            return Math.round(pesoBase * factor * 1.5);
        } else if (ejercicio.name?.toLowerCase().includes('curl') ||
            ejercicio.name?.toLowerCase().includes('tricep')) {
            return Math.round(pesoBase * factor * 0.5);
        }

        return Math.round(pesoBase * factor);
    }

    // Ejercicios de respaldo si la API falla
    obtenerEjerciciosFallback(grupo, equipamiento) {
        const ejerciciosBase = {
            PECHO: [
                { id: 'fb_1', name: 'Press de banca', equipment: 'barbell' },
                { id: 'fb_2', name: 'Press inclinado mancuernas', equipment: 'dumbbell' },
                { id: 'fb_3', name: 'Aperturas con mancuernas', equipment: 'dumbbell' },
                { id: 'fb_4', name: 'Fondos en paralelas', equipment: 'body weight' },
                { id: 'fb_5', name: 'Press en máquina', equipment: 'machine' },
            ],
            ESPALDA: [
                { id: 'fb_6', name: 'Dominadas', equipment: 'body weight' },
                { id: 'fb_7', name: 'Remo con barra', equipment: 'barbell' },
                { id: 'fb_8', name: 'Remo en máquina', equipment: 'machine' },
                { id: 'fb_9', name: 'Jalón al pecho', equipment: 'cable' },
                { id: 'fb_10', name: 'Remo con mancuerna', equipment: 'dumbbell' },
            ],
            PIERNAS: [
                { id: 'fb_11', name: 'Sentadilla', equipment: 'barbell' },
                { id: 'fb_12', name: 'Prensa de piernas', equipment: 'machine' },
                { id: 'fb_13', name: 'Peso muerto rumano', equipment: 'barbell' },
                { id: 'fb_14', name: 'Extensiones de cuádriceps', equipment: 'machine' },
                { id: 'fb_15', name: 'Curl femoral', equipment: 'machine' },
            ],
            HOMBROS: [
                { id: 'fb_16', name: 'Press militar', equipment: 'barbell' },
                { id: 'fb_17', name: 'Elevaciones laterales', equipment: 'dumbbell' },
                { id: 'fb_18', name: 'Pájaros', equipment: 'dumbbell' },
                { id: 'fb_19', name: 'Face pulls', equipment: 'cable' },
            ],
            BICEPS: [
                { id: 'fb_20', name: 'Curl con barra', equipment: 'barbell' },
                { id: 'fb_21', name: 'Curl con mancuernas', equipment: 'dumbbell' },
                { id: 'fb_22', name: 'Curl martillo', equipment: 'dumbbell' },
            ],
            TRICEPS: [
                { id: 'fb_23', name: 'Press francés', equipment: 'barbell' },
                { id: 'fb_24', name: 'Extensiones en polea', equipment: 'cable' },
                { id: 'fb_25', name: 'Fondos en banco', equipment: 'body weight' },
            ],
            CORE: [
                { id: 'fb_26', name: 'Plancha', equipment: 'body weight' },
                { id: 'fb_27', name: 'Crunch en polea', equipment: 'cable' },
                { id: 'fb_28', name: 'Elevación de piernas', equipment: 'body weight' },
            ],
            GLUTEOS: [
                { id: 'fb_29', name: 'Hip thrust', equipment: 'barbell' },
                { id: 'fb_30', name: 'Patada de glúteo', equipment: 'machine' },
            ],
        };

        return ejerciciosBase[grupo] || ejerciciosBase.PECHO;
    }

    // ==========================================
    // REGISTRO DE ENTRENAMIENTO (RF-05)
    // ==========================================

    async registrarEntrenamiento(usuario_id, datos) {
        const caloriasQuemadas = this.estimarCaloriasQuemadas(
            datos.duracion_real,
            datos.intensidad || 'MODERADA'
        );

        const fechaLocal = datos.fecha
            ? datos.fecha.toString().split('T')[0]
            : (() => {
                const d = new Date();
                return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            })();

        // ✅ Sin desestructuración, pasar todo explícitamente
        const entrenamiento = await rutinasRepository.registrarEntrenamiento({
            usuario_id,
            sesion_rutina_id: datos.sesion_rutina_id,
            duracion_real: datos.duracion_real,
            rpe_general: datos.rpe_general,
            notas: datos.notas,
            fecha: fechaLocal,
            calorias_quemadas: caloriasQuemadas,
        });

        // Adaptación en background
        this.verificarAdaptacion(usuario_id, datos.sesion_rutina_id).catch(err =>
            console.warn('Error en adaptación (background):', err.message)
        );

        return { ...entrenamiento, calorias_quemadas: caloriasQuemadas };
    }

    async registrarSerie(entrenamiento_id, datos) {
        return await rutinasRepository.registrarSerie(entrenamiento_id, datos);
    }

    async registrarSeriesCompletas(entrenamiento_id, series) {
        // ✅ Insertar todas las series en una sola query batch
        return await rutinasRepository.registrarSeriesBatch(entrenamiento_id, series);
    }
    estimarCaloriasQuemadas(duracionMinutos, intensidad) {
        // MET (Metabolic Equivalent of Task) aproximados
        const mets = {
            BAJA: 3.5,      // Caminata, ejercicio ligero
            MODERADA: 5.0,  // Entrenamiento con pesas moderado
            ALTA: 7.0,      // Entrenamiento intenso
            MUY_ALTA: 9.0,  // HIIT, circuitos
        };

        const met = mets[intensidad] || 5.0;
        const pesoPromedio = 70; // kg - idealmente usar peso del usuario

        // Fórmula: Calorías = MET × peso(kg) × tiempo(horas)
        return Math.round(met * pesoPromedio * (duracionMinutos / 60));
    }

    // ==========================================
    // ADAPTACIÓN INTELIGENTE (RF-06)
    // ==========================================

    async verificarAdaptacion(usuario_id, sesion_rutina_id) {
        const rutina = await rutinasRepository.obtenerRutinaActiva(usuario_id);
        if (!rutina) return;

        // Obtener ejercicios de la sesión
        const sesion = rutina.sesiones.find(
            (s) => s.sesion_rutina_id === sesion_rutina_id
        );
        if (!sesion) return;

        for (const ejercicio of sesion.ejercicios) {
            await this.evaluarProgresionEjercicio(ejercicio);
        }
    }

    async evaluarProgresionEjercicio(ejercicio) {
        // Obtener últimas 3 sesiones de este ejercicio
        const progreso = await rutinasRepository.obtenerProgresoEjercicio(
            ejercicio.ejercicio_rutina_id,
            3
        );

        if (progreso.length < 9) return; // Necesitamos al menos 3 sesiones completas

        // Agrupar por sesión
        const sesiones = this.agruparPorSesion(progreso);

        if (sesiones.length < 3) return;

        // Analizar RPE de las últimas 3 sesiones
        const rpePromedio = this.calcularRPEPromedio(sesiones);
        const todasCompletadas = this.verificarSeriesCompletadas(sesiones);

        // Reglas de adaptación
        if (rpePromedio <= 7 && todasCompletadas) {
            // RPE bajo y todas las series completadas = SUBIR PESO
            const nuevoPeso = Math.round(ejercicio.peso_inicial * 1.05 * 10) / 10; // +5%
            await rutinasRepository.adaptarEjercicio(
                ejercicio.ejercicio_rutina_id,
                nuevoPeso,
                ejercicio.series_objetivo
            );
            console.log(`📈 Adaptación: ${ejercicio.nombre_ejercicio} - Peso aumentado a ${nuevoPeso}kg`);
        } else if (rpePromedio >= 9) {
            // RPE muy alto = MANTENER o BAJAR
            const nuevoPeso = Math.round(ejercicio.peso_inicial * 0.95 * 10) / 10; // -5%
            await rutinasRepository.adaptarEjercicio(
                ejercicio.ejercicio_rutina_id,
                nuevoPeso,
                ejercicio.series_objetivo
            );
            console.log(`📉 Adaptación: ${ejercicio.nombre_ejercicio} - Peso reducido a ${nuevoPeso}kg`);
        }
    }

    agruparPorSesion(progreso) {
        const sesiones = {};

        for (const serie of progreso) {
            const fecha = serie.fecha_entrenamiento.toISOString().split('T')[0];
            if (!sesiones[fecha]) {
                sesiones[fecha] = [];
            }
            sesiones[fecha].push(serie);
        }

        return Object.values(sesiones);
    }

    calcularRPEPromedio(sesiones) {
        let totalRPE = 0;
        let count = 0;

        for (const sesion of sesiones) {
            for (const serie of sesion) {
                if (serie.rpe) {
                    totalRPE += serie.rpe;
                    count++;
                }
            }
        }

        return count > 0 ? totalRPE / count : 7; // Default 7 si no hay datos
    }

    verificarSeriesCompletadas(sesiones) {
        for (const sesion of sesiones) {
            for (const serie of sesion) {
                if (!serie.completada) return false;
            }
        }
        return true;
    }

    // ==========================================
    // CONSULTAS
    // ==========================================

    async obtenerRutinaActiva(usuario_id) {
        const rutina = await rutinasRepository.obtenerRutinaActiva(usuario_id);
        if (!rutina) return null;

        // ✅ Agregar qué sesiones ya se completaron esta semana
        const sesionesCompletadasSemana = await rutinasRepository.obtenerSesionesCompletadasSemana(usuario_id);
        // ✅ Convertir a número para comparar correctamente (PostgreSQL devuelve strings)
        const idsCompletados = new Set(sesionesCompletadasSemana.map(s => parseInt(s.sesion_rutina_id)));

        rutina.sesiones = rutina.sesiones.map(s => ({
            ...s,
            completada_esta_semana: idsCompletados.has(parseInt(s.sesion_rutina_id)),
        }));

        return rutina;
    }

    async obtenerEstadisticas(usuario_id, dias = 30) {
        return await rutinasRepository.obtenerEstadisticas(usuario_id, dias);
    }

    async desactivarRutinasAnteriores(usuario_id) {
        // Implementar en repository si es necesario
        // Por ahora manejado por constraint en BD
    }

    // ==========================================
    // UTILIDADES
    // ==========================================

    generarNombreRutina(preferencias) {
        const nombres = {
            PERDER_GRASA: 'Plan Definición',
            GANAR_MUSCULO: 'Plan Hipertrofia',
            MANTENIMIENTO: 'Plan Mantenimiento',
            RENDIMIENTO: 'Plan Fuerza',
        };

        return `${nombres[preferencias.tipo_plan]} - ${preferencias.dias_semana} días`;
    }

    generarDescripcionRutina(preferencias, usuario) {
        return `Rutina personalizada de ${preferencias.dias_semana} días semanales, ` +
            `diseñada para nivel ${preferencias.nivel_experiencia.toLowerCase()} ` +
            `con objetivo de ${preferencias.tipo_plan.toLowerCase().replace('_', ' ')}.`;
    }

    generarNombreSesion(enfoque, dia) {
        const nombres = {
            FULL_BODY: 'Cuerpo Completo',
            EMPUJE: 'Empuje (Pecho, Hombros, Tríceps)',
            JALON: 'Jalón (Espalda, Bíceps)',
            PIERNAS: 'Piernas',
            PECHO: 'Pecho',
            PECHO_TRICEPS: 'Pecho y Tríceps',
            ESPALDA: 'Espalda',
            ESPALDA_BICEPS: 'Espalda y Bíceps',
            HOMBROS: 'Hombros',
            HOMBROS_CORE: 'Hombros y Core',
            BRAZOS: 'Brazos',
            PIERNAS_CUADRICEPS: 'Piernas (Cuádriceps)',
            PIERNAS_ISQUIOS: 'Piernas (Isquios)',
        };

        return `Día ${dia}: ${nombres[enfoque] || enfoque}`;
    }

    mezclarArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}

export default new RutinasService();