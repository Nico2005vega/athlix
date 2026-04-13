import nutricionService from '../services/nutricion.service.js';

class NutricionController {
  // ==========================================
  // REGISTRAR ALIMENTO (RF-07)
  // ==========================================

  async registrarAlimento(req, res) {
    if (req.body.fecha) {
      const raw = String(req.body.fecha);
      if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      } else {
        const d = new Date(raw);
        req.body.fecha = [
          d.getUTCFullYear(),
          String(d.getUTCMonth() + 1).padStart(2, '0'),
          String(d.getUTCDate()).padStart(2, '0'),
        ].join('-');
      }
    }
    console.log('📅 Fecha normalizada:', req.body.fecha);
    try {

      const fechaNormalizada = req.body.fecha
        ? req.body.fecha.split('T')[0]
        : new Date().toISOString().split('T')[0];

      console.log('📅 Fecha normalizada:', fechaNormalizada);

      const resultado = await nutricionService.registrarAlimento(
        req.user.id,
        { ...req.body, fecha: fechaNormalizada }
      );

      res.status(201).json({
        success: true,
        mensaje: 'Alimento registrado',
        data: resultado,
      });
    } catch (error) {
      console.error('Error registrando alimento:', error);
      res.status(500).json({
        success: false,
        error: 'Error al registrar alimento',
      });
    }
  }

  // ==========================================
  // OBTENER REGISTROS DEL DÍA
  // ==========================================

  async obtenerRegistrosDia(req, res) {
    try {
      const { fecha } = req.query;
      const fechaConsulta = fecha
        ? fecha.split('T')[0]
        : new Date().toISOString().split('T')[0];

      const resumen = await nutricionService.obtenerResumenDia(
        req.user.id,
        fechaConsulta
      );

      res.json({
        success: true,
        data: resumen,
      });
    } catch (error) {
      console.error('Error obteniendo registros:', error);

      res.status(500).json({
        success: false,
        error: 'Error al obtener registros',
      });
    }
  }

  // ==========================================
  // ACTUALIZAR REGISTRO
  // ==========================================

  async actualizarRegistro(req, res) {
    try {
      const { registroId } = req.params;
      const registro = await nutricionService.actualizarRegistro(
        parseInt(registroId),
        req.user.id,
        req.body
      );

      if (!registro) {
        return res.status(404).json({
          success: false,
          error: 'Registro no encontrado',
        });
      }

      res.json({
        success: true,
        mensaje: 'Registro actualizado',
        data: registro,
      });
    } catch (error) {
      console.error('Error actualizando registro:', error);

      res.status(500).json({
        success: false,
        error: 'Error al actualizar registro',
      });
    }
  }

  // ==========================================
  // ELIMINAR REGISTRO
  // ==========================================

  async eliminarRegistro(req, res) {
    try {
      const { registroId } = req.params;
      const eliminado = await nutricionService.eliminarRegistro(
        parseInt(registroId),
        req.user.id
      );

      if (!eliminado) {
        return res.status(404).json({
          success: false,
          error: 'Registro no encontrado',
        });
      }

      res.json({
        success: true,
        mensaje: 'Registro eliminado',
      });
    } catch (error) {
      console.error('Error eliminando registro:', error);

      res.status(500).json({
        success: false,
        error: 'Error al eliminar registro',
      });
    }
  }

  // ==========================================
  // BÚSQUEDA DE ALIMENTOS
  // ==========================================

  async buscarAlimentos(req, res) {
    try {
      const { q, cantidad = 10 } = req.query;

      if (!q || q.length < 2) {
        return res.status(400).json({
          success: false,
          error: 'La búsqueda debe tener al menos 2 caracteres',
        });
      }

      const resultados = await nutricionService.buscarAlimento(q, parseInt(cantidad));

      res.json({
        success: true,
        total: resultados.length,
        data: resultados,
      });
    } catch (error) {
      console.error('Error buscando alimentos:', error);

      res.status(500).json({
        success: false,
        error: 'Error al buscar alimentos',
      });
    }
  }

  // ==========================================
  // OBJETIVOS DE MACROS (RF-08)
  // ==========================================

  async calcularMacros(req, res) {
    try {
      const { objetivo } = req.body;

      if (!['PERDER_GRASA', 'GANAR_MUSCULO', 'MANTENIMIENTO'].includes(objetivo)) {
        return res.status(400).json({
          success: false,
          error: 'Objetivo inválido. Usa: PERDER_GRASA, GANAR_MUSCULO o MANTENIMIENTO',
        });
      }

      const resultado = await nutricionService.calcularObjetivosMacros(
        req.user.id,
        objetivo
      );

      res.json({
        success: true,
        mensaje: 'Objetivos de macros calculados',
        data: resultado,
      });
    } catch (error) {
      console.error('Error calculando macros:', error);

      if (error.message.includes('biométricos')) {
        return res.status(400).json({
          success: false,
          error: error.message,
        });
      }

      res.status(500).json({
        success: false,
        error: 'Error al calcular macros',
      });
    }
  }

  async obtenerObjetivos(req, res) {
    try {
      const objetivos = await nutricionService.obtenerObjetivosMacros(req.user.id);

      res.json({
        success: true,
        data: objetivos,
      });
    } catch (error) {
      console.error('Error obteniendo objetivos:', error);

      res.status(500).json({
        success: false,
        error: 'Error al obtener objetivos',
      });
    }
  }

  // ==========================================
  // RESUMEN SEMANAL
  // ==========================================

  async obtenerResumenSemanal(req, res) {
    try {
      const { fecha_inicio } = req.query;

      // Si no se proporciona fecha, usar inicio de semana actual
      const fechaInicio = fecha_inicio || this.obtenerInicioSemana();

      const resumen = await nutricionService.obtenerResumenSemanal(
        req.user.id,
        fechaInicio
      );

      res.json({
        success: true,
        data: resumen,
      });
    } catch (error) {
      console.error('Error obteniendo resumen semanal:', error);

      res.status(500).json({
        success: false,
        error: 'Error al obtener resumen semanal',
      });
    }
  }

  obtenerInicioSemana() {
    const hoy = new Date();
    const dia = hoy.getDay();
    const diff = hoy.getDate() - dia + (dia === 0 ? -6 : 1); // Lunes
    return new Date(hoy.setDate(diff)).toISOString().split('T')[0];
  }

  // ==========================================
  // ALIMENTOS FAVORITOS
  // ==========================================

  async agregarFavorito(req, res) {
    try {
      const favorito = await nutricionService.agregarFavorito(
        req.user.id,
        req.body
      );

      res.status(201).json({
        success: true,
        mensaje: 'Alimento agregado a favoritos',
        data: favorito,
      });
    } catch (error) {
      console.error('Error agregando favorito:', error);

      res.status(500).json({
        success: false,
        error: 'Error al agregar a favoritos',
      });
    }
  }

  async obtenerFavoritos(req, res) {
    try {
      const favoritos = await nutricionService.obtenerFavoritos(req.user.id);

      res.json({
        success: true,
        data: favoritos,
      });
    } catch (error) {
      console.error('Error obteniendo favoritos:', error);

      res.status(500).json({
        success: false,
        error: 'Error al obtener favoritos',
      });
    }
  }

  async eliminarFavorito(req, res) {
    try {
      const { favoritoId } = req.params;
      const eliminado = await nutricionService.eliminarFavorito(
        parseInt(favoritoId),
        req.user.id
      );

      if (!eliminado) {
        return res.status(404).json({
          success: false,
          error: 'Favorito no encontrado',
        });
      }

      res.json({
        success: true,
        mensaje: 'Favorito eliminado',
      });
    } catch (error) {
      console.error('Error eliminando favorito:', error);

      res.status(500).json({
        success: false,
        error: 'Error al eliminar favorito',
      });
    }
  }

  // ==========================================
  // SUGERENCIAS
  // ==========================================

  async obtenerSugerencias(req, res) {
    try {
      const { tipo_comida } = req.query;

      const sugerencias = await nutricionService.obtenerSugerenciasComida(
        req.user.id,
        tipo_comida || 'ALMUERZO'
      );

      res.json({
        success: true,
        data: sugerencias,
      });
    } catch (error) {
      console.error('Error obteniendo sugerencias:', error);

      res.status(500).json({
        success: false,
        error: 'Error al obtener sugerencias',
      });
    }
  }

  // ==========================================
  // ESTADÍSTICAS (RF-12)
  // ==========================================

  async obtenerEstadisticas(req, res) {
    try {
      const { dias = 30 } = req.query;
      const estadisticas = await nutricionService.obtenerEstadisticas(
        req.user.id,
        parseInt(dias)
      );

      res.json({
        success: true,
        data: estadisticas,
      });
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);

      res.status(500).json({
        success: false,
        error: 'Error al obtener estadísticas',
      });
    }
  }
}

export default new NutricionController();