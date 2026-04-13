import React, { useState, useEffect, useCallback } from 'react';
import api from '@/services/api';
import useUIStore from '@/stores/uiStore';

const glassCard = {
    background: 'rgba(17,24,39,0.7)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.06)',
    borderRadius: '16px',
};

// ── Tarjeta de estadística ─────────────────────────────────────────────────
const StatCard = ({ icon, label, value, sub, color }) => (
    <div style={glassCard} className="p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
            style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
            {icon}
        </div>
        <div>
            <p className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{value ?? '—'}</p>
            <p className="text-xs text-[#64748B]">{label}</p>
            {sub && <p className="text-[10px] text-[#475569] mt-0.5">{sub}</p>}
        </div>
    </div>
);

// ── Badge de rol ───────────────────────────────────────────────────────────
const RolBadge = ({ rol }) => {
    const esAdmin = rol === 'ADMINISTRADOR';
    return (
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
            style={{
                background: esAdmin ? 'rgba(124,58,237,0.15)' : 'rgba(34,211,238,0.1)',
                color: esAdmin ? '#A78BFA' : '#22D3EE',
                border: esAdmin ? '1px solid rgba(124,58,237,0.3)' : '1px solid rgba(34,211,238,0.2)',
            }}>
            {esAdmin ? '⚙️ Admin' : '👤 Usuario'}
        </span>
    );
};

// ── Tabs ───────────────────────────────────────────────────────────────────
const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'usuarios', label: 'Usuarios', icon: '👥' },
    { id: 'sistema', label: 'Sistema', icon: '🖥️' },
    { id: 'logs', label: 'Auditoría', icon: '📋' },
];

