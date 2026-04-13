import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from '@/stores/authStore';

import MainLayout from '@/components/layout/MainLayout';
import LoginView from '@/views/auth/LoginView';
import RegisterView from '@/views/auth/RegisterView';
import DashboardView from '@/views/dashboard/DashboardView';
import RutinasView from '@/views/rutinas/RutinasView';
import NutricionView from '@/views/nutricion/NutricionView';
import HidratacionView from '@/views/hidratacion/HidratacionView';
import PerfilView from '@/views/perfil/PerfilView';
import ProgresoView from '@/views/progreso/ProgresoView';
import PrediccionView from '@/views/prediccion/PrediccionView';
import AdminView from '@/views/admin/AdminView';

const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return !isAuthenticated ? children : <Navigate to="/dashboard" />;
};

// Solo accesible si el usuario es ADMINISTRADOR
const AdminRoute = ({ children }) => {
  const { isAuthenticated, usuario } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (usuario?.rol !== 'ADMINISTRADOR') return <Navigate to="/dashboard" />;
  return children;
};

function App() {
  const { verificarAuth } = useAuthStore();
  useEffect(() => { verificarAuth(); }, [verificarAuth]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<PublicRoute><LoginView /></PublicRoute>} />
        <Route path="/registro" element={<PublicRoute><RegisterView /></PublicRoute>} />

        <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
          <Route index element={<Navigate to="/dashboard" />} />
          <Route path="dashboard" element={<DashboardView />} />
          <Route path="rutinas" element={<RutinasView />} />
          <Route path="nutricion" element={<NutricionView />} />
          <Route path="hidratacion" element={<HidratacionView />} />
          <Route path="progreso" element={<ProgresoView />} />
          <Route path="prediccion" element={<PrediccionView />} />
          <Route path="perfil" element={<PerfilView />} />
          <Route path="admin" element={<AdminRoute><AdminView /></AdminRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
