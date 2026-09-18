// Implements FR-03 (Patient Profile & Care-Receiver Information)
import { generateId } from '../utils/generateId.js';

/**
 * Patient Model
 * Represents the care-receiver in the family circle.
 * ERD Fields: id, family_id, profile
 */
export class Patient {
  constructor({
    id = generateId(),
    family_id = '',
    profile = {}
  } = {}) {
    this.id = id;
    this.family_id = family_id;
    this.profile = {
      name: profile.name || '',
      age: profile.age || '',
      gender: profile.gender || '',
      blood_group: profile.blood_group || '',
      conditions: profile.conditions || [],
      allergies: profile.allergies || [],
      emergency_contact: profile.emergency_contact || {
        name: '',
        relation: '',
        phone: ''
      },
      primary_doctor: profile.primary_doctor || {
        name: '',
        clinic: '',
        phone: ''
      },
      notes: profile.notes || ''
    };
  }

  static fromJSON(json) {
    if (!json) return null;
    return new Patient(json);
  }

  toJSON() {
    return {
      id: this.id,
      family_id: this.family_id,
      profile: this.profile
    };
  }
}

export default Patient;
