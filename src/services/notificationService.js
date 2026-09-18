// Implements FR-05 (Medication Notification Service)
/**
 * NOTIFICATION SERVICE
 * Manages audio chime alerts and browser notifications for medication schedules.
 */

export const notificationService = {
  /**
   * Request browser notification permissions
   */
  requestPermission: async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  },

  /**
   * Dispatches a notification if permissions are granted
   */
  sendReminderNotification: (medicationName, dosage, timing) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Parivaar Saathi — Medication Reminder', {
        body: `Time for ${medicationName} (${dosage}) - ${timing}`,
        icon: '/favicon.ico'
      });
    }

    // Play subtle audio chime using Web Audio API
    notificationService.playChime();
  },

  /**
   * Generates a soft double-chime using the browser's Web Audio API (no external audio assets needed)
   */
  playChime: () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      const playTone = (freq, delay, duration) => {
        setTimeout(() => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.1, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + duration);
        }, delay);
      };

      // Soft pleasant two-tone hospital chime
      playTone(523.25, 0, 0.3);    // C5
      playTone(659.25, 180, 0.4);  // E5
    } catch {
      // Audio context might be restricted before user interaction
    }
  }
};

export default notificationService;
