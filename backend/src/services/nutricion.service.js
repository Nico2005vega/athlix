import nutricionRepository from '../repositories/nutricion.repository.js';
import biometricoService from './biometrico.service.js';
import biometricoRepository from '../repositories/biometrico.repository.js';
import nutritionixService from './nutritionix.service.js';

class NutricionService {
    // ==========================================
    // DISTRIBUCIÓN DE MACROS POR OBJETIVO
    // ==========================================

    DISTRIBUCIONES_MACROS = {
        PERDER_GRASA: {
            proteinas: 0.35,      // 35% de calorías
            carbohidratos: 0.35,  // 35% de calorías
            grasas: 0.30,         // 30% de calorías
            proteinas_por_kg: 2.2, // gramos por kg de peso
        },
        GANAR_MUSCULO: {
            proteinas: 0.30,
            carbohidratos: 0.45,
            grasas: 0.25,
            proteinas_por_kg: 2.0,
        },
        MANTENIMIENTO: {
            proteinas: 0.25,
            carbohidratos: 0.45,
            grasas: 0.30,
            proteinas_por_kg: 1.6,
        },
    };

    // Calorías por gramo de macronutriente
    CALORIAS_POR_GRAMO = {
        proteinas: 4,
        carbohidratos: 4,
        grasas: 9,
        fibra: 2, // Parcialmente digerible
    };

    // ==========================================
    // REGISTRO DE ALIMENTOS (RF-07)
    // ==========================================

    async registrarAlimento(usuario_id, datos) {
        // Validar que los macros suman correctamente (aproximadamente)
        const caloriasCalculadas =
            (datos.proteinas * 4) +
            (datos.carbohidratos * 4) +
            (datos.grasas * 9);

        // Permitir un margen del 10%
        if (Math.abs(caloriasCalculadas - datos.calorias) > datos.calorias * 0.1) {
            console.warn(
                `Advertencia: Calorías reportadas (${datos.calorias}) difieren de calculadas (${caloriasCalculadas})`
            );
        }

        // Registrar el alimento
        const registro = await nutricionRepository.registrarAlimento(usuario_id, datos);

        // Obtener resumen actualizado del día
        const fecha = datos.fecha
            ? datos.fecha.toString().split('T')[0]
            : new Date().toISOString().split('T')[0];
        const resumenDia = await this.obtenerResumenDia(usuario_id, fecha);

        return {
            registro,
            resumenDia,
        };
    }

    async actualizarRegistro(registro_id, usuario_id, datos) {
        return await nutricionRepository.actualizarRegistro(registro_id, usuario_id, datos);
    }

    async eliminarRegistro(registro_id, usuario_id) {
        return await nutricionRepository.eliminarRegistro(registro_id, usuario_id);
    }

    // ==========================================
    // BÚSQUEDA DE ALIMENTOS (API Externa)
    // ==========================================

    async buscarAlimento(query, cantidad = 10) {
        const enCache = await nutricionRepository.buscarEnCache(query, cantidad);
        console.log('🔍 Query:', query, '| En caché:', enCache.length); // ← AGREGAR

        if (enCache.length >= cantidad) {
            return enCache;
        }

        try {
            const resultadosAPI = await nutritionixService.buscarAlimentos(query, cantidad);
            console.log('📦 Resultados API:', resultadosAPI.length, JSON.stringify(resultadosAPI[0])); // ← AGREGAR

            for (const alimento of resultadosAPI) {
                await nutricionRepository.cachearAlimentoExterno(alimento);
            }

            const combinados = [...enCache, ...resultadosAPI];
            const unicos = this.eliminarDuplicados(combinados);

            return unicos.slice(0, cantidad);
        } catch (error) {
            console.error('Error buscando en API externa:', error);
            return enCache;
        }
    }

    eliminarDuplicados(alimentos) {
        const vistos = new Set();
        return alimentos.filter((a) => {
            const key = a.nombre?.toLowerCase() || a.name?.toLowerCase();
            if (vistos.has(key)) return false;
            vistos.add(key);
            return true;
        });
    }

