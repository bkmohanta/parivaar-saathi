// Implements FR-09 (Care Receiver Dashboard)
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Pill, BellRing, CalendarDays, Phone, HeartPulse, FileText } from 'lucide-react';
import { useApp } from '../../hooks/useApp.js';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card.jsx';
import { formatDate, formatTime, isToday } from '../../utils/dateUtils.js';

const CareReceiverDashboard = () => {
  const { currentUser, patient, medications, reminders, appointments, adherenceLogs } = useApp();
  const navigate = useNavigate();
  const todayReminders = reminders.filter((r) => isToday(r.date));
  const nextReminder = todayReminders.find((r) => r.status === 'pending') || todayReminders[0];
  const nextAppointment = appointments.find((a) => a.status === 'scheduled');
  const latestLog = adherenceLogs[0];

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center"><HeartPulse className="w-6 h-6" /></div>
          <div className="flex-1"><div className="flex flex-wrap items-center gap-2"><h1 className="text-xl font-bold text-slate-900">My Care Dashboard</h1><Badge variant="info" size="sm">Care Receiver</Badge></div><p className="text-sm text-slate-500 mt-1">Hello {currentUser?.name || patient?.profile?.name}. Here is the information you need for today.</p></div>
          <Button size="sm" variant="outline" icon={FileText} onClick={() => navigate('/family/patient')}>My Health Profile</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="Today's Medicines" value={todayReminders.length} subtitle={`${todayReminders.filter((r) => r.status === 'taken').length} recorded as taken`} icon={Pill} iconBg="bg-blue-50 text-blue-700" onClick={() => navigate('/reminders')} />
        <StatCard title="Next Reminder" value={nextReminder ? formatTime(nextReminder.time) : 'None'} subtitle={nextReminder?.medication_name || 'No pending dose'} icon={BellRing} iconBg="bg-amber-50 text-amber-700" onClick={() => navigate('/reminders')} />
        <StatCard title="Next Appointment" value={nextAppointment ? formatDate(nextAppointment.date) : 'None'} subtitle={nextAppointment?.doctor || 'No upcoming visit'} icon={CalendarDays} iconBg="bg-emerald-50 text-emerald-700" onClick={() => navigate('/appointments')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><div><CardTitle>Today's Medication Schedule</CardTitle><p className="text-xs text-slate-500 mt-0.5">Your caregivers can record doses for you.</p></div></CardHeader>
          <CardContent className="p-0 divide-y divide-slate-100">
            {todayReminders.map((rem) => <div key={rem.id} className="p-4 flex items-center justify-between gap-3"><div><p className="text-sm font-semibold text-slate-900">{rem.medication_name || 'Medication'}</p><p className="text-xs text-slate-500 mt-0.5">{formatTime(rem.time)}{rem.dosage ? ` • ${rem.dosage}` : ''}</p></div><Badge variant={rem.status === 'taken' ? 'success' : rem.status === 'skipped' ? 'warning' : 'info'} size="sm">{rem.status}</Badge></div>)}
            {!todayReminders.length && <div className="p-5 text-sm text-slate-500">No medicines are scheduled for today.</div>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>My Health Snapshot</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3"><div className="p-3 bg-slate-50 rounded border border-slate-100"><p className="text-[11px] text-slate-500">Age</p><p className="font-semibold text-slate-900">{patient?.profile?.age || '—'} years</p></div><div className="p-3 bg-slate-50 rounded border border-slate-100"><p className="text-[11px] text-slate-500">Blood Group</p><p className="font-semibold text-slate-900">{patient?.profile?.blood_group || '—'}</p></div></div>
            <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Conditions</p><div className="flex flex-wrap gap-1.5 mt-2">{(patient?.profile?.conditions || []).map((c) => <Badge key={c}>{c}</Badge>)}</div></div>
            <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Allergies</p><div className="flex flex-wrap gap-1.5 mt-2">{(patient?.profile?.allergies || []).map((a) => <Badge key={a} variant="danger">{a}</Badge>)}</div></div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Upcoming Visit</CardTitle></CardHeader>
          <CardContent>{nextAppointment ? <div className="p-4 bg-blue-50/60 border border-blue-100 rounded-lg"><p className="text-xs text-blue-700 font-semibold">{formatDate(nextAppointment.date)} at {formatTime(nextAppointment.time)}</p><p className="text-base font-bold text-slate-900 mt-1">{nextAppointment.doctor}</p><p className="text-xs text-slate-600">{nextAppointment.specialty}</p><p className="text-xs text-slate-500 mt-2">{nextAppointment.location}</p></div> : <p className="text-sm text-slate-500">No upcoming appointment.</p>}</CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Emergency Contact</CardTitle></CardHeader>
          <CardContent><div className="flex items-center justify-between gap-3"><div><p className="font-semibold text-slate-900">{patient?.profile?.emergency_contact?.name || 'Not recorded'}</p><p className="text-xs text-slate-500">{patient?.profile?.emergency_contact?.relation || 'Emergency contact'}</p></div>{patient?.profile?.emergency_contact?.phone && <a href={`tel:${patient.profile.emergency_contact.phone}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700"><Phone className="w-4 h-4" /> Call</a>}</div>{latestLog && <p className="text-xs text-slate-500 mt-4 pt-3 border-t border-slate-100">Latest dose record: <strong className="text-slate-700">{latestLog.result}</strong> on {formatDate(latestLog.timestamp)}.</p>}</CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CareReceiverDashboard;
