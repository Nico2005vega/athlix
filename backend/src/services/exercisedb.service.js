import axios from 'axios';
import { exerciseDBBreaker } from '../config/circuitBreaker.js';
import pool from '../config/db.js';

class ExerciseDBService {
    constructor() {
        this.baseURL = 'https://exercisedb.p.rapidapi.com';
        this.headers = {
            'X-RapidAPI-Key': process.env.EXERCISEDB_API_KEY,
            'X-RapidAPI-Host': 'exercisedb.p.rapidapi.com',
        };
        this.cache = new Map();
        this.cacheTTL = 24 * 60 * 60 * 1000; // 24 horas
    }

    // ==========================================
    // MAPEO DE GRUPOS MUSCULARES
    // ==========================================

    MAPEO_GRUPOS = {
        PECHO: 'chest',
        ESPALDA: 'back',
        PIERNAS: 'upper legs',
        CUADRICEPS: 'upper legs',
        ISQUIOTIBIALES: 'upper legs',
        GLUTEOS: 'upper legs',
        HOMBROS: 'shoulders',
        BICEPS: 'upper arms',
        TRICEPS: 'upper arms',
        ANTEBRAZOS: 'lower arms',
        CORE: 'waist',
        PANTORRILLAS: 'lower legs',
    };

    MAPEO_EQUIPAMIENTO = {
        MANCUERNAS: 'dumbbell',
        BARRA: 'barbell',
        MAQUINAS: 'machine',
        PESO_CORPORAL: 'body weight',
        BANDAS: 'band',
        KETTLEBELLS: 'kettlebell',
    };

    // ==========================================
    // TRADUCCIÓN DE NOMBRES AL ESPAÑOL
    // ==========================================

