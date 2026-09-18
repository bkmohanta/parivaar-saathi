// Implements FR-09 (Admin Dashboard)
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserRoundCheck, HeartPulse, CalendarDays, CheckSquare, ShieldCheck, Settings, ArrowRight } from 'lucide-react';
import { useApp } from '../../hooks/useApp.js';
import StatCard from '../../components/ui/StatCard.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card.jsx';
import { formatDate } from '../../utils/dateUtils.js';

const AdminDashboard = () => {
  const { family, familyMembers, users, medications, reminders, tasks, appointments, adherenceLogs, canPerform } = useApp();
  const navigate = useNavigate();

  const caregivers = users.filter((u) => u.role === 'caregiver').length;
  const careReceivers = users.filter((u) => u.role === 'careReceiver').length;
  const activeMeds = medications.filter((m) => m.status === 'active').length;
  const pendingTasks = tasks.filter((t) => t.status !== 'completed').length;
  const scheduledAppointments = appointments.filter((a) => a.status === 'scheduled').length;
  const taken = adherenceLogs.filter((l) => l.result === 'taken').length;
  const adherence = adherenceLogs.length ? Math.round((taken / adherenceLogs.length) * 100) : 0;
  const recentMembers = [...familyMembers].sort((a, b) => String(b.joined_at || '').localeCompare(String(a.joined_at || ''))).slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Family Care Administration</h1>
            <Badge variant="purple" size="sm"><ShieldCheck className="w-3 h-3 mr-1" /> Admin</Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">Manage the family circle, care team and overall care activity from one place.</p>
          <p className="text-xs text-slate-400 mt-1">{family?.family_name || 'Parivaar Care Circle'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canPerform('manageMembers') && <Button size="sm" icon={Users} onClick={() => navigate('/family')}>Manage Members</Button>}
          <Button size="sm" variant="outline" icon={Settings} onClick={() => navigate('/profile')}>System Settings</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Family Members" value={familyMembers.length} subtitle="Authorized people in the care circle" icon={Users} iconBg="bg-blue-50 text-blue-700" onClick={() => navigate('/family')} />
        <StatCard title="Care Team" value={caregivers} subtitle={`${careReceivers} care receiver${careReceivers === 1 ? '' : 's'} registered`} icon={UserRoundCheck} iconBg="bg-emerald-50 text-emerald-700" />
        <StatCard title="Active Medications" value={activeMeds} subtitle="Current patient prescriptions" icon={HeartPulse} iconBg="bg-sky-50 text-sky-700" onClick={() => navigate('/medications')} />
        <StatCard title="Overall Adherence" value={`${adherence}%`} subtitle={`${adherenceLogs.length} historical dose records`} icon={HeartPulse} iconBg="bg-indigo-50 text-indigo-700" onClick={() => navigate('/analytics')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><div><CardTitle>Care Operations Overview</CardTitle><p className="text-xs text-slate-500 mt-0.5">Current workload requiring administrative attention</p></div></CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-100"><p className="text-xs font-semibold text-amber-800">Pending Tasks</p><p className="text-2xl font-bold text-slate-900 mt-1">{pendingTasks}</p><button onClick={() => navigate('/tasks')} className="text-xs text-amber-800 font-semibold mt-2">Review tasks →</button></div>
            <div className="p-4 rounded-lg bg-blue-50 border border-blue-100"><p className="text-xs font-semibold text-blue-800">Scheduled Visits</p><p className="text-2xl font-bold text-slate-900 mt-1">{scheduledAppointments}</p><button onClick={() => navigate('/appointments')} className="text-xs text-blue-800 font-semibold mt-2">View appointments →</button></div>
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-100"><p className="text-xs font-semibold text-emerald-800">Today's Reminders</p><p className="text-2xl font-bold text-slate-900 mt-1">{reminders.filter((r) => r.date === new Date().toISOString().split('T')[0]).length}</p><button onClick={() => navigate('/reminders')} className="text-xs text-emerald-800 font-semibold mt-2">Open schedule →</button></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Family Circle</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recentMembers.map((member) => (
              <div key={member.member_id} className="flex items-center justify-between gap-3">
                <div className="min-w-0"><p className="text-sm font-semibold text-slate-800 truncate">{member.name}</p><p className="text-xs text-slate-500">Joined {formatDate(member.joined_at)}</p></div>
                <Badge variant={member.role === 'admin' ? 'purple' : member.role === 'caregiver' ? 'success' : 'neutral'} size="sm">{member.role === 'careReceiver' ? 'Care Receiver' : member.role}</Badge>
              </div>
            ))}
            <button onClick={() => navigate('/family')} className="w-full pt-2 border-t border-slate-100 text-xs font-semibold text-blue-700 flex items-center justify-center gap-1">View full circle <ArrowRight className="w-3 h-3" /></button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Administrative Shortcuts</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Button variant="outline" size="sm" icon={Users} onClick={() => navigate('/family')}>Family Management</Button>
          <Button variant="outline" size="sm" icon={HeartPulse} onClick={() => navigate('/family/patient')}>Patient Profile</Button>
          <Button variant="outline" size="sm" icon={CalendarDays} onClick={() => navigate('/appointments')}>Appointments</Button>
          <Button variant="outline" size="sm" icon={CheckSquare} onClick={() => navigate('/tasks')}>Care Tasks</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
