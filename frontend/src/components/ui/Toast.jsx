import React from 'react';
import useUIStore from '@/stores/uiStore';

const Toast = () => {
    const { toasts, removerToast } = useUIStore();

    const config = {
        success: {
            bg:     'rgba(16,185,129,0.1)',
            border: 'rgba(16,185,129,0.25)',
            icon:   '#10B981',
            svg: (
                <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
            ),
        },
        error: {
            bg:     'rgba(248,113,113,0.1)',
            border: 'rgba(248,113,113,0.25)',
            icon:   '#F87171',
            svg: (
                <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
            ),
        },
        warning: {
            bg:     'rgba(245,158,11,0.1)',
            border: 'rgba(245,158,11,0.25)',
            icon:   '#F59E0B',
            svg: (
                <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
            ),
        },
        info: {
            bg:     'rgba(129,140,248,0.1)',
            border: 'rgba(129,140,248,0.25)',
            icon:   '#818CF8',
            svg: (
                <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
            ),
        },
    };

    return (
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-80">
            {toasts.map((toast) => {
                const c = config[toast.tipo] || config.info;
                return (
                    <div
                        key={toast.id}
                        className="flex items-start gap-3 p-4 rounded-xl animate-slide-up"
                        style={{
                            background: 'rgba(17,24,39,0.95)',
                            backdropFilter: 'blur(12px)',
                            border: `1px solid ${c.border}`,
                            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                        }}
                    >
                        {/* Icono */}
                        <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                            style={{background: c.bg, color: c.icon}}
                        >
                            {c.svg}
                        </div>

                        {/* Contenido */}
                        <div className="flex-1 min-w-0">
                            <p
                                className="text-sm font-semibold text-white leading-snug"
                                style={{fontFamily:'Space Grotesk, sans-serif'}}
                            >
                                {toast.mensaje}
                            </p>
                            {toast.subtitulo && (
                                <p className="text-xs text-[#64748B] mt-0.5">
                                    {toast.subtitulo}
                                </p>
                            )}
                        </div>

                        {/* Cerrar */}
                        <button
                            onClick={() => removerToast(toast.id)}
                            className="shrink-0 text-[#64748B] hover:text-white transition-colors mt-0.5"
                        >
                            <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </div>
                );
            })}
        </div>
    );
};

export default Toast;
