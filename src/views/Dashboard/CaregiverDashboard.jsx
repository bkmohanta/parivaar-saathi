// Implements FR-09 (Caregiver Dashboard)
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BellRing, Check, CheckSquare, Clock, CalendarDays, Pill, UserRound, FileText } from 'lucide-react';
import { useApp } from '../../hooks/useApp.js';
import StatCard from '../../components/ui/StatCard.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatDate, formatTime, isToday } from '../../utils/dateUtils.js';

const CaregiverDashboard = () => {
  const { currentUser, patient, medications, reminders, tasks, appointments, adherenceLogs, recordAdherence, cycleTaskStatus, canPerform } = useApp();
  const navigate = useNavigate();
  const todayReminders = reminders.filter((r) => isToday(r.date));
  const pendingDoses = todayReminders.filter((r) => r.status === 'pending');
  const assignedTasks = tasks.filter((t) => t.assignee_id === currentUser?.id && t.status !== 'completed');
  const nextAppointment = appointments.find((a) => a.status === 'scheduled');
  const recentLogs = [...adherenceLogs].slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2"><h1 className="text-xl font-bold text-slate-900">Today's Care Worklist</h1><Badge variant="success" size="sm">Caregiver</Badge></div>
          <p className="text-sm text-slate-500 mt-1">Good morning, {currentUser?.name?.split(' ')[0] || 'Caregiver'}. Focus on the care activities due today.</p>
        </div>
        <Button size="sm" icon={UserRound} onClick={() => navigate('/family/patient')}>Patient Profile</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Doses Awaiting Action" value={pendingDoses.length} subtitle="Today's reminders needing confirmation" icon={BellRing} iconBg="bg-amber-50 text-amber-700" onClick={() => navigate('/reminders')} />
        <StatCard title="My Pending Tasks" value={assignedTasks.length} subtitle="Tasks assigned to you" icon={CheckSquare} iconBg="bg-rose-50 text-rose-700" onClick={() => navigate('/tasks')} />
        <StatCard title="Active Medications" value={medications.filter((m) => m.status === 'active').length} subtitle="Current patient schedule" icon={Pill} iconBg="bg-blue-50 text-blue-700" onClick={() => navigate('/medications')} />
        <StatCard title="Next Visit" value={nextAppointment ? formatDate(nextAppointment.date) : 'None'} subtitle={nextAppointment?.doctor || 'No scheduled appointment'} icon={CalendarDays} iconBg="bg-emerald-50 text-emerald-700" onClick={() => navigate('/appointments')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><div><CardTitle>Today's Medication Timeline</CardTitle><p className="text-xs text-slate-500 mt-0.5">Confirm doses as they are administered</p></div><Clock className="w-4 h-4 text-blue-700" /></CardHeader>
          <CardContent className="p-0 divide-y divide-slate-100">
            {todayReminders.length ? todayReminders.map((rem) => {
              const taken = rem.status === 'taken'; const skipped = rem.status === 'skipped';
              return <div key={rem.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div><div className="flex items-center gap-2"><span className="font-semibold text-sm text-slate-900">{rem.medication_name || 'Scheduled medication'}</span><Badge variant={taken ? 'success' : skipped ? 'warning' : 'info'} size="sm">{formatTime(rem.time)}</Badge></div><p className="text-xs text-slate-500 mt-1">{rem.dosage || 'Dose'}{rem.timing ? ` • ${rem.timing}` : ''}</p></div>
                <div className="flex gap-2">
                  {taken ? <Badge variant="success" size="sm"><Check className="w-3 h-3 mr-1" /> Taken</Badge> : skipped ? <Badge variant="warning" size="sm">Skipped</Badge> : canPerform('markAdherence') ? <><Button size="sm" variant="success" onClick={() => recordAdherence(rem.id, 'taken')}>Take</Button><Button size="sm" variant="secondary" onClick={() => recordAdherence(rem.id, 'skipped', 'Patient skipped dose')}>Skip</Button></> : <span className="text-xs text-slate-400">Read-only</span>}
                </div>
              </div>;
            }) : <div className="p-6"><EmptyState title="No doses scheduled today" description="There are no medication reminders to action." /></div>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Patient Snapshot</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div><p className="text-xs text-slate-500">Care receiver</p><p className="font-semibold text-slate-900">{patient?.profile?.name || 'N/A'}</p></div>
            <div><p className="text-xs text-slate-500">Age / Blood group</p><p className="font-medium text-slate-800">{patient?.profile?.age || '—'} years • {patient?.profile?.blood_group || '—'}</p></div>
            <div><p className="text-xs text-slate-500">Conditions</p><div className="flex flex-wrap gap-1 mt-1">{(patient?.profile?.conditions || []).slice(0, 3).map((c) => <Badge key={c} size="sm">{c}</Badge>)}</div></div>
            <div className="pt-2 border-t border-slate-100"><p className="text-xs text-slate-500">Emergency contact</p><p className="font-semibold text-slate-800">{patient?.profile?.emergency_contact?.name}</p><p className="text-xs text-blue-700">{patient?.profile?.emergency_contact?.phone}</p></div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><div><CardTitle>My Care Tasks</CardTitle><p className="text-xs text-slate-500">Your outstanding assignments</p></div><Button size="sm" variant="outline" onClick={() => navigate('/tasks')}>All Tasks</Button></CardHeader>
          <CardContent className="p-0 divide-y divide-slate-100">
            {assignedTasks.length ? assignedTasks.slice(0, 4).map((task) => <div key={task.id} className="p-4 flex items-center justify-between gap-3"><div className="min-w-0"><p className="text-sm font-semibold text-slate-800 truncate">{task.title}</p><p className="text-xs text-slate-500 mt-0.5">Due {formatDate(task.due_date)} • {task.priority}</p></div><Button size="sm" variant="secondary" onClick={() => cycleTaskStatus(task.id)}>Update</Button></div>) : <div className="p-5"><EmptyState title="No pending assignments" description="Your current care task list is clear." /></div>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><div><CardTitle>Recent Care Activity</CardTitle><p className="text-xs text-slate-500">Latest adherence events</p></div><FileText className="w-4 h-4 text-slate-500" /></CardHeader>
          <CardContent className="space-y-3">
            {recentLogs.map((log) => <div key={log.id} className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-0"><div><p className="text-xs font-semibold text-slate-800">Medication dose recorded</p><p className="text-[11px] text-slate-500">{log.result} • {formatDate(log.timestamp)}</p></div><Badge variant={log.result === 'taken' ? 'success' : log.result === 'missed' ? 'danger' : 'warning'} size="sm">{log.result}</Badge></div>)}
            <Button variant="outline" size="sm" className="w-full" onClick={() => navigate('/analytics')}>View adherence history</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CaregiverDashboard;
