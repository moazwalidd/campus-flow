import api from './axios';

const now = () => new Date().toISOString();

// GET tasks (optional params, e.g. { courseId: 2 } -> /tasks?courseId=2)
export const getTasks = (params) => api.get('/tasks', { params }).then((res) => res.data);

// GET one task by id
export const getTask = (id) => api.get(`/tasks/${id}`).then((res) => res.data);

// POST a new task
export const createTask = (task) =>
  api.post('/tasks', { ...task, createdAt: now(), updatedAt: now() }).then((res) => res.data);

// PUT (replace) a whole task
export const updateTask = (id, task) =>
  api.put(`/tasks/${id}`, { ...task, updatedAt: now() }).then((res) => res.data);

// PATCH only the status field
export const updateTaskStatus = (id, status) =>
  api.patch(`/tasks/${id}`, { status, updatedAt: now() }).then((res) => res.data);

// DELETE a task
export const deleteTask = (id) => api.delete(`/tasks/${id}`);
