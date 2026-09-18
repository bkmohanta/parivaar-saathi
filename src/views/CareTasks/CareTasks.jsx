// Implements FR-06 (Care Tasks — Assign Tasks, Track Completion)
import React, { useState } from 'react';
import { useApp } from '../../hooks/useApp.js';
import {
  CheckSquare,
  Plus,
  Filter,
  User,
  Clock,
  Calendar,
  CheckCircle2,
  Trash2,
  Edit,
  AlertTriangle,
  Check
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatDate } from '../../utils/dateUtils.js';

export const CareTasks = () => {
  const {
    tasks,
    familyMembers,
    createTask,
    updateTask,
    cycleTaskStatus,
    deleteTask,
    canPerform,
    patient
  } = useApp();

  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignee_id: familyMembers[0]?.user_id || '',
    priority: 'medium',
    status: 'pending',
    due_date: new Date().toISOString().split('T')[0],
    due_time: '12:00'
  });

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      description: '',
      assignee_id: familyMembers[0]?.user_id || '',
      priority: 'medium',
      status: 'pending',
      due_date: new Date().toISOString().split('T')[0],
      due_time: '12:00'
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createTask(formData);
    setIsModalOpen(false);
  };

  const filteredTasks = tasks.filter((t) => {
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    const matchAssignee = assigneeFilter === 'all' || t.assignee_id === assigneeFilter;
    return matchStatus && matchPriority && matchAssignee;
  });

  const getPriorityVariant = (priority) => {
    if (priority === 'urgent' || priority === 'high') return 'danger';
    if (priority === 'medium') return 'warning';
    return 'neutral';
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Caregiving Duties & Task Board</h1>
          <p className="text-xs text-slate-500 mt-1">
            Delegate responsibilities, medication refills, therapy routines, and errand tracking for{' '}
            <strong className="text-slate-800">{patient?.profile?.name}</strong>
          </p>
        </div>

        {canPerform('createTask') && (
          <Button variant="primary" size="md" icon={Plus} onClick={handleOpenAdd}>
            Assign New Care Task
          </Button>
        )}
      </div>

      {/* Filters Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
                Status Filter
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-md py-1.5 px-2.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option value="all">All Tasks</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
                Priority Filter
              </label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-md py-1.5 px-2.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option value="all">All Priorities</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
                Assigned Caregiver
              </label>
              <select
                value={assigneeFilter}
                onChange={(e) => setAssigneeFilter(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-md py-1.5 px-2.5 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option value="all">All Care Circle Members</option>
                {familyMembers.map((m) => (
                  <option key={m.user_id} value={m.user_id}>
                    {m.name} ({m.role})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Task List */}
      <Card>
        <CardHeader>
          <CardTitle>Care Task Roster</CardTitle>
          <span className="text-xs text-slate-500">{filteredTasks.length} tasks</span>
        </CardHeader>

        <CardContent className="p-0 divide-y divide-slate-100">
          {filteredTasks.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={CheckSquare}
                title="No care tasks found"
                description="No duties match your current filter settings."
                actionLabel={canPerform('createTask') ? 'Assign First Task' : ''}
                onAction={canPerform('createTask') ? handleOpenAdd : null}
                actionIcon={Plus}
              />
            </div>
          ) : (
            filteredTasks.map((task) => {
              const isCompleted = task.status === 'completed';
              const isInProgress = task.status === 'in_progress';

              return (
                <div
                  key={task.id}
                  className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    isCompleted ? 'bg-slate-50/70 opacity-80' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Status checkbox / cycle button */}
                    <button
                      type="button"
                      disabled={!canPerform('editTask')}
                      onClick={() => cycleTaskStatus(task.id)}
                      className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                        isCompleted
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : isInProgress
                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                          : 'border-slate-300 hover:border-slate-400 bg-white'
                      }`}
                      title={canPerform('editTask') ? 'Click to advance status' : 'Read-only'}
                    >
                      {isCompleted && <Check className="w-3.5 h-3.5" />}
                      {isInProgress && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                    </button>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`font-semibold text-sm ${
                            isCompleted ? 'line-through text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </span>
                        <Badge variant={getPriorityVariant(task.priority)} size="sm">
                          {task.priority.toUpperCase()}
                        </Badge>
                        <Badge
                          variant={
                            isCompleted ? 'success' : isInProgress ? 'info' : 'warning'
                          }
                          size="sm"
                        >
                          {String(task.status || 'pending').replace('_', ' ')}
                        </Badge>
                      </div>

                      {task.description && (
                        <p className="text-xs text-slate-600 mt-1">{task.description}</p>
                      )}

                      <div className="text-[11px] text-slate-400 mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span>
                          Assigned to: <strong className="text-slate-700">{task.assignee_name}</strong>
                        </span>
                        <span>Due: {formatDate(task.due_date)}</span>
                        {task.completed_at && (
                          <span className="text-emerald-700 font-medium">
                            Completed on: {formatDate(task.completed_at)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {canPerform('editTask') && (
                      <button
                        type="button"
                        onClick={() => cycleTaskStatus(task.id)}
                        className="text-xs font-medium px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-700"
                      >
                        {isCompleted ? 'Re-open' : isInProgress ? 'Mark Complete' : 'Start Task'}
                      </button>
                    )}

                    {canPerform('deleteTask') && (
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(task.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                        title="Delete task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Add Task Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Assign New Care Task"
        subtitle="Coordinate tasks and assign responsibilities to caregivers"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Task Title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Purchase blood pressure cuff batteries"
          />

          <Input
            label="Task Description & Notes"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Provide relevant details or pharmacy location..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Assigned Family Member"
              value={formData.assignee_id}
              onChange={(e) => setFormData({ ...formData, assignee_id: e.target.value })}
              options={familyMembers.map((m) => ({
                value: m.user_id,
                label: `${m.name} (${m.role})`
              }))}
            />

            <Select
              label="Priority Level"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              options={[
                { value: 'urgent', label: 'Urgent (Needs immediate attention)' },
                { value: 'high', label: 'High Priority' },
                { value: 'medium', label: 'Medium Priority' },
                { value: 'low', label: 'Low Priority' }
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Due Date"
              type="date"
              required
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
            />

            <Input
              label="Due Time"
              type="time"
              value={formData.due_time}
              onChange={(e) => setFormData({ ...formData, due_time: e.target.value })}
            />
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Assign Task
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
            deleteTask(deleteConfirmId);
            setDeleteConfirmId(null);
          }
        }}
        title="Delete Care Task"
        message="Are you sure you want to remove this task from the care roster?"
      />
    </div>
  );
};

export default CareTasks;
