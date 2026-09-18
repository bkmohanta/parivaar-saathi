// Implements App-wide Protected & Public Routing with React Router v6
import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../hooks/useApp.js';

// Layout
import Layout from '../components/layout/Layout.jsx';

// Views
import Login from '../views/Login/Login.jsx';
import Dashboard from '../views/Dashboard/Dashboard.jsx';
import Medications from '../views/Medications/Medications.jsx';
import Reminders from '../views/Reminders/Reminders.jsx';
import CareTasks from '../views/CareTasks/CareTasks.jsx';
import Appointments from '../views/Appointments/Appointments.jsx';
import Documents from '../views/Documents/Documents.jsx';
import FamilyCircle from '../views/FamilyCircle/FamilyCircle.jsx';
import PatientProfile from '../views/Patient/PatientProfile.jsx';
import Analytics from '../views/Analytics/Analytics.jsx';
import Profile from '../views/Profile/Profile.jsx';

/**
 * Route protection wrapper: redirects unauthenticated requests to /login
 */

const RoleRoute = ({ allowedRoles, children }) => {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(currentUser.role)) return <Navigate to="/" replace />;
  return children;
};

const ProtectedRoute = ({ children }) => {
  const { currentUser } = useApp();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Route */}
      <Route path="/login" element={<Login />} />

      {/* Protected Routes (Wrapped inside Main Layout) */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="medications" element={<Medications />} />
        <Route path="reminders" element={<Reminders />} />
        <Route path="tasks" element={<RoleRoute allowedRoles={['admin', 'caregiver']}><CareTasks /></RoleRoute>} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="documents" element={<Documents />} />
        <Route path="family" element={<RoleRoute allowedRoles={['admin', 'caregiver']}><FamilyCircle /></RoleRoute>} />
        <Route path="family/patient" element={<PatientProfile />} />
        <Route path="analytics" element={<RoleRoute allowedRoles={['admin', 'caregiver', 'doctor']}><Analytics /></RoleRoute>} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
