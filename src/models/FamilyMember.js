// Implements FR-02 (Family Circle Membership)
import { generateId } from '../utils/generateId.js';

/**
 * FamilyMember Model
 * Represents the normalized join relationship between a Family and a User.
 * Serves as the single source of truth for family membership and role attribution.
 */
export class FamilyMember {
  constructor({
    id = generateId(),
    family_id = '',
    user_id = '',
    role = 'caregiver', // 'admin' | 'caregiver' | 'careReceiver'
    joined_at = new Date().toISOString()
  } = {}) {
    this.id = id;
    this.family_id = family_id;
    this.user_id = user_id;
    this.role = role;
    this.joined_at = joined_at;
  }

  static fromJSON(json) {
    if (!json) return null;
    return new FamilyMember(json);
  }

  toJSON() {
    return {
      id: this.id,
      family_id: this.family_id,
      user_id: this.user_id,
      role: this.role,
      joined_at: this.joined_at
    };
  }
}

export default FamilyMember;
