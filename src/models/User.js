// Implements FR-01 (Authentication & User Identity)
import { generateId } from '../utils/generateId.js';

/**
 * User Model
 * Represents a registered user in the Parivaar Saathi system.
 * ERD Fields: id, name, email, role
 */
export class User {
  constructor({
    id = generateId(),
    name = '',
    email = '',
    role = 'caregiver', // 'admin' | 'caregiver' | 'careReceiver' | 'doctor'
    phone = '',
    avatar = '',
    created_at = new Date().toISOString()
  } = {}) {
    this.id = id;
    this.name = name;
    this.email = email.toLowerCase().trim();
    this.role = role;
    this.phone = phone;
    this.avatar = avatar;
    this.created_at = created_at;
  }

  static fromJSON(json) {
    if (!json) return null;
    return new User(json);
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role,
      phone: this.phone,
      avatar: this.avatar,
      created_at: this.created_at
    };
  }
}

export default User;
