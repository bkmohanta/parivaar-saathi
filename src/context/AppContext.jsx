// Implements FR-01 to FR-10 (Global Application Context & State Provider)
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { initializeStorage, storageService } from '../services/storageService.js';
import { authController, canPerform as rbacCanPerform } from '../controllers/authController.js';
import { familyController } from '../controllers/familyController.js';
import { medicationController } from '../controllers/medicationController.js';
import { reminderController } from '../controllers/reminderController.js';
import { taskController } from '../controllers/taskController.js';
import { appointmentController } from '../controllers/appointmentController.js';
import { documentController } from '../controllers/documentController.js';
import { settingsController } from '../controllers/settingsController.js';
import { notificationService } from '../services/notificationService.js';
import { generateId } from '../utils/generateId.js';

export const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  // Ensure storage is seeded
  initializeStorage();

  const [currentUser, setCurrentUser] = useState(() => authController.getCurrentUser());
  const [users, setUsers] = useState(() => storageService.getUsers());
  const [family, setFamily] = useState(() => storageService.getFamilies()[0] || null);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [patient, setPatient] = useState(() => storageService.getPatients()[0] || null);
  const [medications, setMedications] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [adherenceLogs, setAdherenceLogs] = useState([]);
  const [settings, setSettings] = useState(() => settingsController.getSettings());
  const [toasts, setToasts] = useState([]);

  // Toast notification helper
  const addToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = generateId();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Reload all reactive collections from storage
  const refreshData = useCallback(() => {
    const fam = storageService.getFamilies()[0] || null;
    setFamily(fam);
    setUsers(storageService.getUsers());

    if (fam) {
      setFamilyMembers(familyController.getFamilyMembers(fam.id));
    }

    const pat = storageService.getPatients()[0] || null;
    setPatient(pat);

    if (pat) {
      setMedications(medicationController.getMedications(pat.id));
      setReminders(reminderController.getAllReminders());
      setAppointments(appointmentController.getAppointments(pat.id));
      setDocuments(documentController.getDocuments(pat.id));
    }

    setTasks(taskController.getTasks());
    setAdherenceLogs(storageService.getAdherenceLogs());
    setSettings(settingsController.getSettings());
  }, []);

  // Initialize on mount
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Apply the dark/light theme to the whole app whenever settings.theme changes
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings?.theme === 'dark');
  }, [settings?.theme]);

  // Sync current user session
  const login = async (email, password) => {
    try {
      const user = await authController.login(email, password);
      setCurrentUser(user);
      refreshData();
      addToast(`Welcome back, ${user.name}! Logged in as ${user.role}.`, 'success');
      return user;
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  const register = async (userData) => {
    try {
      const user = await authController.register(userData);
      setCurrentUser(user);
      refreshData();
      addToast(`Account created for ${user.name} (${user.role}).`, 'success');
      return user;
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  const logout = () => {
    authController.logout();
    setCurrentUser(null);
    addToast('You have been logged out.', 'info');
  };

  const switchUser = (userId) => {
    const user = authController.switchUserById(userId);
    if (user) {
      setCurrentUser(user);
      refreshData();
      addToast(`Switched active user to ${user.name} (${user.role.toUpperCase()})`, 'info');
    }
  };

  // RBAC Permission check bound to active user
  const canPerform = useCallback(
    (action) => {
      return rbacCanPerform(currentUser, action);
    },
    [currentUser]
  );

  // --- ACTIONS ---

  // Family actions
  const addFamilyMember = (data) => {
    try {
      familyController.addMemberToFamily(currentUser, {
        familyId: family.id,
        ...data
      });
      refreshData();
      addToast(`Added ${data.name} to the Family Circle.`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  const removeFamilyMember = (memberId) => {
    try {
      familyController.removeMemberFromFamily(currentUser, memberId, family.id);
      refreshData();
      addToast('Family member removed.', 'info');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  // Patient Profile actions
  const updatePatientProfile = (profileData) => {
    try {
      if (!canPerform('editPatientProfile')) {
        throw new Error('Unauthorized: Only admins and caregivers can edit the patient profile.');
      }
      storageService.updatePatient(patient.id, {
        profile: {
          ...patient.profile,
          ...profileData
        }
      });
      refreshData();
      addToast('Patient medical profile updated successfully.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  // Medication actions
  const addMedication = (medData) => {
    try {
      medicationController.addMedication(currentUser, {
        ...medData,
        patient_id: patient.id
      });
      refreshData();
      addToast(`Medication ${medData.name} added to schedule.`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  const updateMedication = (id, updates) => {
    try {
      medicationController.updateMedication(currentUser, id, updates);
      refreshData();
      addToast('Medication updated.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  const deleteMedication = (id) => {
    try {
      medicationController.deleteMedication(currentUser, id);
      refreshData();
      addToast('Medication removed from active schedule.', 'info');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  // Reminder & Adherence actions
  const recordAdherence = (reminderId, result, notes = '') => {
    try {
      const outcome = reminderController.recordAdherence(currentUser, reminderId, result, notes);
      refreshData();

      if (result === 'taken') {
        notificationService.playChime();
        addToast('Dose confirmed as TAKEN. Adherence log updated.', 'success');
      } else {
        addToast('Dose marked as SKIPPED. Logged in adherence history.', 'warning');
      }

      return outcome;
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  // Care Task actions
  const createTask = (taskData) => {
    try {
      taskController.createTask(currentUser, {
        ...taskData,
        patient_id: patient.id
      });
      refreshData();
      addToast(`Care task "${taskData.title}" created.`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  const updateTask = (id, updates) => {
    try {
      taskController.updateTask(currentUser, id, updates);
      refreshData();
      addToast('Task updated.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  const cycleTaskStatus = (id) => {
    try {
      taskController.cycleTaskStatus(currentUser, id);
      refreshData();
      addToast('Task status updated.', 'info');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  const deleteTask = (id) => {
    try {
      taskController.deleteTask(currentUser, id);
      refreshData();
      addToast('Care task deleted.', 'info');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  // Appointment actions
  const createAppointment = (aptData) => {
    try {
      appointmentController.createAppointment(currentUser, {
        ...aptData,
        patient_id: patient.id
      });
      refreshData();
      addToast(`Appointment with ${aptData.doctor} scheduled.`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  const updateAppointment = (id, updates) => {
    try {
      appointmentController.updateAppointment(currentUser, id, updates);
      refreshData();
      addToast('Appointment updated.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  const deleteAppointment = (id) => {
    try {
      appointmentController.deleteAppointment(currentUser, id);
      refreshData();
      addToast('Appointment record removed.', 'info');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  // Document actions
  const uploadDocument = (docData) => {
    try {
      documentController.uploadDocument(currentUser, {
        ...docData,
        patient_id: patient.id
      });
      refreshData();
      addToast(`Document "${docData.title}" stored in repository.`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  const deleteDocument = (id) => {
    try {
      documentController.deleteDocument(currentUser, id);
      refreshData();
      addToast('Document deleted.', 'info');
    } catch (err) {
      addToast(err.message, 'error');
      throw err;
    }
  };

  // Settings & Reset actions
  const updateSettings = (updates) => {
    const updated = settingsController.updateSettings(updates);
    setSettings(updated);
    addToast('Preferences saved.', 'success');
  };

  const resetDemoData = () => {
    settingsController.resetDemoData();
    const defaultUser = storageService.getUsers()[0];
    setCurrentUser(defaultUser);
    refreshData();
    addToast('All seed records reset to initial state.', 'info');
  };

  const value = {
    currentUser,
    users,
    family,
    familyMembers,
    patient,
    medications,
    reminders,
    tasks,
    appointments,
    documents,
    adherenceLogs,
    settings,
    toasts,
    canPerform,
    login,
    register,
    logout,
    switchUser,
    addToast,
    removeToast,
    refreshData,
    addFamilyMember,
    removeFamilyMember,
    updatePatientProfile,
    addMedication,
    updateMedication,
    deleteMedication,
    recordAdherence,
    createTask,
    updateTask,
    cycleTaskStatus,
    deleteTask,
    createAppointment,
    updateAppointment,
    deleteAppointment,
    uploadDocument,
    deleteDocument,
    updateSettings,
    resetDemoData
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppContext;
