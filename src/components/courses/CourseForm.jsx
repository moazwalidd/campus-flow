import { useEffect, useRef, useState } from 'react';
import FormField from '../common/FormField.jsx';

const emptyCourse = { name: '', code: '', instructor: '', description: '' };

// Used for both "Add course" and "Edit course" (initialValues decides which)
export default function CourseForm({ initialValues, onSubmit, onCancel, submitting }) {
  const [values, setValues] = useState({ ...emptyCourse, ...initialValues });
  const [errors, setErrors] = useState({});
  const nameInputRef = useRef(null);
  const isEdit = Boolean(initialValues?.id);

  // useRef: focus the first input automatically when the form opens
  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function validate() {
    const newErrors = {};
    if (!values.name.trim()) newErrors.name = 'Course name is required';
    if (!values.code.trim()) newErrors.code = 'Course code is required';
    if (!values.instructor.trim()) newErrors.instructor = 'Instructor is required';
    return newErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    onSubmit({
      name: values.name.trim(),
      code: values.code.trim().toUpperCase(),
      instructor: values.instructor.trim(),
      description: values.description.trim(),
    });
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <FormField label="Course name" error={errors.name} required>
        <input
          ref={nameInputRef}
          name="name"
          value={values.name}
          onChange={handleChange}
          placeholder="e.g. Human-Computer Interaction"
        />
      </FormField>

      <div className="form-row">
        <FormField label="Course code" error={errors.code} required>
          <input name="code" value={values.code} onChange={handleChange} placeholder="e.g. CS401" />
        </FormField>
        <FormField label="Instructor" error={errors.instructor} required>
          <input name="instructor" value={values.instructor} onChange={handleChange} placeholder="e.g. Dr. Sara" />
        </FormField>
      </div>

      <FormField label="Description">
        <textarea
          name="description"
          rows="3"
          value={values.description}
          onChange={handleChange}
          placeholder="What is this course about?"
        />
      </FormField>

      <div className="modal-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Add course'}
        </button>
      </div>
    </form>
  );
}
