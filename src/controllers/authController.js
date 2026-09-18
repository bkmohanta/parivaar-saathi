// Implements FR-01 (Authentication & RBAC Controller)
/**
 * Prototype authentication and UI-level RBAC for Phase 1.
 * Server-side authentication/authorization will be introduced with the Sem 2 backend.
 */
import { authService } from '../services/authService.js';

export const PERMISSIONS = {
  MANAGE_FAMILY: 'manageFamily',
  MANAGE_MEMBERS: 'manageMembers',
  EDIT_PATIENT_PROFILE: 'editPatientProfile',
  CREATE_MEDICATION: 'createMedication',
  EDIT_MEDICATION: 'editMedication',
  DELETE_MEDICATION: 'deleteMedication',
  MARK_ADHERENCE: 'markAdherence',
  CREATE_TASK: 'createTask',
  EDIT_TASK: 'editTask',
  DELETE_TASK: 'deleteTask',
  CREATE_APPOINTMENT: 'createAppointment',
  EDIT_APPOINTMENT: 'editAppointment',
  DELETE_APPOINTMENT: 'deleteAppointment',
  UPLOAD_DOCUMENT: 'uploadDocument',
  DELETE_DOCUMENT: 'deleteDocument',
  VIEW_RECORDS: 'viewRecords',
  VIEW_ANALYTICS: 'viewAnalytics'
};

const ROLE_PERMISSIONS = {
  admin: Object.values(PERMISSIONS),
  caregiver: [
    PERMISSIONS.EDIT_PATIENT_PROFILE,
    PERMISSIONS.CREATE_MEDICATION,
    PERMISSIONS.EDIT_MEDICATION,
    PERMISSIONS.DELETE_MEDICATION,
    PERMISSIONS.MARK_ADHERENCE,
    PERMISSIONS.CREATE_TASK,
    PERMISSIONS.EDIT_TASK,
    PERMISSIONS.DELETE_TASK,
    PERMISSIONS.CREATE_APPOINTMENT,
    PERMISSIONS.EDIT_APPOINTMENT,
    PERMISSIONS.DELETE_APPOINTMENT,
    PERMISSIONS.UPLOAD_DOCUMENT,
    PERMISSIONS.DELETE_DOCUMENT,
    PERMISSIONS.VIEW_RECORDS,
    PERMISSIONS.VIEW_ANALYTICS
  ],
  careReceiver: [PERMISSIONS.VIEW_RECORDS],
  doctor: [
    PERMISSIONS.EDIT_PATIENT_PROFILE,
    PERMISSIONS.CREATE_MEDICATION,
    PERMISSIONS.EDIT_MEDICATION,
    PERMISSIONS.CREATE_APPOINTMENT,
    PERMISSIONS.EDIT_APPOINTMENT,
    PERMISSIONS.UPLOAD_DOCUMENT,
    PERMISSIONS.VIEW_RECORDS,
    PERMISSIONS.VIEW_ANALYTICS
  ]
};

export const canPerform = (user, action) => {
  if (!user?.role) return false;
  return (ROLE_PERMISSIONS[user.role] || []).includes(action);
};

export const authController = {
  canPerform,
  login: (email, password) => authService.login(email, password),
  register: (userData) => authService.register(userData),
  logout: () => authService.logout(),
  getCurrentUser: () => authService.getCurrentUser(),
  switchUserById: (userId) => authService.switchUserById(userId)
};

export default authController;
