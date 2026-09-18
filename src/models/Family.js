// Implements FR-02 (Family Circle Management)
import { generateId } from '../utils/generateId.js';

/**
 * Family Model
 * Represents a caregiving family unit.
 * Normalized design: does NOT maintain a redundant memberIds array.
 * Family membership is derived from FamilyMember records as the single source of truth.
 * ERD Fields: id, family_name
 */
export class Family {
  constructor({
    id = generateId(),
    family_name = '',
    code = '',
    created_at = new Date().toISOString()
  } = {}) {
    this.id = id;
    this.family_name = family_name;
    this.code = code || `FAM-${Math.floor(100000 + Math.random() * 900000)}`;
    this.created_at = created_at;
  }

  static fromJSON(json) {
    if (!json) return null;
    return new Family(json);
  }

  toJSON() {
    return {
      id: this.id,
      family_name: this.family_name,
      code: this.code,
      created_at: this.created_at
    };
  }
}

export default Family;
