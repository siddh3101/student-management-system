/**
 * Project: Student Management System
 * Page 2: Authentication - Login Page
 * 
 * Features an engaging and fun animated UI with floating student preview cards,
 * animated mascot greeting, tech pills, and a 1-click Demo Fill button.
 */

import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Sparkles, Zap, Shield, Layers } from 'lucide-react';
import PasswordInput from '../components/PasswordInput.jsx';
import { KEYS, read, write, rules, hashPassword, setSession, getSession, DEFAULT_USERS, DEFAULT_STUDENTS } from '../utils/storage.js';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  // Form states
  const [form, setForm] = useState({ email: '', password: '' });
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  // If already authenticated, redirect straight to dashboard
  if (getSession()) {
    return <Navigate to="/dashboard" replace />;
  }

  // Handle input changes
  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setFormError('');
  };

  // Form submission & authentication check
  const onSubmit = async (ev) => {
    ev.preventDefault();

    // Field-level validation
    const errs = {};
    if (!form.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!rules.email(form.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }

    if (!form.password) {
      errs.password = 'Password is required';
    }

    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const normalizedInputEmail = form.email.trim().toLowerCase();

    // Verify user in LocalStorage
    let users = read(KEYS.users, []);
    let user = users.find((u) => u.email === normalizedInputEmail);

    // Auto-seed demo account if logging in with demo credentials
    if (!user && normalizedInputEmail === 'admin@college.edu') {
      const demoAccount = DEFAULT_USERS[0];
      users = [...users, demoAccount];
      write(KEYS.users, users);
      user = demoAccount;
    }

    if (!user) {
      setFormError('No account found with this email. Please register or click "Quick Demo Fill".');
      return;
    }

    const hashedInput = await hashPassword(form.password);
    if (user.password !== hashedInput) {
      setFormError('Incorrect password. Please try again.');
      return;
    }

    // Save session (localStorage if rememberMe is checked, otherwise sessionStorage)
    setSession({ id: user.id, name: user.name, email: user.email }, remember);
    navigate(location.state?.from || '/dashboard', { replace: true });
  };

  // Helper for 1-click evaluator demo credentials
  const fillDemoCredentials = () => {
    const demoEmail = 'admin@college.edu';
    const users = read(KEYS.users, []);

    // Ensure demo account is present in LocalStorage
    if (!users.some((u) => u.email === demoEmail)) {
      write(KEYS.users, [...users, DEFAULT_USERS[0]]);
    }

    setForm({
      email: demoEmail,
      password: 'Password@123'
    });
    setErrors({});
    setFormError('');
  };

  return (
    <div className="auth-page">
      {/* Left Animated Fun Hero Side */}
      <div className="auth-side">
        {/* Floating animated glowing orbs */}
        <div className="blob-container">
          <div className="blob blob-1"></div>
          <div className="blob blob-2"></div>
          <div className="blob blob-3"></div>
        </div>

        <div className="auth-side-content">
          <div className="brand-badge">
            <img src="/logo.svg" alt="EduManage Logo" className="brand-badge-logo" />
            <span>EduManage Campus</span>
          </div>

          <h1 className="hero-title">
            Smart Student <br />
            <span className="gradient-text">Management</span> 🚀
          </h1>

          <p className="hero-subtitle">
            A dynamic, client-side campus portal with live admissions, interactive search, 
            and instant image processing powered by React 18 & LocalStorage.
          </p>

          {/* Fun Floating Interactive Student Cards */}
          <div className="floating-elements-wrap">
            <div className="floating-student-card">
              <img
                src={DEFAULT_STUDENTS[0].image}
                alt="Aarav Sharma"
                className="student-card-avatar"
              />
              <div>
                <strong>Aarav Sharma</strong>
                <small>B.Tech CS • Roll #402</small>
              </div>
              <span className="pill-active">Enrolled ✅</span>
            </div>

            <div className="floating-stat-pill">
              <span className="stat-fire">🔥</span>
              <div>
                <strong>98.5% Attendance</strong>
                <small>Top Performing Cohort</small>
              </div>
            </div>
          </div>

          {/* Playful Tech Pills */}
          <div className="fun-tag-row">
            <span className="fun-tag"><Zap size={14} /> React 18 & Vite</span>
            <span className="fun-tag"><Shield size={14} /> SHA-256 Hashing</span>
            <span className="fun-tag"><Layers size={14} /> 5-Page Architecture</span>
            <span className="fun-tag">💾 LocalStorage</span>
          </div>
        </div>
      </div>

      {/* Right Form Card Side */}
      <div className="auth-card-wrap">
        <div className="auth-card">
          {/* Fun Mascot & Welcome Header */}
          <div className="fun-avatar-header">
            <div className="fun-avatar-ring logo-ring">
              <img src="/logo.svg" alt="EduManage Logo" className="login-card-logo" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>
                Welcome Back! <span className="wave-hand">👋</span>
              </h2>
              <p className="muted" style={{ margin: 0 }}>
                Ready to manage your campus records today?
              </p>
            </div>
          </div>

          {location.state?.registered && (
            <div className="alert alert-success">Registration successful! Please login with your credentials.</div>
          )}

          {formError && <div className="alert alert-danger">{formError}</div>}

          <form onSubmit={onSubmit} noValidate>
            <div className="field">
              <label>Email Address</label>
              <div className={`input-wrap ${errors.email ? 'has-error' : ''}`}>
                <Mail size={18} className="ic" />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={onChange}
                  placeholder="e.g. admin@college.edu"
                />
              </div>
              {errors.email && <span className="err">{errors.email}</span>}
            </div>

            <div className="field">
              <label>Password</label>
              <PasswordInput
                name="password"
                value={form.password}
                onChange={onChange}
                placeholder="Enter your password"
                error={errors.password}
              />
              {errors.password && <span className="err">{errors.password}</span>}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <label className="check" style={{ margin: 0 }}>
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Remember me
              </label>

              <button
                type="button"
                onClick={fillDemoCredentials}
                className="btn-fun-demo"
                title="Auto-fill evaluator demo account"
              >
                <Sparkles size={15} className="sparkle-icon" /> 1-Click Demo Fill
              </button>
            </div>

            <button className="btn btn-primary w-100" type="submit" style={{ padding: '13px 20px', fontSize: '0.98rem' }}>
              Launch Dashboard 🚀
            </button>
          </form>

          <p className="switch" style={{ marginTop: '22px' }}>
            New to the portal? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
