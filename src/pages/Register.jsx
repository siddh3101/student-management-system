/**
 * Project: Student Management System
 * Page 1: Authentication - User Registration Page
 * 
 * Features an aesthetic animated gradient mesh background with floating orbs,
 * real-time validation, password matching, and SHA-256 hashed password storage.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Layers, Image as ImageIcon, ShieldCheck } from 'lucide-react';
import PasswordInput from '../components/PasswordInput.jsx';
import { KEYS, read, write, uid, rules, hashPassword } from '../utils/storage.js';

export default function Register() {
  const navigate = useNavigate();

  // State management for user registration fields
  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    confirm: ''
  });

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  // Controlled input handler with numeric sanitization for mobile
  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'mobile' ? value.replace(/\D/g, '').slice(0, 10) : value
    }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setFormError('');
  };

  // Comprehensive client-side form validation
  const validate = () => {
    const errs = {};

    // 1. Full Name
    if (!form.name.trim()) {
      errs.name = 'Full name is required';
    } else if (form.name.trim().length < 3) {
      errs.name = 'Name must be at least 3 characters long';
    }

    // 2. Email Address
    if (!form.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!rules.email(form.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }

    // 3. 10-digit Mobile Number
    if (!form.mobile) {
      errs.mobile = 'Mobile number is required';
    } else if (!rules.mobile(form.mobile)) {
      errs.mobile = 'Enter a valid 10-digit mobile number (starts with 6-9)';
    }

    // 4. Password validation (minimum 8 characters)
    if (!form.password) {
      errs.password = 'Password is required';
    } else if (form.password.length < 8) {
      errs.password = 'Password must be at least 8 characters long';
    }

    // 5. Password Confirmation matching
    if (!form.confirm) {
      errs.confirm = 'Please confirm your password';
    } else if (form.confirm !== form.password) {
      errs.confirm = 'Passwords do not match';
    }

    return errs;
  };

  // Form submission handler
  const onSubmit = async (ev) => {
    ev.preventDefault();

    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    // Check for duplicate account
    const users = read(KEYS.users, []);
    const normalizedEmail = form.email.trim().toLowerCase();

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      setFormError('An account with this email address already exists.');
      return;
    }

    // Hash the password securely via SHA-256 before persisting
    const hashedPassword = await hashPassword(form.password);

    const newUser = {
      id: uid(),
      name: form.name.trim(),
      email: normalizedEmail,
      mobile: form.mobile,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };

    const saved = write(KEYS.users, [...users, newUser]);
    if (!saved) {
      setFormError('Storage quota exceeded or storage blocked in browser.');
      return;
    }

    // Redirect to login page with success notification
    navigate('/login', { state: { registered: true } });
  };

  // Reusable input field renderer
  const renderField = (name, label, Icon, type = 'text', placeholder = '') => (
    <div className="field">
      <label>{label}</label>
      <div className={`input-wrap ${errors[name] ? 'has-error' : ''}`}>
        <Icon size={18} className="ic" />
        <input
          type={type}
          name={name}
          value={form[name]}
          onChange={onChange}
          placeholder={placeholder}
        />
      </div>
      {errors[name] && <span className="err">{errors[name]}</span>}
    </div>
  );

  return (
    <div className="auth-page">
      {/* Left Animated Hero Side */}
      <div className="auth-side">
        <div className="blob-container">
          <div className="blob blob-1"></div>
          <div className="blob blob-2"></div>
          <div className="blob blob-3"></div>
        </div>

        <div className="auth-side-content">
          <div className="brand-badge">
            <img src="/logo.svg" alt="EduManage Logo" className="brand-badge-logo" />
            <span>EduManage Portal</span>
          </div>

          <h1 className="hero-title">
            Student Management <br />
            <span className="gradient-text">System</span>
          </h1>

          <p className="hero-subtitle">
            Create an administrator account to start managing student admissions, records, and course details.
          </p>

          <div className="feature-badges">
            <div className="badge-item">
              <Layers size={18} className="badge-icon" />
              <span>5 Dynamic React Pages & Protected Routes</span>
            </div>
            <div className="badge-item">
              <ImageIcon size={18} className="badge-icon" />
              <span>Instant Dynamic Image Preview with Canvas</span>
            </div>
            <div className="badge-item">
              <ShieldCheck size={18} className="badge-icon" />
              <span>Client-Side SHA-256 Auth & LocalStorage</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Card Side */}
      <div className="auth-card-wrap">
        <div className="auth-card">
          <h2>Create Account</h2>
          <p className="muted">Fill in your information below to register as a system admin</p>

          {formError && <div className="alert alert-danger">{formError}</div>}

          <form onSubmit={onSubmit} noValidate>
            {renderField('name', 'Full Name', User, 'text', 'e.g. Rahul Verma')}
            {renderField('email', 'Email Address', Mail, 'email', 'e.g. rahul@example.com')}
            {renderField('mobile', 'Mobile Number', Phone, 'tel', '10-digit number (e.g. 9876543210)')}

            <div className="field">
              <label>Password (min. 8 characters)</label>
              <PasswordInput
                name="password"
                value={form.password}
                onChange={onChange}
                placeholder="Create a strong password"
                error={errors.password}
              />
              {errors.password && <span className="err">{errors.password}</span>}
            </div>

            <div className="field">
              <label>Confirm Password</label>
              <PasswordInput
                name="confirm"
                value={form.confirm}
                onChange={onChange}
                placeholder="Re-enter password"
                error={errors.confirm}
              />
              {errors.confirm && <span className="err">{errors.confirm}</span>}
            </div>

            <button className="btn btn-primary w-100" type="submit" style={{ marginTop: '10px' }}>
              Register Account
            </button>
          </form>

          <p className="switch">
            Already have an account? <Link to="/login">Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
