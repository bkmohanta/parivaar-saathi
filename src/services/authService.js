// Implements FR-01 (Prototype Authentication Service)
/**
 * AUTHENTICATION SERVICE (PHASE 1 PROTOTYPE)
 * 
 * PROTOTYPE NOTICE:
 * This is a front-end mock authentication layer designed for academic demonstration
 * and evaluation in MCA Front End Web Development Course (Phase 1).
 * It simulates authentication sessions via browser storage and provides mock user switching.
 * Real cryptographically secure authentication (Argon2 / bcrypt password hashing,
 * HTTP-only JWT cookies, CSRF tokens, and backend RBAC middleware) will be introduced
 * in Phase 2 with the Node.js / Express + MySQL backend.
 */

import { storageService } from './storageService.js';
import { User } from '../models/User.js';

export const authService = {
  /**
   * Prototype login: finds user by email.
   * Unknown emails are rejected; evaluator accounts are provided for role testing.
   */
  login: async (email, password = '') => {
    // Simulated network delay for realistic feel
    await new Promise((res) => setTimeout(res, 300));

    const users = storageService.getUsers();
    const cleanEmail = (email || '').toLowerCase().trim();
    let user = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      // For academic testing convenience: if an unknown email is typed, notify or match
      throw new Error('User not found. Use one of the demo accounts or register below.');
    }

    storageService.setSessionUser(user);
    return user;
  },

  /**
   * Prototype registration: saves a new User to localStorage
   */
  register: async ({ name, email, role = 'caregiver', phone = '' }) => {
    await new Promise((res) => setTimeout(res, 300));

    const users = storageService.getUsers();
    const cleanEmail = email.toLowerCase().trim();

    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email address already exists.');
    }

    const newUser = new User({
      name,
      email: cleanEmail,
      role,
      phone
    });

    storageService.saveUser(newUser.toJSON());
    storageService.setSessionUser(newUser.toJSON());
    return newUser.toJSON();
  },

  /**
   * Logs out the current user
   */
  logout: () => {
    storageService.clearSessionUser();
  },

  /**
   * Retrieves the currently authenticated session user
   */
  getCurrentUser: () => {
    return storageService.getSessionUser();
  },

  /**
   * Quick role switch helper for evaluator/examiner testing
   */
  switchUserById: (userId) => {
    const user = storageService.getUsers().find((u) => u.id === userId);
    if (user) {
      storageService.setSessionUser(user);
      return user;
    }
    return null;
  }
};

export default authService;
