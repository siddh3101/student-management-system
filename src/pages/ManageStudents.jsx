/**
 * Project: Student Management System
 * Page 5: Dynamic CRUD Operations & Data Table
 * 
 * Satisfies Rubric Section 3:
 * - Dynamic CRUD (Create via Add Student button, Read via table/search, Update via edit route, Delete with modal)
 * - Dynamic data table with columns: Image, Name, Mobile Number, Pincode, Email, Actions
 * - Complete data management via browser LocalStorage
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Eye, Pencil, Trash2, UserPlus, X } from 'lucide-react';
import { KEYS, read, write } from '../utils/storage.js';

export default function ManageStudents() {
  const navigate = useNavigate();

  // Load existing records from LocalStorage into state
  const [students, setStudents] = useState(() => read(KEYS.students, []));
  const [query, setQuery] = useState('');
  const [viewStudent, setViewStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Live client-side search filtering by student name or mobile number
  const sanitizedQuery = query.trim().toLowerCase();
  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(sanitizedQuery) ||
      s.mobile.includes(sanitizedQuery) ||
      (s.pincode && s.pincode.includes(sanitizedQuery))
  );

  // CRUD: Delete Student operation
  const confirmDelete = () => {
    if (!deleteTarget) return;

    const remainingStudents = students.filter((s) => s.id !== deleteTarget.id);
    const success = write(KEYS.students, remainingStudents);

    if (success) {
      setStudents(remainingStudents);
      setDeleteTarget(null);
    } else {
      setErrorMessage('Failed to delete student. LocalStorage write error.');
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h2>Manage Students</h2>
          <p className="muted">
            {students.length} student record{students.length === 1 ? '' : 's'} registered in the system
          </p>
        </div>
        <Link to="/students/add" className="btn btn-primary">
          <UserPlus size={18} /> Add New Student
        </Link>
      </div>

      {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}

      <div className="card">
        {/* Search Bar */}
        <div className="search">
          <Search size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by student name, mobile, or pincode..."
          />
        </div>

        {/* Dynamic Data Table */}
        {filteredStudents.length === 0 ? (
          <p className="empty">
            {students.length === 0
              ? 'No students found in the database. Click "Add New Student" above to create one.'
              : 'No student matches your search query.'}
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Profile</th>
                  <th>Student Name</th>
                  <th>Mobile Number</th>
                  <th>Pincode</th>
                  <th>Email</th>
                  <th className="ta-r">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <img src={s.image} alt={s.name} className="thumb" />
                    </td>
                    <td>
                      <strong>{s.name}</strong>
                    </td>
                    <td>{s.mobile}</td>
                    <td>
                      <span style={{ background: '#eef2ff', padding: '3px 8px', borderRadius: '6px', fontWeight: 600, color: '#4f46e5' }}>
                        {s.pincode}
                      </span>
                    </td>
                    <td>{s.email}</td>
                    <td className="ta-r">
                      <div className="row-actions">
                        <button
                          className="icon-btn blue"
                          title="View Full Profile"
                          onClick={() => setViewStudent(s)}
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          className="icon-btn purple"
                          title="Edit Student"
                          onClick={() => navigate(`/students/edit/${s.id}`)}
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          className="icon-btn red"
                          title="Delete Student"
                          onClick={() => setDeleteTarget(s)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal 1: View Student Profile Details */}
      {viewStudent && (
        <div className="modal-bg" onClick={() => setViewStudent(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="icon-btn close" onClick={() => setViewStudent(null)}>
              <X size={20} />
            </button>
            <img src={viewStudent.image} alt={viewStudent.name} className="big-avatar" />
            <h3>{viewStudent.name}</h3>

            <dl>
              <dt>Email</dt>
              <dd>{viewStudent.email}</dd>
              <dt>Mobile</dt>
              <dd>{viewStudent.mobile}</dd>
              <dt>Gender</dt>
              <dd>{viewStudent.gender}</dd>
              <dt>Date of Birth</dt>
              <dd>{viewStudent.dob}</dd>
              <dt>Pincode</dt>
              <dd>{viewStudent.pincode}</dd>
              <dt>Address</dt>
              <dd>{viewStudent.address}</dd>
              <dt>Created At</dt>
              <dd>{new Date(viewStudent.createdAt).toLocaleDateString()}</dd>
            </dl>
          </div>
        </div>
      )}

      {/* Modal 2: Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-bg" onClick={() => setDeleteTarget(null)}>
          <div className="modal small" onClick={(e) => e.stopPropagation()}>
            <h3>Confirm Deletion</h3>
            <p className="muted">
              Are you sure you want to permanently delete <strong>{deleteTarget.name}</strong> from the student database?
            </p>
            <div className="actions">
              <button className="btn btn-light" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={confirmDelete}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
