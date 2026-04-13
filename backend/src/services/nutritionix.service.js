import axios from 'axios';

// ==========================================
// DICCIONARIO ESPAÑOL → INGLÉS
// ==========================================
const DICCIONARIO_ES_EN = {
    'avena': 'oatmeal', 'arroz': 'rice', 'pan': 'bread', 'pasta': 'pasta',
    'maiz': 'corn', 'maíz': 'corn', 'trigo': 'wheat', 'cebada': 'barley',
    'quinoa': 'quinoa', 'granola': 'granola', 'cereal': 'cereal',
    'leche': 'milk', 'yogur': 'yogurt', 'yogurt': 'yogurt', 'queso': 'cheese',
    'mantequilla': 'butter', 'crema': 'cream',
    'banano': 'banana', 'banana': 'banana', 'manzana': 'apple', 'naranja': 'orange',
    'pera': 'pear', 'uva': 'grape', 'fresa': 'strawberry', 'fresas': 'strawberries',
    'mango': 'mango', 'piña': 'pineapple', 'pina': 'pineapple',
    'papaya': 'papaya', 'aguacate': 'avocado', 'limon': 'lemon', 'limón': 'lemon',
    'durazno': 'peach', 'ciruela': 'plum',
    'zanahoria': 'carrot', 'tomate': 'tomato', 'lechuga': 'lettuce',
    'espinaca': 'spinach', 'brocoli': 'broccoli', 'brócoli': 'broccoli',
    'cebolla': 'onion', 'ajo': 'garlic', 'papa': 'potato', 'papas': 'potato',
    'batata': 'sweet potato', 'pepino': 'cucumber', 'apio': 'celery',
    'coliflor': 'cauliflower', 'berenjena': 'eggplant', 'calabaza': 'pumpkin',
    'pollo': 'chicken', 'pechuga': 'chicken breast', 'carne': 'beef',
    'res': 'beef', 'cerdo': 'pork', 'salmon': 'salmon', 'salmón': 'salmon',
    'atun': 'tuna', 'atún': 'tuna', 'huevo': 'egg', 'huevos': 'eggs',
    'jamon': 'ham', 'jamón': 'ham', 'tocino': 'bacon', 'pavo': 'turkey',
    'sardina': 'sardine', 'camarones': 'shrimp', 'tilapia': 'tilapia',
    'frijoles': 'beans', 'frijol': 'beans', 'lentejas': 'lentils',
    'garbanzos': 'chickpeas', 'soya': 'soy', 'tofu': 'tofu',
    'almendras': 'almonds', 'nueces': 'walnuts', 'mani': 'peanuts',
    'maní': 'peanuts', 'cacahuate': 'peanuts', 'chia': 'chia seeds',
    'chía': 'chia seeds', 'linaza': 'flaxseed',
    'aceite': 'oil', 'aceite de oliva': 'olive oil',
    'cafe': 'coffee', 'café': 'coffee', 'te': 'tea', 'té': 'tea',
    'jugo': 'juice', 'azucar': 'sugar', 'azúcar': 'sugar',
    'miel': 'honey', 'chocolate': 'chocolate', 'mermelada': 'jam',
};

const traducirAIngles = (texto) => {
    const lower = texto.toLowerCase().trim();
    if (DICCIONARIO_ES_EN[lower]) return DICCIONARIO_ES_EN[lower];
    for (const [es, en] of Object.entries(DICCIONARIO_ES_EN)) {
        if (lower.includes(es)) return lower.replace(es, en);
    }
    return texto;
};

