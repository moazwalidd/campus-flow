export const STATUSES = ['To Do', 'In Progress', 'Completed'];

export const PRIORITIES = ['Low', 'Medium', 'High'];

// Used to sort by priority (a higher number means more important)
export const PRIORITY_ORDER = { Low: 1, Medium: 2, High: 3 };

export const SORT_OPTIONS = [
  { value: 'due-asc', label: 'Due date: soonest first' },
  { value: 'due-desc', label: 'Due date: latest first' },
  { value: 'priority-desc', label: 'Priority: high to low' },
  { value: 'priority-asc', label: 'Priority: low to high' },
];

export const ACADEMIC_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
