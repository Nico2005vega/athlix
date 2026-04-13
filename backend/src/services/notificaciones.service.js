import { WebSocketServer } from 'ws';
import hidratacionService from './hidratacion.service.js';

class NotificacionesService {
    constructor() {
        this.wss = null;
        this.clients = new Map();
        this.recordatorioInterval = null;
    }

    inicializar(server) {
        this.wss = new WebSocketServer({ server, path: '/ws' });

        this.wss.on('connection', (ws, req) => {
            console.log('🔌 Nueva conexión WebSocket');

            ws.on('message', (message) => {
                this.handleMessage(ws, message);
            });

            ws.on('close', () => {
                this.handleDisconnect(ws);
            });

            ws.on('error', (error) => {
                console.error('Error WebSocket:', error);
            });
        });

        this.iniciarRecordatoriosCron();
        console.log('✅ Servidor WebSocket inicializado');
    }

    handleMessage(ws, message) {
        try {
            const data = JSON.parse(message);

            switch (data.type) {
                case 'AUTH':
                    this.registrarCliente(data.usuario_id, ws);
                    ws.send(JSON.stringify({ type: 'AUTH_OK', mensaje: 'Conexión autenticada' }));
                    break;
                case 'PING':
                    ws.send(JSON.stringify({ type: 'PONG' }));
                    break;
                default:
                    console.log('Mensaje desconocido:', data.type);
            }
        } catch (error) {
            console.error('Error procesando mensaje:', error);
        }
    }

    registrarCliente(usuario_id, ws) {
        if (this.clients.has(usuario_id)) {
            const oldWs = this.clients.get(usuario_id);
            oldWs.close();
        }
        this.clients.set(usuario_id, ws);
        ws.usuario_id = usuario_id;
        console.log(`👤 Usuario ${usuario_id} conectado`);
    }

    handleDisconnect(ws) {
        if (ws.usuario_id) {
            this.clients.delete(ws.usuario_id);
            console.log(`👤 Usuario ${ws.usuario_id} desconectado`);
        }
    }

    enviarNotificacion(usuario_id, notificacion) {
        const ws = this.clients.get(usuario_id);
        if (ws && ws.readyState === 1) {
            ws.send(JSON.stringify({
                type: 'NOTIFICACION',
                ...notificacion,
                timestamp: new Date().toISOString(),
            }));
            return true;
        }
        return false;
    }

    enviarNotificacionMultiple(usuario_ids, notificacion) {
        const resultados = { enviados: 0, fallidos: 0 };
        for (const usuario_id of usuario_ids) {
            if (this.enviarNotificacion(usuario_id, notificacion)) {
                resultados.enviados++;
            } else {
                resultados.fallidos++;
            }
        }
        return resultados;
    }

    broadcast(notificacion) {
        this.clients.forEach((ws, usuario_id) => {
            this.enviarNotificacion(usuario_id, notificacion);
        });
    }

    // ==========================================
    // RECORDATORIOS AUTOMÁTICOS (RF-10)
    // ==========================================

    iniciarRecordatoriosCron() {
        this.recordatorioInterval = setInterval(async () => {
            await this.procesarRecordatorios();
        }, 5 * 60 * 1000);

        console.log('⏰ Cron de recordatorios iniciado (cada 5 minutos)');
    }

    async procesarRecordatorios() {
        try {
            const usuarios = await hidratacionService.obtenerUsuariosParaRecordatorio();

            for (const usuario of usuarios) {
                const restante = usuario.objetivo_diario_ml - usuario.consumido_hoy;
                const porcentajeConsumido = (usuario.consumido_hoy / usuario.objetivo_diario_ml) * 100;

                if (restante <= 0) continue; // Ya cumplió el objetivo, no recordar

                // ✅ FIX 2: Alerta especial si consumo < 50% del objetivo (IEEE RF-10)
                const esBajoPorcentaje = porcentajeConsumido < 50;

                const notificacion = esBajoPorcentaje
                    ? {
                        tipo: 'ALERTA_HIDRATACION_BAJA',
                        titulo: '⚠️ ¡Hidratación por debajo del 50%!',
                        mensaje: `Solo llevas el ${Math.round(porcentajeConsumido)}% de tu objetivo. Te faltan ${restante}ml. ¡Es importante que bebas agua ahora!`,
                        urgente: true,
                        accion: { tipo: 'REGISTRO_RAPIDO', cantidad: 250 },
                    }
                    : {
                        tipo: 'RECORDATORIO_HIDRATACION',
                        titulo: '💧 ¡Hora de hidratarte!',
                        mensaje: `Te faltan ${restante}ml para alcanzar tu objetivo de hoy.`,
                        urgente: false,
                        accion: { tipo: 'REGISTRO_RAPIDO', cantidad: 250 },
                    };

                const enviado = this.enviarNotificacion(usuario.usuario_id, notificacion);

                if (enviado) {
                    await hidratacionService.registrarRecordatorioEnviado(usuario.usuario_id);
                }
            }
        } catch (error) {
            console.error('Error procesando recordatorios:', error);
        }
    }

    // ==========================================
    // NOTIFICACIONES ESPECÍFICAS
    // ==========================================

    enviarObjetivoAlcanzado(usuario_id, tipo) {
        const mensajes = {
            HIDRATACION: { titulo: '🎉 ¡Objetivo de hidratación completado!', mensaje: 'Has alcanzado tu meta de agua del día. ¡Excelente trabajo!' },
            CALORIAS: { titulo: '✅ Calorías del día registradas', mensaje: 'Has alcanzado tu objetivo calórico del día.' },
            ENTRENAMIENTO: { titulo: '💪 ¡Entrenamiento completado!', mensaje: '¡Buen trabajo! Has completado tu sesión de entrenamiento.' },
        };

        return this.enviarNotificacion(usuario_id, {
            tipo: 'OBJETIVO_ALCANZADO',
            ...mensajes[tipo],
        });
    }

    enviarNuevoLogro(usuario_id, logro) {
        return this.enviarNotificacion(usuario_id, {
            tipo: 'NUEVO_LOGRO',
            titulo: '🏆 ¡Nuevo logro desbloqueado!',
            mensaje: logro.nombre,
            descripcion: logro.descripcion,
            icono: logro.icono,
        });
    }

    enviarRecordatorioEntrenamiento(usuario_id, sesion) {
        return this.enviarNotificacion(usuario_id, {
            tipo: 'RECORDATORIO_ENTRENAMIENTO',
            titulo: '🏋️ ¡Es hora de entrenar!',
            mensaje: `Hoy toca: ${sesion.nombre_sesion}`,
            sesion_id: sesion.sesion_rutina_id,
        });
    }

    obtenerClientesConectados() {
        return {
            total: this.clients.size,
            usuarios: Array.from(this.clients.keys()),
        };
    }

    desconectarUsuario(usuario_id) {
        const ws = this.clients.get(usuario_id);
        if (ws) {
            ws.close();
            this.clients.delete(usuario_id);
            return true;
        }
        return false;
    }

    detener() {
        if (this.recordatorioInterval) {
            clearInterval(this.recordatorioInterval);
        }
        if (this.wss) {
            this.wss.close();
        }
        console.log('🛑 Servidor WebSocket detenido');
    }
}

export default new NotificacionesService();