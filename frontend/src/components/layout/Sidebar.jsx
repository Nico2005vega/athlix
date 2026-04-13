import React from 'react';
import { NavLink } from 'react-router-dom';
import useAuthStore from '@/stores/authStore';
import useUIStore from '@/stores/uiStore';

const Sidebar = () => {
    const { usuario } = useAuthStore();
    const { sidebarAbierto, toggleSidebar } = useUIStore();

    const esAdmin = usuario?.rol === 'ADMINISTRADOR';

    const menuItems = [
        { to: '/dashboard', icon: '📊', label: 'Dashboard' },
        { to: '/rutinas', icon: '💪', label: 'Rutinas' },
        { to: '/nutricion', icon: '🍎', label: 'Nutrición' },
        { to: '/hidratacion', icon: '💧', label: 'Hidratación' },
        { to: '/progreso', icon: '📈', label: 'Progreso' },
        { to: '/prediccion', icon: '🤖', label: 'Predicción' },
        { to: '/perfil', icon: '⚙️', label: 'Perfil' },
        // Solo visible para administradores
        ...(esAdmin ? [{ to: '/admin', icon: '🛡️', label: 'Administración' }] : []),
    ];

    return (
        <>
            {sidebarAbierto && (
                <div className="fixed inset-0 z-40 lg:hidden"
                    style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
                    onClick={toggleSidebar} />
            )}

            <aside className={`fixed top-0 left-0 h-screen z-50 w-64 transition-transform duration-300 lg:translate-x-0 flex flex-col ${sidebarAbierto ? 'translate-x-0' : '-translate-x-full'}`}
                style={{ background: '#0D1117', borderRight: '1px solid rgba(255,255,255,0.06)' }}>

                <div className="flex items-center gap-2.5 px-5 py-5"
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-sm shrink-0"
                        style={{ background: 'linear-gradient(135deg,#7C3AED,#22D3EE)', fontFamily: 'Space Grotesk, sans-serif' }}>
                        A
                    </div>
                    <span className="font-bold text-white text-base"
                        style={{ fontFamily: 'Space Grotesk, sans-serif', lineHeight: '36px' }}>
                        Athlix
                    </span>
                    {esAdmin && (
                        <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded-full font-semibold"
                            style={{ background: 'rgba(124,58,237,0.2)', color: '#A78BFA', border: '1px solid rgba(124,58,237,0.3)' }}>
                            ADMIN
                        </span>
                    )}
                </div>

                <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
                    {menuItems.map((item) => (
                        <NavLink key={item.to} to={item.to}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${isActive ? 'active-nav' : ''}`
                            }
                            style={({ isActive }) => ({
                                background: isActive ? 'rgba(124,58,237,0.15)' : 'transparent',
                                border: isActive ? '1px solid rgba(124,58,237,0.25)' : '1px solid transparent',
                            })}>
                            {({ isActive }) => (
                                <>
                                    <span className="text-xl leading-none">{item.icon}</span>
                                    <span className="text-sm font-medium"
                                        style={{ color: isActive ? '#A78BFA' : '#9CA3AF', fontFamily: 'Space Grotesk, sans-serif' }}>
                                        {item.label}
                                    </span>
                                    {isActive && (
                                        <div className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: '#7C3AED' }} />
                                    )}
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>

                <div className="px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <p className="text-[10px] text-[#64748B] text-center">Athlix v1.0.0</p>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
