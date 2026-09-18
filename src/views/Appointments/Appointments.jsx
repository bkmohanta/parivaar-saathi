// Implements FR-07 (Appointments — Store Visits, Notes, Follow-ups)
import React, { useState } from 'react';
import { useApp } from '../../hooks/useApp.js';
import {
  Calendar,
  Plus,
  Clock,
  MapPin,
  FileText,
  CheckCircle2,
  Trash2,
  Edit2,
  AlertCircle
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatDate, formatTime, isPast } from '../../utils/dateUtils.js';

export const Appointments = () => {
  const {
    appointments,
    createAppointment,
    updateAppointment,
    deleteAppointment,
    canPerform,
    patient
  } = useApp();

  const [tab, setTab] = useState('upcoming'); // 'upcoming' | 'past' | 'all'
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApt, setEditingApt] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const [formData, setFormData] = useState({
    doctor: '',
    specialty: 'General Physician',
    date: new Date().toISOString().split('T')[0],
    time: '10:00',
    location: '',
    notes: '',
    status: 'scheduled',
    follow_up_date: ''
  });

  const handleOpenAdd = () => {
    setEditingApt(null);
    setFormData({
      doctor: '',
      specialty: 'General Physician',
      date: new Date().toISOString().split('T')[0],
      time: '10:00',
      location: 'Apollo Clinic, Indiranagar',
      notes: '',
      status: 'scheduled',
      follow_up_date: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (apt) => {
    setEditingApt(apt);
    setFormData({
      doctor: apt.doctor,
      specialty: apt.specialty || '',
      date: apt.date,
      time: apt.time || '10:00',
      location: apt.location || '',
      notes: apt.notes || '',
      status: apt.status || 'scheduled',
      follow_up_date: apt.follow_up_date || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingApt) {
      updateAppointment(editingApt.id, formData);
    } else {
      createAppointment(formData);
    }
    setIsModalOpen(false);
  };

  const handleMarkComplete = (aptId) => {
    updateAppointment(aptId, { status: 'completed' });
  };

  const filteredAppointments = appointments.filter((apt) => {
    const aptIsPast = isPast(apt.date) || apt.status === 'completed';
    if (tab === 'upcoming') return !aptIsPast && apt.status === 'scheduled';
    if (tab === 'past') return aptIsPast || apt.status === 'completed';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Doctor Visits & Consultations</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track clinic appointments, clinical notes, and scheduled follow-ups for{' '}
            <strong className="text-slate-800">{patient?.profile?.name}</strong>
          </p>
        </div>

        {canPerform('createAppointment') && (
          <Button variant="primary" size="md" icon={Plus} onClick={handleOpenAdd}>
            Schedule New Visit
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab('upcoming')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
            tab === 'upcoming'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Upcoming Scheduled Visits
        </button>
        <button
          type="button"
          onClick={() => setTab('past')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
            tab === 'past'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Past Consultation History
        </button>
        <button
          type="button"
          onClick={() => setTab('all')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors ${
            tab === 'all'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          All Records
        </button>
      </div>

      {/* Appointments List */}
      {filteredAppointments.length === 0 ? (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={Calendar}
              title="No appointments in this category"
              description="No clinical appointments recorded under this filter."
              actionLabel={canPerform('createAppointment') ? 'Schedule an Appointment' : ''}
              onAction={canPerform('createAppointment') ? handleOpenAdd : null}
              actionIcon={Plus}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((apt) => {
            const isCompleted = apt.status === 'completed';

            return (
              <Card key={apt.id} className="hover:border-slate-300 transition-colors">
                <CardContent className="p-5">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {/* Date Badge */}
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center min-w-[76px] flex-shrink-0">
                        <span className="text-[11px] font-bold text-blue-700 uppercase block">
                          {new Date(apt.date).toLocaleDateString('en-US', { month: 'short' })}
                        </span>
                        <span className="text-xl font-extrabold text-slate-900 block">
                          {new Date(apt.date).getDate()}
                        </span>
                        <span className="text-[10px] text-slate-500 block">
                          {new Date(apt.date).getFullYear()}
                        </span>
                      </div>

                      {/* Details */}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900">{apt.doctor}</h3>
                          <Badge variant="purple" size="sm">
                            {apt.specialty}
                          </Badge>
                          <Badge variant={isCompleted ? 'success' : 'info'} size="sm">
                            {apt.status.toUpperCase()}
                          </Badge>
                        </div>

                        <div className="mt-2 text-xs text-slate-600 space-y-1">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>Scheduled Time: <strong>{formatTime(apt.time)}</strong></span>
                          </div>
                          {apt.location && (
                            <div className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              <span>Clinic/Hospital: {apt.location}</span>
                            </div>
                          )}
                        </div>

                        {apt.notes && (
                          <div className="mt-3 text-xs bg-slate-50 p-3 rounded border border-slate-200 text-slate-700">
                            <strong>Visit Agenda / Clinical Notes:</strong> {apt.notes}
                          </div>
                        )}

                        {apt.follow_up_date && (
                          <div className="mt-2 text-xs text-blue-800 font-medium flex items-center gap-1">
                            <span>📅 Recommended Follow-Up: {formatDate(apt.follow_up_date)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 self-end md:self-start">
                      {!isCompleted && canPerform('editAppointment') && (
                        <Button
                          variant="success"
                          size="sm"
                          icon={CheckCircle2}
                          onClick={() => handleMarkComplete(apt.id)}
                        >
                          Mark Completed
                        </Button>
                      )}

                      {canPerform('editAppointment') && (
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(apt)}
                          className="p-1.5 text-slate-500 hover:text-blue-700 rounded hover:bg-slate-100"
                          title="Edit visit details"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}

                      {canPerform('deleteAppointment') && (
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(apt.id)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 rounded hover:bg-rose-50"
                          title="Remove record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Appointment Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingApt ? 'Edit Medical Consultation' : 'Schedule Doctor Appointment'}
        subtitle="Specify doctor, hospital venue, visit notes, and scheduled date"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Doctor's Name"
            required
            value={formData.doctor}
            onChange={(e) => setFormData({ ...formData, doctor: e.target.value })}
            placeholder="e.g. Dr. K. S. Murthy"
          />

          <Select
            label="Medical Specialty"
            value={formData.specialty}
            onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
            options={[
              { value: 'General Physician', label: 'General Physician / Internal Medicine' },
              { value: 'Diabetologist / Endocrinologist', label: 'Diabetologist / Endocrinologist' },
              { value: 'Cardiologist', label: 'Cardiologist (Heart)' },
              { value: 'Orthopedic Surgeon', label: 'Orthopedic Surgeon (Bones & Joints)' },
              { value: 'Neurologist', label: 'Neurologist' },
              { value: 'Ophthalmologist', label: 'Ophthalmologist (Eye Care)' },
              { value: 'Physiotherapist', label: 'Physiotherapist' }
            ]}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Consultation Date"
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />

            <Input
              label="Time Slot"
              type="time"
              value={formData.time}
              onChange={(e) => setFormData({ ...formData, time: e.target.value })}
            />
          </div>

          <Input
            label="Hospital / Clinic Address"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            placeholder="e.g. Apollo Medical Centre, OPD Room 204"
          />

          <Input
            label="Reason for Visit / Clinical Notes"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="e.g. Review 3-month blood tests and adjust dosage..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Next Recommended Follow-Up"
              type="date"
              value={formData.follow_up_date}
              onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
            />

            <Select
              label="Consultation Status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              options={[
                { value: 'scheduled', label: 'Scheduled' },
                { value: 'completed', label: 'Completed' },
                { value: 'cancelled', label: 'Cancelled' }
              ]}
            />
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingApt ? 'Save Changes' : 'Schedule Visit'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteConfirmId)}
        onClose={() => setDeleteConfirmId(null)}
        onConfirm={() => {
          if (deleteConfirmId) {
            deleteAppointment(deleteConfirmId);
            setDeleteConfirmId(null);
          }
        }}
        title="Remove Appointment Record"
        message="Are you sure you want to delete this consultation record?"
      />
    </div>
  );
};

export default Appointments;
