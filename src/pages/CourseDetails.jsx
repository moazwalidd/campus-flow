import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader.jsx';
import Icon from '../components/common/Icon.jsx';
import Modal from '../components/common/Modal.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import ProgressBar from '../components/common/ProgressBar.jsx';
import { EmptyState, ErrorMessage, Loading } from '../components/common/StateViews.jsx';
import CourseForm from '../components/courses/CourseForm.jsx';
import TaskForm from '../components/tasks/TaskForm.jsx';
import TaskItem from '../components/tasks/TaskItem.jsx';
import useFetch from '../hooks/useFetch.js';
import { useToast } from '../context/ToastContext.jsx';
import { deleteCourse, getCourse, getCourses, updateCourse } from '../api/coursesApi.js';
import { createTask, deleteTask, getTasks, updateTask, updateTaskStatus } from '../api/tasksApi.js';
import { sortTasks } from '../utils/helpers.js';

export default function CourseDetails() {
  const { id } = useParams(); // dynamic route: /courses/:id
  const navigate = useNavigate();
  const { showToast } = useToast();

  const courseQuery = useFetch(() => getCourse(id), [id]);
  const tasksQuery = useFetch(() => getTasks({ courseId: id }), [id]); // GET /tasks?courseId=id
  const coursesQuery = useFetch(getCourses); // needed for the course dropdown in the task form

  const [editingCourse, setEditingCourse] = useState(false);
  const [taskForm, setTaskForm] = useState({ open: false, task: null });
  const [toDelete, setToDelete] = useState(null); // { type: 'course' | 'task', item }
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (courseQuery.loading || tasksQuery.loading || coursesQuery.loading) {
    return <Loading text="Loading course..." />;
  }

  if (courseQuery.error?.status === 404) {
    return (
      <EmptyState
        icon="book"
        title="Course not found"
        message="This course doesn't exist or was deleted."
        action={
          <Link to="/courses" className="btn btn-primary">
            Back to courses
          </Link>
        }
      />
    );
  }

  const anyError = courseQuery.error || tasksQuery.error || coursesQuery.error;
  if (anyError) {
    return (
      <ErrorMessage
        message={anyError.message}
        onRetry={() => {
          courseQuery.refetch();
          tasksQuery.refetch();
          coursesQuery.refetch();
        }}
      />
    );
  }

  const course = courseQuery.data;
  const tasks = sortTasks(tasksQuery.data, 'due-asc');
  const count = (status) => tasks.filter((t) => t.status === status).length;
  const completed = count('Completed');
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  // ---- Course actions ----
  async function handleCourseSave(values) {
    setSaving(true);
    try {
      const updated = await updateCourse(course.id, values);
      courseQuery.setData(updated);
      setEditingCourse(false);
      showToast('Course updated successfully');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  // ---- Task actions ----
  async function handleTaskSave(values) {
    setSaving(true);
    try {
      if (taskForm.task) {
        const updated = await updateTask(taskForm.task.id, { ...taskForm.task, ...values });
        tasksQuery.setData((current) =>
          String(updated.courseId) === id
            ? current.map((t) => (t.id === updated.id ? updated : t))
            : current.filter((t) => t.id !== updated.id) // moved to another course
        );
        showToast('Task updated successfully');
      } else {
        const created = await createTask(values);
        if (String(created.courseId) === id) tasksQuery.setData((current) => [...current, created]);
        showToast('Task added successfully');
      }
      setTaskForm({ open: false, task: null });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(task, status) {
    try {
      const updated = await updateTaskStatus(task.id, status);
      tasksQuery.setData((current) => current.map((t) => (t.id === updated.id ? updated : t)));
      showToast(`Status changed to "${status}"`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      if (toDelete.type === 'course') {
        await deleteCourse(course.id);
        showToast(`"${course.name}" was deleted`);
        navigate('/courses', { replace: true });
        return;
      }
      await deleteTask(toDelete.item.id);
      tasksQuery.setData((current) => current.filter((t) => t.id !== toDelete.item.id));
      showToast('Task deleted');
      setToDelete(null);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  }

  const closeTaskForm = () => {
    if (!saving) setTaskForm({ open: false, task: null });
  };

  return (
    <>
      <PageHeader
        backTo="/courses"
        backLabel="All courses"
        title={course.name}
        subtitle={`${course.code} · ${course.instructor}`}
        actions={
          <>
            <button className="btn btn-secondary" onClick={() => setEditingCourse(true)}>
              <Icon name="edit" size={16} /> Edit
            </button>
            <button className="btn btn-danger" onClick={() => setToDelete({ type: 'course', item: course })}>
              <Icon name="trash" size={16} /> Delete
            </button>
          </>
        }
      />

      <section className="card">
        <h2 className="card-title">About this course</h2>
        <div className="details-grid">
          <div className="detail-item">
            <span className="detail-label">Course name</span>
            <span className="detail-value">{course.name}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Code</span>
            <span className="detail-value">{course.code}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Instructor</span>
            <span className="detail-value">{course.instructor}</span>
          </div>
        </div>
        <p className="description section-sm">{course.description || 'No description added.'}</p>

        <div className="mini-stats">
          <div className="mini-stat">
            <strong>{tasks.length}</strong>
            <span>Total tasks</span>
          </div>
          <div className="mini-stat">
            <strong>{count('To Do')}</strong>
            <span>To Do</span>
          </div>
          <div className="mini-stat">
            <strong>{count('In Progress')}</strong>
            <span>In Progress</span>
          </div>
          <div className="mini-stat">
            <strong>{completed}</strong>
            <span>Completed</span>
          </div>
        </div>
        <div className="progress-row">
          <span>Course progress</span>
          <span>{progress}%</span>
        </div>
        <ProgressBar value={progress} variant="bar-completed" />
      </section>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Tasks for this course</h2>
          <button className="btn btn-primary" onClick={() => setTaskForm({ open: true, task: null })}>
            <Icon name="plus" size={16} /> Add task
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="card">
            <EmptyState
              icon="check-square"
              title="No tasks for this course"
              message="Add the first assignment, lab or exam for this course."
            />
          </div>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                showCourse={false}
                onStatusChange={handleStatusChange}
                onEdit={(t) => setTaskForm({ open: true, task: t })}
                onDelete={(t) => setToDelete({ type: 'task', item: t })}
              />
            ))}
          </div>
        )}
      </section>

      <Modal isOpen={editingCourse} title="Edit course" onClose={() => !saving && setEditingCourse(false)}>
        <CourseForm
          initialValues={course}
          onSubmit={handleCourseSave}
          onCancel={() => setEditingCourse(false)}
          submitting={saving}
        />
      </Modal>

      <Modal isOpen={taskForm.open} title={taskForm.task ? 'Edit task' : 'Add new task'} onClose={closeTaskForm}>
        <TaskForm
          key={taskForm.task?.id ?? 'new'}
          initialValues={taskForm.task}
          courses={coursesQuery.data}
          defaultCourseId={course.id}
          onSubmit={handleTaskSave}
          onCancel={closeTaskForm}
          submitting={saving}
        />
      </Modal>

      <ConfirmModal
        isOpen={Boolean(toDelete)}
        title={toDelete?.type === 'course' ? 'Delete course?' : 'Delete task?'}
        message={
          toDelete?.type === 'course' ? (
            <>
              This will permanently delete <strong>{course.name}</strong> and its {tasks.length} task(s).
            </>
          ) : (
            <>
              This will permanently delete the task <strong>{toDelete?.item.title}</strong>.
            </>
          )
        }
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
        loading={deleting}
      />
    </>
  );
}
