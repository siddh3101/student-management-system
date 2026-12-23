/**
 * Project: Student Management System
 * Component: Layout (Sidebar Navigation Shell)
 * 
 * Provides responsive sidebar navigation, brand logo, logged-in user profile chip,
 * mobile drawer toggle, and secure logout action.
 */

import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, UserPlus, Users, LogOut, Menu, X } from 'lucide-react';
import { clearSession, getSession, initials } from '../utils/storage.js';

export default function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const user = getSession();

  // Clear session and redirect to login
  const handleLogout = () => {
    clearSession();
    navigate('/login', { replace: true });
  };

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/students/add', label: 'Student Registration', icon: UserPlus },
    { to: '/students', label: 'Manage Students', icon: Users, end: true },
  ];

  return (
    <div className="app-shell">
      {/* Sidebar Navigation */}
      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="brand">
          <img src="/logo.svg" alt="EduManage Logo" className="brand-logo" />
          <span>EduManage</span>
          <button
            className="icon-btn close-side"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav>
          {navLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User Status Chip & Logout Button */}
        <div className="side-foot">
          <div className="user-chip">
            <div className="avatar">{initials(user?.name)}</div>
            <div>
              <strong>{user?.name || 'Administrator'}</strong>
              <small>{user?.email || 'admin@college.edu'}</small>
            </div>
          </div>
          <button className="btn btn-light w-100" onClick={handleLogout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div className="backdrop" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Main Content Area */}
      <div className="main">
        <header className="topbar">
          <button
            className="icon-btn menu-btn"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={22} />
          </button>
          <img src="/logo.svg" alt="EduManage Logo" className="topbar-logo" />
          <h4>Student Management Portal</h4>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
