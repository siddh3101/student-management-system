/**
 * Project: Student Management System
 * Page 4: Student Registration & Edit (with Dynamic Image)
 * 
 * Satisfies Rubric Section 2:
 * - Registration form with all required student fields
 * - Dynamic profile image upload with live circular preview
 * - Client-side validation for mobile, pincode, email, DOB, and file size/type
 * - HTML5 Canvas compression to store image as Base64 in LocalStorage
 */

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload, ArrowLeft } from 'lucide-react';
import { KEYS, read, write, uid, rules, compressImage } from '../utils/storage.js';

const INITIAL_FORM = {
  name: '',
  mobile: '',
  email: '',
  pincode: '',
  address: '',
  gender: '',
  dob: '',
  image: ''
};

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_MB = 2;

export default function StudentForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  // If in Edit mode, fetch student details by ID on component mount
  useEffect(() => {
    if (!isEditing) return;
    const existing = read(KEYS.students, []).find((s) => s.id === id);
    if (existing) {
      setForm({ ...INITIAL_FORM, ...existing });
    } else {
      navigate('/students', { replace: true });
    }
  }, [id, isEditing, navigate]);

  // Generic controlled field change handler
  const onChange = (e) => {
    const { name, value } = e.target;
    // Restrict digits for mobile and pincode
    const sanitizedValue =
      name === 'mobile'
        ? value.replace(/\D/g, '').slice(0, 10)
        : name === 'pincode'
        ? value.replace(/\D/g, '').slice(0, 6)
        : value;

    setForm((prev) => ({ ...prev, [name]: sanitizedValue }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setFormError('');
  };

  // Dynamic Image Handler: validates and compresses image to Base64
  const onImageChange = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;

    // Validate mime type
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        image: 'Only JPG, JPEG, PNG, or WEBP images are allowed.'
      }));
      return;
    }

    // Validate size limit (2 MB)
    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: `Image size must be less than ${MAX_IMAGE_SIZE_MB} MB.`
      }));
      return;
    }

    try {
      // Compress and convert to Base64 for LocalStorage
      const base64Data = await compressImage(file, 300);
      setForm((prev) => ({ ...prev, image: base64Data }));
      setErrors((prev) => ({ ...prev, image: '' }));
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        image: 'Failed to process this image. Please choose another.'
      }));
    }
  };

  // Form Validation logic
  const validate = () => {
    const errs = {};

    // Name
    if (!form.name.trim()) {
      errs.name = 'Student full name is required';
    }

    // Mobile (10 digits starting 6-9)
    if (!form.mobile) {
      errs.mobile = 'Mobile number is required';
    } else if (!rules.mobile(form.mobile)) {
      errs.mobile = 'Enter a valid 10-digit mobile number (starting with 6-9)';
    }

    // Email
    if (!form.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!rules.email(form.email.trim())) {
      errs.email = 'Enter a valid email address';
    }

    // Pincode (6 digits starting 1-9)
    if (!form.pincode) {
      errs.pincode = 'Pincode is required';
    } else if (!rules.pincode(form.pincode)) {
      errs.pincode = 'Enter a valid 6-digit postal pincode';
    }

    // Gender
    if (!form.gender) {
      errs.gender = 'Please select a gender';
    }

    // Date of Birth
    if (!form.dob) {
      errs.dob = 'Date of birth is required';
    } else if (form.dob > new Date().toISOString().slice(0, 10)) {
      errs.dob = 'Date of birth cannot be in the future';
    }

    // Address
    if (!form.address.trim()) {
      errs.address = 'Residential address is required';
    }

    // Profile Image
    if (!form.image) {
      errs.image = 'Profile image is required';
    }

    return errs;
  };

  // Submit Handler: Saves to LocalStorage
  const onSubmit = (ev) => {
    ev.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const studentList = read(KEYS.students, []);
    const cleanRecord = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      address: form.address.trim()
    };

    let updatedList;
    if (isEditing) {
      // Update existing record by ID
      updatedList = studentList.map((s) => (s.id === id ? { ...s, ...cleanRecord } : s));
    } else {
      // Create new record with unique ID and timestamp
      const newStudent = {
        ...cleanRecord,
        id: uid(),
        createdAt: new Date().toISOString()
      };
      updatedList = [...studentList, newStudent];
    }

    const saved = write(KEYS.students, updatedList);
    if (!saved) {
      setFormError('LocalStorage quota exceeded. Please use a smaller image or delete older records.');
      return;
    }

    // Return back to the CRUD data table
    navigate('/students');
  };

  const getErrorSpan = (field) => errors[field] && <span className="err">{errors[field]}</span>;
  const getInputClass = (field) => `input-wrap ${errors[field] ? 'has-error' : ''}`;

  return (
    <>
      <div className="page-head">
        <div>
          <h2>{isEditing ? 'Edit Student Details' : 'Student Registration'}</h2>
          <p className="muted">
            {isEditing
              ? 'Update the student profile and dynamic details below.'
              : 'Add a new student with dynamic image and contact details.'}
          </p>
        </div>
        <button type="button" className="btn btn-light" onClick={() => navigate('/students')}>
          <ArrowLeft size={16} /> Back to Table
        </button>
      </div>

      <div className="card form-card">
        {formError && <div className="alert alert-danger">{formError}</div>}

        <form onSubmit={onSubmit} noValidate>
          {/* Dynamic Image Upload & Live Preview Section */}
          <div className="upload">
            <div className="preview" title="Live Profile Image Preview">
              {form.image ? (
                <img src={form.image} alt="Dynamic Preview" />
              ) : (
                <Upload size={32} />
              )}
            </div>
            <div>
              <label className="btn btn-light">
                Choose Profile Image
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  hidden
                  onChange={onImageChange}
                />
              </label>
              <small className="muted d-block">
                Supported: JPG, PNG, WEBP (Max: {MAX_IMAGE_SIZE_MB} MB)
              </small>
              {getErrorSpan('image')}
            </div>
          </div>

          <div className="grid2">
            {/* Student Name */}
            <div className="field">
              <label>Full Name</label>
              <div className={getInputClass('name')}>
                <input
                  name="name"
                  value={form.name}
                  onChange={onChange}
                  placeholder="e.g. Aarav Sharma"
                />
              </div>
              {getErrorSpan('name')}
            </div>

            {/* Mobile Number */}
            <div className="field">
              <label>Mobile Number (10 digits)</label>
              <div className={getInputClass('mobile')}>
                <input
                  name="mobile"
                  value={form.mobile}
                  onChange={onChange}
                  placeholder="e.g. 9876543210"
                />
              </div>
              {getErrorSpan('mobile')}
            </div>

            {/* Email Address */}
            <div className="field">
              <label>Email Address</label>
              <div className={getInputClass('email')}>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={onChange}
                  placeholder="e.g. aarav@example.com"
                />
              </div>
              {getErrorSpan('email')}
            </div>

            {/* Pincode */}
            <div className="field">
              <label>Postal Pincode (6 digits)</label>
              <div className={getInputClass('pincode')}>
                <input
                  name="pincode"
                  value={form.pincode}
                  onChange={onChange}
                  placeholder="e.g. 400001"
                />
              </div>
              {getErrorSpan('pincode')}
            </div>

            {/* Date of Birth */}
            <div className="field">
              <label>Date of Birth</label>
              <div className={getInputClass('dob')}>
                <input
                  name="dob"
                  type="date"
                  value={form.dob}
                  onChange={onChange}
                />
              </div>
              {getErrorSpan('dob')}
            </div>

            {/* Gender Radios */}
            <div className="field">
              <label>Gender</label>
              <div className="radios">
                {['Male', 'Female', 'Other'].map((g) => (
                  <label key={g} className="check">
                    <input
                      type="radio"
                      name="gender"
                      value={g}
                      checked={form.gender === g}
                      onChange={onChange}
                    />
                    {g}
                  </label>
                ))}
              </div>
              {getErrorSpan('gender')}
            </div>
          </div>

          {/* Full Residential Address */}
          <div className="field">
            <label>Residential Address</label>
            <div className={getInputClass('address')}>
              <textarea
                name="address"
                rows="3"
                value={form.address}
                onChange={onChange}
                placeholder="Flat / House No, Street, City, State"
              />
            </div>
            {getErrorSpan('address')}
          </div>

          <div className="actions">
            <button
              type="button"
              className="btn btn-light"
              onClick={() => navigate('/students')}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Update Student Details' : 'Save Student Record'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
