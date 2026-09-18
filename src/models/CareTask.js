// Implements FR-06 (Care Tasks Assignment & Tracking)
import { generateId } from '../utils/generateId.js';

/**
 * CareTask Model
 * Represents a care coordination task delegated to a family member or caregiver.
 * ERD Fields: id, assignee_id, status
 */
export class CareTask {
  constructor({
    id = generateId(),
    assignee_id = '',
    status = 'pending', // 'pending' | 'in_progress' | 'completed'
    title = '',
    description = '',
    due_date = new Date().toISOString().split('T')[0],
    due_time = '12:00',
    priority = 'medium', // 'urgent' | 'high' | 'medium' | 'low'
    created_by = '',
    patient_id = '',
    completed_at = null
  } = {}) {
    this.id = id;
    this.assignee_id = assignee_id;
    this.status = status;
    this.title = title;
    this.description = description;
    this.due_date = due_date;
    this.due_time = due_time;
    this.priority = priority;
    this.created_by = created_by;
    this.patient_id = patient_id;
    this.completed_at = completed_at;
  }

  static fromJSON(json) {
    if (!json) return null;
    return new CareTask(json);
  }

  toJSON() {
    return {
      id: this.id,
      assignee_id: this.assignee_id,
      status: this.status,
      title: this.title,
      description: this.description,
      due_date: this.due_date,
      due_time: this.due_time,
      priority: this.priority,
      created_by: this.created_by,
      patient_id: this.patient_id,
      completed_at: this.completed_at
    };
  }
}

export default CareTask;
