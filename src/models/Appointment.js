// Implements FR-07 (Appointments & Clinic Visits)
import { generateId } from '../utils/generateId.js';

/**
 * Appointment Model
 * Represents a medical consultation or clinical appointment.
 * ERD Fields: id, patient_id, doctor, date
 */
export class Appointment {
  constructor({
    id = generateId(),
    patient_id = '',
    doctor = '',
    date = new Date().toISOString().split('T')[0],
    time = '10:00',
    specialty = 'General Physician',
    location = '',
    notes = '',
    status = 'scheduled', // 'scheduled' | 'completed' | 'cancelled'
    follow_up_date = ''
  } = {}) {
    this.id = id;
    this.patient_id = patient_id;
    this.doctor = doctor;
    this.date = date;
    this.time = time;
    this.specialty = specialty;
    this.location = location;
    this.notes = notes;
    this.status = status;
    this.follow_up_date = follow_up_date;
  }

  static fromJSON(json) {
    if (!json) return null;
    return new Appointment(json);
  }

  toJSON() {
    return {
      id: this.id,
      patient_id: this.patient_id,
      doctor: this.doctor,
      date: this.date,
      time: this.time,
      specialty: this.specialty,
      location: this.location,
      notes: this.notes,
      status: this.status,
      follow_up_date: this.follow_up_date
    };
  }
}

export default Appointment;
