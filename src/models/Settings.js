// Implements System Settings Model
import { generateId } from '../utils/generateId.js';

/**
 * Settings Model
 * Stores user and portal preferences.
 */
export class Settings {
  constructor({
    id = generateId(),
    user_id = '',
    notifications_enabled = true,
    reminder_sound = true,
    advance_notice_mins = 15,
    theme = 'light'
  } = {}) {
    this.id = id;
    this.user_id = user_id;
    this.notifications_enabled = notifications_enabled;
    this.reminder_sound = reminder_sound;
    this.advance_notice_mins = advance_notice_mins;
    this.theme = theme;
  }

  static fromJSON(json) {
    if (!json) return null;
    return new Settings(json);
  }

  toJSON() {
    return {
      id: this.id,
      user_id: this.user_id,
      notifications_enabled: this.notifications_enabled,
      reminder_sound: this.reminder_sound,
      advance_notice_mins: this.advance_notice_mins,
      theme: this.theme
    };
  }
}

export default Settings;
