import { useEffect, useRef, useState } from 'react';
import FormField from '../common/FormField.jsx';
import { ACADEMIC_YEARS } from '../../utils/constants.js';

export default function ProfileForm({ initialValues, onSubmit, onCancel, submitting }) {
  const [values, setValues] = useState({
    name: initialValues.name ?? '',
    email: initialValues.email ?? '',
    university: initialValues.university ?? '',
    major: initialValues.major ?? '',
    academicYear: initialValues.academicYear ?? '',
    bio: initialValues.bio ?? '',
  });
  const [errors, setErrors] = useState({});
  const nameInputRef = useRef(null);

  // useRef: focus the name input when edit mode starts
  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const newErrors = {};
    if (!values.name.trim()) newErrors.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) newErrors.email = 'Enter a valid email';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    onSubmit({
      ...values,
      name: values.name.trim(),
      email: values.email.trim(),
      university: values.university.trim(),
      major: values.major.trim(),
      bio: values.bio.trim(),
    });
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <FormField label="Full name" error={errors.name} required>
          <input ref={nameInputRef} name="name" value={values.name} onChange={handleChange} />
        </FormField>
        <FormField label="Email" error={errors.email} required>
          <input type="email" name="email" value={values.email} onChange={handleChange} />
        </FormField>
      </div>
      <div className="form-row">
        <FormField label="University / Faculty">
          <input name="university" value={values.university} onChange={handleChange} />
        </FormField>
        <FormField label="Major">
          <input name="major" value={values.major} onChange={handleChange} />
        </FormField>
      </div>
      <FormField label="Academic year">
        <select name="academicYear" value={values.academicYear} onChange={handleChange}>
          <option value="">Select year</option>
          {ACADEMIC_YEARS.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </FormField>
      <FormField label="Bio">
        <textarea name="bio" rows="3" value={values.bio} onChange={handleChange} />
      </FormField>
      <div className="modal-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : 'Save profile'}
        </button>
      </div>
    </form>
  );
}
