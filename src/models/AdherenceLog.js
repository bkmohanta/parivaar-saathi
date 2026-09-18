// Implements FR-10 (Medication Adherence Tracking & Analytics)
import { generateId } from '../utils/generateId.js';

/**
 * AdherenceLog Model
 * Records the outcome when a reminder is actioned (taken, skipped, or missed).
 * Serves as the primary source of truth for adherence analytics and reporting.
 * ERD Fields: id, reminder_id, result
 */
export class AdherenceLog {
  constructor({
    id = generateId(),
    reminder_id = '',
    result = 'taken', // 'taken' | 'skipped' | 'missed'
    medication_id = '',
    patient_id = '',
    timestamp = new Date().toISOString(),
    notes = ''
  } = {}) {
    this.id = id;
    this.reminder_id = reminder_id;
    this.result = result;
    this.medication_id = medication_id;
    this.patient_id = patient_id;
    this.timestamp = timestamp;
    this.notes = notes;
  }

  static fromJSON(json) {
    if (!json) return null;
    return new AdherenceLog(json);
  }

  toJSON() {
    return {
      id: this.id,
      reminder_id: this.reminder_id,
      result: this.result,
      medication_id: this.medication_id,
      patient_id: this.patient_id,
      timestamp: this.timestamp,
      notes: this.notes
    };
  }
}

export default AdherenceLog;
