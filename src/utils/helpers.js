import { PRIORITY_ORDER } from './constants';

// "YYYY-MM-DD" strings are read as local dates (not UTC) to avoid off-by-one days
function toDate(value) {
  if (!value) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
}

export function formatDate(value) {
  const date = toDate(value);
  if (!date || Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Number of days from today until the date (negative = in the past)
export function daysUntil(value) {
  const date = toDate(value);
  if (!date) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  return Math.round((date - today) / 86400000);
}

// Short text + color tone describing how close a task's deadline is
export function getDueInfo(task) {
  if (task.status === 'Completed') return { label: 'Done', tone: 'muted' };
  const days = daysUntil(task.dueDate);
  if (days === null) return { label: 'No due date', tone: 'muted' };
  if (days < 0) return { label: `Overdue by ${-days} day${days === -1 ? '' : 's'}`, tone: 'danger' };
  if (days === 0) return { label: 'Due today', tone: 'warning' };
  if (days === 1) return { label: 'Due tomorrow', tone: 'warning' };
  if (days <= 3) return { label: `Due in ${days} days`, tone: 'warning' };
  return { label: `Due in ${days} days`, tone: 'muted' };
}

export function isOverdue(task) {
  return task.status !== 'Completed' && daysUntil(task.dueDate) < 0;
}

export function timeAgo(value) {
  if (!value) return '';
  const seconds = (Date.now() - new Date(value).getTime()) / 1000;
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return formatDate(value);
}

// Returns a NEW sorted array (never mutates the original state array)
export function sortTasks(tasks, sort) {
  const copy = [...tasks];
  const byDue = (a, b) => (a.dueDate || '').localeCompare(b.dueDate || '');
  switch (sort) {
    case 'due-desc':
      return copy.sort((a, b) => byDue(b, a));
    case 'priority-desc':
      return copy.sort((a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority] || byDue(a, b));
    case 'priority-asc':
      return copy.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || byDue(a, b));
    case 'due-asc':
    default:
      return copy.sort(byDue);
  }
}

// "In Progress" -> "in-progress" (used for CSS class names)
export const toClassName = (text = '') => text.toLowerCase().replace(/\s+/g, '-');

export function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || '?'
  );
}
