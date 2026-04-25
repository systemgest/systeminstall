/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ConfigProvider, useConfig } from './contexts/ConfigContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import POS from './pages/POS';
import Reports from './pages/Reports';
import Users from './pages/Users';
import StoreSettings from './pages/StoreSettings';
import Activation from './pages/Activation';
import SupportDashboard from './pages/SupportDashboard';
import TechnicalManagement from './pages/TechnicalManagement';

function AppContent() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<PrivateRoute allowedRoles={['admin']}><Dashboard /></PrivateRoute>} />
        <Route path="/produtos" element={<PrivateRoute allowedRoles={['admin']}><Inventory /></PrivateRoute>} />
        <Route path="/pdv" element={<PrivateRoute allowedRoles={['admin', 'operator']}><POS /></PrivateRoute>} />
        <Route path="/relatorios" element={<PrivateRoute allowedRoles={['admin']}><Reports /></PrivateRoute>} />
        <Route path="/usuarios" element={<PrivateRoute allowedRoles={['admin']}><Users /></PrivateRoute>} />
        <Route path="/configuracoes" element={<PrivateRoute allowedRoles={['admin']}><StoreSettings /></PrivateRoute>} />
        <Route path="/support-area" element={<PrivateRoute allowedRoles={['admin', 'operator']}><SupportDashboard /></PrivateRoute>} />
        <Route path="/tecnico" element={<PrivateRoute allowedRoles={['admin', 'operator']}><TechnicalManagement /></PrivateRoute>} />
      </Routes>
    </HashRouter>
  );
}

function PrivateRoute({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) {
  const { user, profile, loading } = useAuth();
  const { license, isReady } = useConfig();
  
  if (loading || !isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!license.activated) {
    return <Activation />;
  }
  
  if (!user) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    return <Navigate to={profile.role === 'operator' ? '/pdv' : '/'} />;
  }
  
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <ConfigProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ConfigProvider>
  );
}