    // ==========================================
    // CÁLCULO DE MACROS (RF-08)
    // ==========================================

    async calcularObjetivosMacros(usuario_id, objetivo) {
        // Obtener datos biométricos actuales
        const biometrico = await biometricoRepository.obtenerUltimo(usuario_id);

        if (!biometrico) {
            throw new Error('Necesitas registrar tus datos biométricos primero');
        }

        // Obtener TDEE
        const tdee = biometrico.tdee;

        // Calcular calorías objetivo según meta
        const caloriasObjetivo = biometricoService.calcularCaloriasObjetivo(tdee, objetivo);

        // Obtener distribución de macros
        const distribucion = this.DISTRIBUCIONES_MACROS[objetivo] || this.DISTRIBUCIONES_MACROS.MANTENIMIENTO;

        // Calcular gramos de cada macro
        const proteinas = Math.round(
            Math.max(
                (caloriasObjetivo * distribucion.proteinas) / this.CALORIAS_POR_GRAMO.proteinas,
                biometrico.peso * distribucion.proteinas_por_kg // Mínimo por kg de peso
            )
        );

        const grasas = Math.round(
            (caloriasObjetivo * distribucion.grasas) / this.CALORIAS_POR_GRAMO.grasas
        );

        // Carbohidratos = calorías restantes
        const caloriasProteinas = proteinas * this.CALORIAS_POR_GRAMO.proteinas;
        const caloriasGrasas = grasas * this.CALORIAS_POR_GRAMO.grasas;
        const carbohidratos = Math.round(
            (caloriasObjetivo - caloriasProteinas - caloriasGrasas) / this.CALORIAS_POR_GRAMO.carbohidratos
        );

        // Fibra recomendada (14g por cada 1000 kcal)
        const fibra = Math.round((caloriasObjetivo / 1000) * 14);

        const objetivos = {
            calorias: caloriasObjetivo,
            proteinas,
            carbohidratos,
            grasas,
            fibra,
        };

        // Guardar objetivos
        await nutricionRepository.guardarObjetivosMacros(usuario_id, objetivos);

        return {
            objetivos,
            distribucion: {
                proteinas_porcentaje: Math.round(distribucion.proteinas * 100),
                carbohidratos_porcentaje: Math.round(
                    (carbohidratos * 4 * 100) / caloriasObjetivo
                ),
                grasas_porcentaje: Math.round(distribucion.grasas * 100),
            },
            basadoEn: {
                tdee,
                peso: biometrico.peso,
                objetivo,
            },
        };
    }

    async obtenerObjetivosMacros(usuario_id) {
        let objetivos = await nutricionRepository.obtenerObjetivosMacros(usuario_id);

        // Si no tiene objetivos, calcular con mantenimiento por defecto
        if (!objetivos) {
            const resultado = await this.calcularObjetivosMacros(usuario_id, 'MANTENIMIENTO');
            objetivos = resultado.objetivos;
        }

        return objetivos;
    }

    // ==========================================
    // RESÚMENES Y ANÁLISIS
    // ==========================================

