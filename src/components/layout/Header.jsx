import React, { useState } from 'react';
import { useApp } from '../../hooks/useApp.js';
import {
  Heart,
  UserCheck,
  Stethoscope,
  LogOut,
  Bell,
  Menu,
  ChevronDown,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import Badge from '../ui/Badge.jsx';

export const Header = ({ onToggleSidebar }) => {
  const { currentUser, users, patient, switchUser, logout, resetDemoData } = useApp();
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  const getRoleBadgeVariant = (role) => {
    if (role === 'admin') return 'purple';
    if (role === 'caregiver') return 'success';
    if (role === 'doctor') return 'info';
    return 'neutral';
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="px-4 sm:px-6 py-2.5 flex items-center justify-between">
        {/* Left: Mobile Toggle & Brand/Patient Info */}
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="md:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-md"
            aria-label="Toggle Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="bg-blue-700 text-white p-2 rounded-lg flex items-center justify-center shadow-xs">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-base tracking-tight">
                  Parivaar Saathi
                </span>
              </div>
              {patient && (
                <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                  <span className="text-slate-400">Patient:</span>
                  <span className="text-blue-900 font-semibold">{patient.profile.name}</span>
                  <span className="text-slate-400">({patient.profile.age}y, {patient.profile.blood_group})</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Academic Role Switcher & User Session */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Evaluator Role Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-md transition-colors"
              title="Click to test different user roles"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
              <span className="hidden sm:inline">Role:</span>
              <Badge variant={getRoleBadgeVariant(currentUser?.role)} size="sm">
                {currentUser?.role === 'careReceiver' ? 'CARE RECEIVER' : currentUser?.role?.toUpperCase()}
              </Badge>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-2 w-64 rounded-md shadow-lg bg-white border border-slate-200 py-1.5 z-50 text-xs">
                <div className="px-3 py-1.5 border-b border-slate-100 font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
                  Academic Role Switcher (RBAC Test)
                </div>
                {users.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => {
                      switchUser(u.id);
                      setShowRoleMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 transition-colors ${
                      currentUser?.id === u.id ? 'bg-blue-50/70 font-semibold text-blue-900' : 'text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-medium text-slate-800">{u.name}</div>
                      <div className="text-[11px] text-slate-500">{u.email}</div>
                    </div>
                    <Badge variant={getRoleBadgeVariant(u.role)} size="sm">
                      {u.role === 'careReceiver' ? 'Care Receiver' : u.role}
                    </Badge>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Reset Demo Data Button */}
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all records to initial MCA seed data?')) {
                resetDemoData();
              }
            }}
            className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-slate-100 rounded-md"
            title="Reset Mock Seed Data"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Logout */}
          <button
            type="button"
            onClick={logout}
            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
