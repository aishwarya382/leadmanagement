import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import './styles/crm.css';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import LeadList from './pages/LeadList';
import LeadForm from './pages/LeadForm';
import LeadDetail from './pages/LeadDetail';
import Pipeline from './pages/Pipeline';
import Users from './pages/Users';
import FollowUps from './pages/FollowUps';
import Appointments from './pages/Appointments';
import ActivityHistory from './pages/ActivityHistory';
import Notifications from './pages/Notifications';

function Layout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="crm-shell">
      <Sidebar collapsed={collapsed} />
      <div className="crm-main-wrapper">
        <Navbar onToggleSidebar={() => setCollapsed(!collapsed)} />
        <main className="crm-content">{children}</main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route path="/dashboard" element={
            <PrivateRoute>
              <Layout><Dashboard /></Layout>
            </PrivateRoute>
          } />

          <Route path="/leads" element={
            <PrivateRoute>
              <Layout><LeadList /></Layout>
            </PrivateRoute>
          } />

          <Route path="/leads/new" element={
            <PrivateRoute>
              <Layout><LeadForm /></Layout>
            </PrivateRoute>
          } />

          <Route path="/leads/:id" element={
            <PrivateRoute>
              <Layout><LeadDetail /></Layout>
            </PrivateRoute>
          } />

          <Route path="/leads/:id/edit" element={
            <PrivateRoute>
              <Layout><LeadForm /></Layout>
            </PrivateRoute>
          } />

          <Route path="/pipeline" element={
            <PrivateRoute roles={['ADMIN', 'MANAGER']}>
              <Layout><Pipeline /></Layout>
            </PrivateRoute>
          } />

          <Route path="/users" element={
            <PrivateRoute roles={['ADMIN']}>
              <Layout><Users /></Layout>
            </PrivateRoute>
          } />

          <Route path="/follow-ups" element={
            <PrivateRoute>
              <Layout><FollowUps /></Layout>
            </PrivateRoute>
          } />

          <Route path="/appointments" element={
            <PrivateRoute>
              <Layout><Appointments /></Layout>
            </PrivateRoute>
          } />

          <Route path="/activity" element={
            <PrivateRoute>
              <Layout><ActivityHistory /></Layout>
            </PrivateRoute>
          } />

          <Route path="/notifications" element={
            <PrivateRoute>
              <Layout><Notifications /></Layout>
            </PrivateRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
