import api from './axios';

// GET all courses
export const getCourses = () => api.get('/courses').then((res) => res.data);

// GET one course by id
export const getCourse = (id) => api.get(`/courses/${id}`).then((res) => res.data);

// POST a new course
export const createCourse = (course) => api.post('/courses', course).then((res) => res.data);

// PUT (replace) an existing course
export const updateCourse = (id, course) =>
  api.put(`/courses/${id}`, course).then((res) => res.data);

// DELETE a course and its tasks, so no task is left pointing to a missing course
export async function deleteCourse(id) {
  const { data: courseTasks } = await api.get('/tasks', { params: { courseId: id } });
  await Promise.all(courseTasks.map((task) => api.delete(`/tasks/${task.id}`)));
  await api.delete(`/courses/${id}`);
}
