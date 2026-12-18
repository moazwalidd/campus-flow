import { useMemo, useState } from 'react';
import PageHeader from '../components/common/PageHeader.jsx';
import Icon from '../components/common/Icon.jsx';
import Modal from '../components/common/Modal.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import { EmptyState, ErrorMessage, Loading } from '../components/common/StateViews.jsx';
import CourseCard from '../components/courses/CourseCard.jsx';
import CourseForm from '../components/courses/CourseForm.jsx';
import useFetch from '../hooks/useFetch.js';
import { useToast } from '../context/ToastContext.jsx';
import { createCourse, deleteCourse, getCourses, updateCourse } from '../api/coursesApi.js';
import { getTasks } from '../api/tasksApi.js';

export default function CoursesList() {
  const { data: courses, setData: setCourses, loading, error, refetch } = useFetch(getCourses);
  const {
    data: tasks,
    setData: setTasks,
    loading: tasksLoading,
    error: tasksError,
    refetch: refetchTasks,
  } = useFetch(getTasks);
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('name');
  const [form, setForm] = useState({ open: false, course: null }); // add / edit modal
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // { courseId: { total, done } } -> used for the progress on each card
  const taskStats = useMemo(() => {
    const stats = {};
    (tasks || []).forEach((task) => {
      const key = String(task.courseId);
      if (!stats[key]) stats[key] = { total: 0, done: 0 };
      stats[key].total += 1;
      if (task.status === 'Completed') stats[key].done += 1;
    });
    return stats;
  }, [tasks]);

  // Search + sort (computed from state, never stored separately)
  const visibleCourses = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = (courses || []).filter(
      (course) =>
        !query ||
        course.name.toLowerCase().includes(query) ||
        course.code.toLowerCase().includes(query) ||
        course.instructor.toLowerCase().includes(query)
    );
    return [...filtered].sort((a, b) => {
      if (sort === 'code') return a.code.localeCompare(b.code);
      if (sort === 'tasks') return (taskStats[b.id]?.total || 0) - (taskStats[a.id]?.total || 0);
      return a.name.localeCompare(b.name);
    });
  }, [courses, search, sort, taskStats]);

  const openAddForm = () => setForm({ open: true, course: null });
  const openEditForm = (course) => setForm({ open: true, course });
  const closeForm = () => {
    if (!saving) setForm({ open: false, course: null });
  };

  async function handleSave(values) {
    setSaving(true);
    try {
      if (form.course) {
        const updated = await updateCourse(form.course.id, values);
        setCourses((current) => current.map((c) => (c.id === updated.id ? updated : c)));
        showToast('Course updated successfully');
      } else {
        const created = await createCourse(values);
        setCourses((current) => [...current, created]);
        showToast('Course added successfully');
      }
      setForm({ open: false, course: null });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteCourse(courseToDelete.id);
      setCourses((current) => current.filter((c) => c.id !== courseToDelete.id));
      setTasks((current) => current.filter((t) => String(t.courseId) !== String(courseToDelete.id)));
      showToast(`"${courseToDelete.name}" was deleted`);
      setCourseToDelete(null);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  }

  let content;
  if (loading || tasksLoading) {
    content = <Loading text="Loading courses..." />;
  } else if (error || tasksError) {
    content = (
      <ErrorMessage
        message={(error || tasksError).message}
        onRetry={() => {
          refetch();
          refetchTasks();
        }}
      />
    );
  } else if (courses.length === 0) {
    content = (
      <EmptyState
        icon="book"
        title="No courses yet"
        message="Add your first course to start organizing your tasks."
        action={
          <button className="btn btn-primary" onClick={openAddForm}>
            <Icon name="plus" size={16} /> Add course
          </button>
        }
      />
    );
  } else {
    content = (
      <>
        <div className="toolbar">
          <div className="search-box">
            <Icon name="search" size={16} />
            <input
              className="input"
              type="search"
              placeholder="Search by name, code or instructor..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select className="input" value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort courses">
            <option value="name">Sort by name</option>
            <option value="code">Sort by code</option>
            <option value="tasks">Most tasks first</option>
          </select>
        </div>

        {visibleCourses.length === 0 ? (
          <EmptyState
            icon="search"
            title="No matching courses"
            message={`No course matches "${search}".`}
            action={
              <button className="btn btn-secondary" onClick={() => setSearch('')}>
                Clear search
              </button>
            }
          />
        ) : (
          <div className="courses-grid">
            {visibleCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                taskCount={taskStats[course.id]?.total}
                completedCount={taskStats[course.id]?.done}
                onEdit={openEditForm}
                onDelete={setCourseToDelete}
              />
            ))}
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Courses"
        subtitle="All the courses you're taking this term."
        actions={
          <button className="btn btn-primary" onClick={openAddForm}>
            <Icon name="plus" size={16} /> Add course
          </button>
        }
      />

      {content}

      <Modal isOpen={form.open} title={form.course ? 'Edit course' : 'Add new course'} onClose={closeForm}>
        <CourseForm
          key={form.course?.id ?? 'new'}
          initialValues={form.course}
          onSubmit={handleSave}
          onCancel={closeForm}
          submitting={saving}
        />
      </Modal>

      <ConfirmModal
        isOpen={Boolean(courseToDelete)}
        title="Delete course?"
        message={
          courseToDelete && (
            <>
              This will permanently delete <strong>{courseToDelete.name}</strong> and its{' '}
              {taskStats[courseToDelete.id]?.total || 0} task(s). This can't be undone.
            </>
          )
        }
        onConfirm={handleDelete}
        onCancel={() => setCourseToDelete(null)}
        loading={deleting}
      />
    </>
  );
}
