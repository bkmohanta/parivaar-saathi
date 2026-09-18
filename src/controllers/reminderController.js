// Implements FR-05, FR-10 (Medication Reminders & Adherence Recording Controller)
/**
 * REMINDER CONTROLLER
 * Manages daily medication schedules and records adherence logs (Taken/Skipped/Missed).
 * Implements granular `markAdherence` RBAC permission check.
 */

import { storageService } from '../services/storageService.js';
import { Reminder } from '../models/Reminder.js';
import { AdherenceLog } from '../models/AdherenceLog.js';
import { canPerform, PERMISSIONS } from './authController.js';
import { getTodayDateString } from '../utils/dateUtils.js';

export const reminderController = {
  /**
   * Retrieves all reminders, enriched with corresponding medication info
   */
  getAllReminders: (filterDate = null) => {
    const reminders = storageService.getReminders();
    const meds = storageService.getMedications();

    const filtered = filterDate
      ? reminders.filter((r) => r.date === filterDate)
      : reminders;

    return filtered.map((r) => {
      const med = meds.find((m) => m.id === r.medication_id) || {};
      return {
        ...r,
        medication_name: med.name || 'Unknown Medication',
        dosage: med.dosage || '',
        frequency: med.frequency || '',
        timing: med.timing || '',
        instructions: med.instructions || '',
        patient_id: med.patient_id || ''
      };
    });
  },

  /**
   * Retrieves today's active reminder queue
   */
  getTodayReminders: () => {
    return reminderController.getAllReminders(getTodayDateString());
  },

  /**
   * Records medication adherence (confirming 'taken' or 'skipped').
   * Enforces granular `markAdherence` RBAC permission.
   * Auto-writes to AdherenceLog model as required by FR-10.
   */
  recordAdherence: (actorUser, reminderId, result = 'taken', notes = '') => {
    if (!canPerform(actorUser, PERMISSIONS.MARK_ADHERENCE)) {
      throw new Error('Unauthorized: You do not have permission to log medication adherence.');
    }

    const reminder = storageService.getById('ps_reminders', reminderId);
    if (!reminder) {
      throw new Error('Reminder record not found.');
    }

    // 1. Update reminder status
    const updatedReminder = storageService.updateReminder(reminderId, {
      status: result,
      notes: notes || reminder.notes
    });

    // 2. Fetch medication details to enrich adherence log
    const meds = storageService.getMedications();
    const med = meds.find((m) => m.id === reminder.medication_id) || {};

    // 3. Create adherence log entry using normalized AdherenceLog model
    const log = new AdherenceLog({
      reminder_id: reminderId,
      result: result, // 'taken' | 'skipped' | 'missed'
      medication_id: reminder.medication_id,
      patient_id: med.patient_id || '',
      timestamp: new Date().toISOString(),
      notes: notes
    });

    storageService.saveAdherenceLog(log.toJSON());

    return {
      reminder: updatedReminder,
      log: log.toJSON()
    };
  },

  /**
   * Manually adds a single reminder instance
   */
  createReminder: (actorUser, data) => {
    if (!canPerform(actorUser, PERMISSIONS.CREATE_MEDICATION)) {
      throw new Error('Unauthorized: You do not have permission to schedule reminders.');
    }

    const reminder = new Reminder(data);
    return storageService.saveReminder(reminder.toJSON());
  }
};

export default reminderController;
