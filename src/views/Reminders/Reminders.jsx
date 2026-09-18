// Implements FR-05 (Reminders — Create Reminders, Record Confirm/Skip) & FR-10 (Adherence Logging)
import React, { useState } from 'react';
import { useApp } from '../../hooks/useApp.js';
import {
  BellRing,
  Check,
  X,
  Clock,
  Calendar,
  Pill,
  Filter,
  CheckCircle2,
  AlertCircle,
  Plus
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatTime, formatDate, isToday, getTodayDateString } from '../../utils/dateUtils.js';

export const Reminders = () => {
  const {
    reminders,
    medications,
    recordAdherence,
    canPerform,
    patient
  } = useApp();

  const [dateFilter, setDateFilter] = useState('today'); // 'today' | 'all'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'taken' | 'skipped'
  const [skipModalReminder, setSkipModalReminder] = useState(null);
  const [skipReason, setSkipReason] = useState('');

  const today = getTodayDateString();

  const filteredReminders = reminders.filter((r) => {
    const matchesDate = dateFilter === 'today' ? r.date === today : true;
    const matchesStatus = statusFilter === 'all' ? true : r.status === statusFilter;
    return matchesDate && matchesStatus;
  });

  const handleConfirmTaken = (reminderId) => {
    recordAdherence(reminderId, 'taken', 'Confirmed dose taken on time');
  };

  const handleOpenSkipModal = (reminder) => {
    setSkipModalReminder(reminder);
    setSkipReason('Patient felt nausea / mild discomfort');
  };

  const handleConfirmSkip = (e) => {
    e.preventDefault();
    if (skipModalReminder) {
      recordAdherence(skipModalReminder.id, 'skipped', skipReason);
      setSkipModalReminder(null);
      setSkipReason('');
    }
  };

  const todayList = reminders.filter((r) => r.date === today);
  const takenCount = todayList.filter((r) => r.status === 'taken').length;
  const pendingCount = todayList.filter((r) => r.status === 'pending').length;
  const skippedCount = todayList.filter((r) => r.status === 'skipped').length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Medication Reminders & Dose Logs</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time dosage administration queue for{' '}
            <strong className="text-slate-800">{patient?.profile?.name}</strong>. Confirm intake or record skipped reasons.
          </p>
        </div>

        {/* Daily Summary Pill */}
        <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 text-xs">
          <span className="text-slate-500 font-medium">Today's Progress:</span>
          <span className="font-bold text-emerald-700">{takenCount} Taken</span>
          <span className="text-slate-300">•</span>
          <span className="font-bold text-amber-700">{pendingCount} Due</span>
          {skippedCount > 0 && (
            <>
              <span className="text-slate-300">•</span>
              <span className="font-bold text-rose-700">{skippedCount} Skipped</span>
            </>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-medium text-slate-500">Date Range:</span>
              <div className="inline-flex rounded-md shadow-xs">
                <button
                  type="button"
                  onClick={() => setDateFilter('today')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-l-md border ${
                    dateFilter === 'today'
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Today ({today})
                </button>
                <button
                  type="button"
                  onClick={() => setDateFilter('all')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-r-md border-t border-b border-r ${
                    dateFilter === 'all'
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  Full History
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-medium text-slate-500">Status Filter:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs border border-slate-300 rounded-md py-1.5 px-3 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending / Due</option>
                <option value="taken">Confirmed Taken</option>
                <option value="skipped">Skipped / Deferred</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reminders List */}
      <Card>
        <CardHeader>
          <CardTitle>Dosage Schedule Queue</CardTitle>
          <span className="text-xs text-slate-500">{filteredReminders.length} reminder instances</span>
        </CardHeader>

        <CardContent className="p-0 divide-y divide-slate-100">
          {filteredReminders.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={BellRing}
                title="No reminders match your filter"
                description="Try changing the date range or status filter above."
              />
            </div>
          ) : (
            filteredReminders.map((rem) => {
              const isTaken = rem.status === 'taken';
              const isSkipped = rem.status === 'skipped';
              const isPending = rem.status === 'pending';

              return (
                <div
                  key={rem.id}
                  className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                    isTaken ? 'bg-emerald-50/20' : isSkipped ? 'bg-slate-50/50' : 'bg-white'
                  }`}
                >
                  {/* Info Column */}
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2.5 rounded-md mt-0.5 flex-shrink-0 ${
                        isTaken
                          ? 'bg-emerald-100 text-emerald-800'
                          : isSkipped
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {isTaken ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : isSkipped ? (
                        <AlertCircle className="w-5 h-5" />
                      ) : (
                        <Clock className="w-5 h-5" />
                      )}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-sm text-slate-900">
                          {rem.medication_name}
                        </h4>
                        <Badge
                          variant={isTaken ? 'success' : isSkipped ? 'warning' : 'info'}
                          size="sm"
                        >
                          {rem.time ? formatTime(rem.time) : 'Daily'}
                        </Badge>
                        <span className="text-xs text-slate-500 font-medium">
                          ({formatDate(rem.date)})
                        </span>
                      </div>

                      <div className="text-xs text-slate-600 mt-1 flex flex-wrap gap-x-4 gap-y-1">
                        <span>
                          Dosage: <strong className="text-slate-800 font-semibold">{rem.dosage}</strong>
                        </span>
                        <span>Frequency: {rem.frequency}</span>
                        <span>Timing: {rem.timing}</span>
                      </div>

                      {rem.instructions && (
                        <p className="text-xs text-slate-500 mt-1">
                          Instruction: {rem.instructions}
                        </p>
                      )}

                      {rem.notes && (
                        <div className="mt-1.5 text-[11px] text-slate-600 bg-slate-50 px-2.5 py-1 rounded border border-slate-200 inline-block">
                          <strong>Log Note:</strong> {rem.notes}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions Column (Guarded by markAdherence RBAC permission) */}
                  <div className="flex items-center gap-2 self-end md:self-center">
                    {isTaken ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-md border border-emerald-200">
                        <Check className="w-4 h-4 text-emerald-600" /> Intake Confirmed
                      </span>
                    ) : isSkipped ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 px-3 py-1.5 rounded-md border border-amber-200">
                        <X className="w-4 h-4 text-amber-600" /> Dose Skipped
                      </span>
                    ) : canPerform('markAdherence') ? (
                      <div className="flex items-center gap-2">
                        <Button
                          variant="success"
                          size="sm"
                          icon={Check}
                          onClick={() => handleConfirmTaken(rem.id)}
                        >
                          Confirm Taken
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={X}
                          onClick={() => handleOpenSkipModal(rem)}
                        >
                          Skip Dose
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 italic">
                        Viewing only (caregiver action required)
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Skip Dose Modal with Reason Logging */}
      <Modal
        isOpen={Boolean(skipModalReminder)}
        onClose={() => setSkipModalReminder(null)}
        title="Record Skipped Dose"
        subtitle={`Logging reason for ${skipModalReminder?.medication_name} (${skipModalReminder?.dosage})`}
      >
        <form onSubmit={handleConfirmSkip} className="space-y-4">
          <p className="text-xs text-slate-600">
            Please enter a clinical or patient note explaining why this dose was not administered.
            This will be permanently recorded in the <strong>Adherence Log</strong> for doctor review.
          </p>

          <Select
            label="Standard Reason"
            value={skipReason}
            onChange={(e) => setSkipReason(e.target.value)}
            options={[
              { value: 'Patient felt nausea / mild discomfort', label: 'Patient felt nausea / mild discomfort' },
              { value: 'Advised by physician to hold dose', label: 'Advised by physician to hold dose' },
              { value: 'Patient sleeping / rested', label: 'Patient sleeping / rested' },
              { value: 'Fasting for scheduled blood lab test', label: 'Fasting for scheduled blood lab test' },
              { value: 'Medication temporarily out of stock', label: 'Medication temporarily out of stock' },
              { value: 'Other reason', label: 'Other reason (specified below)' }
            ]}
          />

          <Input
            label="Additional Notes"
            value={skipReason}
            onChange={(e) => setSkipReason(e.target.value)}
            placeholder="Enter reason details..."
            required
          />

          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setSkipModalReminder(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Confirm & Log Skipped
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Reminders;