    TRADUCCIONES = {
        'barbell bench press': 'Press de banca con barra',
        'dumbbell bench press': 'Press de banca con mancuernas',
        'incline barbell bench press': 'Press inclinado con barra',
        'incline dumbbell bench press': 'Press inclinado con mancuernas',
        'decline barbell bench press': 'Press declinado con barra',
        'decline dumbbell bench press': 'Press declinado con mancuernas',
        'push-up': 'Flexiones',
        'push up': 'Flexiones',
        'wide push-up': 'Flexiones abiertas',
        'cable fly': 'Aperturas en polea',
        'dumbbell fly': 'Aperturas con mancuernas',
        'chest dip': 'Fondos para pecho',
        'pec deck fly': 'Aperturas en máquina pec deck',
        'machine chest press': 'Press de pecho en máquina',
        'chest press': 'Press de pecho',
        'pull-up': 'Dominadas',
        'pull up': 'Dominadas',
        'chin-up': 'Dominadas supinas',
        'barbell row': 'Remo con barra',
        'bent over barbell row': 'Remo inclinado con barra',
        'dumbbell row': 'Remo con mancuerna',
        'one arm dumbbell row': 'Remo unilateral con mancuerna',
        'seated cable row': 'Remo en polea sentado',
        'lat pulldown': 'Jalón al pecho',
        'wide grip lat pulldown': 'Jalón al pecho agarre ancho',
        'close grip lat pulldown': 'Jalón al pecho agarre cerrado',
        'face pull': 'Face pull en polea',
        'deadlift': 'Peso muerto',
        't-bar row': 'Remo en T',
        'hyperextension': 'Hiperextensión lumbar',
        'back extension': 'Extensión de espalda',
        'overhead press': 'Press militar',
        'barbell overhead press': 'Press militar con barra',
        'dumbbell shoulder press': 'Press de hombros con mancuernas',
        'arnold press': 'Press Arnold',
        'lateral raise': 'Elevaciones laterales',
        'dumbbell lateral raise': 'Elevaciones laterales con mancuernas',
        'front raise': 'Elevaciones frontales',
        'dumbbell front raise': 'Elevaciones frontales con mancuernas',
        'rear delt fly': 'Pájaros para deltoides posterior',
        'reverse fly': 'Pájaros inversos',
        'upright row': 'Remo al mentón',
        'shrug': 'Encogimientos de hombros',
        'barbell shrug': 'Encogimientos con barra',
        'dumbbell shrug': 'Encogimientos con mancuernas',
        'machine shoulder press': 'Press de hombros en máquina',
        'barbell curl': 'Curl con barra',
        'dumbbell curl': 'Curl con mancuernas',
        'hammer curl': 'Curl martillo',
        'concentration curl': 'Curl de concentración',
        'incline dumbbell curl': 'Curl inclinado con mancuernas',
        'preacher curl': 'Curl en banco predicador',
        'cable curl': 'Curl en polea',
        'ez bar curl': 'Curl con barra EZ',
        'spider curl': 'Curl araña',
        'reverse curl': 'Curl inverso',
        'tricep dip': 'Fondos para tríceps',
        'dip': 'Fondos en paralelas',
        'close grip bench press': 'Press de banca agarre cerrado',
        'skull crusher': 'Press francés',
        'ez bar skull crusher': 'Press francés con barra EZ',
        'tricep pushdown': 'Extensiones en polea alta',
        'cable tricep pushdown': 'Extensiones de tríceps en polea',
        'overhead tricep extension': 'Extensión de tríceps sobre la cabeza',
        'dumbbell tricep extension': 'Extensión de tríceps con mancuerna',
        'tricep kickback': 'Patada de tríceps',
        'diamond push-up': 'Flexiones diamante',
        'squat': 'Sentadilla',
        'barbell squat': 'Sentadilla con barra',
        'front squat': 'Sentadilla frontal',
        'goblet squat': 'Sentadilla goblet',
        'leg press': 'Prensa de piernas',
        'leg extension': 'Extensiones de cuádriceps',
        'leg curl': 'Curl femoral',
        'lying leg curl': 'Curl femoral tumbado',
        'seated leg curl': 'Curl femoral sentado',
        'romanian deadlift': 'Peso muerto rumano',
        'stiff leg deadlift': 'Peso muerto piernas rígidas',
        'lunge': 'Zancadas',
        'dumbbell lunge': 'Zancadas con mancuernas',
        'walking lunge': 'Zancadas caminando',
        'hip thrust': 'Hip thrust',
        'glute bridge': 'Puente de glúteos',
        'bulgarian split squat': 'Sentadilla búlgara',
        'step up': 'Subida al cajón',
        'sumo squat': 'Sentadilla sumo',
        'sumo deadlift': 'Peso muerto sumo',
        'hack squat': 'Hack squat',
        'calf raise': 'Elevaciones de talones',
        'standing calf raise': 'Elevaciones de talones de pie',
        'seated calf raise': 'Elevaciones de talones sentado',
        'donkey calf raise': 'Elevaciones de talones burro',
        'plank': 'Plancha',
        'side plank': 'Plancha lateral',
        'crunch': 'Crunch abdominal',
        'sit-up': 'Abdominales',
        'sit up': 'Abdominales',
        'bicycle crunch': 'Crunch bicicleta',
        'russian twist': 'Giro ruso',
        'leg raise': 'Elevación de piernas',
        'hanging leg raise': 'Elevación de piernas colgado',
        'cable crunch': 'Crunch en polea',
        'ab wheel rollout': 'Rueda abdominal',
        'mountain climber': 'Escaladores',
        'flutter kick': 'Patadas de natación',
        'dead bug': 'Bicho muerto',
        'hollow body hold': 'Hollow body',
        'v-up': 'V-up',
        'toe touch': 'Toque de pies',
        'woodchop': 'Leñador en polea',
    };

    traducirNombre(nombreIngles) {
        const lower = nombreIngles.toLowerCase();
        if (this.TRADUCCIONES[lower]) {
            return this.TRADUCCIONES[lower];
        }
        for (const [ingles, espanol] of Object.entries(this.TRADUCCIONES)) {
            if (lower.includes(ingles)) {
                return espanol;
            }
        }
        return nombreIngles.charAt(0).toUpperCase() + nombreIngles.slice(1);
    }

    traducirEjercicios(ejercicios) {
        return ejercicios.map(ej => ({
            ...ej,
            name: this.traducirNombre(ej.name),
            nameOriginal: ej.name,
        }));
    }

    // ==========================================
    // BÚSQUEDA DE EJERCICIOS
    // ==========================================

    async buscarPorGrupoMuscular(grupo, equipamiento = []) {
        const grupoAPI = this.MAPEO_GRUPOS[grupo];
        if (!grupoAPI) {
            console.warn(`Grupo muscular no mapeado: ${grupo}`);
            return [];
        }

        const cacheKey = `${grupoAPI}_${equipamiento.sort().join(',')}`;

        // Verificar caché
        if (this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.cacheTTL) {
                return cached.data;
            }
        }

