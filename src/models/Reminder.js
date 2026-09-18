// Implements FR-05 (Medication Reminders & Status Tracking)
import { generateId } from '../utils/generateId.js';

/**
 * Reminder Model
 * Represents an actionable dosage reminder instance.
 * ERD Fields: id, medication_id, status
 */
export class Reminder {
  constructor({
    id = generateId(),
    medication_id = '',
    status = 'pending', // 'pending' | 'taken' | 'skipped' | 'missed'
    time = '08:00',
    date = new Date().toISOString().split('T')[0],
    notes = ''
  } = {}) {
    this.id = id;
    this.medication_id = medication_id;
    this.status = status;
    this.time = time;
    this.date = date;
    this.notes = notes;
  }

  static fromJSON(json) {
    if (!json) return null;
    return new Reminder(json);
  }

  toJSON() {
    return {
      id: this.id,
      medication_id: this.medication_id,
      status: this.status,
      time: this.time,
      date: this.date,
      notes: this.notes
    };
  }
}

export default Reminder;
