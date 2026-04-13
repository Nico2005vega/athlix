import React from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '@/stores/authStore';
import useUIStore from '@/stores/uiStore';
import useNotificacionesStore from '@/stores/notificacionesStore';

const Header = () => {
    const navigate = useNavigate();
    const { logout } = useAuthStore();
    const { toggleSidebar } = useUIStore();
    const { notificaciones, noLeidas } = useNotificacionesStore();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const fechaHoy = new Date().toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });

    return (
        <header
            className="sticky top-0 z-30 px-6 py-3 flex items-center justify-between"
            style={{
                background: 'rgba(11,15,25,0.85)',
                backdropFilter: 'blur(12px)',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
            }}
        >
            {/* Izquierda: hamburger + fecha */}
            <div className="flex items-center gap-4">
                <button
                    onClick={toggleSidebar}
                    className="lg:hidden p-2 rounded-lg transition-colors hover:bg-white/5"
                >
                    <svg className="w-5 h-5 text-[#9CA3AF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
                <div>
                    <p className="text-sm font-semibold text-white capitalize" style={{fontFamily:'Space Grotesk, sans-serif'}}>
                        {fechaHoy}
                    </p>
                    <p className="text-xs text-[#64748B]">¡Sigamos alcanzando tus objetivos! 💪</p>
                </div>
            </div>

            {/* Derecha: notificaciones + logout */}
            <div className="flex items-center gap-2">
                {/* Notificaciones */}
                <button
                    className="relative w-9 h-9 flex items-center justify-center rounded-xl transition-colors hover:bg-white/5"
                    style={{border:'1px solid rgba(255,255,255,0.06)'}}
                >
                    <svg className="w-4 h-4 text-[#9CA3AF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    {noLeidas > 0 && (
                        <span
                            className="absolute -top-0.5 -right-0.5 w-4 h-4 text-white text-[9px] rounded-full flex items-center justify-center font-bold"
                            style={{background:'#F87171'}}
                        >
                            {noLeidas}
                        </span>
                    )}
                </button>

                {/* Logout */}
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-[#9CA3AF] text-xs font-medium hover:bg-white/5 transition-colors"
                    style={{border:'1px solid rgba(255,255,255,0.06)'}}
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Salir
                </button>
            </div>
        </header>
    );
};

export default Header;
