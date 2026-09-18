// Implements System Settings Controller
/**
 * SETTINGS CONTROLLER
 * Manages user preferences and academic demo data reset.
 */

import { storageService } from '../services/storageService.js';

export const settingsController = {
  getSettings: () => {
    return storageService.getSettings();
  },

  updateSettings: (updates) => {
    return storageService.updateSettings(updates);
  },

  resetDemoData: () => {
    return storageService.resetAll();
  }
};

export default settingsController;
