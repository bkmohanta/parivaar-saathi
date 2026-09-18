// Implements FR-04 (Medication Schedule & Dosage Management Controller)
/**
 * MEDICATION CONTROLLER
 * Handles medication schedules, dosage, frequencies, and auto-generates reminders.
 */

import { storageService } from '../services/storageService.js';
import { Medication } from '../models/Medication.js';
import { Reminder } from '../models/Reminder.js';
import { canPerform, PERMISSIONS } from './authController.js';
import { getTodayDateString } from '../utils/dateUtils.js';

export const medicationController = {
  /**
   * Retrieves medications for a patient
   */
  getMedications: (patientId) => {
    const meds = storageService.getMedications();
    if (!patientId) return meds;
    return meds.filter((m) => m.patient_id === patientId);
  },

  /**
   * Adds a new medication and automatically schedules a reminder for today
   */
  addMedication: (actorUser, medData) => {
    if (!canPerform(actorUser, PERMISSIONS.CREATE_MEDICATION)) {
      throw new Error('Unauthorized: Only admins and caregivers can add medications.');
    }

    const newMed = new Medication(medData);
    const saved = storageService.saveMedication(newMed.toJSON());

    // Auto-schedule an active reminder for today if time_of_day is defined
    if (saved.status === 'active') {
      const reminder = new Reminder({
        medication_id: saved.id,
        status: 'pending',
        time: saved.time_of_day || '09:00',
        date: getTodayDateString(),
        notes: `Initial schedule for ${saved.name} (${saved.dosage})`
      });
      storageService.saveReminder(reminder.toJSON());
    }

    return saved;
  },

  /**
   * Updates medication details
   */
  updateMedication: (actorUser, id, updates) => {
    if (!canPerform(actorUser, PERMISSIONS.EDIT_MEDICATION)) {
      throw new Error('Unauthorized: Only admins and caregivers can update medications.');
    }

    return storageService.updateMedication(id, updates);
  },

  /**
   * Deletes a medication
   */
  deleteMedication: (actorUser, id) => {
    if (!canPerform(actorUser, PERMISSIONS.DELETE_MEDICATION)) {
      throw new Error('Unauthorized: Only admins and caregivers can delete medications.');
    }

    return storageService.deleteMedication(id);
  }
};

export default medicationController;
