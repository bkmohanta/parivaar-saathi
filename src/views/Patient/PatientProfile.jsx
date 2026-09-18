// Implements FR-03 (Patient Profile — Maintain Care-Receiver Information)
import React, { useState } from 'react';
import { useApp } from '../../hooks/useApp.js';
import {
  User,
  Heart,
  AlertTriangle,
  Phone,
  Edit2,
  Stethoscope,
  Activity,
  FileBadge,
  ShieldAlert
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';

export const PatientProfile = () => {
  const { patient, updatePatientProfile, canPerform } = useApp();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const profile = patient?.profile || {};

  const [formData, setFormData] = useState({
    name: profile.name || '',
    age: profile.age || '',
    gender: profile.gender || 'Male',
    blood_group: profile.blood_group || 'B+',
    conditionsString: profile.conditions ? profile.conditions.join(', ') : '',
    allergiesString: profile.allergies ? profile.allergies.join(', ') : '',
    doctorName: profile.primary_doctor?.name || '',
    doctorClinic: profile.primary_doctor?.clinic || '',
    doctorPhone: profile.primary_doctor?.phone || '',
    emergencyName: profile.emergency_contact?.name || '',
    emergencyRelation: profile.emergency_contact?.relation || '',
    emergencyPhone: profile.emergency_contact?.phone || '',
    notes: profile.notes || ''
  });

  const handleOpenEdit = () => {
    setFormData({
      name: profile.name || '',
      age: profile.age || '',
      gender: profile.gender || 'Male',
      blood_group: profile.blood_group || 'B+',
      conditionsString: profile.conditions ? profile.conditions.join(', ') : '',
      allergiesString: profile.allergies ? profile.allergies.join(', ') : '',
      doctorName: profile.primary_doctor?.name || '',
      doctorClinic: profile.primary_doctor?.clinic || '',
      doctorPhone: profile.primary_doctor?.phone || '',
      emergencyName: profile.emergency_contact?.name || '',
      emergencyRelation: profile.emergency_contact?.relation || '',
      emergencyPhone: profile.emergency_contact?.phone || '',
      notes: profile.notes || ''
    });
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    const conditions = formData.conditionsString
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    const allergies = formData.allergiesString
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);

    updatePatientProfile({
      name: formData.name,
      age: Number(formData.age),
      gender: formData.gender,
      blood_group: formData.blood_group,
      conditions,
      allergies,
      primary_doctor: {
        name: formData.doctorName,
        clinic: formData.doctorClinic,
        phone: formData.doctorPhone
      },
      emergency_contact: {
        name: formData.emergencyName,
        relation: formData.emergencyRelation,
        phone: formData.emergencyPhone
      },
      notes: formData.notes
    });

    setIsEditModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Patient Medical Sheet</h1>
            <Badge variant="info" size="sm">Electronic Health Record</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Primary care-receiver medical profile and emergency directives for{' '}
            <strong className="text-slate-800">{profile.name}</strong>
          </p>
        </div>

        {canPerform('editPatientProfile') && (
          <Button variant="primary" size="md" icon={Edit2} onClick={handleOpenEdit}>
            Edit Medical Sheet
          </Button>
        )}
      </div>

      {/* Main Medical Summary ID Card */}
      <Card className="border-t-4 border-t-blue-700">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-800 border-2 border-blue-200 flex items-center justify-center font-bold text-2xl flex-shrink-0">
                {profile.name?.charAt(0) || 'P'}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{profile.name}</h2>
                <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap gap-x-3">
                  <span>Age: <strong>{profile.age} Years</strong></span>
                  <span>Gender: <strong>{profile.gender}</strong></span>
                  <span>Blood Group: <strong className="text-rose-700">{profile.blood_group}</strong></span>
                  <span>Patient ID: <code className="font-mono text-[11px] bg-slate-100 px-1 py-0.5 rounded">{patient?.id}</code></span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs">
                <span className="text-rose-700 font-bold uppercase tracking-wider block text-[10px]">
                  Emergency SOS Contact
                </span>
                <span className="font-semibold text-slate-900 block mt-0.5">
                  {profile.emergency_contact?.name}
                </span>
                <span className="font-bold text-rose-700 block mt-0.5 text-sm">
                  {profile.emergency_contact?.phone}
                </span>
              </div>
            </div>
          </div>

          {/* Clinical Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
            {/* Diagnosed Conditions */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                <Activity className="w-4 h-4 text-blue-700" />
                <span>Diagnosed Clinical Conditions</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {profile.conditions?.map((cond, i) => (
                  <span
                    key={i}
                    className="text-xs font-medium px-2.5 py-1 bg-blue-50 text-blue-900 rounded border border-blue-200"
                  >
                    {cond}
                  </span>
                ))}
              </div>
            </div>

            {/* Drug Allergies & Warnings */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>Known Allergies & Contraindications</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {profile.allergies?.map((allg, i) => (
                  <span
                    key={i}
                    className="text-xs font-semibold px-2.5 py-1 bg-rose-50 text-rose-800 rounded border border-rose-200 flex items-center gap-1"
                  >
                    ⚠️ {allg}
                  </span>
                ))}
              </div>
            </div>

            {/* Primary Physician */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                <Stethoscope className="w-4 h-4 text-emerald-700" />
                <span>Attending Primary Physician</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-md border border-slate-200 text-xs space-y-0.5">
                <div className="font-bold text-slate-900 text-sm">
                  {profile.primary_doctor?.name}
                </div>
                <div className="text-slate-600">{profile.primary_doctor?.clinic}</div>
                <div className="text-blue-700 font-medium">📞 {profile.primary_doctor?.phone}</div>
              </div>
            </div>

            {/* Care Directives & Notes */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                <FileBadge className="w-4 h-4 text-amber-700" />
                <span>Care Directives & Daily Assistance Notes</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-md border border-slate-200 text-xs text-slate-700 leading-relaxed">
                {profile.notes || 'No special instructions recorded.'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit Patient Profile Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Patient Profile"
        subtitle="Update medical conditions, allergies, and contact details"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <Input
                label="Full Patient Name"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <Input
              label="Age (Years)"
              type="number"
              required
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Gender"
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              options={[
                { value: 'Male', label: 'Male' },
                { value: 'Female', label: 'Female' },
                { value: 'Other', label: 'Other' }
              ]}
            />

            <Select
              label="Blood Group"
              value={formData.blood_group}
              onChange={(e) => setFormData({ ...formData, blood_group: e.target.value })}
              options={[
                { value: 'A+', label: 'A+' },
                { value: 'A-', label: 'A-' },
                { value: 'B+', label: 'B+' },
                { value: 'B-', label: 'B-' },
                { value: 'AB+', label: 'AB+' },
                { value: 'AB-', label: 'AB-' },
                { value: 'O+', label: 'O+' },
                { value: 'O-', label: 'O-' }
              ]}
            />
          </div>

          <Input
            label="Diagnosed Conditions (Comma Separated)"
            value={formData.conditionsString}
            onChange={(e) => setFormData({ ...formData, conditionsString: e.target.value })}
            placeholder="e.g. Type 2 Diabetes, Hypertension, Osteoarthritis"
          />

          <Input
            label="Known Drug / Food Allergies (Comma Separated)"
            value={formData.allergiesString}
            onChange={(e) => setFormData({ ...formData, allergiesString: e.target.value })}
            placeholder="e.g. Penicillin, Sulfa drugs, Peanuts"
          />

          <div className="pt-2 border-t border-slate-200">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
              Primary Doctor Contact
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Doctor Name"
                value={formData.doctorName}
                onChange={(e) => setFormData({ ...formData, doctorName: e.target.value })}
                placeholder="Dr. Name"
              />
              <Input
                label="Hospital / Clinic"
                value={formData.doctorClinic}
                onChange={(e) => setFormData({ ...formData, doctorClinic: e.target.value })}
                placeholder="Clinic Name"
              />
              <Input
                label="Clinic Phone"
                value={formData.doctorPhone}
                onChange={(e) => setFormData({ ...formData, doctorPhone: e.target.value })}
                placeholder="Phone No"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
              Emergency Contact
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Contact Person"
                value={formData.emergencyName}
                onChange={(e) => setFormData({ ...formData, emergencyName: e.target.value })}
                placeholder="e.g. Priya Sharma"
              />
              <Input
                label="Relationship"
                value={formData.emergencyRelation}
                onChange={(e) => setFormData({ ...formData, emergencyRelation: e.target.value })}
                placeholder="e.g. Daughter"
              />
              <Input
                label="Emergency Phone"
                value={formData.emergencyPhone}
                onChange={(e) => setFormData({ ...formData, emergencyPhone: e.target.value })}
                placeholder="+91 98765 00000"
              />
            </div>
          </div>

          <Input
            label="Care Notes & Special Instructions"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Special instructions for caregivers..."
          />

          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Medical Profile
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PatientProfile;