    async obtenerResumenDia(usuario_id, fecha) {
        const [resumen, objetivos, porComida] = await Promise.all([
            nutricionRepository.obtenerResumenDia(usuario_id, fecha),
            this.obtenerObjetivosMacros(usuario_id),
            nutricionRepository.obtenerRegistrosPorComida(usuario_id, fecha),
        ]);

        // Calcular progreso
        const progreso = {
            calorias: {
                consumidas: resumen.calorias_totales,
                objetivo: objetivos.calorias_objetivo,
                porcentaje: Math.round(
                    (resumen.calorias_totales / objetivos.calorias_objetivo) * 100
                ),
                restantes: objetivos.calorias_objetivo - resumen.calorias_totales,
            },
            proteinas: {
                consumidas: resumen.proteinas_totales,
                objetivo: objetivos.proteinas_objetivo,
                porcentaje: Math.round(
                    (resumen.proteinas_totales / objetivos.proteinas_objetivo) * 100
                ),
            },
            carbohidratos: {
                consumidos: resumen.carbohidratos_totales,
                objetivo: objetivos.carbohidratos_objetivo,
                porcentaje: Math.round(
                    (resumen.carbohidratos_totales / objetivos.carbohidratos_objetivo) * 100
                ),
            },
            grasas: {
                consumidas: resumen.grasas_totales,
                objetivo: objetivos.grasas_objetivo,
                porcentaje: Math.round(
                    (resumen.grasas_totales / objetivos.grasas_objetivo) * 100
                ),
            },
        };

        return {
            fecha,
            resumen,
            progreso,
            porComida,
            recomendaciones: this.generarRecomendacionesDia(progreso),
        };
    }

    async obtenerResumenSemanal(usuario_id, fecha_inicio) {
        const [resumen, objetivos] = await Promise.all([
            nutricionRepository.obtenerResumenSemanal(usuario_id, fecha_inicio),
            this.obtenerObjetivosMacros(usuario_id),
        ]);

        // Calcular promedios
        const totalDias = resumen.length;
        const promedios = {
            calorias: Math.round(
                resumen.reduce((sum, d) => sum + parseFloat(d.calorias || 0), 0) / totalDias
            ),
            proteinas: Math.round(
                resumen.reduce((sum, d) => sum + parseFloat(d.proteinas || 0), 0) / totalDias
            ),
            carbohidratos: Math.round(
                resumen.reduce((sum, d) => sum + parseFloat(d.carbohidratos || 0), 0) / totalDias
            ),
            grasas: Math.round(
                resumen.reduce((sum, d) => sum + parseFloat(d.grasas || 0), 0) / totalDias
            ),
        };

        // Calcular cumplimiento
        const diasCumplidos = resumen.filter(
            (d) => parseFloat(d.calorias) >= objetivos.calorias_objetivo * 0.9 &&
                parseFloat(d.calorias) <= objetivos.calorias_objetivo * 1.1
        ).length;

        return {
            fecha_inicio,
            dias: resumen,
            promedios,
            cumplimiento: {
                dias_objetivo: diasCumplidos,
                total_dias: totalDias,
                porcentaje: Math.round((diasCumplidos / totalDias) * 100),
            },
        };
    }

    // ==========================================
    // RECOMENDACIONES INTELIGENTES
    // ==========================================

    generarRecomendacionesDia(progreso) {
        const recomendaciones = [];
        const horaActual = new Date().getHours();

        // Análisis de proteínas
        if (progreso.proteinas.porcentaje < 50 && horaActual >= 14) {
            recomendaciones.push({
                tipo: 'PROTEINAS',
                prioridad: 'ALTA',
                mensaje: `Te faltan ${progreso.proteinas.objetivo - progreso.proteinas.consumidas}g de proteína. Considera incluir pollo, pescado, huevos o legumbres.`,
                sugerencias: ['Pechuga de pollo (31g/100g)', 'Salmón (25g/100g)', 'Huevos (13g/2 unidades)'],
            });
        }

        // Análisis de calorías
        if (progreso.calorias.porcentaje > 90 && horaActual < 20) {
            recomendaciones.push({
                tipo: 'CALORIAS',
                prioridad: 'MEDIA',
                mensaje: 'Estás cerca de tu límite calórico. Opta por opciones bajas en calorías para el resto del día.',
                sugerencias: ['Ensalada verde', 'Verduras al vapor', 'Proteína magra'],
            });
        } else if (progreso.calorias.porcentaje < 40 && horaActual >= 18) {
            recomendaciones.push({
                tipo: 'CALORIAS',
                prioridad: 'MEDIA',
                mensaje: `Te quedan ${progreso.calorias.restantes} kcal por consumir. No saltes comidas.`,
            });
        }

        // Análisis de grasas
        if (progreso.grasas.porcentaje > 80 && progreso.calorias.porcentaje < 70) {
            recomendaciones.push({
                tipo: 'GRASAS',
                prioridad: 'MEDIA',
                mensaje: 'Has consumido muchas grasas. Elige opciones más bajas en grasa para el resto del día.',
            });
        }

        // Balance general
        if (
            Math.abs(progreso.proteinas.porcentaje - progreso.carbohidratos.porcentaje) > 30 &&
            Math.abs(progreso.proteinas.porcentaje - progreso.grasas.porcentaje) > 30
        ) {
            recomendaciones.push({
                tipo: 'BALANCE',
                prioridad: 'BAJA',
                mensaje: 'Tu distribución de macros está desbalanceada. Intenta equilibrar proteínas, carbohidratos y grasas.',
            });
        }

        return recomendaciones;
    }

