// Implements FR-01 to FR-10 (LocalStorage Data Access Layer)
/**
 * STORAGE SERVICE
 * 
 * Phase 1 Architecture: Uses browser localStorage as the mock data layer.
 * Phase 2 Architecture: In Semester 2, this file will be swapped to call the
 * Node.js/Express REST API with MySQL persistence. Because all Controllers and Views
 * interact exclusively with this service layer, the UI and business logic will remain
 * 100% unchanged during the Phase 2 backend upgrade.
 */

import {
  initialUsers,
  initialFamilies,
  initialFamilyMembers,
  initialPatients,
  initialMedications,
  initialReminders,
  initialCareTasks,
  initialAppointments,
  initialDocuments,
  initialAdherenceLogs,
  initialSettings
} from '../data/seedData.js';

const STORAGE_KEYS = {
  USERS: 'ps_users',
  FAMILIES: 'ps_families',
  FAMILY_MEMBERS: 'ps_family_members',
  PATIENTS: 'ps_patients',
  MEDICATIONS: 'ps_medications',
  REMINDERS: 'ps_reminders',
  CARE_TASKS: 'ps_care_tasks',
  APPOINTMENTS: 'ps_appointments',
  DOCUMENTS: 'ps_documents',
  ADHERENCE_LOGS: 'ps_adherence_logs',
  SETTINGS: 'ps_settings',
  SESSION: 'ps_session_user'
};

/**
 * Initializes localStorage with seed data if not already present
 */
export const initializeStorage = (forceReset = false) => {
  if (forceReset || !localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(initialUsers));
    localStorage.setItem(STORAGE_KEYS.FAMILIES, JSON.stringify(initialFamilies));
    localStorage.setItem(STORAGE_KEYS.FAMILY_MEMBERS, JSON.stringify(initialFamilyMembers));
    localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(initialPatients));
    localStorage.setItem(STORAGE_KEYS.MEDICATIONS, JSON.stringify(initialMedications));
    localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(initialReminders));
    localStorage.setItem(STORAGE_KEYS.CARE_TASKS, JSON.stringify(initialCareTasks));
    localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(initialAppointments));
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(initialDocuments));
    localStorage.setItem(STORAGE_KEYS.ADHERENCE_LOGS, JSON.stringify(initialAdherenceLogs));
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(initialSettings));

    // Default session: Priya Sharma (Admin)
    if (!localStorage.getItem(STORAGE_KEYS.SESSION)) {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(initialUsers[0]));
    }
  }

  // Migrate older Phase 1 demo data to the current RBAC role names.
  // This keeps an existing browser session usable after the role model changes.
  try {
    const users = getRawCollection(STORAGE_KEYS.USERS);
    let changed = false;
    const migratedUsers = users.map((user) => {
      if (user.role === 'viewer') {
        changed = true;
        return { ...user, role: 'careReceiver' };
      }
      return user;
    });

    if (!migratedUsers.some((user) => user.role === 'doctor')) {
      const doctorSeed = initialUsers.find((user) => user.role === 'doctor');
      if (doctorSeed) {
        migratedUsers.push(doctorSeed);
        changed = true;
      }
    }

    if (changed) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(migratedUsers));

      const members = getRawCollection(STORAGE_KEYS.FAMILY_MEMBERS);
      const migratedMembers = members.map((member) => (member.role === 'viewer' ? { ...member, role: 'careReceiver' } : member));
      localStorage.setItem(STORAGE_KEYS.FAMILY_MEMBERS, JSON.stringify(migratedMembers));

      const session = getRawCollection(STORAGE_KEYS.SESSION);
      if (session && session.role === 'viewer') {
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({ ...session, role: 'careReceiver' }));
      }
    }
  } catch (err) {
    console.warn('Role migration skipped:', err);
  }
};

function getRawCollection(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Low-level storage helpers
 */
const getItem = (key, defaultValue = []) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch (err) {
    console.error(`Error reading ${key} from storage:`, err);
    return defaultValue;
  }
};

