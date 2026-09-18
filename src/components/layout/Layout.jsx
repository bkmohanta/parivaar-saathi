import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';
import ToastContainer from '../common/Toast.jsx';

export const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Header */}
      <Header onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)} />

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Responsive Sidebar */}
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

        {/* Dynamic Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Project Footer */}
      <footer className="
  border-t border-slate-200
  bg-white
  px-6 py-5
  text-center
  text-sm text-slate-500
  dark:border-slate-800
  dark:bg-slate-950
  dark:text-slate-400
">
  <span className="font-medium text-slate-700 dark:text-slate-300">
    Parivaar Saathi
  </span>
  <span className="mx-2">•</span>
  <span>© 2026 All rights reserved.</span>
</footer>

      {/* Toast Alert Portal */}
      <ToastContainer />
    </div>
  );
};

export default Layout;