// ==========================================
// BASE DE DATOS LOCAL (valores por 100g)
// Fuente: USDA FoodData Central
// ==========================================
const BD_LOCAL = {
    'egg': { calorias: 155, proteinas: 13, carbohidratos: 1.1, grasas: 11, fibra: 0 },
    'eggs': { calorias: 155, proteinas: 13, carbohidratos: 1.1, grasas: 11, fibra: 0 },
    'chicken': { calorias: 165, proteinas: 31, carbohidratos: 0, grasas: 3.6, fibra: 0 },
    'chicken breast': { calorias: 165, proteinas: 31, carbohidratos: 0, grasas: 3.6, fibra: 0 },
    'beef': { calorias: 250, proteinas: 26, carbohidratos: 0, grasas: 15, fibra: 0 },
    'salmon': { calorias: 208, proteinas: 20, carbohidratos: 0, grasas: 13, fibra: 0 },
    'tuna': { calorias: 144, proteinas: 30, carbohidratos: 0, grasas: 3.2, fibra: 0 },
    'milk': { calorias: 61, proteinas: 3.2, carbohidratos: 4.8, grasas: 3.3, fibra: 0 },
    'oatmeal': { calorias: 389, proteinas: 17, carbohidratos: 66, grasas: 7, fibra: 10 },
    'rice': { calorias: 130, proteinas: 2.7, carbohidratos: 28, grasas: 0.3, fibra: 0.4 },
    'banana': { calorias: 89, proteinas: 1.1, carbohidratos: 23, grasas: 0.3, fibra: 2.6 },
    'apple': { calorias: 52, proteinas: 0.3, carbohidratos: 14, grasas: 0.2, fibra: 2.4 },
    'potato': { calorias: 77, proteinas: 2, carbohidratos: 17, grasas: 0.1, fibra: 2.2 },
    'sweet potato': { calorias: 86, proteinas: 1.6, carbohidratos: 20, grasas: 0.1, fibra: 3 },
    'yogurt': { calorias: 59, proteinas: 10, carbohidratos: 3.6, grasas: 0.4, fibra: 0 },
    'bread': { calorias: 265, proteinas: 9, carbohidratos: 49, grasas: 3.2, fibra: 2.7 },
    'cheese': { calorias: 402, proteinas: 25, carbohidratos: 1.3, grasas: 33, fibra: 0 },
    'avocado': { calorias: 160, proteinas: 2, carbohidratos: 9, grasas: 15, fibra: 7 },
    'almonds': { calorias: 579, proteinas: 21, carbohidratos: 22, grasas: 50, fibra: 12 },
    'peanuts': { calorias: 567, proteinas: 26, carbohidratos: 16, grasas: 49, fibra: 8.5 },
    'beans': { calorias: 127, proteinas: 8.7, carbohidratos: 23, grasas: 0.5, fibra: 6.4 },
    'lentils': { calorias: 116, proteinas: 9, carbohidratos: 20, grasas: 0.4, fibra: 7.9 },
    'broccoli': { calorias: 34, proteinas: 2.8, carbohidratos: 7, grasas: 0.4, fibra: 2.6 },
    'spinach': { calorias: 23, proteinas: 2.9, carbohidratos: 3.6, grasas: 0.4, fibra: 2.2 },
    'carrot': { calorias: 41, proteinas: 0.9, carbohidratos: 10, grasas: 0.2, fibra: 2.8 },
    'tomato': { calorias: 18, proteinas: 0.9, carbohidratos: 3.9, grasas: 0.2, fibra: 1.2 },
    'orange': { calorias: 47, proteinas: 0.9, carbohidratos: 12, grasas: 0.1, fibra: 2.4 },
    'strawberry': { calorias: 32, proteinas: 0.7, carbohidratos: 7.7, grasas: 0.3, fibra: 2 },
    'mango': { calorias: 60, proteinas: 0.8, carbohidratos: 15, grasas: 0.4, fibra: 1.6 },
    'pineapple': { calorias: 50, proteinas: 0.5, carbohidratos: 13, grasas: 0.1, fibra: 1.4 },
    'corn': { calorias: 86, proteinas: 3.3, carbohidratos: 19, grasas: 1.4, fibra: 2.7 },
    'pasta': { calorias: 131, proteinas: 5, carbohidratos: 25, grasas: 1.1, fibra: 1.8 },
    'butter': { calorias: 717, proteinas: 0.9, carbohidratos: 0.1, grasas: 81, fibra: 0 },
    'honey': { calorias: 304, proteinas: 0.3, carbohidratos: 82, grasas: 0, fibra: 0.2 },
    'pork': { calorias: 242, proteinas: 27, carbohidratos: 0, grasas: 14, fibra: 0 },
    'turkey': { calorias: 189, proteinas: 29, carbohidratos: 0, grasas: 7, fibra: 0 },
    'shrimp': { calorias: 99, proteinas: 24, carbohidratos: 0.2, grasas: 0.3, fibra: 0 },
    'tilapia': { calorias: 96, proteinas: 20, carbohidratos: 0, grasas: 1.7, fibra: 0 },
    'chickpeas': { calorias: 164, proteinas: 9, carbohidratos: 27, grasas: 2.6, fibra: 7.6 },
    'tofu': { calorias: 76, proteinas: 8, carbohidratos: 1.9, grasas: 4.8, fibra: 0.3 },
    'granola': { calorias: 471, proteinas: 10, carbohidratos: 64, grasas: 20, fibra: 6.7 },
    'chocolate': { calorias: 546, proteinas: 5, carbohidratos: 60, grasas: 31, fibra: 7 },
    'ham': { calorias: 145, proteinas: 21, carbohidratos: 1.5, grasas: 6, fibra: 0 },
    'bacon': { calorias: 541, proteinas: 37, carbohidratos: 1.4, grasas: 42, fibra: 0 },
    'peach': { calorias: 39, proteinas: 0.9, carbohidratos: 10, grasas: 0.3, fibra: 1.5 },
    'pear': { calorias: 57, proteinas: 0.4, carbohidratos: 15, grasas: 0.1, fibra: 3.1 },
    'lemon': { calorias: 29, proteinas: 1.1, carbohidratos: 9, grasas: 0.3, fibra: 2.8 },
    'cucumber': { calorias: 15, proteinas: 0.7, carbohidratos: 3.6, grasas: 0.1, fibra: 0.5 },
    'onion': { calorias: 40, proteinas: 1.1, carbohidratos: 9, grasas: 0.1, fibra: 1.7 },
    'garlic': { calorias: 149, proteinas: 6.4, carbohidratos: 33, grasas: 0.5, fibra: 2.1 },
    'cauliflower': { calorias: 25, proteinas: 1.9, carbohidratos: 5, grasas: 0.3, fibra: 2 },
    'eggplant': { calorias: 25, proteinas: 1, carbohidratos: 6, grasas: 0.2, fibra: 3 },
    'pumpkin': { calorias: 26, proteinas: 1, carbohidratos: 6.5, grasas: 0.1, fibra: 0.5 },
    'chia seeds': { calorias: 486, proteinas: 17, carbohidratos: 42, grasas: 31, fibra: 34 },
    'flaxseed': { calorias: 534, proteinas: 18, carbohidratos: 29, grasas: 42, fibra: 27 },
    'walnuts': { calorias: 654, proteinas: 15, carbohidratos: 14, grasas: 65, fibra: 6.7 },
    'coffee': { calorias: 2, proteinas: 0.3, carbohidratos: 0, grasas: 0, fibra: 0 },
    'sugar': { calorias: 387, proteinas: 0, carbohidratos: 100, grasas: 0, fibra: 0 },
    'olive oil': { calorias: 884, proteinas: 0, carbohidratos: 0, grasas: 100, fibra: 0 },
    'sardine': { calorias: 208, proteinas: 25, carbohidratos: 0, grasas: 11, fibra: 0 },
    'quinoa': { calorias: 120, proteinas: 4.4, carbohidratos: 22, grasas: 1.9, fibra: 2.8 },
    'grape': { calorias: 69, proteinas: 0.7, carbohidratos: 18, grasas: 0.2, fibra: 0.9 },
    'lettuce': { calorias: 15, proteinas: 1.4, carbohidratos: 2.9, grasas: 0.2, fibra: 1.3 },
    'celery': { calorias: 16, proteinas: 0.7, carbohidratos: 3, grasas: 0.2, fibra: 1.6 },
    'jam': { calorias: 278, proteinas: 0.4, carbohidratos: 69, grasas: 0.1, fibra: 1.6 },
    'oil': { calorias: 884, proteinas: 0, carbohidratos: 0, grasas: 100, fibra: 0 },
    'wheat': { calorias: 340, proteinas: 13, carbohidratos: 72, grasas: 2.5, fibra: 10 },
    'barley': { calorias: 354, proteinas: 12, carbohidratos: 73, grasas: 2.3, fibra: 17 },
};

