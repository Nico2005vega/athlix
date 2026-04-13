import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import Toast from '@/components/ui/Toast';
import useNotificacionesStore from '@/stores/notificacionesStore';

const MainLayout = () => {
    const { inicializarListeners } = useNotificacionesStore();

    useEffect(() => {
        inicializarListeners();
    }, [inicializarListeners]);

    return (
        <div className="flex h-screen" style={{background:'#0B0F19'}}>
            <Sidebar />

            <div className="flex-1 flex flex-col lg:ml-64 min-w-0">
                <Header />

                <main className="flex-1 overflow-y-auto">
                    <Outlet />
                </main>
            </div>

            <Toast />
        </div>
    );
};

export default MainLayout;
