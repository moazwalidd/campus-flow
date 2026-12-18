import { Link } from 'react-router-dom';
import Icon from '../common/Icon.jsx';
import ProgressBar from '../common/ProgressBar.jsx';

export default function CourseCard({ course, taskCount = 0, completedCount = 0, onEdit, onDelete }) {
  const progress = taskCount ? Math.round((completedCount / taskCount) * 100) : 0;

  return (
    <article className="card course-card">
      <div className="course-card-top">
        <span className="course-code">{course.code}</span>
        <div className="card-actions">
          <button className="icon-btn" onClick={() => onEdit(course)} aria-label="Edit course" title="Edit">
            <Icon name="edit" size={16} />
          </button>
          <button className="icon-btn danger" onClick={() => onDelete(course)} aria-label="Delete course" title="Delete">
            <Icon name="trash" size={16} />
          </button>
        </div>
      </div>

      <Link to={`/courses/${course.id}`} className="course-name">
        {course.name}
      </Link>
      <p className="course-instructor">
        <Icon name="user" size={14} /> {course.instructor}
      </p>
      <p className="course-desc">{course.description || 'No description added.'}</p>

      <div className="progress-row">
        <span>
          {completedCount}/{taskCount} tasks completed
        </span>
        <span>{progress}%</span>
      </div>
      <ProgressBar value={progress} />

      <Link to={`/courses/${course.id}`} className="card-link">
        View details <Icon name="arrow-right" size={14} />
      </Link>
    </article>
  );
}
