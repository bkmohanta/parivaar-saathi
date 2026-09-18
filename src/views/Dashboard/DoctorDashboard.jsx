// Implements FR-09 (Doctor Dashboard)
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, CalendarDays, Pill, FileText, HeartPulse, ClipboardList, ArrowRight } from 'lucide-react';
import { useApp } from '../../hooks/useApp.js';
import StatCard from '../../components/ui/StatCard.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card.jsx';
import { formatDate, formatTime } from '../../utils/dateUtils.js';

const DoctorDashboard = () => {
  const { currentUser, patient, medications, appointments, documents, adherenceLogs } = useApp();
  const navigate = useNavigate();
  const myAppointments = appointments.filter((a) => a.status === 'scheduled' && (!currentUser?.name || a.doctor === currentUser.name));
  const upcoming = myAppointments.length ? myAppointments : appointments.filter((a) => a.status === 'scheduled');
  const recentDocs = documents.slice(0, 4);
  const taken = adherenceLogs.filter((l) => l.result === 'taken').length;
  const adherence = adherenceLogs.length ? Math.round((taken / adherenceLogs.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div><div className="flex flex-wrap items-center gap-2"><h1 className="text-xl font-bold text-slate-900">Clinical Dashboard</h1><Badge variant="info" size="sm"><Stethoscope className="w-3 h-3 mr-1" /> Doctor</Badge></div><p className="text-sm text-slate-500 mt-1">Clinical overview for {patient?.profile?.name || 'the assigned care receiver'}.</p></div>
        <div className="flex gap-2"><Button size="sm" variant="outline" icon={FileText} onClick={() => navigate('/documents')}>Medical Records</Button><Button size="sm" icon={ClipboardList} onClick={() => navigate('/family/patient')}>Patient Profile</Button></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Upcoming Consultations" value={upcoming.length} subtitle="Scheduled clinical visits" icon={CalendarDays} iconBg="bg-blue-50 text-blue-700" onClick={() => navigate('/appointments')} />
        <StatCard title="Active Medications" value={medications.filter((m) => m.status === 'active').length} subtitle="Current prescriptions" icon={Pill} iconBg="bg-emerald-50 text-emerald-700" onClick={() => navigate('/medications')} />
        <StatCard title="Adherence" value={`${adherence}%`} subtitle="Based on recorded dose history" icon={HeartPulse} iconBg="bg-indigo-50 text-indigo-700" onClick={() => navigate('/analytics')} />
        <StatCard title="Medical Documents" value={documents.length} subtitle="Reports and prescriptions available" icon={FileText} iconBg="bg-slate-100 text-slate-700" onClick={() => navigate('/documents')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><div><CardTitle>Patient Clinical Summary</CardTitle><p className="text-xs text-slate-500 mt-0.5">Information useful for the next clinical review</p></div></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Patient</p><p className="text-lg font-bold text-slate-900 mt-1">{patient?.profile?.name}</p><p className="text-xs text-slate-500">Age {patient?.profile?.age} • {patient?.profile?.gender} • {patient?.profile?.blood_group}</p></div>
            <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Primary Conditions</p><div className="flex flex-wrap gap-1.5 mt-2">{(patient?.profile?.conditions || []).map((c) => <Badge key={c}>{c}</Badge>)}</div></div>
            <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Known Allergies</p><div className="flex flex-wrap gap-1.5 mt-2">{(patient?.profile?.allergies || []).map((a) => <Badge key={a} variant="danger">{a}</Badge>)}</div></div>
            <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Primary Care Note</p><p className="text-sm text-slate-700 mt-1">{patient?.profile?.notes || 'No additional notes recorded.'}</p></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Next Consultation</CardTitle></CardHeader>
          <CardContent>{upcoming[0] ? <div className="space-y-3"><div className="p-3 bg-blue-50 border border-blue-100 rounded-lg"><p className="text-xs font-semibold text-blue-700">{formatDate(upcoming[0].date)} • {formatTime(upcoming[0].time)}</p><p className="font-bold text-slate-900 mt-1">{upcoming[0].doctor}</p><p className="text-xs text-slate-600">{upcoming[0].specialty}</p></div><p className="text-xs text-slate-600">{upcoming[0].notes || 'No visit notes recorded.'}</p><Button variant="outline" size="sm" className="w-full" onClick={() => navigate('/appointments')}>Open appointments</Button></div> : <p className="text-sm text-slate-500">No upcoming consultation is scheduled.</p>}</CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><div><CardTitle>Current Medication List</CardTitle><p className="text-xs text-slate-500">Clinical medication overview</p></div><button onClick={() => navigate('/medications')} className="text-xs font-semibold text-blue-700 flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></button></CardHeader>
          <CardContent className="p-0 divide-y divide-slate-100">{medications.filter((m) => m.status === 'active').slice(0, 5).map((med) => <div key={med.id} className="p-4 flex items-center justify-between"><div><p className="text-sm font-semibold text-slate-800">{med.name}</p><p className="text-xs text-slate-500">{med.dosage} • {med.frequency}</p></div><Badge variant="success" size="sm">Active</Badge></div>)}</CardContent>
        </Card>
        <Card>
          <CardHeader><div><CardTitle>Recent Medical Documents</CardTitle><p className="text-xs text-slate-500">Reports available for review</p></div></CardHeader>
          <CardContent className="space-y-3">{recentDocs.map((doc) => <div key={doc.id} className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="text-sm font-semibold text-slate-800 truncate">{doc.title}</p><p className="text-xs text-slate-500">{doc.type} • {formatDate(doc.uploaded_at)}</p></div><Badge size="sm">Available</Badge></div>)}<Button variant="outline" size="sm" className="w-full" onClick={() => navigate('/documents')}>Open records</Button></CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DoctorDashboard;
