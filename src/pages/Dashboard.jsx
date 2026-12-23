/**
 * Project: Student Management System
 * Page 3: Admin Dashboard
 * 
 * Displays analytical metrics (Total Students, Total Users, Added Today)
 * and a list of recently enrolled students with direct quick actions.
 */

import { Link } from 'react-router-dom';
import { Users, UserCheck, UserPlus, ArrowRight } from 'lucide-react';
import { KEYS, read, getSession, initials } from '../utils/storage.js';

export default function Dashboard() {
  const user = getSession();
  const students = read(KEYS.students, []);
  const users = read(KEYS.users, []);

  const todayStr = new Date().toISOString().slice(0, 10);
  const recentStudents = [...students]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const stats = [
    { label: 'Total Enrolled Students', value: students.length, icon: Users, cls: 'c1' },
    { label: 'Registered Admins', value: users.length, icon: UserCheck, cls: 'c2' },
    {
      label: 'Added Today',
      value: students.filter((s) => s.createdAt.slice(0, 10) === todayStr).length,
      icon: UserPlus,
      cls: 'c3'
    }
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Welcome back, {user?.name || 'Administrator'} 👋</h2>
          <p className="muted">Here is an overview of the current student admissions and system activity.</p>
        </div>
        <Link to="/students/add" className="btn btn-primary">
          <UserPlus size={18} /> Add New Student
        </Link>
      </div>

      {/* KPI Statistic Cards */}
      <div className="stats">
        {stats.map(({ label, value, icon: Icon, cls }) => (
          <div className={`stat-card ${cls}`} key={label}>
            <div className="stat-ic">
              <Icon size={24} />
            </div>
            <div>
              <h3>{value}</h3>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Admissions List */}
      <div className="card">
        <div className="card-head">
          <h5>Recent Student Admissions</h5>
          <Link to="/students" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            View Full Table <ArrowRight size={14} />
          </Link>
        </div>

        {recentStudents.length === 0 ? (
          <p className="empty">No students registered yet. Click "Add New Student" to get started.</p>
        ) : (
          <ul className="recent">
            {recentStudents.map((s) => (
              <li key={s.id}>
                {s.image ? (
                  <img src={s.image} alt={s.name} className="thumb" />
                ) : (
                  <div className="avatar">{initials(s.name)}</div>
                )}
                <div className="grow">
                  <strong>{s.name}</strong>
                  <small>{s.email} • {s.mobile}</small>
                </div>
                <span className="muted">{new Date(s.createdAt).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
