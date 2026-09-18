import React , { useEffect } from 'react';
import { useApp } from '../../hooks/useApp.js';
import {
  User,
  Settings as SettingsIcon,
  Bell,
  Volume2,
  RotateCcw,
  ShieldCheck,
  Code,
  Info
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Toggle from '../../components/ui/Toggle.jsx';
import Select from '../../components/ui/Select.jsx';
import { notificationService } from '../../services/notificationService.js';

export const Profile = () => {
  const {
    currentUser,
    settings,
    updateSettings,
    resetDemoData,
    addToast
  } = useApp();

  const handleToggleNotifications = (val) => {
    if (val) {
      notificationService.requestPermission().then((granted) => {
        if (granted) {
          addToast('Desktop notifications permitted.', 'success');
        } else {
          addToast('Browser notifications blocked or dismissed.', 'warning');
        }
      });
    }
    updateSettings({ notifications_enabled: val });
  };

  const handleTestChime = () => {
    notificationService.playChime();
    addToast('Medication reminder audio chime tested.', 'info');
  };

  const handleToggleTheme = (val) => {
    updateSettings({ theme: val ? 'dark' : 'light' });
  };

  const getRoleVariant = (role) => {
    if (role === 'admin') return 'purple';
    if (role === 'caregiver') return 'success';
    return 'neutral';
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs">
        <h1 className="text-xl font-bold text-slate-900">User Profile & System Preferences</h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage your account session parameters and client notification options.
        </p>
      </div>

      {/* User Information Card */}
      <Card>
        <CardHeader>
          <CardTitle>Authenticated User Profile</CardTitle>
          <Badge variant={getRoleVariant(currentUser?.role)}>
            {currentUser?.role?.toUpperCase()}
          </Badge>
        </CardHeader>
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-xl border border-blue-200">
              {currentUser?.name?.charAt(0) || 'U'}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">{currentUser?.name}</h2>
              <p className="text-xs text-slate-500">{currentUser?.email}</p>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-600">
                <span>Phone: {currentUser?.phone || 'Not provided'}</span>
                <span>•</span>
                <span className="font-mono text-[11px] text-slate-400">ID: {currentUser?.id}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance & Display</CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          <Toggle
            label="Dark Mode"
            description="Switch the interface to a dark color theme"
            checked={settings?.theme === 'dark'}
            onChange={handleToggleTheme}
          />
        </CardContent>
      </Card>

      {/* Reminder & Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Reminders & Alert Preferences</CardTitle>
        </CardHeader>
        <CardContent className="p-5 space-y-5">
          <Toggle
            label="Browser Desktop Notifications"
            description="Receive browser push notifications when a scheduled medication dose is due"
            checked={Boolean(settings?.notifications_enabled)}
            onChange={handleToggleNotifications}
          />

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-sm font-medium text-slate-800">Audio Chime Alert</span>
              <p className="text-xs text-slate-500">
                Play subtle healthcare dual-tone chime when doses become active or confirmed
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              icon={Volume2}
              onClick={handleTestChime}
            >
              Test Audio Chime
            </Button>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <Select
              label="Advance Reminder Timing"
              value={settings?.advance_notice_mins || 15}
              onChange={(e) => updateSettings({ advance_notice_mins: Number(e.target.value) })}
              options={[
                { value: 5, label: '5 minutes prior to dose time' },
                { value: 15, label: '15 minutes prior to dose time (Recommended)' },
                { value: 30, label: '30 minutes prior to dose time' },
                { value: 60, label: '1 hour prior to dose time' }
              ]}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;
