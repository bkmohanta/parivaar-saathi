// Implements FR-07 (Appointments & Clinical Visits Controller)
/**
 * APPOINTMENT CONTROLLER
 * Coordinates medical consultations, follow-ups, and clinic notes.
 */

import { storageService } from '../services/storageService.js';
import { Appointment } from '../models/Appointment.js';
import { canPerform, PERMISSIONS } from './authController.js';

export const appointmentController = {
  /**
   * Retrieves appointments sorted by upcoming date
   */
  getAppointments: (patientId = null) => {
    const apts = storageService.getAppointments();
    const filtered = patientId ? apts.filter((a) => a.patient_id === patientId) : apts;

    return [...filtered].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  },

  /**
   * Creates a new scheduled appointment
   */
  createAppointment: (actorUser, data) => {
    if (!canPerform(actorUser, PERMISSIONS.CREATE_APPOINTMENT)) {
      throw new Error('Unauthorized: Only admins and caregivers can schedule appointments.');
    }

    const newApt = new Appointment(data);
    return storageService.saveAppointment(newApt.toJSON());
  },

  /**
   * Updates an existing appointment
   */
  updateAppointment: (actorUser, aptId, updates) => {
    if (!canPerform(actorUser, PERMISSIONS.EDIT_APPOINTMENT)) {
      throw new Error('Unauthorized: You do not have permission to update appointments.');
    }

    return storageService.updateAppointment(aptId, updates);
  },

  /**
   * Deletes an appointment record
   */
  deleteAppointment: (actorUser, aptId) => {
    if (!canPerform(actorUser, PERMISSIONS.DELETE_APPOINTMENT)) {
      throw new Error('Unauthorized: Only admins and caregivers can delete appointments.');
    }

    return storageService.deleteAppointment(aptId);
  }
};

export default appointmentController;