    async obtenerSugerenciasComida(usuario_id, tipoComida) {
        // Obtener progreso actual del día
        const fecha = new Date().toISOString().split('T')[0];
        const progreso = await this.calcularProgresoDia(usuario_id, fecha);

        // Calcular macros restantes
        const restante = {
            calorias: Math.max(0, progreso.calorias_restantes),
            proteinas: Math.max(0, progreso.proteinas_restantes),
            carbohidratos: Math.max(0, progreso.carbohidratos_restantes),
            grasas: Math.max(0, progreso.grasas_restantes),
        };

        // Obtener alimentos frecuentes del usuario
        const favoritos = await nutricionRepository.obtenerAlimentosFrecuentes(usuario_id, 5);

        // Generar sugerencias basadas en lo que falta
        const sugerencias = [];

        if (restante.proteinas > 20) {
            sugerencias.push({
                categoria: 'Alto en proteína',
                alimentos: ['Pechuga de pollo', 'Claras de huevo', 'Atún', 'Yogur griego'],
            });
        }

        if (restante.carbohidratos > 30 && restante.calorias > 200) {
            sugerencias.push({
                categoria: 'Carbohidratos complejos',
                alimentos: ['Arroz integral', 'Avena', 'Batata', 'Quinoa'],
            });
        }

        if (restante.grasas > 10 && restante.calorias > 150) {
            sugerencias.push({
                categoria: 'Grasas saludables',
                alimentos: ['Aguacate', 'Frutos secos', 'Aceite de oliva'],
            });
        }

        return {
            tipoComida,
            macrosRestantes: restante,
            sugerencias,
            favoritos,
        };
    }

    async calcularProgresoDia(usuario_id, fecha) {
        return await nutricionRepository.calcularProgresoDia(usuario_id, fecha);
    }

    // ==========================================
    // ALIMENTOS FAVORITOS
    // ==========================================

    async agregarFavorito(usuario_id, datos) {
        return await nutricionRepository.guardarAlimentoFavorito(usuario_id, datos);
    }

    async obtenerFavoritos(usuario_id) {
        return await nutricionRepository.obtenerAlimentosFavoritos(usuario_id);
    }

    async eliminarFavorito(favorito_id, usuario_id) {
        return await nutricionRepository.eliminarAlimentoFavorito(favorito_id, usuario_id);
    }

    // ==========================================
    // ESTADÍSTICAS (RF-12)
    // ==========================================

    async obtenerEstadisticas(usuario_id, dias = 30) {
        const [tendencia, distribucion, promedios, cumplimiento] = await Promise.all([
            nutricionRepository.obtenerTendenciaCalorias(usuario_id, dias),
            nutricionRepository.obtenerDistribucionComidas(usuario_id, dias),
            nutricionRepository.obtenerPromedioMacros(usuario_id, dias),
            nutricionRepository.obtenerCumplimientoObjetivos(usuario_id, dias),
        ]);

        return {
            tendencia,
            distribucion,
            promedios,
            cumplimiento,
        };
    }
}

export default new NutricionService();