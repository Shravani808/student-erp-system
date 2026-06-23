import { useEffect, useState } from 'react';
import './StudentForm.css';

const EMPTY_FORM = {
  student_id: '',
  name: '',
  email: '',
  course: '',
  year: '',
  phone: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\d{10}$/;

function validateField(name, value, form) {
  switch (name) {
    case 'student_id':
      if (!value.trim()) return 'Student ID is required';
      return '';
    case 'name':
      if (!value.trim()) return 'Name is required';
      return '';
    case 'course':
      if (!value.trim()) return 'Course is required';
      return '';
    case 'year':
      if (!value) return 'Year is required';
      if (!Number.isInteger(Number(value)) || Number(value) < 1 || Number(value) > 4) {
        return 'Year must be between 1 and 4';
      }
      return '';
    case 'email':
      if (value.trim() && !EMAIL_REGEX.test(value.trim())) {
        return 'Enter a valid email address';
      }
      return '';
    case 'phone':
      if (value.trim() && !PHONE_REGEX.test(value.trim())) {
        return 'Phone must be exactly 10 digits';
      }
      return '';
    default:
      return '';
  }
}

function validateAll(form) {
  const fieldErrors = {};
  Object.keys(EMPTY_FORM).forEach((key) => {
    const message = validateField(key, form[key], form);
    if (message) fieldErrors[key] = message;
  });
  return fieldErrors;
}

function StudentForm({ mode, initialData, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setForm({
        student_id: initialData.student_id || '',
        name: initialData.name || '',
        email: initialData.email || '',
        course: initialData.course || '',
        year: String(initialData.year ?? ''),
        phone: initialData.phone || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setFieldErrors({});
  }, [mode, initialData]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value, { ...form, [name]: value }),
      }));
    }
  }

  function handleBlur(event) {
    const { name, value } = event.target;
    const message = validateField(name, value, form);
    setFieldErrors((prev) => ({ ...prev, [name]: message }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const errors = validateAll(form);
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) return;

    onSubmit({
      student_id: form.student_id.trim(),
      name: form.name.trim(),
      email: form.email.trim() || null,
      course: form.course.trim(),
      year: Number(form.year),
      phone: form.phone.trim() || null,
    });
  }

  return (
    <div className="form-overlay">
      <div className="form-modal">
        <h2 className="form-title">
          {mode === 'edit' ? 'Edit Student' : 'Add Student'}
        </h2>

        <form className="student-form" onSubmit={handleSubmit} noValidate>
          <label className="form-label">
            Student ID *
            <input
              type="text"
              name="student_id"
              className={`form-input ${fieldErrors.student_id ? 'form-input-error' : ''}`}
              value={form.student_id}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="STU-001"
            />
            {fieldErrors.student_id && (
              <span className="field-error">{fieldErrors.student_id}</span>
            )}
          </label>

          <label className="form-label">
            Name *
            <input
              type="text"
              name="name"
              className={`form-input ${fieldErrors.name ? 'form-input-error' : ''}`}
              value={form.name}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Full name"
            />
            {fieldErrors.name && (
              <span className="field-error">{fieldErrors.name}</span>
            )}
          </label>

          <label className="form-label">
            Email
            <input
              type="email"
              name="email"
              className={`form-input ${fieldErrors.email ? 'form-input-error' : ''}`}
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="student@example.com"
            />
            {fieldErrors.email && (
              <span className="field-error">{fieldErrors.email}</span>
            )}
          </label>

          <label className="form-label">
            Course *
            <input
              type="text"
              name="course"
              className={`form-input ${fieldErrors.course ? 'form-input-error' : ''}`}
              value={form.course}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Computer Science"
            />
            {fieldErrors.course && (
              <span className="field-error">{fieldErrors.course}</span>
            )}
          </label>

          <label className="form-label">
            Year *
            <input
              type="number"
              name="year"
              className={`form-input ${fieldErrors.year ? 'form-input-error' : ''}`}
              value={form.year}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="1"
              min="1"
              max="4"
            />
            {fieldErrors.year && (
              <span className="field-error">{fieldErrors.year}</span>
            )}
          </label>

          <label className="form-label">
            Phone
            <input
              type="text"
              name="phone"
              className={`form-input ${fieldErrors.phone ? 'form-input-error' : ''}`}
              value={form.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="9876543210"
              maxLength="10"
            />
            {fieldErrors.phone && (
              <span className="field-error">{fieldErrors.phone}</span>
            )}
          </label>

          <div className="form-actions">
            <button
              type="button"
              className="form-btn form-btn-cancel"
              onClick={onCancel}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="form-btn form-btn-submit"
              disabled={submitting}
            >
              {submitting
                ? 'Saving...'
                : mode === 'edit'
                  ? 'Update Student'
                  : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default StudentForm;
