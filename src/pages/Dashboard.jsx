import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader.jsx';
import StatCard from '../components/common/StatCard.jsx';
import ProgressBar from '../components/common/ProgressBar.jsx';
import Icon from '../components/common/Icon.jsx';
import { PriorityBadge, StatusBadge } from '../components/common/Badges.jsx';
import { EmptyState, ErrorMessage, Loading } from '../components/common/StateViews.jsx';
import useFetch from '../hooks/useFetch.js';
import { getCourses } from '../api/coursesApi.js';
import { getTasks } from '../api/tasksApi.js';
import { getProfile } from '../api/profileApi.js';
import { STATUSES } from '../utils/constants.js';
import { daysUntil, formatDate, getDueInfo, isOverdue, timeAgo, toClassName } from '../utils/helpers.js';

export default function Dashboard() {
  const tasksQuery = useFetch(getTasks);
  const coursesQuery = useFetch(getCourses);
  const profileQuery = useFetch(getProfile);

  if (tasksQuery.loading || coursesQuery.loading) return <Loading text="Loading dashboard..." />;

  if (tasksQuery.error || coursesQuery.error) {
    return (
      <ErrorMessage
        message={(tasksQuery.error || coursesQuery.error).message}
        onRetry={() => {
          tasksQuery.refetch();
          coursesQuery.refetch();
        }}
      />
    );
  }

  const tasks = tasksQuery.data;
  const courses = coursesQuery.data;
  const firstName = profileQuery.data?.name?.split(' ')[0];

  const courseName = (id) => courses.find((c) => String(c.id) === String(id))?.name ?? 'Unknown course';

  // ---- Statistics ----
  const countByStatus = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  tasks.forEach((task) => {
    countByStatus[task.status] = (countByStatus[task.status] || 0) + 1;
  });
  const completionRate = tasks.length ? Math.round((countByStatus.Completed / tasks.length) * 100) : 0;
  const overdueCount = tasks.filter(isOverdue).length;

  // Next 5 deadlines (not completed, today or later)
  const upcoming = tasks
    .filter((task) => task.status !== 'Completed' && daysUntil(task.dueDate) >= 0)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  // Last 5 tasks that were created or edited
  const recentlyUpdated = [...tasks]
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, 5);

  return (
    <>
      <PageHeader
        title={`Welcome back${firstName ? `, ${firstName}` : ''} 👋`}
        subtitle="Here's an overview of your courses and tasks."
      />

      <div className="stats-grid">
        <StatCard label="Total courses" value={courses.length} icon="book" tone="primary" to="/courses" />
        <StatCard label="Total tasks" value={tasks.length} icon="check-square" tone="info" to="/tasks" />
        <StatCard label="Completion rate" value={`${completionRate}%`} icon="trend" tone="success" to="/tasks?status=Completed" />
        <StatCard label="Overdue tasks" value={overdueCount} icon="alert" tone="danger" to="/tasks?sort=due-asc" />
      </div>

      <div className="grid-2 section">
        <section className="card">
          <h2 className="card-title">Tasks by status</h2>
          {STATUSES.map((status) => {
            const count = countByStatus[status];
            const percent = tasks.length ? Math.round((count / tasks.length) * 100) : 0;
            return (
              <Link key={status} to={`/tasks?status=${encodeURIComponent(status)}`} className="status-row">
                <StatusBadge status={status} />
                <ProgressBar value={percent} variant={`bar-${toClassName(status)}`} />
                <strong>{count}</strong>
              </Link>
            );
          })}
        </section>

        <section className="card">
          <h2 className="card-title">Quick navigation</h2>
          <div className="quick-nav">
            <Link to="/courses" className="quick-nav-item">
              <Icon name="book" /> <span>Manage courses</span>
            </Link>
            <Link to="/tasks" className="quick-nav-item">
              <Icon name="check-square" /> <span>View all tasks</span>
            </Link>
            <Link to="/tasks?priority=High" className="quick-nav-item">
              <Icon name="alert" /> <span>High priority tasks</span>
            </Link>
            <Link to="/profile" className="quick-nav-item">
              <Icon name="settings" /> <span>Profile & settings</span>
            </Link>
          </div>
        </section>
      </div>

      <div className="grid-2 section">
        <section className="card">
          <h2 className="card-title">
            Upcoming deadlines
            <Link to="/tasks" className="card-link">
              See all
            </Link>
          </h2>
          {upcoming.length === 0 ? (
            <EmptyState icon="calendar" title="No upcoming deadlines" message="You're all caught up!" />
          ) : (
            <ul className="mini-list">
              {upcoming.map((task) => {
                const due = getDueInfo(task);
                return (
                  <li key={task.id} className="mini-item">
                    <div className="mini-item-text">
                      <Link to={`/tasks/${task.id}`} className="mini-item-title">
                        {task.title}
                      </Link>
                      <span className="mini-item-sub">{courseName(task.courseId)}</span>
                    </div>
                    <div className="mini-item-side">
                      <PriorityBadge priority={task.priority} />
                      <span className={`due due-${due.tone}`}>
                        {formatDate(task.dueDate)} · {due.label}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card">
          <h2 className="card-title">Recently updated</h2>
          {recentlyUpdated.length === 0 ? (
            <EmptyState title="No tasks yet" message="Tasks you create or edit will appear here." />
          ) : (
            <ul className="mini-list">
              {recentlyUpdated.map((task) => (
                <li key={task.id} className="mini-item">
                  <div className="mini-item-text">
                    <Link to={`/tasks/${task.id}`} className="mini-item-title">
                      {task.title}
                    </Link>
                    <span className="mini-item-sub">
                      <Icon name="clock" size={12} /> Updated {timeAgo(task.updatedAt)}
                    </span>
                  </div>
                  <StatusBadge status={task.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
