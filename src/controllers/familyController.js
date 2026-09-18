// Implements FR-02 (Family Circle Management Controller)
/**
 * FAMILY CONTROLLER
 * Manages family circles and authorized members.
 * Normalized design: Derives membership solely from FamilyMember relation records.
 */

import { storageService } from '../services/storageService.js';
import { Family } from '../models/Family.js';
import { FamilyMember } from '../models/FamilyMember.js';
import { User } from '../models/User.js';
import { canPerform, PERMISSIONS } from './authController.js';

export const familyController = {
  /**
   * Retrieves a family by its ID
   */
  getFamily: (familyId) => {
    const families = storageService.getFamilies();
    return families.find((f) => f.id === familyId) || null;
  },

  /**
   * Returns all active families
   */
  getAllFamilies: () => {
    return storageService.getFamilies();
  },

  /**
   * Retrieves enriched family members by joining FamilyMember rows with User rows.
   * Single source of truth: FamilyMember records.
   */
  getFamilyMembers: (familyId) => {
    const members = storageService.getFamilyMembers();
    const users = storageService.getUsers();

    const familyRel = members.filter((m) => m.family_id === familyId);
    return familyRel.map((rel) => {
      const user = users.find((u) => u.id === rel.user_id) || {};
      return {
        member_id: rel.id,
        user_id: rel.user_id,
        family_id: rel.family_id,
        name: user.name || 'Unknown Member',
        email: user.email || 'N/A',
        role: rel.role || user.role || 'careReceiver',
        phone: user.phone || '',
        avatar: user.avatar || '',
        joined_at: rel.joined_at
      };
    });
  },

  /**
   * Adds an authorized member to a family circle.
   * Restricted to admin role via canPerform.
   */
  addMemberToFamily: (actorUser, { familyId, name, email, role, phone }) => {
    if (!canPerform(actorUser, PERMISSIONS.MANAGE_MEMBERS)) {
      throw new Error('Unauthorized: Only administrators can add members to the Family Circle.');
    }

    const cleanEmail = email.toLowerCase().trim();
    const users = storageService.getUsers();
    let user = users.find((u) => u.email.toLowerCase() === cleanEmail);

    // If user doesn't exist yet, create a placeholder user account
    if (!user) {
      const newUser = new User({
        name,
        email: cleanEmail,
        role,
        phone
      });
      user = storageService.saveUser(newUser.toJSON());
    }

    // Check if membership already exists
    const existingMembers = storageService.getFamilyMembers();
    const isAlreadyMember = existingMembers.some(
      (m) => m.family_id === familyId && m.user_id === user.id
    );

    if (isAlreadyMember) {
      throw new Error('This user is already an active member of this Family Circle.');
    }

    // Create normalized FamilyMember entry
    const newMemberRel = new FamilyMember({
      family_id: familyId,
      user_id: user.id,
      role: role || 'caregiver'
    });

    storageService.saveFamilyMember(newMemberRel.toJSON());
    return familyController.getFamilyMembers(familyId);
  },

  /**
   * Removes a member relation from the family
   */
  removeMemberFromFamily: (actorUser, memberId, familyId) => {
    if (!canPerform(actorUser, PERMISSIONS.MANAGE_MEMBERS)) {
      throw new Error('Unauthorized: Only administrators can remove members from the Family Circle.');
    }

    storageService.deleteFamilyMember(memberId);
    return familyController.getFamilyMembers(familyId);
  }
};

export default familyController;
