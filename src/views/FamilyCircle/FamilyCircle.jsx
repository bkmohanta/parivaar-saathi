// Implements FR-02 (Family Circle — Create a Family Circle, Add Authorised Members)
import React, { useState } from 'react';
import { useApp } from '../../hooks/useApp.js';
import {
  Users,
  UserPlus,
  Shield,
  Trash2,
  Mail,
  Phone,
  Calendar,
  KeyRound,
  CheckCircle2,
  Info
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { formatDate } from '../../utils/dateUtils.js';

export const FamilyCircle = () => {
  const {
    family,
    familyMembers,
    addFamilyMember,
    removeFamilyMember,
    canPerform,
    currentUser
  } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'caregiver'
  });

  const handleOpenAdd = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: 'caregiver'
    });
    setIsAddModalOpen(true);
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    addFamilyMember(formData);
    setIsAddModalOpen(false);
  };

  const getRoleVariant = (role) => {
    if (role === 'admin') return 'purple';
    if (role === 'caregiver') return 'success';
    return 'neutral';
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">{family?.family_name}</h1>
            <Badge variant="purple" size="sm">Care Circle</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Normalized family coordination unit. Authorized members share responsibility for care management.
          </p>
        </div>

        {canPerform('manageMembers') ? (
          <Button variant="primary" size="md" icon={UserPlus} onClick={handleOpenAdd}>
            Add Family Member
          </Button>
        ) : (
          <div className="text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded border border-slate-200 font-medium">
            🔒 Admin privilege required to add members
          </div>
        )}
      </div>

      {/* Circle Details & Invite Code */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-blue-50/50 border-blue-200">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 bg-blue-100 text-blue-700 rounded-lg">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-blue-800 uppercase tracking-wider block">
                Family Join Code
              </span>
              <span className="text-lg font-mono font-bold text-slate-900">
                {family?.code || 'SHARMA-2026'}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 bg-slate-100 text-slate-700 rounded-lg">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                Authorized Members
              </span>
              <span className="text-lg font-bold text-slate-900">
                {familyMembers.length} Members Enrolled
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-lg">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                Circle Formed
              </span>
              <span className="text-sm font-bold text-slate-900">
                {formatDate(family?.created_at)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Normalized Members Roster */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <div>
            <CardTitle>Enrolled Members Roster</CardTitle>
            <p className="text-xs text-slate-500">
              Derived dynamically from normalized <code>FamilyMember</code> relation records
            </p>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="p-3.5">Member Name</th>
                  <th className="p-3.5">Contact Details</th>
                  <th className="p-3.5">Assigned Role</th>
                  <th className="p-3.5">Joined On</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {familyMembers.map((member) => {
                  const isCurrent = currentUser?.id === member.user_id;

                  return (
                    <tr key={member.member_id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-3.5 font-medium text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs">
                            {member.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                              {member.name}
                              {isCurrent && (
                                <span className="text-[10px] text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded font-bold">
                                  You
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5">
                        <div>{member.email}</div>
                        {member.phone && (
                          <div className="text-[11px] text-slate-400">{member.phone}</div>
                        )}
                      </td>

                      <td className="p-3.5">
                        <Badge variant={getRoleVariant(member.role)} size="sm">
                          {member.role.toUpperCase()}
                        </Badge>
                      </td>

                      <td className="p-3.5 text-slate-500">
                        {formatDate(member.joined_at)}
                      </td>

                      <td className="p-3.5 text-right">
                        {canPerform('manageMembers') && !isCurrent ? (
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(member.member_id)}
                            className="text-slate-400 hover:text-rose-600 p-1 rounded"
                            title="Remove member from family"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Add Member Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Authorised Circle Member"
        subtitle="Authorize a family member or nurse to coordinate care"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Anjali Sharma"
          />

          <Input
            label="Email Address"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="e.g. anjali@example.com"
          />

          <Input
            label="Mobile Number"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="+91 98765 00000"
          />

          <Select
            label="Care Circle Role"
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            options={[
              { value: 'caregiver', label: 'Caregiver (Can log doses, edit tasks & reports)' },
              { value: 'careReceiver', label: 'Care Receiver (Read-only personal view)' },
              { value: 'admin', label: 'Admin (Co-administrator)' }
            ]}
          />

          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Enroll Member
            </Button>
          </div>
        </form>
      </Modal>

      {/* Remove Member Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteConfirmId)}
        onClose={() => setDeleteConfirmId(null)}
        onConfirm={() => {
          if (deleteConfirmId) {
            removeFamilyMember(deleteConfirmId);
            setDeleteConfirmId(null);
          }
        }}
        title="Remove Member from Circle"
        message="Are you sure you want to revoke this member's access to the family care circle?"
      />
    </div>
  );
};

export default FamilyCircle;