// ══════════════════════════════════════════════════════════════════════════════
const AdminView = () => {
    const { mostrarExito, mostrarError } = useUIStore();
    const [tabActiva, setTabActiva] = useState('dashboard');
    const [stats, setStats] = useState(null);
    const [salud, setSalud] = useState(null);
    const [usuarios, setUsuarios] = useState([]);
    const [logs, setLogs] = useState([]);
    const [buscar, setBuscar] = useState('');
    const [cargando, setCargando] = useState(false);
    const [paginacion, setPaginacion] = useState({ total: 0, pagina: 1, paginas: 1 });

    // ── Carga inicial ──────────────────────────────────────────────────────
    const cargarStats = useCallback(async () => {
        try {
            const [s, h] = await Promise.all([
                api.get('/admin/sistema/stats'),
                api.get('/admin/sistema/salud'),
            ]);
            setStats(s.data.data);
            setSalud(h.data.data);
        } catch (e) {
            mostrarError('Error cargando estadísticas del sistema');
        }
    }, []);

    const cargarUsuarios = useCallback(async (pagina = 1, termino = '') => {
        setCargando(true);
        try {
            const { data } = await api.get('/admin/usuarios', {
                params: { pagina, limite: 15, buscar: termino },
            });
            setUsuarios(data.data);
            setPaginacion(data.paginacion);
        } catch (e) {
            mostrarError('Error cargando usuarios');
        } finally {
            setCargando(false);
        }
    }, []);

    const cargarLogs = useCallback(async () => {
        setCargando(true);
        try {
            const { data } = await api.get('/admin/logs', { params: { limite: 50 } });
            setLogs(data.data);
        } catch (e) {
            mostrarError('Error cargando logs');
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => { cargarStats(); }, []);
    useEffect(() => {
        if (tabActiva === 'usuarios') cargarUsuarios();
        if (tabActiva === 'logs') cargarLogs();
        if (tabActiva === 'sistema') cargarStats();
    }, [tabActiva]);

    // ── Acciones ───────────────────────────────────────────────────────────
    const cambiarRol = async (id, rolActual) => {
        const nuevoRol = rolActual === 'ADMINISTRADOR' ? 'USUARIO' : 'ADMINISTRADOR';
        try {
            await api.put(`/admin/usuarios/${id}/rol`, { rol: nuevoRol });
            mostrarExito(`Rol cambiado a ${nuevoRol}`);
            cargarUsuarios(paginacion.pagina, buscar);
        } catch (e) {
            mostrarError(e.mensaje || 'Error al cambiar rol');
        }
    };

    const eliminarUsuario = async (id, nombre) => {
        if (!window.confirm(`¿Eliminar a ${nombre}? Esta acción no se puede deshacer.`)) return;
        try {
            await api.delete(`/admin/usuarios/${id}`);
            mostrarExito('Usuario eliminado');
            cargarUsuarios(paginacion.pagina, buscar);
        } catch (e) {
            mostrarError(e.mensaje || 'Error al eliminar usuario');
        }
    };

    const handleBuscar = (e) => {
        setBuscar(e.target.value);
        cargarUsuarios(1, e.target.value);
    };

    // ══════════════════════════════════════════════════════════════════════
    // RENDER TABS
    // ══════════════════════════════════════════════════════════════════════

    const renderDashboard = () => (
        <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon="👥" label="Usuarios totales" value={stats?.usuarios?.total} sub={`+${stats?.usuarios?.nuevos_semana || 0} esta semana`} color="#22D3EE" />
                <StatCard icon="⚙️" label="Administradores" value={stats?.usuarios?.admins} color="#A78BFA" />
                <StatCard icon="💪" label="Entrenamientos hoy" value={stats?.actividad?.entrenamientos_hoy} sub={`${stats?.actividad?.entrenamientos_semana || 0} esta semana`} color="#34D399" />
                <StatCard icon="🥗" label="Registros nutrición" value={stats?.nutricion?.registros_hoy} sub="Hoy" color="#F59E0B" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Actividad reciente */}
                <div style={glassCard} className="p-5">
                    <h3 className="text-sm font-semibold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        📈 Actividad del sistema
                    </h3>
                    <div className="space-y-3">
                        {[
                            { label: 'Usuarios activos (semana)', value: stats?.actividad?.usuarios_activos_semana, color: '#22D3EE' },
                            { label: 'Duración promedio entreno', value: stats?.actividad?.duracion_promedio ? `${stats.actividad.duracion_promedio} min` : '—', color: '#34D399' },
                            { label: 'Usuarios con nutrición', value: stats?.nutricion?.usuarios_con_nutricion, color: '#F59E0B' },
                            { label: 'Usuarios con hidratación', value: stats?.hidratacion?.usuarios_con_hidratacion, color: '#60A5FA' },
                            { label: 'Registros biométricos', value: stats?.biometricos?.total, color: '#A78BFA' },
                        ].map(({ label, value, color }) => (
                            <div key={label} className="flex items-center justify-between py-2"
                                style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                <span className="text-xs text-[#64748B]">{label}</span>
                                <span className="text-sm font-semibold" style={{ color }}>{value ?? '—'}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Salud del sistema */}
                <div style={glassCard} className="p-5">
                    <h3 className="text-sm font-semibold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                        🖥️ Salud del sistema
                    </h3>
                    {salud ? (
                        <div className="space-y-3">
                            {[
                                { label: 'Estado general', value: salud.estado, color: salud.estado === 'OK' ? '#34D399' : '#F87171' },
                                { label: 'Base de datos', value: `${salud.base_datos?.estado} (${salud.base_datos?.latencia_ms}ms)`, color: '#34D399' },
                                { label: 'Uptime', value: `${salud.proceso?.uptime_horas}h`, color: '#22D3EE' },
                                { label: 'Memoria usada', value: `${salud.proceso?.memoria_mb?.usada} MB`, color: '#F59E0B' },
                                { label: 'Memoria total heap', value: `${salud.proceso?.memoria_mb?.total} MB`, color: '#A78BFA' },
                            ].map(({ label, value, color }) => (
                                <div key={label} className="flex items-center justify-between py-2"
                                    style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                    <span className="text-xs text-[#64748B]">{label}</span>
                                    <span className="text-sm font-semibold" style={{ color }}>{value}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-[#475569]">Cargando...</p>
                    )}
                </div>
            </div>
        </div>
    );

    const renderUsuarios = () => (
        <div className="space-y-4">
            {/* Buscador */}
            <div style={glassCard} className="p-4 flex items-center gap-3">
                <span className="text-lg">🔍</span>
                <input
                    type="text"
                    placeholder="Buscar por nombre o email..."
                    value={buscar}
                    onChange={handleBuscar}
                    className="flex-1 bg-transparent outline-none text-sm text-white placeholder-[#64748B]"
                />
                <span className="text-xs text-[#64748B]">{paginacion.total} usuarios</span>
            </div>

            {/* Tabla */}
            <div style={glassCard} className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
                                {['Usuario', 'Email', 'Rol', 'Entrenamientos', 'Registrado', 'Acciones'].map(h => (
                                    <th key={h} className="text-left px-4 py-3 text-[10px] uppercase tracking-wider text-[#64748B]">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {cargando ? (
                                <tr><td colSpan={6} className="text-center py-8 text-[#475569]">Cargando...</td></tr>
                            ) : usuarios.map((u) => (
                                <tr key={u.usuario_id} className="hover:bg-white/2 transition"
                                    style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
                                                style={{ background: 'linear-gradient(135deg,#7C3AED,#22D3EE)' }}>
                                                {u.nombre?.[0]?.toUpperCase()}
                                            </div>
                                            <span className="font-medium text-white">{u.nombre} {u.apellido}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-[#94A3B8]">{u.email}</td>
                                    <td className="px-4 py-3"><RolBadge rol={u.rol} /></td>
                                    <td className="px-4 py-3 text-[#64748B]">{u.total_entrenamientos}</td>
                                    <td className="px-4 py-3 text-[#64748B]">
                                        {new Date(u.fecha_creacion).toLocaleDateString('es-ES')}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => cambiarRol(u.usuario_id, u.rol)}
                                                className="px-2 py-1 rounded-lg text-[10px] font-medium transition hover:opacity-80"
                                                style={{ background: 'rgba(124,58,237,0.15)', color: '#A78BFA', border: '1px solid rgba(124,58,237,0.25)' }}>
                                                {u.rol === 'ADMINISTRADOR' ? '↓ Quitar admin' : '↑ Hacer admin'}
                                            </button>
                                            <button
                                                onClick={() => eliminarUsuario(u.usuario_id, u.nombre)}
                                                className="px-2 py-1 rounded-lg text-[10px] font-medium transition hover:opacity-80"
                                                style={{ background: 'rgba(248,113,113,0.1)', color: '#F87171', border: '1px solid rgba(248,113,113,0.2)' }}>
                                                🗑️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Paginación */}
                {paginacion.paginas > 1 && (
                    <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                        <span className="text-xs text-[#64748B]">Página {paginacion.pagina} de {paginacion.paginas}</span>
                        <div className="flex gap-2">
                            <button disabled={paginacion.pagina <= 1}
                                onClick={() => cargarUsuarios(paginacion.pagina - 1, buscar)}
                                className="px-3 py-1 rounded-lg text-xs text-[#9CA3AF] hover:bg-white/5 transition disabled:opacity-40">
                                ← Anterior
                            </button>
                            <button disabled={paginacion.pagina >= paginacion.paginas}
                                onClick={() => cargarUsuarios(paginacion.pagina + 1, buscar)}
                                className="px-3 py-1 rounded-lg text-xs text-[#9CA3AF] hover:bg-white/5 transition disabled:opacity-40">
                                Siguiente →
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    const renderSistema = () => (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div style={glassCard} className="p-5">
                <h3 className="text-sm font-semibold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>🖥️ Estado del servidor</h3>
                {salud ? (
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 p-3 rounded-xl"
                            style={{ background: salud.estado === 'OK' ? 'rgba(52,211,153,0.08)' : 'rgba(248,113,113,0.08)', border: `1px solid ${salud.estado === 'OK' ? 'rgba(52,211,153,0.2)' : 'rgba(248,113,113,0.2)'}` }}>
                            <span className="text-xl">{salud.estado === 'OK' ? '✅' : '❌'}</span>
                            <div>
                                <p className="text-sm font-semibold" style={{ color: salud.estado === 'OK' ? '#34D399' : '#F87171' }}>
                                    Sistema {salud.estado === 'OK' ? 'operativo' : 'con problemas'}
                                </p>
                                <p className="text-xs text-[#64748B]">Última verificación: {new Date(salud.timestamp).toLocaleTimeString('es-ES')}</p>
                            </div>
                        </div>
                        {[
                            { label: 'Latencia BD', value: `${salud.base_datos?.latencia_ms} ms` },
                            { label: 'Uptime', value: `${salud.proceso?.uptime_horas} horas` },
                            { label: 'Heap usado', value: `${salud.proceso?.memoria_mb?.usada} MB` },
                            { label: 'Heap total', value: `${salud.proceso?.memoria_mb?.total} MB` },
                            { label: 'RSS', value: `${salud.proceso?.memoria_mb?.rss} MB` },
                        ].map(({ label, value }) => (
                            <div key={label} className="flex justify-between py-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                <span className="text-xs text-[#64748B]">{label}</span>
                                <span className="text-xs font-medium text-white">{value}</span>
                            </div>
                        ))}
                        <button onClick={cargarStats}
                            className="w-full mt-2 py-2 rounded-xl text-xs font-medium text-[#22D3EE] hover:bg-white/5 transition"
                            style={{ border: '1px solid rgba(34,211,238,0.2)' }}>
                            🔄 Actualizar
                        </button>
                    </div>
                ) : <p className="text-sm text-[#475569]">Cargando...</p>}
            </div>

            <div style={glassCard} className="p-5">
                <h3 className="text-sm font-semibold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>📊 Uso de la plataforma</h3>
                <div className="space-y-3">
                    {[
                        { label: 'Usuarios registrados', value: stats?.usuarios?.total, color: '#22D3EE' },
                        { label: 'Nuevos este mes', value: stats?.usuarios?.nuevos_mes, color: '#34D399' },
                        { label: 'Total entrenamientos', value: stats?.actividad?.total_entrenamientos, color: '#A78BFA' },
                        { label: 'Total registros nutrición', value: stats?.nutricion?.total_registros, color: '#F59E0B' },
                        { label: 'Total registros biométricos', value: stats?.biometricos?.total, color: '#60A5FA' },
                    ].map(({ label, value, color }) => (
                        <div key={label} className="flex justify-between py-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <span className="text-xs text-[#64748B]">{label}</span>
                            <span className="text-sm font-bold" style={{ color }}>{value ?? '—'}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderLogs = () => (
        <div style={glassCard} className="overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <h3 className="text-sm font-semibold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>📋 Logs de auditoría</h3>
                <button onClick={cargarLogs} className="text-xs text-[#64748B] hover:text-white transition">🔄 Actualizar</button>
            </div>
            <div className="overflow-x-auto max-h-[60vh] overflow-y-auto">
                {cargando ? (
                    <p className="text-center py-8 text-[#475569] text-sm">Cargando logs...</p>
                ) : logs.length === 0 ? (
                    <p className="text-center py-8 text-[#475569] text-sm">No hay logs disponibles</p>
                ) : (
                    <table className="w-full text-xs table-fixed">
                        <thead className="sticky top-0" style={{ background: '#0D1117' }}>
                            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                                <th className="text-center px-4 py-3 text-[#64748B] uppercase tracking-wider w-[15%]">Fecha</th>
                                <th className="text-center px-4 py-3 text-[#64748B] uppercase tracking-wider w-[25%]">Usuario</th>
                                <th className="text-center px-4 py-3 text-[#64748B] uppercase tracking-wider w-[10%]">Acción</th>
                                <th className="text-center px-4 py-3 text-[#64748B] uppercase tracking-wider w-[35%]">Descripción</th>
                                <th className="text-center px-4 py-3 text-[#64748B] uppercase tracking-wider w-[15%]">IP</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map((log) => (
                                <tr key={log.log_id} className="hover:bg-white/2"
                                    style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                                    <td className="px-4 py-2 text-[#475569] text-center whitespace-nowrap">
                                        {new Date(log.fecha_accion).toLocaleString('es-ES')}
                                    </td>
                                    <td className="px-4 py-2 text-[#94A3B8] text-center truncate">
                                        {log.email || '—'}
                                    </td>
                                    <td className="px-4 py-2 text-center">
                                        <span className="px-2 py-0.5 rounded-full text-[10px]"
                                            style={{
                                                background: log.tipo_accion === 'ERROR' ? 'rgba(248,113,113,0.1)' : 'rgba(34,211,238,0.08)',
                                                color: log.tipo_accion === 'ERROR' ? '#F87171' : '#22D3EE',
                                            }}>
                                            {log.tipo_accion}
                                        </span>
                                    </td>
                                    <td className="px-4 py-2 text-[#64748B] text-center truncate max-w-0">
                                        {log.descripcion || '—'}
                                    </td>
                                    <td className="px-4 py-2 text-[#475569] text-center">
                                        {log.ip_address || '—'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );

    return (
        <div className="space-y-6 p-6 min-h-screen bg-[#0B0F19]">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    Panel de Administración
                </h1>
                <p className="text-[#64748B] text-sm mt-1">Gestión de usuarios, monitoreo y auditoría del sistema</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 flex-wrap">
                {tabs.map(tab => (
                    <button key={tab.id} onClick={() => setTabActiva(tab.id)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all"
                        style={{
                            background: tabActiva === tab.id ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.03)',
                            border: tabActiva === tab.id ? '1px solid rgba(124,58,237,0.4)' : '1px solid rgba(255,255,255,0.07)',
                            color: tabActiva === tab.id ? '#A78BFA' : '#9CA3AF',
                        }}>
                        <span>{tab.icon}</span> {tab.label}
                    </button>
                ))}
            </div>

            {/* Contenido */}
            {tabActiva === 'dashboard' && renderDashboard()}
            {tabActiva === 'usuarios' && renderUsuarios()}
            {tabActiva === 'sistema' && renderSistema()}
            {tabActiva === 'logs' && renderLogs()}
        </div>
    );
};

export default AdminView;