class NutritionixService {
    constructor() {
        this.baseURL = 'https://world.openfoodfacts.org';
        this.cache = new Map();
        this.cacheTTL = 7 * 24 * 60 * 60 * 1000;
    }

    // ==========================================
    // PARSEAR COMBINACIONES
    // ==========================================

    parsearCombinacion(query) {
        const separadores = /\s+con\s+|\s+y\s+|\s+más\s+|\s+mas\s+|,/i;
        const partes = query.split(separadores).map(p => p.trim()).filter(Boolean);

        return partes.map(parte => {
            const matchGramos = parte.match(/^(\d+)\s*g\s+(.+)$/i);
            const matchCantidad = parte.match(/^(\d+)\s+(.+)$/i);
            const matchUn = parte.match(/^un[ao]?\s+(.+)$/i);

            let nombre_es, gramos;
            if (matchGramos) { nombre_es = matchGramos[2]; gramos = parseInt(matchGramos[1]); }
            else if (matchCantidad) { nombre_es = matchCantidad[2]; gramos = parseInt(matchCantidad[1]) * 50; }
            else if (matchUn) { nombre_es = matchUn[1]; gramos = 100; }
            else { nombre_es = parte; gramos = 100; }

            return { nombre_es, nombre_en: traducirAIngles(nombre_es), gramos };
        });
    }

