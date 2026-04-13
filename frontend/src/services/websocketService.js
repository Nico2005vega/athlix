class WebSocketService {
    constructor() {
        this.ws = null;
        this.listeners = new Map();
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectDelay = 3000;
    }

    // ==========================================
    // CONEXIÓN
    // ==========================================

    connect(usuarioId) {
        if (this.ws?.readyState === WebSocket.OPEN) {
            return;
        }

        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/ws`;

        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
            console.log('🔌 WebSocket conectado');
            this.reconnectAttempts = 0;

            // Autenticar
            this.send({
                type: 'AUTH',
                usuario_id: usuarioId,
            });
        };

        this.ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                this.handleMessage(data);
            } catch (error) {
                console.error('Error parseando mensaje WS:', error);
            }
        };

        this.ws.onclose = () => {
            console.log('🔌 WebSocket desconectado');
            this.attemptReconnect(usuarioId);
        };

        this.ws.onerror = (error) => {
            console.error('❌ Error WebSocket:', error);
        };
    }

    // ==========================================
    // RECONEXIÓN
    // ==========================================

    attemptReconnect(usuarioId) {
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.log('❌ Máximo de intentos de reconexión alcanzado');
            return;
        }

        this.reconnectAttempts++;
        console.log(`🔄 Reintentando conexión (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

        setTimeout(() => {
            this.connect(usuarioId);
        }, this.reconnectDelay);
    }

    // ==========================================
    // ENVÍO DE MENSAJES
    // ==========================================

    send(data) {
        if (this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(data));
        }
    }

    // ==========================================
    // MANEJO DE MENSAJES
    // ==========================================

    handleMessage(data) {
        const { type } = data;

        // Notificar a todos los listeners del tipo
        if (this.listeners.has(type)) {
            this.listeners.get(type).forEach((callback) => {
                callback(data);
            });
        }

        // Listener global para todos los mensajes
        if (this.listeners.has('*')) {
            this.listeners.get('*').forEach((callback) => {
                callback(data);
            });
        }
    }

    // ==========================================
    // SUSCRIPCIÓN A EVENTOS
    // ==========================================

    on(type, callback) {
        if (!this.listeners.has(type)) {
            this.listeners.set(type, new Set());
        }
        this.listeners.get(type).add(callback);

        // Devolver función para desuscribirse
        return () => {
            this.listeners.get(type).delete(callback);
        };
    }

    off(type, callback) {
        if (this.listeners.has(type)) {
            this.listeners.get(type).delete(callback);
        }
    }

    // ==========================================
    // DESCONEXIÓN
    // ==========================================

    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        this.listeners.clear();
    }

    // ==========================================
    // ESTADO
    // ==========================================

    isConnected() {
        return this.ws?.readyState === WebSocket.OPEN;
    }
}

export default new WebSocketService();