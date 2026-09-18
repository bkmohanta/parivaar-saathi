// Implements FR-04 (Medication — Store Medication, Schedule, Frequency, Status)
import React, { useState } from 'react';
import { useApp } from '../../hooks/useApp.js';
import { Pill, Plus, Search, Edit2, Trash2, Clock, Calendar, CheckCircle2, PauseCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatDate } from '../../utils/dateUtils.js';

export const Medications = () => {
  const {
    medications,
    addMedication,
    updateMedication,
    deleteMedication,
    canPerform,
    patient
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    dosage: '',
    frequency: 'Once Daily',
    timing: 'After Food',
    time_of_day: '08:30',
    instructions: '',
    status: 'active',
    prescribed_by: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: ''
  });

  const handleOpenAdd = () => {
    setEditingMed(null);
    setFormData({
      name: '',
      dosage: '',
      frequency: 'Once Daily',
      timing: 'After Food',
      time_of_day: '08:30',
      instructions: '',
      status: 'active',
      prescribed_by: patient?.profile?.primary_doctor?.name || '',
      start_date: new Date().toISOString().split('T')[0],
      end_date: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (med) => {
    setEditingMed(med);
    setFormData({
      name: med.name,
      dosage: med.dosage,
      frequency: med.frequency,
      timing: med.timing,
      time_of_day: med.time_of_day || '08:30',
      instructions: med.instructions || '',
      status: med.status,
      prescribed_by: med.prescribed_by || '',
      start_date: med.start_date || '',
      end_date: med.end_date || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingMed) {
      updateMedication(editingMed.id, formData);
    } else {
      addMedication(formData);
    }
    setIsModalOpen(false);
  };

  const filteredMeds = medications.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.dosage.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.instructions && m.instructions.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Prescription Medications</h1>
          <p className="text-xs text-slate-500 mt-1">
            Maintain medications, dosages, administration schedule, and frequency for{' '}
            <strong className="text-slate-800">{patient?.profile?.name}</strong>
          </p>
        </div>

        {canPerform('createMedication') && (
          <Button variant="primary" size="md" icon={Plus} onClick={handleOpenAdd}>
            Add New Medication
          </Button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search medication by name or dosage..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-md border border-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-slate-500 font-medium">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs border border-slate-300 rounded-md py-1.5 px-2.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option value="all">All Prescriptions</option>
                <option value="active">Active Only</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed / Discontinued</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Medication List */}
      {filteredMeds.length === 0 ? (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={Pill}
              title="No medications found"
              description="No prescribed medications match your current filter criteria."
              actionLabel={canPerform('createMedication') ? 'Add First Medication' : ''}
              onAction={canPerform('createMedication') ? handleOpenAdd : null}
              actionIcon={Plus}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMeds.map((med) => {
            const isActive = med.status === 'active';
            return (
              <Card key={med.id} className="hover:border-slate-300 transition-colors">
                <CardHeader className="py-3.5 px-4 bg-slate-50/60 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-blue-100 text-blue-800 rounded">
                      <Pill className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-slate-900 text-sm">{med.name}</span>
                  </div>
                  <Badge variant={isActive ? 'success' : med.status === 'paused' ? 'warning' : 'neutral'} size="sm">
                    {med.status.toUpperCase()}
                  </Badge>
                </CardHeader>

                <CardContent className="p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400 font-medium block">Dosage:</span>
                      <strong className="text-slate-800 font-semibold">{med.dosage}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium block">Frequency:</span>
                      <span className="text-slate-800 font-medium">{med.frequency}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium block">Timing:</span>
                      <span className="text-slate-800">{med.timing} ({med.time_of_day || 'N/A'})</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium block">Prescribing Doctor:</span>
                      <span className="text-slate-800">{med.prescribed_by || 'General Clinic'}</span>
                    </div>
                  </div>

                  {med.instructions && (
                    <div className="bg-slate-50 p-2.5 rounded border border-slate-200 text-xs text-slate-700">
                      <strong>Instructions:</strong> {med.instructions}
                    </div>
                  )}

                  <div className="text-[11px] text-slate-400 flex items-center justify-between pt-2 border-t border-slate-100">
                    <span>Started: {formatDate(med.start_date)}</span>
                    {med.end_date && <span>Ends: {formatDate(med.end_date)}</span>}
                  </div>
                </CardContent>

                {(canPerform('editMedication') || canPerform('deleteMedication')) && (
                  <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2 rounded-b-lg">
                    {canPerform('editMedication') && (
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(med)}
                        className="inline-flex items-center gap-1 text-xs text-blue-700 hover:text-blue-900 font-medium px-2 py-1 rounded hover:bg-blue-50"
                      >
                        <Edit2 className="w-3.5 h-3.5" /> Edit
                      </button>
                    )}
                    {canPerform('deleteMedication') && (
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(med.id)}
                        className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-800 font-medium px-2 py-1 rounded hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingMed ? 'Edit Medication' : 'Add Prescribed Medication'}
        subtitle="Specify dosage, frequency, and instructions to maintain care schedule"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Medication Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Metformin Hydrochloride"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Dosage"
              required
              value={formData.dosage}
              onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
              placeholder="e.g. 500 mg, 1 tablet, 5 ml"
            />

            <Select
              label="Frequency"
              value={formData.frequency}
              onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
              options={[
                { value: 'Once Daily', label: 'Once Daily' },
                { value: 'Twice Daily', label: 'Twice Daily' },
                { value: 'Thrice Daily', label: 'Thrice Daily' },
                { value: 'Every 8 Hours', label: 'Every 8 Hours' },
                { value: 'As Needed (SOS)', label: 'As Needed (SOS)' },
                { value: 'Weekly', label: 'Weekly' }
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Administration Timing"
              value={formData.timing}
              onChange={(e) => setFormData({ ...formData, timing: e.target.value })}
              options={[
                { value: 'After Food', label: 'After Food (Post meal)' },
                { value: 'Before Food', label: 'Before Food (Empty stomach)' },
                { value: 'With Food', label: 'With Food' },
                { value: 'Night (Bedtime)', label: 'Night (Bedtime)' }
              ]}
            />

            <Input
              label="Scheduled Dose Time"
              type="time"
              value={formData.time_of_day}
              onChange={(e) => setFormData({ ...formData, time_of_day: e.target.value })}
            />
          </div>

          <Input
            label="Prescribed By (Doctor)"
            value={formData.prescribed_by}
            onChange={(e) => setFormData({ ...formData, prescribed_by: e.target.value })}
            placeholder="e.g. Dr. K. S. Murthy"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Start Date"
              type="date"
              value={formData.start_date}
              onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
            />

            <Select
              label="Prescription Status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              options={[
                { value: 'active', label: 'Active Schedule' },
                { value: 'paused', label: 'Paused' },
                { value: 'completed', label: 'Completed / Stopped' }
              ]}
            />
          </div>

          <Input
            label="Special Clinical Instructions"
            value={formData.instructions}
            onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
            placeholder="e.g. Drink a full glass of water. Do not crush."
          />

          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingMed ? 'Save Changes' : 'Add Medication'}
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
            deleteMedication(deleteConfirmId);
            setDeleteConfirmId(null);
          }
        }}
        title="Remove Medication Prescription"
        message="Are you sure you want to delete this medication? Existing reminders and history will remain recorded."
        confirmLabel="Remove Prescription"
      />
    </div>
  );
};

export default Medications;
