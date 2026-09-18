// Implements FR-09 (Role-Based Dashboard)
import React from 'react';
import { useApp } from '../../hooks/useApp.js';
import AdminDashboard from './AdminDashboard.jsx';
import CaregiverDashboard from './CaregiverDashboard.jsx';
import CareReceiverDashboard from './CareReceiverDashboard.jsx';
import DoctorDashboard from './DoctorDashboard.jsx';

export const Dashboard = () => {
  const { currentUser } = useApp();
  const role = currentUser?.role;

  switch (role) {
    case 'admin':
      return <AdminDashboard />;
    case 'caregiver':
      return <CaregiverDashboard />;
    case 'careReceiver':
      return <CareReceiverDashboard />;
    case 'doctor':
      return <DoctorDashboard />;
    default:
      return <CareReceiverDashboard />;
  }
};

export default Dashboard;
