// Implements FR-04, FR-05, FR-06, FR-07 (Date & Time Formatting for Healthcare)

/**
 * Formats date string into readable clinical format: DD MMM YYYY (e.g. 17 Sep 2026)
 */
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(date);
};

/**
 * Formats time string or Date into 12-hour AM/PM format (e.g. 08:30 AM)
 */
export const formatTime = (timeOrDateString) => {
  if (!timeOrDateString) return 'N/A';
  // If it's already HH:MM format
  if (/^\d{2}:\d{2}$/.test(timeOrDateString)) {
    const [hours, minutes] = timeOrDateString.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const h = hours % 12 || 12;
    return `${String(h).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
  }
  const date = new Date(timeOrDateString);
  if (isNaN(date.getTime())) return timeOrDateString;
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(date);
};

/**
 * Checks if a date string is today
 */
export const isToday = (dateString) => {
  if (!dateString) return false;
  const target = new Date(dateString);
  const now = new Date();
  return (
    target.getDate() === now.getDate() &&
    target.getMonth() === now.getMonth() &&
    target.getFullYear() === now.getFullYear()
  );
};

/**
 * Returns today's ISO date string (YYYY-MM-DD)
 */
export const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Checks if a date/time is in the past
 */
export const isPast = (dateString) => {
  if (!dateString) return false;
  return new Date(dateString).getTime() < Date.now();
};

/**
 * Formats relative date: "Today", "Tomorrow", "Yesterday", or formatted date
 */
export const formatRelativeDate = (dateString) => {
  if (!dateString) return 'N/A';
  const target = new Date(dateString);
  const now = new Date();

  // Reset hours to compare calendar days
  const targetDay = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const todayDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const diffDays = Math.round((targetDay - todayDay) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays > 1 && diffDays < 7) return `In ${diffDays} days`;
  return formatDate(dateString);
};