    // ==========================================
    // BÚSQUEDA PRINCIPAL
    // ==========================================

    async buscarAlimentos(query, limite = 10) {
        const cacheKey = `search_${query.toLowerCase()}_${limite}`;

        if (this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.cacheTTL) {
                return cached.data;
            }
        }

        const esCombinacion = /\b(con|y|más|mas|,)\b/i.test(query) || query.trim().split(/\s+/).length >= 3;

        let resultados;
        if (esCombinacion) {
            resultados = await this.buscarCombinacion(query);
        } else {
            resultados = await this.buscarSimple(query, limite);
        }

        this.cache.set(cacheKey, { data: resultados, timestamp: Date.now() });
        return resultados;
    }

    // ==========================================
    // BÚSQUEDA SIMPLE — BD Local primero, luego OFF
    // ==========================================

    async buscarSimple(query, limite) {
        const queryEn = traducirAIngles(query);
        console.log(`🔤 Traducción: "${query}" → "${queryEn}"`);

        // 1. BD local (instantáneo y siempre completo)
        const bdResult = this.buscarEnBDLocal(queryEn, query);
        if (bdResult) {
            console.log(`📚 Encontrado en BD local: ${queryEn}`);
            return [bdResult];
        }

        // 2. Open Food Facts
        try {
            const response = await axios.get(`${this.baseURL}/cgi/search.pl`, {
                params: {
                    search_terms: queryEn,
                    search_simple: 1,
                    action: 'process',
                    json: 1,
                    page_size: limite,
                    fields: 'product_name,nutriments,serving_size,brands',
                },
                timeout: 8000,
            });

            const productos = (response.data?.products || [])
                .filter(p => this.tieneNutrimentosValidos(p))
                .slice(0, limite);

            if (productos.length > 0) {
                return productos.map(p => this.formatearProductoOFF(p, query));
            }
        } catch (error) {
            console.error(`Error en OFF: ${error.message}`);
        }

        return [];
    }

    // ==========================================
    // BÚSQUEDA DE COMBINACIÓN
    // ==========================================

    async buscarCombinacion(query) {
        const ingredientes = this.parsearCombinacion(query);
        console.log('🍽️ Ingredientes detectados:', ingredientes);

        const resultadosIngredientes = await Promise.all(
            ingredientes.map(async (ing) => {
                // BD local primero
                const bdResult = this.buscarEnBDLocal(ing.nombre_en, ing.nombre_es);
                if (bdResult) return { ingrediente: ing, macros: bdResult };

                // OFF como respaldo
                try {
                    const response = await axios.get(`${this.baseURL}/cgi/search.pl`, {
                        params: {
                            search_terms: ing.nombre_en,
                            search_simple: 1,
                            action: 'process',
                            json: 1,
                            page_size: 3,
                            fields: 'product_name,nutriments',
                        },
                        timeout: 8000,
                    });
                    const valido = (response.data?.products || []).find(p => this.tieneNutrimentosValidos(p));
                    if (valido) return { ingrediente: ing, macros: this.formatearProductoOFF(valido, ing.nombre_es) };
                } catch { /* ignorar */ }

                return { ingrediente: ing, macros: null };
            })
        );

        // Sumar macros proporcional a gramos de cada ingrediente
        let totalGramos = 0;
        let totalCalorias = 0, totalProteinas = 0, totalCarbs = 0;
        let totalGrasas = 0, totalFibra = 0, totalAzucar = 0;

        for (const { ingrediente, macros } of resultadosIngredientes) {
            if (!macros) continue;
            const factor = ingrediente.gramos / 100;

            totalGramos += ingrediente.gramos;
            totalCalorias += (macros.calorias_100g || 0) * factor;
            totalProteinas += (macros.proteinas_100g || 0) * factor;
            totalCarbs += (macros.carbohidratos_100g || 0) * factor;
            totalGrasas += (macros.grasas_100g || 0) * factor;
            totalFibra += (macros.fibra_100g || 0) * factor;
            totalAzucar += (macros.azucar || 0) * factor;
        }

        const nombreMostrar = ingredientes.map(i => i.nombre_es).join(' con ');

        return [{
            api_id: `combo_${query.toLowerCase().replace(/\s+/g, '_').slice(0, 40)}`,
            api_origen: 'LOCAL+OFF',
            nombre: nombreMostrar,
            marca: null,
            tipo: 'COMBINACION',
            imagen: null,
            es_combinacion: true,
            ingredientes: ingredientes.map(i => `${i.nombre_es} (${i.gramos}g)`),
            calorias_100g: totalGramos > 0 ? Math.round((totalCalorias / totalGramos) * 100 * 10) / 10 : 0,
            proteinas_100g: totalGramos > 0 ? Math.round((totalProteinas / totalGramos) * 100 * 10) / 10 : 0,
            carbohidratos_100g: totalGramos > 0 ? Math.round((totalCarbs / totalGramos) * 100 * 10) / 10 : 0,
            grasas_100g: totalGramos > 0 ? Math.round((totalGrasas / totalGramos) * 100 * 10) / 10 : 0,
            fibra_100g: totalGramos > 0 ? Math.round((totalFibra / totalGramos) * 100 * 10) / 10 : 0,
            serving_weight_grams: totalGramos,
            serving_unit: 'g',
            serving_qty: totalGramos,
            calorias: Math.round(totalCalorias),
            proteinas: Math.round(totalProteinas * 10) / 10,
            carbohidratos: Math.round(totalCarbs * 10) / 10,
            grasas: Math.round(totalGrasas * 10) / 10,
            fibra: Math.round(totalFibra * 10) / 10,
            azucar: Math.round(totalAzucar * 10) / 10,
            sodio: 0, potasio: 0, colesterol: 0, grasas_saturadas: 0,
        }];
    }

    // ==========================================
    // BUSCAR EN BD LOCAL
    // ==========================================

    buscarEnBDLocal(queryEn, nombreEs) {
        const lower = queryEn.toLowerCase().trim();
        let datos = BD_LOCAL[lower];
        if (!datos) {
            const key = Object.keys(BD_LOCAL).find(k => lower.includes(k) || k.includes(lower));
            datos = key ? BD_LOCAL[key] : null;
        }
        if (!datos) return null;

        return {
            api_id: `local_${lower.replace(/\s+/g, '_')}`,
            api_origen: 'BD_LOCAL',
            nombre: nombreEs || queryEn,
            marca: null,
            tipo: 'COMUN',
            imagen: null,
            calorias_100g: datos.calorias,
            proteinas_100g: datos.proteinas,
            carbohidratos_100g: datos.carbohidratos,
            grasas_100g: datos.grasas,
            fibra_100g: datos.fibra,
            serving_weight_grams: 100,
            serving_unit: 'g',
            serving_qty: 100,
            calorias: datos.calorias,
            proteinas: datos.proteinas,
            carbohidratos: datos.carbohidratos,
            grasas: datos.grasas,
            fibra: datos.fibra,
            azucar: 0, sodio: 0, potasio: 0, colesterol: 0, grasas_saturadas: 0,
        };
    }

    // ==========================================
    // FORMATEAR PRODUCTO DE OPEN FOOD FACTS
    // ==========================================

    formatearProductoOFF(producto, nombreEs) {
        const n = producto.nutriments || {};
        const calorias = n['energy-kcal_100g'] || n['energy-kcal'] || 0;
        const proteinas = n['proteins_100g'] || n['proteins'] || 0;
        const carbohidratos = n['carbohydrates_100g'] || n['carbohydrates'] || 0;
        const grasas = n['fat_100g'] || n['fat'] || 0;
        const fibra = n['fiber_100g'] || n['fiber'] || 0;
        const azucar = n['sugars_100g'] || n['sugars'] || 0;
        const sodio = n['sodium_100g'] ? Math.round(n['sodium_100g'] * 1000) : 0;

        return {
            api_id: `off_${(nombreEs || '').toLowerCase().replace(/\s+/g, '_').slice(0, 40)}`,
            api_origen: 'OPEN_FOOD_FACTS',
            nombre: nombreEs || producto.product_name || 'Alimento',
            marca: producto.brands || null,
            tipo: 'COMUN',
            imagen: null,
            calorias_100g: Math.round(calorias * 10) / 10,
            proteinas_100g: Math.round(proteinas * 10) / 10,
            carbohidratos_100g: Math.round(carbohidratos * 10) / 10,
            grasas_100g: Math.round(grasas * 10) / 10,
            fibra_100g: Math.round(fibra * 10) / 10,
            serving_weight_grams: 100,
            serving_unit: 'g',
            serving_qty: 100,
            calorias: Math.round(calorias),
            proteinas: Math.round(proteinas * 10) / 10,
            carbohidratos: Math.round(carbohidratos * 10) / 10,
            grasas: Math.round(grasas * 10) / 10,
            fibra: Math.round(fibra * 10) / 10,
            azucar: Math.round(azucar * 10) / 10,
            sodio, potasio: 0, colesterol: 0, grasas_saturadas: 0,
        };
    }

    // ==========================================
    // VALIDAR PRODUCTO DE OFF
    // ==========================================

    tieneNutrimentosValidos(producto) {
        const n = producto.nutriments || {};
        const calorias = n['energy-kcal_100g'] || n['energy-kcal'] || 0;
        const proteinas = n['proteins_100g'] || n['proteins'] || 0;
        const grasas = n['fat_100g'] || n['fat'] || 0;
        return calorias > 0 || proteinas > 0 || grasas > 0;
    }

    // ==========================================
    // UTILIDADES
    // ==========================================

    calcularPor100g(valor, pesoGramos) {
        if (!valor || !pesoGramos) return 0;
        return Math.round((valor / pesoGramos) * 100 * 10) / 10;
    }

    limpiarCache() {
        this.cache.clear();
        console.log('🧹 Caché limpiado');
    }
}

export default new NutritionixService();
