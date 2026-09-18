// Implements FR-04 (Medication Management)
import { generateId } from '../utils/generateId.js';

/**
 * Medication Model
 * Represents a prescribed medication for a care-receiver.
 * ERD Fields: id, patient_id, dosage, frequency
 */
export class Medication {
  constructor({
    id = generateId(),
    patient_id = '',
    dosage = '', // e.g. "500 mg", "1 tablet", "5 ml"
    frequency = '', // e.g. "Once Daily", "Twice Daily", "As needed"
    name = '',
    timing = 'After Food', // 'Before Food', 'After Food', 'With Food'
    time_of_day = '08:00', // Default scheduled time
    instructions = '',
    status = 'active', // 'active' | 'completed' | 'paused'
    prescribed_by = '',
    start_date = new Date().toISOString().split('T')[0],
    end_date = ''
  } = {}) {
    this.id = id;
    this.patient_id = patient_id;
    this.dosage = dosage;
    this.frequency = frequency;
    this.name = name;
    this.timing = timing;
    this.time_of_day = time_of_day;
    this.instructions = instructions;
    this.status = status;
    this.prescribed_by = prescribed_by;
    this.start_date = start_date;
    this.end_date = end_date;
  }

  static fromJSON(json) {
    if (!json) return null;
    return new Medication(json);
  }

  toJSON() {
    return {
      id: this.id,
      patient_id: this.patient_id,
      dosage: this.dosage,
      frequency: this.frequency,
      name: this.name,
      timing: this.timing,
      time_of_day: this.time_of_day,
      instructions: this.instructions,
      status: this.status,
      prescribed_by: this.prescribed_by,
      start_date: this.start_date,
      end_date: this.end_date
    };
  }
}

export default Medication;