const setItem = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error writing ${key} to storage:`, err);
  }
};

/**
 * Generic CRUD operations
 */
export const storageService = {
  // Generic collection operations
  getAll: (collectionKey) => {
    return getItem(collectionKey, []);
  },

  getById: (collectionKey, id) => {
    const items = getItem(collectionKey, []);
    return items.find((item) => item.id === id) || null;
  },

  insert: (collectionKey, newItem) => {
    const items = getItem(collectionKey, []);
    items.unshift(newItem);
    setItem(collectionKey, items);
    return newItem;
  },

  update: (collectionKey, id, updatedFields) => {
    const items = getItem(collectionKey, []);
    const index = items.findIndex((item) => item.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...updatedFields };
      setItem(collectionKey, items);
      return items[index];
    }
    return null;
  },

  delete: (collectionKey, id) => {
    const items = getItem(collectionKey, []);
    const filtered = items.filter((item) => item.id !== id);
    setItem(collectionKey, filtered);
    return true;
  },

  // Specialized Entity Methods
  // Phase 2: GET /api/users, POST /api/users
  getUsers: () => storageService.getAll(STORAGE_KEYS.USERS),
  saveUser: (user) => storageService.insert(STORAGE_KEYS.USERS, user),
  updateUser: (id, updates) => storageService.update(STORAGE_KEYS.USERS, id, updates),

  // Phase 2: GET /api/families
  getFamilies: () => storageService.getAll(STORAGE_KEYS.FAMILIES),
  saveFamily: (family) => storageService.insert(STORAGE_KEYS.FAMILIES, family),

  // Phase 2: GET /api/family-members
  getFamilyMembers: () => storageService.getAll(STORAGE_KEYS.FAMILY_MEMBERS),
  saveFamilyMember: (member) => storageService.insert(STORAGE_KEYS.FAMILY_MEMBERS, member),
  deleteFamilyMember: (id) => storageService.delete(STORAGE_KEYS.FAMILY_MEMBERS, id),

  // Phase 2: GET /api/patients
  getPatients: () => storageService.getAll(STORAGE_KEYS.PATIENTS),
  updatePatient: (id, updates) => storageService.update(STORAGE_KEYS.PATIENTS, id, updates),

  // Phase 2: GET /api/medications, POST /api/medications, PUT /api/medications/:id, DELETE
  getMedications: () => storageService.getAll(STORAGE_KEYS.MEDICATIONS),
  saveMedication: (med) => storageService.insert(STORAGE_KEYS.MEDICATIONS, med),
  updateMedication: (id, updates) => storageService.update(STORAGE_KEYS.MEDICATIONS, id, updates),
  deleteMedication: (id) => storageService.delete(STORAGE_KEYS.MEDICATIONS, id),

  // Phase 2: GET /api/reminders
  getReminders: () => storageService.getAll(STORAGE_KEYS.REMINDERS),
  saveReminder: (reminder) => storageService.insert(STORAGE_KEYS.REMINDERS, reminder),
  updateReminder: (id, updates) => storageService.update(STORAGE_KEYS.REMINDERS, id, updates),

  // Phase 2: GET /api/care-tasks
  getCareTasks: () => storageService.getAll(STORAGE_KEYS.CARE_TASKS),
  saveCareTask: (task) => storageService.insert(STORAGE_KEYS.CARE_TASKS, task),
  updateCareTask: (id, updates) => storageService.update(STORAGE_KEYS.CARE_TASKS, id, updates),
  deleteCareTask: (id) => storageService.delete(STORAGE_KEYS.CARE_TASKS, id),

  // Phase 2: GET /api/appointments
  getAppointments: () => storageService.getAll(STORAGE_KEYS.APPOINTMENTS),
  saveAppointment: (appointment) => storageService.insert(STORAGE_KEYS.APPOINTMENTS, appointment),
  updateAppointment: (id, updates) => storageService.update(STORAGE_KEYS.APPOINTMENTS, id, updates),
  deleteAppointment: (id) => storageService.delete(STORAGE_KEYS.APPOINTMENTS, id),

  // Phase 2: GET /api/documents
  getDocuments: () => storageService.getAll(STORAGE_KEYS.DOCUMENTS),
  saveDocument: (doc) => storageService.insert(STORAGE_KEYS.DOCUMENTS, doc),
  deleteDocument: (id) => storageService.delete(STORAGE_KEYS.DOCUMENTS, id),

  // Phase 2: GET /api/adherence-logs, POST /api/adherence-logs
  getAdherenceLogs: () => storageService.getAll(STORAGE_KEYS.ADHERENCE_LOGS),
  saveAdherenceLog: (log) => storageService.insert(STORAGE_KEYS.ADHERENCE_LOGS, log),

  // Phase 2: GET /api/settings
  getSettings: () => {
    const s = getItem(STORAGE_KEYS.SETTINGS, null);
    return s || initialSettings;
  },
  updateSettings: (updates) => {
    const current = storageService.getSettings();
    const merged = { ...current, ...updates };
    setItem(STORAGE_KEYS.SETTINGS, merged);
    return merged;
  },

  // Session
  getSessionUser: () => getItem(STORAGE_KEYS.SESSION, null),
  setSessionUser: (user) => setItem(STORAGE_KEYS.SESSION, user),
  clearSessionUser: () => localStorage.removeItem(STORAGE_KEYS.SESSION),

  // Reset helper for testing/evaluating
  resetAll: () => {
    initializeStorage(true);
    return true;
  }
};

export { STORAGE_KEYS };
export default storageService;