        try {
            const ejercicios = await exerciseDBBreaker.execute(async () => {
                const response = await axios.get(
                    `${this.baseURL}/exercises/bodyPart/${grupoAPI}`,
                    { headers: this.headers }
                );
                return response.data;
            });

            // Filtrar por equipamiento si se especifica
            let filtrados = ejercicios;
            if (equipamiento.length > 0) {
                const equipamientoAPI = equipamiento
                    .map((e) => this.MAPEO_EQUIPAMIENTO[e])
                    .filter(Boolean);

                const porEquipamiento = ejercicios.filter((e) =>
                    equipamientoAPI.includes(e.equipment)
                );

                // ← FIX: si quedan menos de 3 con el filtro, usar todos los del grupo
                filtrados = porEquipamiento.length >= 3 ? porEquipamiento : ejercicios;

                if (porEquipamiento.length < 3) {
                    console.warn(`⚠️ Grupo ${grupo}: solo ${porEquipamiento.length} ejercicios con equipamiento seleccionado, usando todos los disponibles.`);
                }
            }

            // Traducir nombres al español
            filtrados = this.traducirEjercicios(filtrados);

            // Guardar en caché
            this.cache.set(cacheKey, {
                data: filtrados,
                timestamp: Date.now(),
            });

            // Guardar en BD para respaldo
            await this.guardarEnCache(filtrados);

            console.log(`Grupo ${grupo}: ${filtrados.length} ejercicios obtenidos`);
            return filtrados;
        } catch (error) {
            console.error(`Error al buscar ejercicios: ${error.message}`);
            return await this.recuperarDeCache(grupoAPI);
        }
    }

    async buscarPorNombre(nombre, limite = 10) {
        try {
            const ejercicios = await exerciseDBBreaker.execute(async () => {
                const response = await axios.get(
                    `${this.baseURL}/exercises/name/${encodeURIComponent(nombre.toLowerCase())}`,
                    { headers: this.headers }
                );
                return response.data;
            });

            return this.traducirEjercicios(ejercicios.slice(0, limite));
        } catch (error) {
            console.error(`Error buscando ejercicio por nombre: ${error.message}`);
            const result = await pool.query(
                `SELECT * FROM ejercicios_cache WHERE nombre ILIKE $1 LIMIT $2`,
                [`%${nombre}%`, limite]
            );
            return result.rows;
        }
    }

    async obtenerEjercicioPorId(id) {
        try {
            const ejercicio = await exerciseDBBreaker.execute(async () => {
                const response = await axios.get(
                    `${this.baseURL}/exercises/exercise/${id}`,
                    { headers: this.headers }
                );
                return response.data;
            });

            return { ...ejercicio, name: this.traducirNombre(ejercicio.name) };
        } catch (error) {
            console.error(`Error obteniendo ejercicio ${id}: ${error.message}`);
            const result = await pool.query(
                'SELECT * FROM ejercicios_cache WHERE api_id = $1',
                [id]
            );
            return result.rows[0];
        }
    }

    // ==========================================
    // CACHÉ EN BASE DE DATOS
    // ==========================================

    async guardarEnCache(ejercicios) {
        const client = await pool.connect();
        try {
            for (const ej of ejercicios.slice(0, 100)) {
                await client.query(
                    `INSERT INTO ejercicios_cache (
                        api_id, nombre, grupo_muscular, equipamiento,
                        gif_url, instrucciones, musculo_secundario
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7)
                    ON CONFLICT (api_id) DO UPDATE SET
                        nombre = $2,
                        ultima_actualizacion = CURRENT_TIMESTAMP`,
                    [
                        ej.id,
                        ej.name,
                        ej.bodyPart,
                        ej.equipment,
                        ej.gifUrl,
                        JSON.stringify(ej.instructions || []),
                        JSON.stringify(ej.secondaryMuscles || []),
                    ]
                );
            }
        } finally {
            client.release();
        }
    }

    async recuperarDeCache(grupoMuscular) {
        const result = await pool.query(
            `SELECT 
                api_id as id,
                nombre as name,
                grupo_muscular as "bodyPart",
                equipamiento as equipment,
                gif_url as "gifUrl",
                instrucciones as instructions
            FROM ejercicios_cache
            WHERE grupo_muscular = $1
            LIMIT 50`,
            [grupoMuscular]
        );

        return result.rows.map((row) => ({
            ...row,
            instructions: JSON.parse(row.instructions || '[]'),
        }));
    }

    // ==========================================
    // UTILIDADES
    // ==========================================

    obtenerEstadoCircuitBreaker() {
        return exerciseDBBreaker.getState();
    }

    limpiarCache() {
        this.cache.clear();
        console.log('🧹 Caché de ExerciseDB limpiado');
    }
}

export default new ExerciseDBService();
